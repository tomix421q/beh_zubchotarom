<script lang="ts">
	import { X } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	let dialog: HTMLDialogElement | undefined = $state();
	let image = $state<{ src: string; alt: string } | null>(null);

	// One delegated listener covers every text on the site; the admin editor (ProseMirror) is left alone
	function onClick(event: MouseEvent) {
		const target = event.target;
		if (!(target instanceof HTMLImageElement)) return;
		if (!target.closest('.prose') || target.closest('.ProseMirror')) return;

		image = { src: target.currentSrc || target.src, alt: target.alt };
		dialog?.showModal();
	}

	// A click on the dark backdrop (the dialog element itself) closes it
	function onDialogClick(event: MouseEvent) {
		if (event.target === dialog) dialog?.close();
	}
</script>

<svelte:document onclick={onClick} />

<dialog
	bind:this={dialog}
	onclick={onDialogClick}
	onclose={() => (image = null)}
	aria-label="Zväčšený obrázok"
	class="m-auto h-dvh max-h-none w-dvw max-w-none bg-transparent p-4 backdrop:bg-background/90"
>
	{#if image}
		<div class="flex h-full w-full items-center justify-center">
			<img src={image.src} alt={image.alt} class="max-h-full max-w-full rounded-lg object-contain" />
		</div>
		<Button
			type="button"
			variant="ghost"
			size="icon"
			class="absolute top-4 right-4"
			aria-label="Zavrieť"
			onclick={() => dialog?.close()}
		>
			<X />
		</Button>
	{/if}
</dialog>
