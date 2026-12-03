import { prisma } from '../../lib/server/db';
import { buildSitemapXml } from '../../lib/utils/seo';
import type { RequestHandler } from './$types';

// Built from the database, so a new edition is listed for search engines without a deploy
export const GET: RequestHandler = async ({ url }) => {
	const editions = await prisma.edition.findMany({
		select: { year: true },
		orderBy: { year: 'desc' }
	});

	return new Response(
		buildSitemapXml(
			url.origin,
			editions.map((edition) => edition.year)
		),
		{
			headers: {
				'content-type': 'application/xml; charset=utf-8',
				'cache-control': 'public, max-age=3600'
			}
		}
	);
};
