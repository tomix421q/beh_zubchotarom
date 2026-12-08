type BlockSummary = { title: string | null; html: string | null };

// The address /admin/v-cislach/novy opens the empty form of a new block
export const NEW_NUMBERS_BLOCK_ID = 'novy';

const PREVIEW_LENGTH = 80;

// Tags that end a line of text; the words on both sides must not run together
const BLOCK_TAG = /<\/?(p|h[1-6]|li|ul|ol|br|table|thead|tbody|tr|th|td)\b[^>]*>/gi;

// The stored text is sanitized HTML, so only the entities sanitize-html writes need decoding
const ENTITIES: Record<string, string> = {
	'&amp;': '&',
	'&lt;': '<',
	'&gt;': '>',
	'&quot;': '"',
	'&#39;': "'",
	'&nbsp;': ' '
};

function toPlainText(html: string): string {
	return html
		.replace(BLOCK_TAG, ' ')
		.replace(/<[^>]*>/g, '')
		.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity])
		.replace(/\s+/g, ' ')
		.trim();
}

const UNTITLED_PREVIEW = 'Graf bez názvu';

// The admin list shows which block is which: its title, or else the start of its text.
// A block needs a text or a chart, so one with neither a title nor words is a chart
export function numbersBlockPreview(block: BlockSummary): string {
	if (block.title) return block.title;

	const text = toPlainText(block.html ?? '');
	if (!text) return UNTITLED_PREVIEW;

	return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH).trimEnd()}…` : text;
}
