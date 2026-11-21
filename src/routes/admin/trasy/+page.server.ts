import { fail } from '@sveltejs/kit';
import { requireAdmin } from '../../../lib/server/auth';
import { prisma } from '../../../lib/server/db';
import { isHttpsUrl } from '../../../lib/server/editions';
import { readInfoHtml } from '../../../lib/server/sanitizeInfoHtml';
import { sweepUnusedUploads } from '../../../lib/server/uploadCleanup';
import { deleteUpload, saveGpx } from '../../../lib/server/uploads';
import { parseMapEmbedUrl } from '../../../lib/utils/mapEmbed';
import type { Actions, PageServerLoad } from './$types';

function listGpxFiles() {
	return prisma.gpxFile.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
}

// The id comes from a hidden form field, so anything that is not a whole number finds no file
async function findFileFromForm(formData: FormData) {
	const id = Number(formData.get('id'));

	return Number.isInteger(id) ? prisma.gpxFile.findUnique({ where: { id } }) : null;
}

export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);

	const settings = await prisma.siteSetting.findUnique({ where: { id: 1 } });

	return {
		routesHtml: settings?.routesHtml ?? '',
		routesMapUrl: settings?.routesMapUrl ?? '',
		gpxFiles: await listGpxFiles()
	};
};

export const actions: Actions = {
	saveText: async ({ request, locals }) => {
		requireAdmin(locals);

		// Sanitized on the way in, so the stored text is already safe for the public page
		const formData = await request.formData();
		const routesHtml = readInfoHtml(formData, 'html');

		// The map is optional; a pasted snippet is reduced to its address, anything else is rejected
		const mapInput = String(formData.get('map') ?? '').trim();
		const routesMapUrl = parseMapEmbedUrl(mapInput);
		if (mapInput && !routesMapUrl) {
			return fail(400, {
				textMessage: 'Mapa musí byť kód na vloženie mapy z Mapy.cz alebo Google Maps.'
			});
		}

		// The row may not exist yet on a fresh database, like with the logo
		await prisma.siteSetting.upsert({
			where: { id: 1 },
			create: { id: 1, routesHtml, routesMapUrl },
			update: { routesHtml, routesMapUrl }
		});
		await sweepUnusedUploads();
	},

	// The file is either an upload or a link, never both, so nothing is ignored silently
	addFile: async ({ request, locals }) => {
		requireAdmin(locals);

		const formData = await request.formData();
		const name = String(formData.get('name') ?? '').trim();
		if (!name) return fail(400, { fileMessage: 'Vyplňte názov súboru.' });

		const description = String(formData.get('description') ?? '').trim() || null;

		const link = String(formData.get('link') ?? '').trim() || null;
		if (link && !isHttpsUrl(link)) {
			return fail(400, { fileMessage: 'Odkaz musí byť adresa začínajúca na https://.' });
		}

		// An empty file input still gives a File, but with no bytes, so it means no file
		const file = formData.get('file');
		const hasFile = file instanceof File && file.size > 0;
		if (hasFile && link) {
			return fail(400, { fileMessage: 'Nahrajte súbor, alebo zadajte odkaz, nie oboje.' });
		}
		if (!hasFile && !link)
			return fail(400, { fileMessage: 'Nahrajte súbor GPX alebo zadajte odkaz.' });

		let url = link;
		if (hasFile) {
			const result = await saveGpx(file);
			if ('message' in result) return fail(400, { fileMessage: result.message });

			url = result.url;
		}
		if (!url) return fail(400, { fileMessage: 'Nahrajte súbor GPX alebo zadajte odkaz.' });

		// The new file goes to the end. The max is used instead of a count, so a gap left by a delete is never reused
		try {
			await prisma.$transaction(async (tx) => {
				const maxOrder = await tx.gpxFile.aggregate({ _max: { order: true } });

				await tx.gpxFile.create({
					data: { name, description, url, order: (maxOrder._max.order ?? -1) + 1 }
				});
			});
		} catch (cause) {
			// The file is already on disk, so it is removed when no row points at it
			await deleteUpload(url);
			throw cause;
		}
	},

	// Swaps the file with its neighbour; only the two orders change, the other files keep theirs
	moveFile: async ({ request, locals }) => {
		requireAdmin(locals);

		const formData = await request.formData();
		const file = await findFileFromForm(formData);
		if (!file) return fail(404, { fileMessage: 'Súbor sa nenašiel.' });

		const direction = formData.get('direction');
		if (direction !== 'up' && direction !== 'down') {
			return fail(400, { fileMessage: 'Neplatný smer posunu.' });
		}

		await prisma.$transaction(async (tx) => {
			// Read inside the transaction, so a move made at the same time cannot be lost
			const files = await tx.gpxFile.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
			const index = files.findIndex((item) => item.id === file.id);
			const target = index + (direction === 'up' ? -1 : 1);
			if (index < 0 || target < 0 || target >= files.length) return;

			await tx.gpxFile.update({ where: { id: file.id }, data: { order: files[target].order } });
			await tx.gpxFile.update({
				where: { id: files[target].id },
				data: { order: files[index].order }
			});
		});
	},

	deleteFile: async ({ request, locals }) => {
		requireAdmin(locals);

		const file = await findFileFromForm(await request.formData());
		if (!file) return fail(404, { fileMessage: 'Súbor sa nenašiel.' });

		await prisma.gpxFile.delete({ where: { id: file.id } });
		// The upload goes after the row; an external link is not under /uploads/, so nothing is removed
		await deleteUpload(file.url);
	}
};
