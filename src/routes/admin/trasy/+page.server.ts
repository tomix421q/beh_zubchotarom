import { fail, redirect } from '@sveltejs/kit';
import { requireAdmin } from '../../../lib/server/auth';
import { listCourses } from '../../../lib/server/courses';
import { prisma } from '../../../lib/server/db';
import { readInfoHtml } from '../../../lib/server/sanitizeInfoHtml';
import { sweepUnusedUploads } from '../../../lib/server/uploadCleanup';
import { deleteUpload } from '../../../lib/server/uploads';
import type { Actions, PageServerLoad } from './$types';

// The id comes from a hidden form field, so anything that is not a whole number finds no route
async function findCourseFromForm(formData: FormData) {
	const id = Number(formData.get('id'));

	return Number.isInteger(id) ? prisma.course.findUnique({ where: { id } }) : null;
}

export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);

	const [settings, courses] = await Promise.all([
		prisma.siteSetting.findUnique({ where: { id: 1 } }),
		listCourses()
	]);

	return { routesHtml: settings?.routesHtml ?? '', courses };
};

export const actions: Actions = {
	saveText: async ({ request, locals }) => {
		requireAdmin(locals);

		// Sanitized on the way in, so the stored text is already safe for the public page
		const routesHtml = readInfoHtml(await request.formData(), 'html');

		// The row may not exist yet on a fresh database, like with the logo
		await prisma.siteSetting.upsert({
			where: { id: 1 },
			create: { id: 1, routesHtml },
			update: { routesHtml }
		});
		await sweepUnusedUploads();
	},

	// Only the name is needed to start; the map, text and GPX are filled in on the route's own page
	addCourse: async ({ request, locals }) => {
		requireAdmin(locals);

		const name = String((await request.formData()).get('name') ?? '').trim();
		if (!name) return fail(400, { courseMessage: 'Vyplňte názov trasy.' });

		// The new route goes to the end. The max is used instead of a count, so a gap left by a delete is never reused
		const course = await prisma.$transaction(async (tx) => {
			const maxOrder = await tx.course.aggregate({ _max: { order: true } });

			return tx.course.create({ data: { name, order: (maxOrder._max.order ?? -1) + 1 } });
		});

		redirect(303, `/admin/trasy/${course.id}`);
	},

	// Swaps the route with its neighbour; only the two orders change, the other routes keep theirs
	moveCourse: async ({ request, locals }) => {
		requireAdmin(locals);

		const formData = await request.formData();
		const course = await findCourseFromForm(formData);
		if (!course) return fail(404, { courseMessage: 'Trasa sa nenašla.' });

		const direction = formData.get('direction');
		if (direction !== 'up' && direction !== 'down') {
			return fail(400, { courseMessage: 'Neplatný smer posunu.' });
		}

		await prisma.$transaction(async (tx) => {
			// Read inside the transaction, so a move made at the same time cannot be lost
			const courses = await tx.course.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
			const index = courses.findIndex((item) => item.id === course.id);
			const target = index + (direction === 'up' ? -1 : 1);
			if (index < 0 || target < 0 || target >= courses.length) return;

			await tx.course.update({ where: { id: course.id }, data: { order: courses[target].order } });
			await tx.course.update({
				where: { id: courses[target].id },
				data: { order: courses[index].order }
			});
		});
	},

	deleteCourse: async ({ request, locals }) => {
		requireAdmin(locals);

		const course = await findCourseFromForm(await request.formData());
		if (!course) return fail(404, { courseMessage: 'Trasa sa nenašla.' });

		await prisma.course.delete({ where: { id: course.id } });
		// The GPX upload goes after the row; images of its text are left to the sweep
		await deleteUpload(course.gpxUrl);
		await sweepUnusedUploads();
	}
};
