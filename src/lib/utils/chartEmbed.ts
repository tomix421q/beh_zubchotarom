import { toAllowedEmbedUrl, type EmbedService } from './embed';

// A chart is shown at one of three fixed heights; the services' own height scripts are dropped.
// The value is what the database stores (NumbersBlock.chartHeight), px is the height on the page
export const CHART_HEIGHTS = [
	{ value: 'low', label: 'Nízka', px: 300 },
	{ value: 'medium', label: 'Stredná', px: 400 },
	{ value: 'high', label: 'Vysoká', px: 600 }
] as const;

export type ChartHeight = (typeof CHART_HEIGHTS)[number]['value'];

// Stredná
const DEFAULT_HEIGHT = CHART_HEIGHTS[1];

export const DEFAULT_CHART_HEIGHT: ChartHeight = DEFAULT_HEIGHT.value;

// Anything that is not one of the fixed heights gives the default
function findChartHeight(input: unknown) {
	return CHART_HEIGHTS.find((height) => height.value === input) ?? DEFAULT_HEIGHT;
}

// Reads a submitted or stored height
export function parseChartHeight(input: unknown): ChartHeight {
	return findChartHeight(input).value;
}

// The height is parsed with parseChartHeight where it comes in (form, database)
export function chartHeightPx(height: ChartHeight): number {
	return findChartHeight(height).px;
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

// Flourish's share link https://public.flourish.studio/visualisation/<id>/ is a page around the chart,
// not the chart itself; the chart of the same id is framed from https://flo.uri.sh/<kind>/<id>/embed
function flourishShareLinkAddress(text: string): string | undefined {
	const kindAndId = text.match(
		/^https:\/\/public\.flourish\.studio\/((?:visualisation|story)\/\d+)\/?(?:[?#].*)?$/i
	)?.[1];
	return kindAndId && `https://flo.uri.sh/${kindAndId}/embed`;
}

// The admin pastes a chart service's whole embed code or the bare address. Only the chart address is kept;
// anything that is not an https embed address of an allowed service is rejected, so no other site can be framed
export function parseChartEmbedUrl(input: string): string | null {
	const text = input.trim();
	if (!text) return null;

	// Only the src of the <iframe> is kept; scripts, styles and other attributes are dropped.
	// &amp; is how & is written inside HTML
	const fromIframe = text.match(/<iframe\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
	const address = (
		fromIframe ??
		flourishEmbedAddress(text) ??
		flourishShareLinkAddress(text) ??
		text
	).replaceAll('&amp;', '&');

	const url = toAllowedEmbedUrl(address, CHART_SERVICES);

	// A script (e.g. Datawrapper's .../embed.js from "Embed with script") is not a page to frame
	return url && !new URL(url).pathname.endsWith('.js') ? url : null;
}

// Shown in the admin when the pasted code is not a chart of an allowed service.
// Datawrapper's default code is "Embed with script", which has no address to frame
export const CHART_EMBED_ERROR =
	'Toto nie je kód grafu z Datawrapper, Flourish, Looker Studio ani Google Sheets. ' +
	'V Datawrapper vyberte kód „Responsive iframe“ alebo „Iframe“, nie „Embed with script“.';
