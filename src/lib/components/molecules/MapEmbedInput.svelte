<script lang="ts">
	import { untrack } from 'svelte';
	import Field from '#lib/components/atoms/Field.svelte';
	import MapEmbed from '#lib/components/atoms/MapEmbed.svelte';
	import { parseMapEmbedUrl } from '#lib/utils/mapEmbed.js';

	let {
		name,
		value = '',
		label = 'Mapa (Mapy.cz alebo Google Maps)'
	}: { name: string; value?: string; label?: string } = $props();

	let text = $state(untrack(() => value));
	const url = $derived(parseMapEmbedUrl(text));
</script>

<div class="flex flex-col gap-3">
	<Field {label}>
		<!-- A successful save resets the form; defaultValue follows what is entered, so the reset keeps
		 the saved map instead of emptying the field and deleting the map on the next save -->
		<textarea
			{name}
			bind:value={text}
			defaultValue={text}
			rows="3"
			placeholder="Vložte kód na vloženie mapy (Zdieľať → Vložiť mapu) z Mapy.cz alebo Google Maps, alebo len adresu z src"
			class="inputNormalize h-auto"></textarea>
	</Field>

	{#if url}
		<MapEmbed {url} title="Náhľad mapy" />
	{:else if text.trim()}
		<p class="text-sm text-destructive" role="alert">
			Toto nie je kód na vloženie mapy z Mapy.cz alebo Google Maps. Použite Zdieľať → Vložiť mapu a
			skopírujte celý kód.
		</p>
	{:else}
		<p class="text-sm text-muted-foreground">Nepovinné. Bez mapy sa zobrazí len text.</p>
	{/if}
</div>
