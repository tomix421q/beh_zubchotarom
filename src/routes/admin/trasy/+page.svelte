<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import ConfirmDeleteButton from '#lib/components/atoms/ConfirmDeleteButton.svelte';
	import Field from '#lib/components/atoms/Field.svelte';
	import SaveButton from '#lib/components/atoms/SaveButton.svelte';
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
			<h2 class="text-lg font-semibold">Trasy kategórií</h2>
			<p class="text-sm text-muted-foreground">
				Každá trasa (napríklad Dospelí, Deti) má na webe vlastnú kartu s náhľadom mapy a vlastnú
				stránku s mapou, popisom a súborom GPX. Platí pre všetky ročníky. Zobrazia sa v tomto
				poradí.
			</p>
		</div>

		{#if data.courses.length === 0}
			<p class="text-muted-foreground">Zatiaľ nie sú pridané žiadne trasy.</p>
		{:else}
			<ul class="flex flex-col gap-3">
				{#each data.courses as course, index (course.id)}
					<li class="flex flex-col gap-3 rounded-xl border border-border p-3">
						<div>
							<p class="font-semibold">{course.name}</p>
							{#if course.description}
								<p class="text-sm text-muted-foreground">{course.description}</p>
							{/if}
							<p class="text-sm text-muted-foreground">
								{course.mapUrl ? 'Mapa' : 'Bez mapy'} · {course.html ? 'Popis' : 'Bez popisu'} ·
								{course.gpxUrl ? 'GPX' : 'Bez GPX'}
							</p>
						</div>

						<form method="POST" use:enhance class="flex flex-wrap items-center gap-2">
							<input type="hidden" name="id" value={course.id} />

							<Button
								href={resolve('/admin/trasy/[id]', { id: String(course.id) })}
								variant="default"
								size="sm"
							>
								Upraviť
							</Button>

							<Button
								type="submit"
								formaction="?/moveCourse"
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
								formaction="?/moveCourse"
								name="direction"
								value="down"
								variant="ghost"
								size="icon"
								disabled={index === data.courses.length - 1}
								aria-label="Posunúť nižšie"
							>
								↓
							</Button>

							<ConfirmDeleteButton
								formaction="?/deleteCourse"
								size="sm"
								title="Zmazať trasu?"
								description="Zmaže sa aj jej mapa, popis a nahratý súbor GPX. Túto akciu nie je možné vrátiť."
							/>
						</form>
					</li>
				{/each}
			</ul>
		{/if}

		<!-- Shown next to the form, which sits below the whole list and would otherwise hide the message -->
		{#if form?.courseMessage}
			<p class="text-sm text-destructive" role="alert">{form.courseMessage}</p>
		{/if}

		<form
			method="POST"
			action="?/addCourse"
			use:enhance
			class="flex flex-wrap items-end gap-3 border-t border-border pt-4"
		>
			<Field label="Názov novej trasy">
				<input
					name="name"
					type="text"
					required
					placeholder="Napríklad Dospelí 10 km"
					class="inputNormalize"
				/>
			</Field>

			<Button type="submit">Pridať trasu</Button>
		</form>
	</section>

	<section class="glassCard flex flex-col gap-4 p-6">
		<div>
			<h2 class="text-lg font-semibold">Úvodný text stránky Trasy</h2>
			<p class="text-sm text-muted-foreground">
				Nepovinný. Zobrazí sa nad kartami trás, napríklad informácie spoločné pre všetky trasy.
			</p>
		</div>

		<form method="POST" action="?/saveText" use:enhance={save.submit} class="flex flex-col gap-4">
			<RichTextEditor name="html" value={data.routesHtml} />

			<div class="flex justify-end">
				<SaveButton status={save.status} />
			</div>
		</form>
	</section>
</div>
