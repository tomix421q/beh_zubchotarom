<script lang="ts">
	import { chartHeightPx, type ChartHeight } from '#lib/utils/chartEmbed.js';

	// url must come from parseChartEmbedUrl, so only an allowed chart service is ever framed.
	// The height is one of the fixed chart heights; the services' own resize scripts are never loaded
	let { url, title, height }: { url: string; title: string; height: ChartHeight } = $props();
</script>

<!-- The sandbox is what the services' own codes ask for (Flourish's embed.js, Looker Studio's code):
 scripts and same-origin for the chart and its data, popups for links in new tabs, downloads and forms
 for the data and image downloads, storage access for Looker Studio. No top navigation: a chart never
 replaces this page -->
<iframe
	src={url}
	{title}
	loading="lazy"
	referrerpolicy="no-referrer-when-downgrade"
	sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads allow-forms allow-storage-access-by-user-activation"
	allowfullscreen
	style:height="{chartHeightPx(height)}px"
	class="block w-full rounded-xl border border-border"
></iframe>
