<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	interface Props {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Lucide icon components
		icon: Component<any>;
		title: string;
		message?: string;
		action?: Snippet;
	}
	let { icon: Icon, title, message, action }: Props = $props();
</script>

<div class="flex flex-col items-center justify-center px-6 py-12 text-center">
	<span class="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
		<Icon class="h-6 w-6" />
	</span>
	<h3 class="font-medium text-slate-900 dark:text-white">{title}</h3>
	{#if message}<p class="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{message}</p>{/if}
	{#if action}<div class="mt-4">{@render action()}</div>{/if}
</div>
