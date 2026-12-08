import {
	CHART_EMBED_ERROR,
	parseChartEmbedUrl,
	parseChartHeight,
	type ChartHeight
} from '../utils/chartEmbed';
import { readInfoHtml } from './sanitizeInfoHtml';

export type NumbersBlockInput = {
	title: string | null;
	html: string | null;
	chartUrl: string | null;
	chartHeight: ChartHeight;
};

// What the admin entered, sent back with a message so the form keeps it
export type NumbersBlockValues = {
	title: string;
	html: string;
	chart: string;
	chartHeight: ChartHeight;
};

// Reads the block form of /admin/v-cislach/[id]. The text is sanitized on the way in,
// so the stored text is already safe for the public page. Of a pasted chart code only the address is kept;
// an empty chart field removes the chart. A block needs a text or a chart
export function readNumbersBlockForm(
	formData: FormData
): { block: NumbersBlockInput } | { message: string; values: NumbersBlockValues } {
	const titleInput = String(formData.get('title') ?? '').trim();
	const html = readInfoHtml(formData, 'html');
	const chartInput = String(formData.get('chart') ?? '').trim();
	const chartUrl = parseChartEmbedUrl(chartInput);
	const chartHeight = parseChartHeight(formData.get('chartHeight'));

	const values = { title: titleInput, html: html ?? '', chart: chartInput, chartHeight };

	if (chartInput && !chartUrl) return { message: CHART_EMBED_ERROR, values };
	if (!html && !chartUrl) return { message: 'Blok musí mať text alebo graf.', values };

	return { block: { title: titleInput || null, html, chartUrl, chartHeight } };
}
