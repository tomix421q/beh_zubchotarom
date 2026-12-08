import { describe, expect, it } from 'vitest';
import {
	CHART_HEIGHTS,
	DEFAULT_CHART_HEIGHT,
	chartHeightPx,
	parseChartEmbedUrl,
	parseChartHeight
} from '#lib/utils/chartEmbed';

describe('chart heights', () => {
	it('offers Nízka 300, Stredná 400 and Vysoká 600 px, with Stredná as the default', () => {
		expect(CHART_HEIGHTS).toEqual([
			{ value: 'low', label: 'Nízka', px: 300 },
			{ value: 'medium', label: 'Stredná', px: 400 },
			{ value: 'high', label: 'Vysoká', px: 600 }
		]);
		expect(DEFAULT_CHART_HEIGHT).toBe('medium');
	});

	it('reads a submitted or stored height and falls back to the default for anything else', () => {
		expect(parseChartHeight('low')).toBe('low');
		expect(parseChartHeight('high')).toBe('high');
		expect(parseChartHeight('600')).toBe('medium');
		expect(parseChartHeight('')).toBe('medium');
		expect(parseChartHeight(null)).toBe('medium');
	});

	it('gives the pixel height of each height', () => {
		expect(chartHeightPx('low')).toBe(300);
		expect(chartHeightPx('medium')).toBe(400);
		expect(chartHeightPx('high')).toBe(600);
	});

	it('shows an unknown stored height at the default height', () => {
		expect(chartHeightPx(parseChartHeight('huge'))).toBe(400);
	});
});

describe('parseChartEmbedUrl', () => {
	it('accepts a bare Datawrapper chart address', () => {
		const url = 'https://datawrapper.dwcdn.net/t4fiQ/3/';

		expect(parseChartEmbedUrl(url)).toBe(url);
	});

	it('keeps only the iframe address of a Datawrapper code and drops its script', () => {
		const code =
			'<iframe title="Účastníci podľa rokov" aria-label="Column Chart" id="datawrapper-chart-t4fiQ" ' +
			'src="https://datawrapper.dwcdn.net/t4fiQ/3/" scrolling="no" frameborder="0" ' +
			'style="width: 0; min-width: 100% !important; border: none;" height="578" data-external="1"></iframe>' +
			'<script type="text/javascript">!function(){"use strict";window.addEventListener("message",' +
			'(function(a){if(void 0!==a.data["datawrapper-height"]){}}))}();\n</script>';

		expect(parseChartEmbedUrl(code)).toBe('https://datawrapper.dwcdn.net/t4fiQ/3/');
	});

	it('rejects the Datawrapper script embed, whole or as its bare script address', () => {
		const code =
			'<script type="text/javascript" defer src="https://datawrapper.dwcdn.net/t4fiQ/embed.js?v=14" charset="utf-8"></script>';

		expect(parseChartEmbedUrl(code)).toBeNull();
		expect(parseChartEmbedUrl('https://datawrapper.dwcdn.net/t4fiQ/embed.js?v=14')).toBeNull();
	});

	it('builds the Flourish embed address from the data-src of its default code', () => {
		const code =
			'<div class="flourish-embed flourish-chart" data-src="visualisation/29601929">' +
			'<script src="https://public.flourish.studio/resources/embed.js"></script>' +
			'<noscript><img src="https://public.flourish.studio/visualisation/29601929/thumbnail" ' +
			'width="100%" alt="chart visualization" /></noscript></div>';

		expect(parseChartEmbedUrl(code)).toBe('https://flo.uri.sh/visualisation/29601929/embed');
	});

	it('builds the Flourish embed address of a story', () => {
		const code =
			'<div class="flourish-embed" data-src="story/1234567"><script src="https://public.flourish.studio/resources/embed.js"></script></div>';

		expect(parseChartEmbedUrl(code)).toBe('https://flo.uri.sh/story/1234567/embed');
	});

	it('turns a Flourish public share link into its embed address', () => {
		expect(parseChartEmbedUrl('https://public.flourish.studio/visualisation/29601929/')).toBe(
			'https://flo.uri.sh/visualisation/29601929/embed'
		);
		expect(parseChartEmbedUrl('https://public.flourish.studio/visualisation/29601929')).toBe(
			'https://flo.uri.sh/visualisation/29601929/embed'
		);
		expect(parseChartEmbedUrl('  https://public.flourish.studio/story/1234567/  ')).toBe(
			'https://flo.uri.sh/story/1234567/embed'
		);
	});

	it('rejects Flourish public links that are not a visualisation or story', () => {
		expect(
			parseChartEmbedUrl('https://public.flourish.studio/resources/made_with_flourish.svg')
		).toBeNull();
		expect(
			parseChartEmbedUrl('https://public.flourish.studio/visualisation/29601929/thumbnail')
		).toBeNull();
		expect(parseChartEmbedUrl('http://public.flourish.studio/visualisation/29601929/')).toBeNull();
		expect(
			parseChartEmbedUrl('https://public.flourish.studio.evil.com/visualisation/29601929/')
		).toBeNull();
	});

	it('takes the iframe address of a Flourish iframe code, not its credit image', () => {
		const code =
			"<iframe src='https://flo.uri.sh/visualisation/15666009/embed' title='Interactive or visual content' " +
			"class='flourish-embed-iframe' frameborder='0' scrolling='no' style='width:100%;height:600px;'></iframe>" +
			"<div><a class='flourish-credit' href='https://public.flourish.studio/visualisation/15666009/'>" +
			"<img alt='Made with Flourish' src='https://public.flourish.studio/resources/made_with_flourish.svg'></a></div>";

		expect(parseChartEmbedUrl(code)).toBe('https://flo.uri.sh/visualisation/15666009/embed');
	});

	it('accepts a Looker Studio embed code, also on its older Data Studio address', () => {
		const code =
			'<iframe width="600" height="450" src="https://lookerstudio.google.com/embed/reporting/' +
			'1se-9ZRSukdgQUiRqYTSjT8nFLTV0v8Uq/page/y5MR" frameborder="0" style="border:0" allowfullscreen ' +
			'sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups"></iframe>';
		const older =
			'https://datastudio.google.com/embed/reporting/1se-9ZRSukdgQUiRqYTSjT8nFLTV0v8Uq/page/y5MR';

		expect(parseChartEmbedUrl(code)).toBe(
			'https://lookerstudio.google.com/embed/reporting/1se-9ZRSukdgQUiRqYTSjT8nFLTV0v8Uq/page/y5MR'
		);
		expect(parseChartEmbedUrl(older)).toBe(older);
	});

	it('accepts a published Google Sheets chart and decodes &amp; in its address', () => {
		const code =
			'<iframe width="600" height="371" seamless frameborder="0" scrolling="no" ' +
			'src="https://docs.google.com/spreadsheets/d/e/2PACX-1vTabc/pubchart?oid=1469576944&amp;format=interactive"></iframe>';

		expect(parseChartEmbedUrl(code)).toBe(
			'https://docs.google.com/spreadsheets/d/e/2PACX-1vTabc/pubchart?oid=1469576944&format=interactive'
		);
	});

	it('rejects other sites, javascript: and plain http addresses', () => {
		expect(
			parseChartEmbedUrl('<iframe src="https://evil.example.com/t4fiQ/3/"></iframe>')
		).toBeNull();
		expect(parseChartEmbedUrl('<iframe src="javascript:alert(1)"></iframe>')).toBeNull();
		expect(parseChartEmbedUrl('javascript:alert(1)')).toBeNull();
		expect(parseChartEmbedUrl('http://datawrapper.dwcdn.net/t4fiQ/3/')).toBeNull();
		expect(
			parseChartEmbedUrl('https://docs.google.com.evil.com/spreadsheets/d/e/x/pubchart')
		).toBeNull();
	});

	it('rejects addresses of allowed services that are not chart embeds', () => {
		expect(parseChartEmbedUrl('https://docs.google.com/document/d/abc/edit')).toBeNull();
		expect(parseChartEmbedUrl('https://docs.google.com/spreadsheets/d/abc/edit')).toBeNull();
		expect(parseChartEmbedUrl('https://lookerstudio.google.com/reporting/abc/page/x')).toBeNull();
		expect(parseChartEmbedUrl('https://flo.uri.sh/other/1/embed')).toBeNull();
	});

	it('rejects a Flourish data-src that is not a visualisation or story id', () => {
		expect(
			parseChartEmbedUrl('<div class="flourish-embed" data-src="visualisation/../../evil"></div>')
		).toBeNull();
		expect(
			parseChartEmbedUrl('<div class="flourish-embed" data-src="template/123"></div>')
		).toBeNull();
	});

	it('rejects empty and garbage input', () => {
		expect(parseChartEmbedUrl('')).toBeNull();
		expect(parseChartEmbedUrl('   ')).toBeNull();
		expect(parseChartEmbedUrl('not a chart')).toBeNull();
		expect(parseChartEmbedUrl('<script>alert(1)</script>')).toBeNull();
	});
});
