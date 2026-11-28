<script lang="ts">
	import { fly } from 'svelte/transition';
	import { CircleCheck, CircleAlert, Info, X } from '@lucide/svelte';
	import { dismissToast, toasts } from '$lib/stores/toast';

	const icons = { success: CircleCheck, error: CircleAlert, info: Info };
	const tones = {
		success: 'text-emerald-600 dark:text-emerald-400',
		error: 'text-rose-600 dark:text-rose-400',
		info: 'text-sky-600 dark:text-sky-400'
	};
</script>

<div class="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
	{#each $toasts as t (t.id)}
		{@const Icon = icons[t.tone]}
		<div
			class="card pointer-events-auto flex items-start gap-3 px-4 py-3 shadow-lg"
			role="status"
			transition:fly={{ x: 24, duration: 200 }}
		>
			<Icon class="mt-0.5 h-5 w-5 shrink-0 {tones[t.tone]}" />
			<p class="flex-1 text-sm text-slate-700 dark:text-slate-200">{t.message}</p>
			<button type="button" class="text-slate-400 hover:text-slate-600" aria-label="Dismiss" onclick={() => dismissToast(t.id)}>
				<X class="h-4 w-4" />
			</button>
		</div>
	{/each}
</div>
