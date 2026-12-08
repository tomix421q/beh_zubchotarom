<script lang="ts">
	import ChartEmbed from '#lib/components/atoms/ChartEmbed.svelte';
	import Seo from '#lib/components/atoms/Seo.svelte';
	import { SITE_NAME } from '../../lib/constants';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Seo
	title="V číslach · {SITE_NAME}"
	description="Bežecké preteky {SITE_NAME} v číslach – grafy a porovnanie ročníkov."
/>

<div class="flex flex-col gap-6">
	<section class="glassCard flex flex-col gap-4 p-6">
		<h1 class="font-heading text-3xl font-bold text-foreground">V číslach</h1>
		{#if data.blocks.length === 0}
			<p class="text-muted-foreground">Grafy a čísla z pretekov pribudnú čoskoro.</p>
		{/if}
	</section>

	{#each data.blocks as block (block.id)}
		<section class="glassCard flex min-w-0 flex-col gap-4 p-6">
			{#if block.title}
				<h2 class="font-heading text-2xl font-semibold text-foreground">{block.title}</h2>
			{/if}

			{#if block.html}
				<!-- html is sanitized on the server before it reaches the page -->
				<div class="prose max-w-none text-foreground prose-invert">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					{@html block.html}
				</div>
			{/if}

			{#if block.chartUrl}
				<ChartEmbed url={block.chartUrl} title={block.title ?? 'Graf'} height={block.chartHeight} />
			{/if}
		</section>
	{/each}
</div>
