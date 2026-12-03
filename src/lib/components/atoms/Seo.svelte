<script lang="ts">
	import { page } from '$app/state';
	import { SITE_NAME } from '../../constants';
	import { serializeJsonLd } from '../../utils/seo';
	import { SITE_URL } from '../../utils/siteUrl';

	// title is the full page title; image is a path or URL, by default the site background
	let {
		title,
		description,
		image,
		jsonLd
	}: {
		title: string;
		description: string;
		image?: string;
		jsonLd?: Record<string, unknown>;
	} = $props();

	// Query strings never change the content, so the canonical address is the path alone,
	// always on SITE_URL whatever host or protocol the request came in on
	const canonicalUrl = $derived(new URL(page.url.pathname, SITE_URL).href);
	const imageUrl = $derived(
		new URL(image ?? page.data.backgroundImageUrl ?? '/bg.jpg', SITE_URL).href
	);
	// Built as a string, because a literal closing script tag would end this component's own script
	const jsonLdTag = $derived(
		jsonLd ? `<script type="application/ld+json">${serializeJsonLd(jsonLd)}</` + 'script>' : ''
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonicalUrl} />

	<!-- Open Graph: the preview shown when the link is shared on Facebook, WhatsApp or Messenger -->
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="sk_SK" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={imageUrl} />
	<meta name="twitter:card" content="summary_large_image" />

	{#if jsonLdTag}
		<!-- serializeJsonLd escapes "<", so the data cannot break out of the script tag -->
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html jsonLdTag}
	{/if}
</svelte:head>
