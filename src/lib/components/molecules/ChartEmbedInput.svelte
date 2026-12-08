<script lang="ts">
	import { untrack } from 'svelte';
	import ChartEmbed from '#lib/components/atoms/ChartEmbed.svelte';
	import Field from '#lib/components/atoms/Field.svelte';
	import {
		CHART_EMBED_ERROR,
		CHART_HEIGHTS,
		parseChartEmbedUrl,
		parseChartHeight
	} from '#lib/utils/chartEmbed.js';

	let {
		name,
		heightName,
		value = '',
		height: heightValue = ''
	}: { name: string; heightName: string; value?: string; height?: string } = $props();

	let text = $state(untrack(() => value));
	let height = $state(untrack(() => parseChartHeight(heightValue)));
	const url = $derived(parseChartEmbedUrl(text));
</script>

<div class="flex flex-col gap-3">
	<!-- A successful save resets the form. defaultValue follows what is entered, so the reset keeps the
	 saved chart and height instead of emptying the field or jumping to the first height -->
	<div class="grid gap-4 sm:grid-cols-[1fr_auto]">
		<Field label="Kód alebo odkaz grafu (nepovinné)">
			<textarea
				{name}
				bind:value={text}
				defaultValue={text}
				rows="3"
				placeholder="Vložte kód na vloženie grafu (embed) z Datawrapper, Flourish, Looker Studio alebo Google Sheets, alebo len jeho adresu"
				class="inputNormalize h-auto"></textarea>
		</Field>

		<Field label="Výška grafu">
			<select name={heightName} bind:value={height} defaultValue={height} class="inputNormalize">
				{#each CHART_HEIGHTS as option (option.value)}
					<option value={option.value}>{option.label} ({option.px} px)</option>
				{/each}
			</select>
		</Field>
	</div>

	{#if url}
		<ChartEmbed {url} title="Náhľad grafu" {height} />
	{:else if text.trim()}
		<p class="text-sm text-destructive" role="alert">{CHART_EMBED_ERROR}</p>
	{:else}
		<p class="text-sm text-muted-foreground">Nepovinné. Bez grafu sa zobrazí len text.</p>
	{/if}

	<p class="text-sm text-foreground/80">
		Tip: ak služba ponúka tmavú alebo priehľadnú tému, zvoľte ju. Web je tmavý a biely graf by na
		ňom príliš svietil.
	</p>
</div>
