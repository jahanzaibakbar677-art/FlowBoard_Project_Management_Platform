<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fade, fly } from 'svelte/transition';
	import { X } from '@lucide/svelte';

	interface Props {
		open: boolean;
		title: string;
		description?: string;
		size?: 'sm' | 'md' | 'lg' | 'xl';
		onclose: () => void;
		children: Snippet;
		footer?: Snippet;
	}

	let { open, title, description, size = 'md', onclose, children, footer }: Props = $props();

	const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
	const titleId = `modal-title-${Math.random().toString(36).slice(2, 8)}`;

	let panel: HTMLDivElement | undefined = $state();
	let previouslyFocused: HTMLElement | null = null;

	$effect(() => {
		if (!open) return;
		previouslyFocused = document.activeElement as HTMLElement | null;
		document.body.style.overflow = 'hidden';
		// Focus the first focusable field once the panel is rendered.
		queueMicrotask(() => {
			const first = panel?.querySelector<HTMLElement>(
				'input:not([type=hidden]), textarea, select, button:not([data-close])'
			);
			(first ?? panel)?.focus();
		});
		return () => {
			document.body.style.overflow = '';
			previouslyFocused?.focus?.();
		};
	});

	function onkeydown(e: KeyboardEvent) {
		if (!open) return;
		if (e.key === 'Escape') {
			e.stopPropagation();
			onclose();
		}
		if (e.key === 'Tab' && panel) {
			// Simple focus trap.
			const items = [
				...panel.querySelectorAll<HTMLElement>(
					'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
				)
			];
			if (!items.length) return;
			const first = items[0];
			const last = items[items.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				last.focus();
				e.preventDefault();
			} else if (!e.shiftKey && document.activeElement === last) {
				first.focus();
				e.preventDefault();
			}
		}
	}
</script>

<svelte:window {onkeydown} />

{#if open}
	<div class="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
		<button
			type="button"
			class="absolute inset-0 cursor-default bg-slate-900/50 backdrop-blur-[2px]"
			aria-label="Close dialog"
			tabindex="-1"
			data-close
			onclick={onclose}
			transition:fade={{ duration: 150 }}
		></button>
		<div
			bind:this={panel}
			role="dialog"
			aria-modal="true"
			aria-labelledby={titleId}
			tabindex="-1"
			class="relative flex max-h-[92vh] w-full {widths[size]} flex-col rounded-t-2xl bg-white shadow-2xl outline-none sm:rounded-2xl dark:bg-slate-900 dark:ring-1 dark:ring-slate-800"
			transition:fly={{ y: 24, duration: 200 }}
		>
			<header class="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
				<div>
					<h2 id={titleId} class="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
					{#if description}
						<p class="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>
					{/if}
				</div>
				<button type="button" class="icon-btn -mr-2" aria-label="Close" data-close onclick={onclose}>
					<X class="h-5 w-5" />
				</button>
			</header>
			<div class="overflow-y-auto px-5 py-4">
				{@render children()}
			</div>
			{#if footer}
				<footer class="flex justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
					{@render footer()}
				</footer>
			{/if}
		</div>
	</div>
{/if}
