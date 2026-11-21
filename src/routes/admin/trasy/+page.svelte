<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import ConfirmDeleteButton from '#lib/components/atoms/ConfirmDeleteButton.svelte';
	import Field from '#lib/components/atoms/Field.svelte';
	import SaveButton from '#lib/components/atoms/SaveButton.svelte';
	import MapEmbedInput from '#lib/components/molecules/MapEmbedInput.svelte';
	import RichTextEditor from '#lib/components/molecules/RichTextEditor.svelte';
	import { saveStatus } from '#lib/utils/front/saveStatus.svelte.js';
	import { SITE_NAME } from '../../../lib/constants';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const save = saveStatus();
</script>

<svelte:head>
	<title>Trasy · Administrácia · {SITE_NAME}</title>
</svelte:head>

<div class="flex flex-col gap-6">
	<a href={resolve('/admin')} class="text-sm text-muted-foreground hover:text-foreground">
		← Späť na administráciu
	</a>

	<h1 class="text-2xl font-bold">Trasy</h1>

	<section class="glassCard flex flex-col gap-4 p-6">
		<div>
			<h2 class="text-lg font-semibold">Mapa a text stránky Trasy</h2>
			<p class="text-sm text-muted-foreground">
				Platí pre všetky ročníky. Mapa sa zobrazí nad textom. Do textu môžete vložiť aj obrázok
				trasy (napríklad snímku mapy).
			</p>
		</div>

		<form method="POST" action="?/saveText" use:enhance={save.submit} class="flex flex-col gap-4">
			<MapEmbedInput name="map" value={data.routesMapUrl} />

			<RichTextEditor name="html" value={data.routesHtml} />

			{#if form?.textMessage}
				<p class="text-sm text-destructive" role="alert">{form.textMessage}</p>
			{/if}

			<div class="flex justify-end">
				<SaveButton status={save.status} />
			</div>
		</form>
	</section>

	<section class="glassCard flex flex-col gap-4 p-6">
		<div>
			<h2 class="text-lg font-semibold">Súbory GPX na stiahnutie</h2>
			<p class="text-sm text-muted-foreground">
				Zobrazia sa pod textom v tomto poradí. Súbor nahrajte (GPX do 5 MB), alebo vložte odkaz.
				Súbor na serveri sa sťahuje najlepšie; odkaz na Google Disk otvorí náhľad namiesto
				stiahnutia.
			</p>
		</div>

		{#if data.gpxFiles.length === 0}
			<p class="text-muted-foreground">Zatiaľ nie sú pridané žiadne súbory.</p>
		{:else}
			<ul class="flex flex-col gap-3">
				{#each data.gpxFiles as file, index (file.id)}
					<li class="flex flex-col gap-3 rounded-xl border border-border p-3">
						<div>
							<p class="font-semibold">{file.name}</p>
							{#if file.description}
								<p class="text-sm text-muted-foreground">{file.description}</p>
							{/if}
							<p class="truncate text-sm text-muted-foreground">{file.url}</p>
						</div>

						<form method="POST" use:enhance class="flex flex-wrap items-center gap-2">
							<input type="hidden" name="id" value={file.id} />

							<Button
								type="submit"
								formaction="?/moveFile"
								name="direction"
								value="up"
								variant="ghost"
								size="icon"
								disabled={index === 0}
								aria-label="Posunúť vyššie"
							>
								↑
							</Button>

							<Button
								type="submit"
								formaction="?/moveFile"
								name="direction"
								value="down"
								variant="ghost"
								size="icon"
								disabled={index === data.gpxFiles.length - 1}
								aria-label="Posunúť nižšie"
							>
								↓
							</Button>

							<ConfirmDeleteButton formaction="?/deleteFile" size="sm" title="Zmazať súbor?" />
						</form>
					</li>
				{/each}
			</ul>
		{/if}

		<!-- Shown next to the form, which sits below the whole list and would otherwise hide the message -->
		{#if form?.fileMessage}
			<p class="text-sm text-destructive" role="alert">{form.fileMessage}</p>
		{/if}

		<form
			method="POST"
			action="?/addFile"
			enctype="multipart/form-data"
			use:enhance
			class="grid gap-3 border-t border-border pt-4 sm:grid-cols-2"
		>
			<Field label="Názov">
				<input
					name="name"
					type="text"
					required
					placeholder="Napríklad Dospelí 10 km"
					class="inputNormalize"
				/>
			</Field>

			<Field label="Popis (nepovinné)">
				<input
					name="description"
					type="text"
					placeholder="Napríklad Kategórie muži a ženy do 39 rokov"
					class="inputNormalize"
				/>
			</Field>

			<Field label="Súbor GPX">
				<input
					name="file"
					type="file"
					accept=".gpx,application/gpx+xml,application/xml,text/xml"
					class="fileInputNormalize"
				/>
			</Field>

			<Field label="Alebo odkaz na súbor">
				<input name="link" type="url" placeholder="https://..." class="inputNormalize" />
			</Field>

			<div class="flex justify-end sm:col-span-2">
				<Button type="submit">Pridať súbor</Button>
			</div>
		</form>
	</section>
</div>
