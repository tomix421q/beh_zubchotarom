import { readInfoHtml } from './sanitizeInfoHtml';

export type NumbersBlockInput = { title: string | null; html: string | null };

// Reads the block form of /admin/v-cislach/[id]. The text is sanitized on the way in,
// so the stored text is already safe for the public page. A block needs a text or a chart;
// charts come later, so for now the text is required
export function readNumbersBlockForm(
	formData: FormData
): { block: NumbersBlockInput } | { message: string } {
	const title = String(formData.get('title') ?? '').trim() || null;
	const html = readInfoHtml(formData, 'html');

	if (!html) return { message: 'Blok musí mať text alebo graf.' };

	return { block: { title, html } };
}
