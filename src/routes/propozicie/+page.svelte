<script lang="ts">
	import Seo from '#lib/components/atoms/Seo.svelte';
	import { SITE_NAME } from '../../lib/constants';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const raceName = $derived(data.edition ? `${SITE_NAME} ${data.edition.year}` : SITE_NAME);
</script>

<Seo
	title="Propozície · {SITE_NAME}"
	description="Oficiálne propozície bežeckých pretekov {raceName}. Všetko, čo potrebujete vedieť pred štartom."
/>

<section class="glassCard flex flex-col gap-6 p-6">
	<h1 class="text-3xl font-bold text-foreground">Propozície</h1>
	{#if data.edition?.propositionsHtml}
		<!-- propositionsHtml is sanitized on the server before it reaches the page -->
		<div class="prose max-w-none text-foreground prose-invert">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html data.edition.propositionsHtml}
		</div>
	{:else}
		<p class="text-muted-foreground">Propozície budú zverejnené čoskoro.</p>
	{/if}
</section>
