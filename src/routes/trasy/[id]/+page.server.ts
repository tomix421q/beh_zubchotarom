import { findCourseById } from '../../../lib/server/courses';
import { sanitizeInfoHtml } from '../../../lib/server/sanitizeInfoHtml';
import type { PageServerLoad } from './$types';

// The text is sanitized again on the way out, like the other editor texts
export const load: PageServerLoad = async ({ params }) => {
	const course = await findCourseById(params.id);

	return {
		course: {
			name: course.name,
			description: course.description,
			mapUrl: course.mapUrl,
			gpxUrl: course.gpxUrl,
			html: sanitizeInfoHtml(course.html)
		}
	};
};
