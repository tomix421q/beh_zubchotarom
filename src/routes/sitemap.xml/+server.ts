import { prisma } from '../../lib/server/db';
import { buildSitemapXml } from '../../lib/utils/seo';
import { SITE_URL } from '../../lib/utils/siteUrl';
import type { RequestHandler } from './$types';

// Built from the database, so a new edition or route is listed for search engines without a deploy.
// Not prerendered: it needs the database, which the Docker build does not have
export const GET: RequestHandler = async () => {
	const [editions, courses] = await Promise.all([
		prisma.edition.findMany({ select: { year: true }, orderBy: { year: 'desc' } }),
		prisma.course.findMany({ select: { id: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }] })
	]);

	return new Response(
		buildSitemapXml(
			SITE_URL,
			editions.map((edition) => edition.year),
			courses.map((course) => course.id)
		),
		{
			headers: {
				'content-type': 'application/xml; charset=utf-8',
				'cache-control': 'public, max-age=3600'
			}
		}
	);
};
