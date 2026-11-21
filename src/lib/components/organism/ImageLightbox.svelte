<script lang="ts">
	import { ChevronLeft, ChevronRight, X } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	type Picture = { src: string; alt: string };

	let dialog: HTMLDialogElement | undefined = $state();
	// All pictures of the text that was clicked, so the visitor can page through them
	let pictures = $state<Picture[]>([]);
	let index = $state(0);
	let touchStartX = 0;

	const current = $derived(pictures[index]);

	// One delegated listener covers every text on the site; the admin editor (ProseMirror) is left alone
	function onClick(event: MouseEvent) {
		const target = event.target;
		if (!(target instanceof HTMLImageElement)) return;
		const text = target.closest('.prose');
		if (!text || target.closest('.ProseMirror')) return;

		const images = Array.from(text.querySelectorAll('img'));
		pictures = images.map((img) => ({ src: img.currentSrc || img.src, alt: img.alt }));
		index = Math.max(0, images.indexOf(target));
		dialog?.showModal();
		// The page behind must not scroll while the picture is open
		document.body.style.overflow = 'hidden';
	}

	function close() {
		dialog?.close();
	}

	function step(direction: 1 | -1) {
		if (pictures.length < 2) return;
		index = (index + direction + pictures.length) % pictures.length;
	}

	function onKeydown(event: KeyboardEvent) {
		if (!dialog?.open) return;
		if (event.key === 'ArrowRight') step(1);
		else if (event.key === 'ArrowLeft') step(-1);
	}

	// A click on the dark area around the picture closes it
	function onDialogClick(event: MouseEvent) {
		const target = event.target;
		if (!(target instanceof HTMLElement)) return;
		if (
			target.closest('button') ||
			target instanceof HTMLImageElement ||
			target instanceof HTMLParagraphElement
		)
			return;
		close();
	}

	function onTouchEnd(event: TouchEvent) {
		const distance = event.changedTouches[0].clientX - touchStartX;
		if (Math.abs(distance) > 50) step(distance < 0 ? 1 : -1);
	}
</script>

<svelte:document onclick={onClick} onkeydown={onKeydown} />

<!-- "dark" is set here because the dialog sits outside the dark wrapper of the layout -->
<dialog
	bind:this={dialog}
	onclick={onDialogClick}
	onclose={() => {
		document.body.style.overflow = '';
		pictures = [];
	}}
	ontouchstart={(event) => (touchStartX = event.touches[0].clientX)}
	ontouchend={onTouchEnd}
	aria-label="Zväčšený obrázok"
	class="dark m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden bg-transparent p-0 text-foreground backdrop:bg-black/90"
>
	{#if current}
		<div class="flex h-full w-full items-center justify-center p-4 sm:px-20">
			<img
				src={current.src}
				alt={current.alt}
				class="max-h-full max-w-full cursor-default rounded-lg object-contain"
			/>
		</div>

		<Button
			type="button"
			variant="secondary"
			size="icon"
			class="absolute top-4 right-4"
			aria-label="Zavrieť"
			onclick={close}
		>
			<X />
		</Button>

		{#if pictures.length > 1}
			<Button
				type="button"
				variant="secondary"
				size="icon"
				class="absolute top-1/2 left-3 -translate-y-1/2"
				aria-label="Predchádzajúci obrázok"
				onclick={() => step(-1)}
			>
				<ChevronLeft />
			</Button>
			<Button
				type="button"
				variant="secondary"
				size="icon"
				class="absolute top-1/2 right-3 -translate-y-1/2"
				aria-label="Ďalší obrázok"
				onclick={() => step(1)}
			>
				<ChevronRight />
			</Button>
			<p
				class="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-background/80 px-3 py-1 text-sm"
			>
				{index + 1} / {pictures.length}
			</p>
		{/if}
	{/if}
</dialog>
