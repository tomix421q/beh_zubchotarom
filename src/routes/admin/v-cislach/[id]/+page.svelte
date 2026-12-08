<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import Field from '#lib/components/atoms/Field.svelte';
	import SaveButton from '#lib/components/atoms/SaveButton.svelte';
	import ChartEmbedInput from '#lib/components/molecules/ChartEmbedInput.svelte';
	import RichTextEditor from '#lib/components/molecules/RichTextEditor.svelte';
	import { saveStatus } from '#lib/utils/front/saveStatus.svelte.js';
	import { SITE_NAME } from '../../../../lib/constants';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const save = saveStatus();

	const heading = $derived(data.block ? 'Upraviť blok' : 'Nový blok');

	// After a refused save the form shows what was entered, not what is stored
	const values = $derived(form?.values);

	// The free chart services the chart field accepts, with where to find the embed code in each
	const CHART_GUIDES = [
		{
			name: 'Datawrapper',
			href: 'https://www.datawrapper.de/',
			steps: [
				'Dokončite graf a v poslednom kroku editora kliknite na modré tlačidlo Publish.',
				'Ako typ kódu vyberte „Responsive iframe“ alebo „Iframe“, nie predvolené „Embed with script“, a kód skopírujte.',
				'Po neskorších úpravách grafu kliknite na Republish. Tmavý vzhľad: na koniec adresy grafu v kóde doplňte ?dark=true.'
			]
		},
		{
			name: 'Flourish',
			href: 'https://flourish.studio/',
			steps: [
				'Vpravo hore kliknite na Export & publish a potom na Publish to share and embed.',
				'Skopírujte ponúknutý kód na vloženie (funguje predvolený kód aj kód iframe).',
				'Priehľadné pozadie: v nastaveniach Layout vypnite Background color.'
			]
		},
		{
			name: 'Looker Studio',
			href: 'https://lookerstudio.google.com/',
			steps: [
				'V úprave prehľadu zvoľte File → Embed report, zaškrtnite Enable embedding, nechajte Embed Code a kliknite na Copy to clipboard. Obyčajný odkaz na zdieľanie nefunguje.',
				'Cez Share nastavte prehľad ako verejný alebo „ktokoľvek s odkazom môže zobraziť“, inak návštevníci uvidia prihlásenie do Google.',
				'Farby pozadia nastavíte v Theme and layout → Customize.'
			]
		},
		{
			name: 'Google Sheets',
			href: 'https://sheets.google.com/',
			steps: [
				'Kliknite na graf, vpravo hore na tri bodky a zvoľte Publish chart.',
				'Vyberte Embed (ak je na výber, aj Interactive), kliknite na Publish a skopírujte kód.',
				'Priehľadné pozadie môžete skúsiť v úprave grafu: Customize → Chart style → Background color: None.'
			]
		}
	];
</script>

<svelte:head>
	<title>{heading} · V číslach · Administrácia · {SITE_NAME}</title>
</svelte:head>

<div class="flex flex-col gap-6">
	<a href={resolve('/admin/v-cislach')} class="text-sm text-muted-foreground hover:text-foreground">
		← Späť na V číslach
	</a>

	<div class="flex flex-wrap items-center justify-between gap-3">
		<h1 class="text-2xl font-bold">{heading}</h1>
		<a
			href={resolve('/v-cislach')}
			target="_blank"
			rel="noopener noreferrer"
			class="text-sm underline underline-offset-4 hover:text-foreground"
		>
			Zobraziť na webe
		</a>
	</div>

	<section class="glassCard flex flex-col gap-4 p-6">
		<div>
			<h2 class="text-lg font-semibold">Blok stránky V číslach</h2>
			<p class="text-sm text-muted-foreground">
				Každý blok je na webe vo vlastnej karte. Názov je nepovinný a zobrazí sa ako nadpis karty.
				Pod text môžete vložiť graf; blok musí mať aspoň text alebo graf. Blok len s textom poslúži
				ako úvod alebo predel medzi grafmi; môžete doň vložiť aj obrázok.
			</p>
		</div>

		<form method="POST" action="?/saveBlock" use:enhance={save.submit} class="flex flex-col gap-4">
			<Field label="Názov (nepovinné)">
				<input
					name="title"
					type="text"
					value={values?.title ?? data.block?.title ?? ''}
					placeholder="Napríklad Počet bežcov podľa ročníkov"
					class="inputNormalize"
				/>
			</Field>

			<RichTextEditor name="html" value={values?.html ?? data.block?.html ?? ''} />

			<ChartEmbedInput
				name="chart"
				heightName="chartHeight"
				value={values?.chart ?? data.block?.chartUrl ?? ''}
				height={values?.chartHeight ?? data.block?.chartHeight}
			/>

			<!-- A native disclosure: it opens with a tap or the keyboard and needs no script -->
			<details id="ako-pridat-graf" class="glassTile p-4">
				<summary
					class="cursor-pointer rounded-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
				>
					Ako pridať graf
				</summary>

				<div class="prose prose-sm mt-3 max-w-none break-words text-foreground prose-invert">
					<ol>
						<li>Vytvorte graf v jednej zo služieb nižšie, všetky majú bezplatnú verziu.</li>
						<li>Graf zverejnite (Publish).</li>
						<li>Skopírujte kód na vloženie (embed) alebo odkaz na graf.</li>
						<li>Vložte ho do poľa „Kód alebo odkaz grafu“, vyberte výšku a uložte.</li>
					</ol>
					<p>
						Graf musí byť verejný, inak ho návštevníci webu neuvidia. Ak služba ponúka tmavú alebo
						priehľadnú tému, zvoľte ju. Názvy tlačidiel sú z anglického rozhrania služieb.
					</p>

					{#each CHART_GUIDES as guide (guide.name)}
						<h3>
							<!-- The chart services are other sites, not routes of this app -->
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a href={guide.href} target="_blank" rel="noopener">{guide.name}</a>
						</h3>
						<ol>
							{#each guide.steps as step (step)}
								<li>{step}</li>
							{/each}
						</ol>
					{/each}
				</div>
			</details>

			{#if form?.blockMessage}
				<p class="text-sm text-destructive" role="alert">{form.blockMessage}</p>
			{/if}

			<div class="flex justify-end">
				<SaveButton status={save.status} label={data.block ? 'Uložiť' : 'Pridať blok'} />
			</div>
		</form>
	</section>
</div>
