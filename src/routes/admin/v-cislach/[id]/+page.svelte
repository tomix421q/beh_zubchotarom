<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import Field from '#lib/components/atoms/Field.svelte';
	import SaveButton from '#lib/components/atoms/SaveButton.svelte';
	import RichTextEditor from '#lib/components/molecules/RichTextEditor.svelte';
	import { saveStatus } from '#lib/utils/front/saveStatus.svelte.js';
	import { SITE_NAME } from '../../../../lib/constants';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const save = saveStatus();

	const heading = $derived(data.block ? 'Upraviť blok' : 'Nový blok');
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
				Blok len s textom poslúži ako úvod alebo predel medzi grafmi; môžete doň vložiť aj obrázok.
			</p>
		</div>

		<form method="POST" action="?/saveBlock" use:enhance={save.submit} class="flex flex-col gap-4">
			<Field label="Názov (nepovinné)">
				<input
					name="title"
					type="text"
					value={data.block?.title ?? ''}
					placeholder="Napríklad Počet bežcov podľa ročníkov"
					class="inputNormalize"
				/>
			</Field>

			<RichTextEditor name="html" value={data.block?.html ?? ''} />

			{#if form?.blockMessage}
				<p class="text-sm text-destructive" role="alert">{form.blockMessage}</p>
			{/if}

			<div class="flex justify-end">
				<SaveButton status={save.status} label={data.block ? 'Uložiť' : 'Pridať blok'} />
			</div>
		</form>
	</section>
</div>
