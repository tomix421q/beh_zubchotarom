<script lang="ts">
	import Seo from '#lib/components/atoms/Seo.svelte';
	import { SITE_NAME } from '../../lib/constants';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const raceName = $derived(data.edition ? `${SITE_NAME} ${data.edition.year}` : SITE_NAME);
</script>

<Seo
	title="Registrácia · {SITE_NAME}"
	description="Registrácia na bežecké preteky {raceName}: ako sa prihlásiť a čo treba vedieť pred štartom."
/>

<section class="glassCard flex flex-col gap-6 p-6">
	<h1 class="text-3xl font-bold text-foreground">Registrácia</h1>
	{#if data.edition?.registrationHtml}
		<!-- registrationHtml is sanitized on the server before it reaches the page -->
		<div class="prose max-w-none text-foreground prose-invert">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html data.edition.registrationHtml}
		</div>
	{:else}
		<p class="text-muted-foreground">Informácie o registrácii budú zverejnené čoskoro.</p>
	{/if}
</section>
