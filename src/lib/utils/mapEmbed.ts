type EmbedService = {
	// Exact host names, or a suffix starting with "." that matches any subdomain
	hosts: string[];
	pathPrefixes: string[];
};

// A new map service is one more entry here; anything not listed is never framed
const EMBED_SERVICES: EmbedService[] = [
	{ hosts: ['www.google.com'], pathPrefixes: ['/maps/embed', '/maps/d/embed'] },
	{
		// The share dialog gives https://mapy.com/s/<id>; the older frame.mapy.* addresses are kept as well
		hosts: [
			'mapy.com',
			'mapy.cz',
			'frame.mapy.cz',
			'.frame.mapy.cz',
			'frame.mapy.com',
			'.frame.mapy.com'
		],
		pathPrefixes: ['/s/']
	}
];

function isAllowedHost(hostname: string, host: string): boolean {
	return host.startsWith('.') ? hostname.endsWith(host) : hostname === host;
}

// Mapy.cz and Google give "Embed a map" as an <iframe> snippet, but only its src is needed.
// The admin may paste either the whole snippet or the bare address; anything that
// is not an embed address of an allowed service is rejected, so no other site can be framed
export function parseMapEmbedUrl(input: string): string | null {
	const text = input.trim();
	if (!text) return null;

	// The snippet has the address in src="..."; &amp; is how it is written inside HTML
	const fromSnippet = text.match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1];
	const address = (fromSnippet ?? text).replaceAll('&amp;', '&');

	try {
		const url = new URL(address);
		if (url.protocol !== 'https:') return null;

		const isAllowed = EMBED_SERVICES.some(
			(service) =>
				service.hosts.some((host) => isAllowedHost(url.hostname, host)) &&
				service.pathPrefixes.some((prefix) => url.pathname.startsWith(prefix))
		);

		return isAllowed ? url.href : null;
	} catch {
		return null;
	}
}
