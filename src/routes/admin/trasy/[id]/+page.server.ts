import { fail } from '@sveltejs/kit';
import { requireAdmin } from '../../../../lib/server/auth';
import { findCourseById } from '../../../../lib/server/courses';
import { prisma } from '../../../../lib/server/db';
import { isHttpsUrl } from '../../../../lib/server/editions';
import { readInfoHtml } from '../../../../lib/server/sanitizeInfoHtml';
import { sweepUnusedUploads } from '../../../../lib/server/uploadCleanup';
import { deleteUpload, saveGpx } from '../../../../lib/server/uploads';
import { parseMapEmbedUrl } from '../../../../lib/utils/mapEmbed';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	requireAdmin(locals);

	return { course: await findCourseById(params.id) };
};

export const actions: Actions = {
	saveCourse: async ({ request, locals, params }) => {
		requireAdmin(locals);

		const course = await findCourseById(params.id);
		const formData = await request.formData();

		const name = String(formData.get('name') ?? '').trim();
		if (!name) return fail(400, { courseMessage: 'Vyplňte názov trasy.' });

		const description = String(formData.get('description') ?? '').trim() || null;

		// The map is optional; a pasted snippet is reduced to its address, anything else is rejected
		const mapInput = String(formData.get('map') ?? '').trim();
		const mapUrl = parseMapEmbedUrl(mapInput);
		if (mapInput && !mapUrl) {
			return fail(400, {
				courseMessage: 'Mapa musí byť kód na vloženie mapy z Mapy.cz alebo Google Maps.'
			});
		}

		// Sanitized on the way in, so the stored text is already safe for the public page
		const html = readInfoHtml(formData, 'html');

		await prisma.course.update({
			where: { id: course.id },
			data: { name, description, mapUrl, html }
		});
		await sweepUnusedUploads();
	},

	// A new file replaces the old one, which is removed at once
	uploadGpx: async ({ request, locals, params }) => {
		requireAdmin(locals);

		const course = await findCourseById(params.id);
		const result = await saveGpx((await request.formData()).get('file'));
		if ('message' in result) return fail(400, { gpxMessage: result.message });

		await prisma.course.update({ where: { id: course.id }, data: { gpxUrl: result.url } });
		await deleteUpload(course.gpxUrl);
	},

	saveGpxLink: async ({ request, locals, params }) => {
		requireAdmin(locals);

		const course = await findCourseById(params.id);
		const link = String((await request.formData()).get('link') ?? '').trim();
		if (!isHttpsUrl(link)) {
			return fail(400, { gpxMessage: 'Odkaz musí byť adresa začínajúca na https://.' });
		}

		await prisma.course.update({ where: { id: course.id }, data: { gpxUrl: link } });
		await deleteUpload(course.gpxUrl);
	},

	deleteGpx: async ({ locals, params }) => {
		requireAdmin(locals);

		const course = await findCourseById(params.id);

		await prisma.course.update({ where: { id: course.id }, data: { gpxUrl: null } });
		await deleteUpload(course.gpxUrl);
	}
};
