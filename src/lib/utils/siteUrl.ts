import { dev } from '$app/env';
import { PUBLIC_SITE_URL } from '$app/env/public';
import { DEV_SITE_URL, PRODUCTION_SITE_URL } from './seo';

// Canonical origin for canonical links, og:url, the sitemap and robots.txt.
// Never taken from the request: behind the proxy a wildcard subdomain or plain http could leak in.
// Without the variable, a production build still uses the real address and dev uses localhost
export const SITE_URL: string = PUBLIC_SITE_URL ?? (dev ? DEV_SITE_URL : PRODUCTION_SITE_URL);
