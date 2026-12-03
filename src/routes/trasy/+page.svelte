<script lang="ts">
	import MapEmbed from '#lib/components/atoms/MapEmbed.svelte';
	import { Download } from '@lucide/svelte';
	import Seo from '#lib/components/atoms/Seo.svelte';
	import { SITE_NAME } from '../../lib/constants';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const isEmpty = $derived(!data.routesHtml && !data.routesMapUrl && data.gpxFiles.length === 0);
</script>

<Seo
	title="Trasy · {SITE_NAME}"
	description="Trasy bežeckých pretekov {SITE_NAME} – mapa trate a GPX súbory na stiahnutie."
/>

<section class="glassCard flex flex-col gap-6 p-6">
	<h1 class="text-3xl font-bold text-foreground">Trasy</h1>

	{#if isEmpty}
		<p class="text-muted-foreground">Trasy budú zverejnené čoskoro.</p>
	{/if}

	{#if data.routesMapUrl}
		<MapEmbed url={data.routesMapUrl} title="Mapa trasy" />
	{/if}

	{#if data.routesHtml}
		<!-- routesHtml is sanitized on the server before it reaches the page -->
		<div class="prose max-w-none text-foreground prose-invert">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html data.routesHtml}
		</div>
	{/if}

	{#if data.gpxFiles.length}
		<div class="flex flex-col gap-3">
			<h2 class="text-xl font-semibold text-foreground">Na stiahnutie</h2>
			<p class="text-sm text-muted-foreground">Súbory GPX do hodiniek alebo navigácie.</p>

			<ul class="grid gap-3 sm:grid-cols-2">
				{#each data.gpxFiles as file (file.id)}
					<li>
						<!-- The address is an uploaded file or an external link, not a page of this site -->
						<!-- eslint-disable svelte/no-navigation-without-resolve -->
						<a
							href={file.url}
							download
							class="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-card/80 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
						>
							<Download class="size-5 shrink-0 text-primary" aria-hidden="true" />
							<span class="min-w-0">
								<span class="block font-semibold text-foreground">{file.name}</span>
								{#if file.description}
									<span class="block text-sm text-muted-foreground">{file.description}</span>
								{/if}
							</span>
						</a>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</section>
