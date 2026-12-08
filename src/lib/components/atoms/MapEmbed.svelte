<script lang="ts">
	import { cn } from '#lib/utils/ui.js';

	// url must come from parseMapEmbedUrl, so only an allowed map service is ever framed.
	// A preview sits inside a link (e.g. a route card): it takes no clicks, focus or screen reader
	// attention, so the whole card stays one link instead of a map you get stuck panning
	let {
		url,
		title,
		preview = false,
		class: className
	}: { url: string; title: string; preview?: boolean; class?: string } = $props();
</script>

<iframe
	src={url}
	{title}
	loading="lazy"
	referrerpolicy="no-referrer-when-downgrade"
	sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
	allowfullscreen={!preview}
	inert={preview}
	class={cn(
		'aspect-video w-full rounded-xl border border-border',
		preview && 'pointer-events-none',
		className
	)}
></iframe>
