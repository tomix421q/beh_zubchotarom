<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowLeft, Download } from '@lucide/svelte';
	import MapEmbed from '#lib/components/atoms/MapEmbed.svelte';
	import Seo from '#lib/components/atoms/Seo.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { SITE_NAME } from '../../../lib/constants';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const course = $derived(data.course);
</script>

<Seo
	title="{course.name} · Trasy · {SITE_NAME}"
	description={course.description ??
		`Trasa ${course.name} bežeckých pretekov ${SITE_NAME} – mapa, popis a GPX súbor na stiahnutie.`}
/>

<section class="glassCard flex flex-col gap-6 p-6">
	<div>
		<Button href={resolve('/trasy')} variant="ghost" class="-ml-2.5">
			<ArrowLeft aria-hidden="true" />
			Späť na trasy
		</Button>
	</div>

	<div class="flex flex-col gap-2">
		<p class="eyebrowNormalize">Trasa</p>
		<h1 class="font-heading text-3xl font-bold text-foreground sm:text-4xl">{course.name}</h1>
		{#if course.description}
			<p class="text-lg text-foreground/80">{course.description}</p>
		{/if}
	</div>

	{#if course.mapUrl}
		<MapEmbed url={course.mapUrl} title="Mapa trasy {course.name}" />
	{/if}

	{#if course.html}
		<!-- html is sanitized on the server before it reaches the page -->
		<div class="prose max-w-none text-foreground prose-invert">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html course.html}
		</div>
	{/if}

	{#if course.gpxUrl}
		<div class="glassTile flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="font-heading text-lg font-semibold text-foreground">Na stiahnutie</h2>
				<p class="text-sm text-foreground/80">Súbor GPX do hodiniek alebo navigácie.</p>
			</div>

			<!-- The address is an uploaded file or an external link, not a page of this site -->
			<Button href={course.gpxUrl} download size="lg">
				<Download aria-hidden="true" />
				Stiahnuť GPX
			</Button>
		</div>
	{/if}
</section>
