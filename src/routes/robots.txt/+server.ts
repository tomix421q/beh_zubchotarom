import { buildRobotsTxt } from '../../lib/utils/seo';
import type { RequestHandler } from './$types';

// Served by the app instead of static/, because the sitemap line needs the site's own address
export const GET: RequestHandler = ({ url }) =>
	new Response(buildRobotsTxt(url.origin), {
		headers: {
			'content-type': 'text/plain; charset=utf-8',
			'cache-control': 'public, max-age=86400'
		}
	});
