import { fail } from '@sveltejs/kit';
import { requireAdmin } from '../../../lib/server/auth';
import { prisma } from '../../../lib/server/db';
import { listNumbersBlocks } from '../../../lib/server/numbersBlocks';
import { sweepUnusedUploads } from '../../../lib/server/uploadCleanup';
import { numbersBlockPreview } from '../../../lib/utils/numbersBlock';
import type { Actions, PageServerLoad } from './$types';

// The id comes from a hidden form field, so anything that is not a whole number finds no block
async function findBlockFromForm(formData: FormData) {
	const id = Number(formData.get('id'));

	return Number.isInteger(id) ? prisma.numbersBlock.findUnique({ where: { id } }) : null;
}

// The list only needs to tell the blocks apart, so the texts stay on the server
export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);

	const blocks = await listNumbersBlocks();

	return {
		blocks: blocks.map((block) => ({
			id: block.id,
			preview: numbersBlockPreview(block),
			hasChart: Boolean(block.chartUrl)
		}))
	};
};

export const actions: Actions = {
	// Swaps the block with its neighbour; only the two orders change, the other blocks keep theirs
	moveBlock: async ({ request, locals }) => {
		requireAdmin(locals);

		const formData = await request.formData();
		const block = await findBlockFromForm(formData);
		if (!block) return fail(404, { blockMessage: 'Blok sa nenašiel.' });

		const direction = formData.get('direction');
		if (direction !== 'up' && direction !== 'down') {
			return fail(400, { blockMessage: 'Neplatný smer posunu.' });
		}

		await prisma.$transaction(async (tx) => {
			// Read inside the transaction, so a move made at the same time cannot be lost
			const blocks = await tx.numbersBlock.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
			const index = blocks.findIndex((item) => item.id === block.id);
			const target = index + (direction === 'up' ? -1 : 1);
			if (index < 0 || target < 0 || target >= blocks.length) return;

			await tx.numbersBlock.update({
				where: { id: block.id },
				data: { order: blocks[target].order }
			});
			await tx.numbersBlock.update({
				where: { id: blocks[target].id },
				data: { order: blocks[index].order }
			});
		});
	},

	// Images of the block's text are left to the sweep
	deleteBlock: async ({ request, locals }) => {
		requireAdmin(locals);

		const block = await findBlockFromForm(await request.formData());
		if (!block) return fail(404, { blockMessage: 'Blok sa nenašiel.' });

		await prisma.numbersBlock.delete({ where: { id: block.id } });
		await sweepUnusedUploads();
	}
};
