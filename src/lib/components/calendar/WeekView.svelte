<script lang="ts">
	import { Plus } from '@lucide/svelte';
	import CalendarChip from './CalendarChip.svelte';
	import type { CalendarItem } from './types';
	import { parseISODate, today, weekDays } from '$lib/utils/date';

	interface Props {
		anchor: string; // any date inside the week
		weekStartsOn: 0 | 1;
		items: CalendarItem[];
		onselect: (item: CalendarItem) => void;
		onday: (date: string) => void;
	}
	let { anchor, weekStartsOn, items, onselect, onday }: Props = $props();

	const days = $derived(weekDays(anchor, weekStartsOn));
	const todayISO = today();

	function itemsFor(day: string) {
		return items
			.filter((i) => i.date === day)
			.sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99') || a.kind.localeCompare(b.kind));
	}
</script>

<div class="grid gap-3 md:grid-cols-7">
	{#each days as day (day)}
		{@const d = parseISODate(day)}
		{@const list = itemsFor(day)}
		<section class="card flex min-h-32 flex-col md:min-h-96 {day === todayISO ? 'ring-2 ring-brand-500/60' : ''}" aria-label={d.toDateString()}>
			<header class="flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-800">
				<div>
					<p class="text-xs font-medium text-slate-400 uppercase">{d.toLocaleDateString('en-US', { weekday: 'short' })}</p>
					<p class="text-lg font-semibold {day === todayISO ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-100'}">{d.getDate()}</p>
				</div>
				<button type="button" class="icon-btn h-7 w-7" aria-label="Add event on {d.toDateString()}" onclick={() => onday(day)}>
					<Plus class="h-4 w-4" />
				</button>
			</header>
			<div class="flex-1 space-y-1 p-2">
				{#each list as it (it.kind + it.id)}
					<CalendarChip item={it} {onselect} wide />
				{:else}
					<p class="py-2 text-center text-xs text-slate-300 dark:text-slate-600">Nothing scheduled</p>
				{/each}
			</div>
		</section>
	{/each}
</div>
