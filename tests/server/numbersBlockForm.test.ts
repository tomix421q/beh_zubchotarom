import { describe, expect, it } from 'vitest';
import { readNumbersBlockForm } from '#lib/server/numbersBlockForm';

function form(fields: Record<string, string>): FormData {
	const formData = new FormData();
	for (const [name, value] of Object.entries(fields)) formData.set(name, value);

	return formData;
}

describe('readNumbersBlockForm', () => {
	it('reads the title and the text of a block', () => {
		expect(readNumbersBlockForm(form({ title: ' Účasť ', html: '<p>Rástla</p>' }))).toEqual({
			block: { title: 'Účasť', html: '<p>Rástla</p>' }
		});
	});

	it('stores an empty title as no title and keeps only safe formatting', () => {
		expect(
			readNumbersBlockForm(form({ title: '  ', html: '<p>Úvod</p><script>alert(1)</script>' }))
		).toEqual({ block: { title: null, html: '<p>Úvod</p>' } });
	});

	it('refuses a block without a text, even with a title', () => {
		const message = 'Blok musí mať text alebo graf.';

		expect(readNumbersBlockForm(form({ title: 'Účasť', html: '<p></p>' }))).toEqual({ message });
		expect(readNumbersBlockForm(form({}))).toEqual({ message });
	});
});
