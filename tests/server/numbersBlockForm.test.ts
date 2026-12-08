import { describe, expect, it } from 'vitest';
import { readNumbersBlockForm } from '#lib/server/numbersBlockForm';
import { CHART_EMBED_ERROR } from '#lib/utils/chartEmbed';

function form(fields: Record<string, string>): FormData {
	const formData = new FormData();
	for (const [name, value] of Object.entries(fields)) formData.set(name, value);

	return formData;
}

const DATAWRAPPER_CODE =
	'<iframe title="Účasť" src="https://datawrapper.dwcdn.net/t4fiQ/3/" height="578"></iframe>' +
	'<script type="text/javascript">!function(){}();</script>';

describe('readNumbersBlockForm', () => {
	it('reads the title and the text of a block without a chart', () => {
		expect(readNumbersBlockForm(form({ title: ' Účasť ', html: '<p>Rástla</p>' }))).toEqual({
			block: { title: 'Účasť', html: '<p>Rástla</p>', chartUrl: null, chartHeight: 'medium' }
		});
	});

	it('stores an empty title as no title and keeps only safe formatting', () => {
		expect(
			readNumbersBlockForm(form({ title: '  ', html: '<p>Úvod</p><script>alert(1)</script>' }))
		).toEqual({
			block: { title: null, html: '<p>Úvod</p>', chartUrl: null, chartHeight: 'medium' }
		});
	});

	it('keeps only the address of a pasted chart code and the chosen height', () => {
		expect(
			readNumbersBlockForm(
				form({
					title: 'Účasť',
					html: '<p>Rástla</p>',
					chart: DATAWRAPPER_CODE,
					chartHeight: 'high'
				})
			)
		).toEqual({
			block: {
				title: 'Účasť',
				html: '<p>Rástla</p>',
				chartUrl: 'https://datawrapper.dwcdn.net/t4fiQ/3/',
				chartHeight: 'high'
			}
		});
	});

	it('saves a block with only a chart, without a title or a text', () => {
		expect(readNumbersBlockForm(form({ chart: DATAWRAPPER_CODE }))).toEqual({
			block: {
				title: null,
				html: null,
				chartUrl: 'https://datawrapper.dwcdn.net/t4fiQ/3/',
				chartHeight: 'medium'
			}
		});
	});

	it('refuses a block without a text and a chart, even with a title, and keeps what was entered', () => {
		const message = 'Blok musí mať text alebo graf.';

		expect(
			readNumbersBlockForm(form({ title: 'Účasť', html: '<p></p>', chartHeight: 'low' }))
		).toEqual({
			message,
			values: { title: 'Účasť', html: '', chart: '', chartHeight: 'low' }
		});
		expect(readNumbersBlockForm(form({}))).toEqual({
			message,
			values: { title: '', html: '', chart: '', chartHeight: 'medium' }
		});
	});

	it('refuses a chart code of another site and keeps what was entered, also the text', () => {
		const chart = '<iframe src="https://evil.example.com/chart"></iframe>';

		expect(
			readNumbersBlockForm(
				form({ title: 'Účasť', html: '<p>Rástla</p>', chart, chartHeight: 'high' })
			)
		).toEqual({
			message: CHART_EMBED_ERROR,
			values: { title: 'Účasť', html: '<p>Rástla</p>', chart, chartHeight: 'high' }
		});
	});

	it('tells to pick the iframe code when Datawrapper script embed is pasted', () => {
		const result = readNumbersBlockForm(
			form({
				chart:
					'<script type="text/javascript" defer src="https://datawrapper.dwcdn.net/t4fiQ/embed.js?v=14"></script>'
			})
		);

		expect(result).toMatchObject({ message: expect.stringContaining('Responsive iframe') });
	});
});
