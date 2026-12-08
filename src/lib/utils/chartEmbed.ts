import { toAllowedEmbedUrl, type EmbedService } from './embed';

// A chart is shown at one of three fixed heights; the services' own height scripts are dropped
export const CHART_HEIGHTS = [
	{ value: 300, label: 'Nízka' },
	{ value: 400, label: 'Stredná' },
	{ value: 600, label: 'Vysoká' }
] as const;

export type ChartHeight = (typeof CHART_HEIGHTS)[number]['value'];

export const DEFAULT_CHART_HEIGHT: ChartHeight = 400;

// Reads a submitted height (e.g. a form value); anything that is not one of the fixed heights gives the default
export function parseChartHeight(input: unknown): ChartHeight {
	const value = Number(input);
	return CHART_HEIGHTS.find((height) => height.value === value)?.value ?? DEFAULT_CHART_HEIGHT;
}

// A new chart service is one more entry here; anything not listed is never framed
const CHART_SERVICES: EmbedService[] = [
	// Datawrapper: https://datawrapper.dwcdn.net/<id>/<version>/
	{ hosts: ['datawrapper.dwcdn.net'], pathPrefixes: ['/'] },
	// Flourish: https://flo.uri.sh/visualisation/<id>/embed or /story/<id>/embed
	{ hosts: ['flo.uri.sh'], pathPrefixes: ['/visualisation/', '/story/'] },
	// Looker Studio: https://lookerstudio.google.com/embed/reporting/<id>/page/<id>; older codes use datastudio
	{ hosts: ['lookerstudio.google.com', 'datastudio.google.com'], pathPrefixes: ['/embed/'] },
	// Google Sheets published chart: https://docs.google.com/spreadsheets/d/e/<id>/pubchart?oid=...
	{ hosts: ['docs.google.com'], pathPrefixes: ['/spreadsheets/d/e/'] }
];

// Flourish's default code is <div class="flourish-embed" data-src="visualisation/<id>"> plus its embed.js,
// which frames https://flo.uri.sh/<data-src>/embed; the same address is built here without the script
function flourishEmbedAddress(text: string): string | undefined {
	const dataSrc = text.match(/\sdata-src\s*=\s*["']((?:visualisation|story)\/\d+)/i)?.[1];
	return dataSrc && `https://flo.uri.sh/${dataSrc}/embed`;
}

// The admin pastes a chart service's whole embed code or the bare address. Only the chart address is kept;
// anything that is not an https embed address of an allowed service is rejected, so no other site can be framed
export function parseChartEmbedUrl(input: string): string | null {
	const text = input.trim();
	if (!text) return null;

	// Only the src of the <iframe> is kept; scripts, styles and other attributes are dropped.
	// &amp; is how & is written inside HTML
	const fromIframe = text.match(/<iframe\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
	const address = (fromIframe ?? flourishEmbedAddress(text) ?? text).replaceAll('&amp;', '&');

	return toAllowedEmbedUrl(address, CHART_SERVICES);
}
