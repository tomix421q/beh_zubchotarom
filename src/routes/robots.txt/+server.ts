import { buildRobotsTxt } from '../../lib/utils/seo';
import { SITE_URL } from '../../lib/utils/siteUrl';
import type { RequestHandler } from './$types';

// Served by the app instead of static/, because the sitemap line needs the site's address.
// Not prerendered: that would bake in the build-time value and ignore PUBLIC_SITE_URL set in Coolify
export const GET: RequestHandler = () =>
	new Response(buildRobotsTxt(SITE_URL), {
		headers: {
			'content-type': 'text/plain; charset=utf-8',
			'cache-control': 'public, max-age=86400'
		}
	});
