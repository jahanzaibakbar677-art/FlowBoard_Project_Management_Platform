<script lang="ts">
	import { CalendarClock, Flag, SquareCheck, Users } from '@lucide/svelte';
	import type { CalendarItem } from './types';

	interface Props {
		item: CalendarItem;
		onselect: (item: CalendarItem) => void;
		wide?: boolean;
	}
	let { item, onselect, wide = false }: Props = $props();

	const icons = { task: SquareCheck, milestone: Flag, meeting: Users, event: CalendarClock };
	const Icon = $derived(icons[item.kind]);
	const kindLabel = { task: 'Task due', milestone: 'Milestone', meeting: 'Meeting', event: 'Event' };
</script>

<button
	type="button"
	class="flex w-full items-center gap-1 truncate rounded px-1.5 py-0.5 text-left text-[11px] leading-5 transition hover:brightness-95 {wide ? 'py-1 text-xs' : ''} {item.done ? 'line-through opacity-60' : ''}"
	style:background-color="{item.color}1f"
	style:color={item.color}
	title="{kindLabel[item.kind]}: {item.title}{item.time ? ` at ${item.time}` : ''}"
	onclick={(e) => {
		e.stopPropagation();
		onselect(item);
	}}
>
	<Icon class="h-3 w-3 shrink-0" aria-hidden="true" />
	{#if item.time}<span class="shrink-0 tabular-nums opacity-80">{item.time}</span>{/if}
	<span class="truncate text-slate-700 dark:text-slate-200">{item.title}</span>
	<span class="sr-only">({kindLabel[item.kind]})</span>
</button>
