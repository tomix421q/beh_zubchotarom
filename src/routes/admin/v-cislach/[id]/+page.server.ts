import { fail, redirect } from '@sveltejs/kit';
import { requireAdmin } from '../../../../lib/server/auth';
import { prisma } from '../../../../lib/server/db';
import { readNumbersBlockForm } from '../../../../lib/server/numbersBlockForm';
import { findNumbersBlockById } from '../../../../lib/server/numbersBlocks';
import { sweepUnusedUploads } from '../../../../lib/server/uploadCleanup';
import { NEW_NUMBERS_BLOCK_ID } from '../../../../lib/utils/numbersBlock';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	requireAdmin(locals);

	if (params.id === NEW_NUMBERS_BLOCK_ID) return { block: null };

	const { id, title, html, chartUrl, chartHeight } = await findNumbersBlockById(params.id);

	return { block: { id, title, html, chartUrl, chartHeight } };
};

export const actions: Actions = {
	saveBlock: async ({ request, locals, params }) => {
		requireAdmin(locals);

		// Looked up before reading the form, so a deleted block is a missing page, not a validation message
		const existing =
			params.id === NEW_NUMBERS_BLOCK_ID ? null : await findNumbersBlockById(params.id);

		const result = readNumbersBlockForm(await request.formData());
		// The entered values go back with the message, so nothing has to be typed again
		if ('message' in result) {
			return fail(400, { blockMessage: result.message, values: result.values });
		}

		if (existing) {
			await prisma.numbersBlock.update({ where: { id: existing.id }, data: result.block });
			await sweepUnusedUploads();
			return;
		}

		// The new block goes to the end. The max is used instead of a count, so a gap left by a delete is never reused
		await prisma.$transaction(async (tx) => {
			const maxOrder = await tx.numbersBlock.aggregate({ _max: { order: true } });

			await tx.numbersBlock.create({
				data: { ...result.block, order: (maxOrder._max.order ?? -1) + 1 }
			});
		});
		await sweepUnusedUploads();

		redirect(303, '/admin/v-cislach');
	}
};
