import { listNumbersBlocks } from '../../lib/server/numbersBlocks';
import { sanitizeInfoHtml } from '../../lib/server/sanitizeInfoHtml';
import type { PageServerLoad } from './$types';

// The blocks are one list for the whole site, not tied to an edition.
// The text is sanitized again on the way out, like the other editor texts
export const load: PageServerLoad = async () => {
	const blocks = await listNumbersBlocks();

	return {
		blocks: blocks.map(({ id, title, html }) => ({
			id,
			title,
			html: html ? sanitizeInfoHtml(html) : null
		}))
	};
};
