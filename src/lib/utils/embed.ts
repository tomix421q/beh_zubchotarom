export type EmbedService = {
	// Exact host names, or a suffix starting with "." that matches any subdomain
	hosts: string[];
	pathPrefixes: string[];
};

export function isAllowedHost(hostname: string, host: string): boolean {
	return host.startsWith('.') ? hostname.endsWith(host) : hostname === host;
}

// Returns the address only when it is an https address of one of the services, so no other site can be framed
export function toAllowedEmbedUrl(address: string, services: EmbedService[]): string | null {
	try {
		const url = new URL(address);
		if (url.protocol !== 'https:') return null;

		const isAllowed = services.some(
			(service) =>
				service.hosts.some((host) => isAllowedHost(url.hostname, host)) &&
				service.pathPrefixes.some((prefix) => url.pathname.startsWith(prefix))
		);

		return isAllowed ? url.href : null;
	} catch {
		return null;
	}
}
