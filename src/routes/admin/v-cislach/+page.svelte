<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import ConfirmDeleteButton from '#lib/components/atoms/ConfirmDeleteButton.svelte';
	import { SITE_NAME } from '../../../lib/constants';
	import { NEW_NUMBERS_BLOCK_ID } from '../../../lib/utils/numbersBlock';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>V číslach · Administrácia · {SITE_NAME}</title>
</svelte:head>

<div class="flex flex-col gap-6">
	<a href={resolve('/admin')} class="text-sm text-muted-foreground hover:text-foreground">
		← Späť na administráciu
	</a>

	<div class="flex flex-wrap items-center justify-between gap-3">
		<h1 class="text-2xl font-bold">V číslach</h1>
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
			<h2 class="text-lg font-semibold">Bloky stránky</h2>
			<p class="text-sm text-muted-foreground">
				Stránka V číslach je spoločná pre celý web. Každý blok má nepovinný názov, text a graf a na
				webe je vo vlastnej karte. Zobrazia sa v tomto poradí.
			</p>
			<p class="text-sm text-muted-foreground">
				Grafy sa tvoria v bezplatných službách (Datawrapper, Flourish, Looker Studio, Google
				Sheets), návod „Ako pridať graf“ nájdete pri úprave bloku.
			</p>
		</div>

		{#if data.blocks.length === 0}
			<p class="text-muted-foreground">Zatiaľ nie sú pridané žiadne bloky.</p>
		{:else}
			<ul class="flex flex-col gap-3">
				{#each data.blocks as block, index (block.id)}
					<li
						class="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
					>
						<div class="flex min-w-0 flex-wrap items-center gap-2">
							<p class="min-w-0 font-semibold break-words">{block.preview}</p>
							{#if block.hasChart}
								<span
									class="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"
								>
									Graf
								</span>
							{/if}
						</div>

						<form method="POST" use:enhance class="flex shrink-0 flex-wrap items-center gap-2">
							<input type="hidden" name="id" value={block.id} />

							<Button
								href={resolve('/admin/v-cislach/[id]', { id: String(block.id) })}
								variant="default"
								size="sm"
							>
								Upraviť
							</Button>

							<Button
								type="submit"
								formaction="?/moveBlock"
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
								formaction="?/moveBlock"
								name="direction"
								value="down"
								variant="ghost"
								size="icon"
								disabled={index === data.blocks.length - 1}
								aria-label="Posunúť nižšie"
							>
								↓
							</Button>

							<ConfirmDeleteButton
								formaction="?/deleteBlock"
								size="sm"
								title="Zmazať blok?"
								description="Zmaže sa jeho názov, text aj graf. Túto akciu nie je možné vrátiť."
							/>
						</form>
					</li>
				{/each}
			</ul>
		{/if}

		{#if form?.blockMessage}
			<p class="text-sm text-destructive" role="alert">{form.blockMessage}</p>
		{/if}

		<div class="border-t border-border pt-4">
			<Button href={resolve('/admin/v-cislach/[id]', { id: NEW_NUMBERS_BLOCK_ID })}>
				Pridať blok
			</Button>
		</div>
	</section>
</div>
