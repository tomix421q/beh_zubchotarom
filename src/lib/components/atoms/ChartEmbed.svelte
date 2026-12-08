<script lang="ts">
	import { chartHeightPx } from '#lib/utils/chartEmbed.js';

	// url must come from parseChartEmbedUrl, so only an allowed chart service is ever framed.
	// The height is one of the fixed chart heights; the services' own resize scripts are never loaded
	let { url, title, height }: { url: string; title: string; height: string } = $props();
</script>

<iframe
	src={url}
	{title}
	loading="lazy"
	referrerpolicy="no-referrer-when-downgrade"
	sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-storage-access-by-user-activation"
	allowfullscreen
	style:height="{chartHeightPx(height)}px"
	class="block w-full rounded-xl border border-border"
></iframe>
