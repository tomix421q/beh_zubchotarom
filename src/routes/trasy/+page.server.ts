import { prisma } from '../../lib/server/db';
import { listCourses } from '../../lib/server/courses';
import { sanitizeInfoHtml } from '../../lib/server/sanitizeInfoHtml';
import type { PageServerLoad } from './$types';

// The routes are the same for every edition, so they come from the site settings, not from an edition.
// The text is sanitized again on the way out, like the other editor texts. The cards need no route text
export const load: PageServerLoad = async () => {
	const [settings, courses] = await Promise.all([
		prisma.siteSetting.findUnique({ where: { id: 1 } }),
		listCourses()
	]);

	return {
		routesHtml: sanitizeInfoHtml(settings?.routesHtml ?? null),
		courses: courses.map(({ id, name, description, mapUrl }) => ({ id, name, description, mapUrl }))
	};
};
