import { listNumbersBlocks } from '../../lib/server/numbersBlocks';
import { sanitizeInfoHtml } from '../../lib/server/sanitizeInfoHtml';
import { parseChartEmbedUrl, parseChartHeight } from '../../lib/utils/chartEmbed';
import type { PageServerLoad } from './$types';

// The blocks are one list for the whole site, not tied to an edition.
// The text is sanitized again on the way out, like the other editor texts,
// and the chart address is checked again, so only an allowed chart service is ever framed
export const load: PageServerLoad = async () => {
	const blocks = await listNumbersBlocks();

	return {
		blocks: blocks.map(({ id, title, html, chartUrl, chartHeight }) => ({
			id,
			title,
			html: html ? sanitizeInfoHtml(html) : null,
			chartUrl: chartUrl ? parseChartEmbedUrl(chartUrl) : null,
			chartHeight: parseChartHeight(chartHeight)
		}))
	};
};
