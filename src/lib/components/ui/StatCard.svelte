<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		label: string;
		value: string | number;
		hint?: string;
		// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Lucide icon components
		icon: Component<any>;
		tone?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';
		href?: string;
	}

	let { label, value, hint, icon: Icon, tone = 'indigo', href }: Props = $props();

	const tones = {
		indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300',
		emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
		amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
		rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
		sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300'
	};
</script>

<svelte:element
	this={href ? 'a' : 'div'}
	{href}
	class="card flex items-start gap-4 p-5 transition-shadow {href ? 'hover:shadow-md' : ''}"
>
	<span class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl {tones[tone]}">
		<Icon class="h-5 w-5" />
	</span>
	<div class="min-w-0">
		<p class="text-sm text-slate-500 dark:text-slate-400">{label}</p>
		<p class="mt-0.5 text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">{value}</p>
		{#if hint}<p class="mt-0.5 truncate text-xs text-slate-400">{hint}</p>{/if}
	</div>
</svelte:element>
