import { error } from '@sveltejs/kit';
import { prisma } from './db';

// The id is the tie-break, so the order of blocks stays the same between loads
export function listNumbersBlocks() {
	return prisma.numbersBlock.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] });
}

// The id comes from the address, so anything that is not a whole number is a missing page
export async function findNumbersBlockById(idParam: string) {
	const id = Number(idParam);
	const block = Number.isInteger(id)
		? await prisma.numbersBlock.findUnique({ where: { id } })
		: null;

	if (!block) error(404, 'Blok sa nenašiel.');

	return block;
}
