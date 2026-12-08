<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import ConfirmDeleteButton from '#lib/components/atoms/ConfirmDeleteButton.svelte';
	import Field from '#lib/components/atoms/Field.svelte';
	import SaveButton from '#lib/components/atoms/SaveButton.svelte';
	import MapEmbedInput from '#lib/components/molecules/MapEmbedInput.svelte';
	import RichTextEditor from '#lib/components/molecules/RichTextEditor.svelte';
	import { saveStatus } from '#lib/utils/front/saveStatus.svelte.js';
	import { SITE_NAME } from '../../../../lib/constants';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// One tracker per form, so only the button that was pressed confirms the save
	const courseSave = saveStatus();
	const gpxFileSave = saveStatus();
	const gpxLinkSave = saveStatus();
</script>

<svelte:head>
	<title>{data.course.name} · Trasy · Administrácia · {SITE_NAME}</title>
</svelte:head>

<div class="flex flex-col gap-6">
	<a href={resolve('/admin/trasy')} class="text-sm text-muted-foreground hover:text-foreground">
		← Späť na trasy
	</a>

	<div class="flex flex-wrap items-center justify-between gap-3">
		<h1 class="text-2xl font-bold">{data.course.name}</h1>
		<a
			href={resolve('/trasy/[id]', { id: String(data.course.id) })}
			target="_blank"
			rel="noopener noreferrer"
			class="text-sm underline underline-offset-4 hover:text-foreground"
		>
			Zobraziť na webe
		</a>
	</div>

	<section class="glassCard flex flex-col gap-4 p-6">
		<div>
			<h2 class="text-lg font-semibold">Karta a stránka trasy</h2>
			<p class="text-sm text-muted-foreground">
				Názov a krátky popis sú na karte v zozname trás, mapa je na karte ako náhľad. Text sa
				zobrazí pod mapou na stránke trasy; môžete doň vložiť aj obrázok (napríklad výškový profil).
			</p>
		</div>

		<form
			method="POST"
			action="?/saveCourse"
			use:enhance={courseSave.submit}
			class="flex flex-col gap-4"
		>
			<div class="grid gap-4 sm:grid-cols-2">
				<Field label="Názov">
					<input
						name="name"
						type="text"
						required
						value={data.course.name}
						placeholder="Napríklad Dospelí 10 km"
						class="inputNormalize"
					/>
				</Field>

				<Field label="Krátky popis (nepovinné)">
					<input
						name="description"
						type="text"
						value={data.course.description ?? ''}
						placeholder="Napríklad Kategórie muži a ženy, 10 km, 250 m prevýšenie"
						class="inputNormalize"
					/>
				</Field>
			</div>

			<MapEmbedInput name="map" value={data.course.mapUrl ?? ''} />

			<RichTextEditor name="html" value={data.course.html ?? ''} />

			{#if form?.courseMessage}
				<p class="text-sm text-destructive" role="alert">{form.courseMessage}</p>
			{/if}

			<div class="flex justify-end">
				<SaveButton status={courseSave.status} />
			</div>
		</form>
	</section>

	<section class="glassCard flex flex-col gap-4 p-6">
		<div>
			<h2 class="text-lg font-semibold">Súbor GPX na stiahnutie</h2>
			<p class="text-sm text-muted-foreground">
				Nahrajte súbor (GPX do 5 MB), alebo vložte odkaz; nový súbor nahradí pôvodný. Súbor na
				serveri sa sťahuje najlepšie; odkaz na Google Disk otvorí náhľad namiesto stiahnutia.
			</p>
		</div>

		{#if form?.gpxMessage}
			<p class="text-sm text-destructive" role="alert">{form.gpxMessage}</p>
		{/if}

		{#if data.course.gpxUrl}
			<form method="POST" action="?/deleteGpx" use:enhance class="flex items-center gap-4">
				<!-- An uploaded file is a path on this site; a link goes to another site -->
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<a
					href={data.course.gpxUrl}
					download
					class="min-w-0 truncate text-sm underline underline-offset-4 hover:text-foreground"
				>
					{data.course.gpxUrl.startsWith('/uploads/') ? 'Nahratý súbor GPX' : data.course.gpxUrl}
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->

				<ConfirmDeleteButton size="sm" label="Odstrániť" title="Odstrániť súbor GPX?" />
			</form>
		{:else}
			<p class="text-muted-foreground">Trasa zatiaľ nemá súbor GPX.</p>
		{/if}

		<form
			method="POST"
			action="?/uploadGpx"
			enctype="multipart/form-data"
			use:enhance={gpxFileSave.submit}
			class="flex flex-wrap items-end gap-4"
		>
			<Field label="Nahrať súbor GPX">
				<input
					name="file"
					type="file"
					accept=".gpx,application/gpx+xml,application/xml,text/xml"
					required
					class="fileInputNormalize"
				/>
			</Field>

			<SaveButton status={gpxFileSave.status} label="Nahrať súbor" size="sm" />
		</form>

		<form
			method="POST"
			action="?/saveGpxLink"
			use:enhance={gpxLinkSave.submit}
			class="flex flex-wrap items-end gap-4"
		>
			<Field label="Alebo odkaz na súbor">
				<input name="link" type="url" required placeholder="https://..." class="inputNormalize" />
			</Field>

			<SaveButton status={gpxLinkSave.status} label="Uložiť odkaz" size="sm" />
		</form>
	</section>
</div>
