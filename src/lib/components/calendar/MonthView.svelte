<script lang="ts">
	import CalendarChip from './CalendarChip.svelte';
	import type { CalendarItem } from './types';
	import { monthGrid, parseISODate, today, formatDate } from '$lib/utils/date';

	interface Props {
		year: number;
		month: number; // 0-11
		weekStartsOn: 0 | 1;
		items: CalendarItem[];
		onselect: (item: CalendarItem) => void;
		onday: (date: string) => void;
	}
	let { year, month, weekStartsOn, items, onselect, onday }: Props = $props();

	const days = $derived(monthGrid(year, month, weekStartsOn));
	const byDate = $derived.by(() => {
		const map = new Map<string, CalendarItem[]>();
		for (const it of items) map.set(it.date, [...(map.get(it.date) ?? []), it]);
		return map;
	});
	const weekdayNames = $derived(
		weekStartsOn === 1 ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
	);
	const todayISO = today();
	const MAX = 3;
</script>

<div class="card overflow-hidden">
	<div class="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/80">
		{#each weekdayNames as w (w)}<div class="py-2">{w}</div>{/each}
	</div>
	<div class="grid grid-cols-7">
		{#each days as day (day)}
			{@const d = parseISODate(day)}
			{@const inMonth = d.getMonth() === month}
			{@const list = byDate.get(day) ?? []}
			{@const isToday = day === todayISO}
			<div
				class="group relative min-h-20 border-r border-b border-slate-100 p-1 sm:min-h-28 sm:p-1.5 dark:border-slate-800 {inMonth
					? ''
					: 'bg-slate-50/60 dark:bg-slate-900/40'}"
			>
				<button
					type="button"
					class="mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium {isToday
						? 'bg-brand-600 text-white'
						: inMonth
							? 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
							: 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}"
					aria-label="Add event on {formatDate(day)}{list.length ? `, ${list.length} items` : ''}"
					onclick={() => onday(day)}
				>
					{d.getDate()}
				</button>
				<!-- Dots on small screens, chips on larger ones -->
				<div class="flex flex-wrap gap-0.5 sm:hidden">
					{#each list.slice(0, 4) as it (it.kind + it.id)}
						<button type="button" class="h-1.5 w-1.5 rounded-full" style:background-color={it.color} aria-label={it.title} onclick={() => onselect(it)}></button>
					{/each}
				</div>
				<div class="hidden space-y-0.5 sm:block">
					{#each list.slice(0, MAX) as it (it.kind + it.id)}
						<CalendarChip item={it} {onselect} />
					{/each}
					{#if list.length > MAX}
						<button type="button" class="px-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" onclick={() => onday(day)}>
							+{list.length - MAX} more
						</button>
					{/if}
				</div>
			</div>
		{/each}
	</div>
</div>
