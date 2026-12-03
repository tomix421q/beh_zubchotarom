<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Seo from '#lib/components/atoms/Seo.svelte';
	import { FIRST_EDITION_YEAR, SITE_NAME } from '../../lib/constants';
	import { formatEventDate, getEventStatus } from '../../lib/utils/dateUtils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Fixed at load; the archive does not need a ticking clock
	const now = new Date();
</script>

<Seo
	title="Všetky ročníky · {SITE_NAME}"
	description="Archív všetkých ročníkov bežeckých pretekov {SITE_NAME} od roku {FIRST_EDITION_YEAR} – výsledky, štatistiky a fotogalérie."
/>

<section class="glassCard flex flex-col gap-6 p-6 sm:p-8">
	<h1 class="text-3xl font-bold text-foreground sm:text-4xl">Všetky ročníky</h1>
	{#if data.editions.length === 0}
		<p class="text-muted-foreground">Zatiaľ nie sú zverejnené žiadne ročníky.</p>
	{:else}
		<ul class="grid gap-4 sm:grid-cols-2">
			{#each data.editions as edition (edition.id)}
				{@const status = getEventStatus(edition.eventDate, now)}
				<li>
					<a
						href={resolve('/rocnik/[year]', { year: String(edition.year) })}
						class="glassTileLink flex h-full flex-col gap-3 p-5"
					>
						<div class="flex items-center justify-between gap-3">
							<span class="eyebrowNormalize">{edition.editionNumber}. ročník</span>
							<!-- An edition that has not happened yet gets a green badge, so visitors spot it at once -->
							<span
								class="rounded-full px-2.5 py-0.5 text-xs font-semibold {status === 'past'
									? 'bg-muted text-muted-foreground'
									: 'bg-primary text-primary-foreground'}"
							>
								{status === 'past' ? 'Už sa konal' : status === 'today' ? 'Dnes' : 'Pripravujeme'}
							</span>
						</div>
						<p class="font-heading text-2xl font-bold text-foreground">
							{SITE_NAME}
							{edition.year}
						</p>
						<p class="text-muted-foreground">{formatEventDate(edition.eventDate)}</p>
						<span
							class="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-primary"
						>
							Zobraziť ročník <ArrowRight class="size-4" />
						</span>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>
