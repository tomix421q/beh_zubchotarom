<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowRight, Route } from '@lucide/svelte';
	import MapEmbed from '#lib/components/atoms/MapEmbed.svelte';
	import Seo from '#lib/components/atoms/Seo.svelte';
	import { SITE_NAME } from '../../lib/constants';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const isEmpty = $derived(!data.routesHtml && data.courses.length === 0);
</script>

<Seo
	title="Trasy · {SITE_NAME}"
	description="Trasy bežeckých pretekov {SITE_NAME} – mapa, popis a GPX súbor pre každú kategóriu."
/>

<section class="glassCard flex flex-col gap-6 p-6">
	<h1 class="font-heading text-3xl font-bold text-foreground">Trasy</h1>

	{#if isEmpty}
		<p class="text-muted-foreground">Trasy budú zverejnené čoskoro.</p>
	{/if}

	{#if data.routesHtml}
		<!-- routesHtml is sanitized on the server before it reaches the page -->
		<div class="prose max-w-none text-foreground prose-invert">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html data.routesHtml}
		</div>
	{/if}

	{#if data.courses.length}
		<ul class="grid gap-4 sm:grid-cols-2">
			{#each data.courses as course (course.id)}
				<li>
					<a
						href={resolve('/trasy/[id]', { id: String(course.id) })}
						class="glassTileLink flex h-full flex-col overflow-hidden focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
					>
						{#if course.mapUrl}
							<MapEmbed
								url={course.mapUrl}
								title="Náhľad mapy trasy {course.name}"
								preview
								class="rounded-none border-0 border-b"
							/>
						{:else}
							<div
								class="flex aspect-video w-full items-center justify-center border-b border-border"
							>
								<Route class="size-10 text-muted-foreground" aria-hidden="true" />
							</div>
						{/if}

						<div class="flex flex-1 flex-col gap-2 p-4">
							<h2 class="font-heading text-xl font-semibold text-foreground">{course.name}</h2>
							{#if course.description}
								<p class="text-foreground/80">{course.description}</p>
							{/if}
							<span class="mt-auto flex items-center gap-1 pt-2 text-sm text-foreground/80">
								Mapa, popis a GPX
								<ArrowRight class="size-4" aria-hidden="true" />
							</span>
						</div>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>
