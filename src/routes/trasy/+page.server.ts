import { prisma } from '../../lib/server/db';
import { sanitizeInfoHtml } from '../../lib/server/sanitizeInfoHtml';
import type { PageServerLoad } from './$types';

// The routes are the same for every edition, so they come from the site settings, not from an edition.
// The text is sanitized again on the way out, like the other editor texts
export const load: PageServerLoad = async () => {
	const [settings, gpxFiles] = await Promise.all([
		prisma.siteSetting.findUnique({ where: { id: 1 } }),
		prisma.gpxFile.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] })
	]);

	return {
		routesHtml: sanitizeInfoHtml(settings?.routesHtml ?? null),
		routesMapUrl: settings?.routesMapUrl ?? null,
		gpxFiles
	};
};
