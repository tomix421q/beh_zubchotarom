import { describe, expect, it } from 'vitest';
import { numbersBlockPreview } from '#lib/utils/numbersBlock';

describe('numbersBlockPreview', () => {
	it('shows the title when the block has one', () => {
		expect(numbersBlockPreview({ title: 'Účasť podľa rokov', html: '<p>Text</p>' })).toBe(
			'Účasť podľa rokov'
		);
	});

	it('shows the text without its formatting when there is no title', () => {
		expect(
			numbersBlockPreview({
				title: null,
				html: '<h2>Úvod</h2><p>Beh <strong>Zubrohlava</strong> &amp; čísla</p>'
			})
		).toBe('Úvod Beh Zubrohlava & čísla');
	});

	it('cuts a long text to its start', () => {
		const preview = numbersBlockPreview({ title: null, html: `<p>${'slovo '.repeat(40)}</p>` });

		expect(preview.length).toBeLessThanOrEqual(81);
		expect(preview).toMatch(/^slovo slovo .*…$/);
	});

	it('falls back to an untitled chart when there is no title and no words in the text', () => {
		expect(numbersBlockPreview({ title: null, html: null })).toBe('Graf bez názvu');
		expect(
			numbersBlockPreview({
				title: null,
				html: '<p><img src="/uploads/00000000-0000-0000-0000-000000000000.png" alt="" /></p>'
			})
		).toBe('Graf bez názvu');
	});
});
