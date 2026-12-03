<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { House } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { SITE_NAME } from '../lib/constants';

	const isNotFound = $derived(page.status === 404);
	const heading = $derived(isNotFound ? 'Stránka sa nenašla' : 'Niečo sa pokazilo');
	// Our own 404s carry a Slovak message (e.g. a missing edition); SvelteKit's default one is English
	const message = $derived(
		isNotFound
			? page.error?.message && page.error.message !== 'Not Found'
				? page.error.message
				: 'Adresa, ktorú hľadáte, neexistuje alebo bola presunutá.'
			: 'Skúste to prosím o chvíľu znova.'
	);
</script>

<svelte:head>
	<title>{heading} · {SITE_NAME}</title>
	<!-- An error page must never end up in search results in place of real content -->
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="glassCard flex flex-col items-center gap-6 px-6 py-12 text-center sm:py-20">
	<p class="eyebrowNormalize">Chyba {page.status}</p>
	<h1 class="font-heading text-4xl font-bold text-foreground sm:text-5xl">{heading}</h1>
	<p class="max-w-md text-foreground/80">{message}</p>
	<Button href={resolve('/')} size="lg" class="h-11 px-6 text-base">
		<House data-icon="inline-start" class="size-5" />
		Späť na úvod
	</Button>
</section>
