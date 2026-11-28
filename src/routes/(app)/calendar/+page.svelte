<script lang="ts">
	import { ChevronLeft, ChevronRight, Trash2 } from '@lucide/svelte';
	import MonthView from '$lib/components/calendar/MonthView.svelte';
	import WeekView from '$lib/components/calendar/WeekView.svelte';
	import CalendarChip from '$lib/components/calendar/CalendarChip.svelte';
	import type { CalendarItem } from '$lib/components/calendar/types';
	import Modal from '$lib/components/ui/Modal.svelte';
	import TaskDialogs from '$lib/components/tasks/TaskDialogs.svelte';
	import { app } from '$lib/state/app.svelte';
	import { createEvent, deleteEvent, toggleMilestone } from '$lib/services/workspace';
	import { eventSchema, validate, type FieldErrors } from '$lib/validation/schemas';
	import { toast } from '$lib/stores/toast';
	import { addDays, formatDate, parseISODate, toISODate, today, weekDays } from '$lib/utils/date';

	const VIEWS = ['month', 'week'] as const;
	const KINDS = [
		['task', 'Task deadlines'],
		['milestone', 'Milestones'],
		['meeting', 'Meetings'],
		['event', 'Events']
	] as const;

	let view = $state<'month' | 'week'>('month');
	let anchor = $state(today()); // any date in the visible period
	let projectFilter = $state('');
	let show = $state({ task: true, milestone: true, meeting: true, event: true });

	let openTaskId = $state<string | null>(null);
	let selectedItem = $state<CalendarItem | null>(null);
	let dayOpen = $state<string | null>(null);

	const anchorDate = $derived(parseISODate(anchor));
	const weekStartsOn = $derived(app.data.settings.weekStartsOn);

	const title = $derived.by(() => {
		if (view === 'month') return anchorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
		const days = weekDays(anchor, weekStartsOn);
		return `${formatDate(days[0], { month: 'short', day: 'numeric' })} – ${formatDate(days[6])}`;
	});

	const items = $derived.by((): CalendarItem[] => {
		const out: CalendarItem[] = [];
		const projColor = (id?: string) => app.data.projects.find((p) => p.id === id)?.color ?? '#64748b';
		const inProject = (id?: string) => !projectFilter || id === projectFilter;
		if (show.task)
			for (const t of app.data.tasks)
				if (t.dueDate && inProject(t.projectId))
					out.push({ id: t.id, kind: 'task', date: t.dueDate, title: t.title, color: projColor(t.projectId), done: t.status === 'completed', projectId: t.projectId });
		if (show.milestone)
			for (const p of app.data.projects)
				if (inProject(p.id)) {
					for (const m of p.milestones)
						out.push({ id: `${p.id}:${m.id}`, kind: 'milestone', date: m.date, title: `${m.title} (${p.name})`, color: p.color, done: m.done, projectId: p.id });
					out.push({ id: `${p.id}:deadline`, kind: 'milestone', date: p.dueDate, title: `${p.name} deadline`, color: p.color, projectId: p.id });
				}
		for (const e of app.data.events)
			if (show[e.kind] && (!projectFilter || e.projectId === projectFilter))
				out.push({ id: e.id, kind: e.kind, date: e.date, title: e.title, time: e.time, color: e.kind === 'meeting' ? '#7c3aed' : '#0891b2', projectId: e.projectId });
		return out;
	});

	const upcoming = $derived(
		items
			.filter((i) => i.date >= today() && i.date <= addDays(today(), 14) && !i.done)
			.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''))
			.slice(0, 10)
	);

	function shift(dir: -1 | 1) {
		if (view === 'week') anchor = addDays(anchor, dir * 7);
		else anchor = toISODate(new Date(anchorDate.getFullYear(), anchorDate.getMonth() + dir, 1));
	}

	function select(item: CalendarItem) {
		if (item.kind === 'task') openTaskId = item.id;
		else selectedItem = item;
	}

	// ─── New event form ───────────────────────────────────────────────────────
	let ev = $state({ title: '', date: today(), time: '', kind: 'meeting' as 'meeting' | 'event', projectId: '' });
	let evErrors = $state<FieldErrors>({});

	function openDay(date: string) {
		ev = { title: '', date, time: '', kind: 'meeting', projectId: projectFilter };
		evErrors = {};
		dayOpen = date;
	}

	function saveEvent(e: SubmitEvent) {
		e.preventDefault();
		const r = validate(eventSchema, ev);
		if (!r.ok) {
			evErrors = r.errors;
			return;
		}
		app.mutate((d) =>
			createEvent(d, {
				title: r.data.title,
				date: r.data.date,
				time: r.data.time || undefined,
				kind: r.data.kind,
				projectId: r.data.projectId || undefined
			})
		);
		toast('Event added to calendar');
		dayOpen = null;
	}

	const dayItems = $derived(dayOpen ? items.filter((i) => i.date === dayOpen) : []);
	const selectedEvent = $derived(selectedItem && (selectedItem.kind === 'meeting' || selectedItem.kind === 'event') ? app.data.events.find((e) => e.id === selectedItem!.id) : undefined);
	const selectedMilestone = $derived.by(() => {
		if (selectedItem?.kind !== 'milestone') return undefined;
		const [pid, mid] = selectedItem.id.split(':');
		const project = app.data.projects.find((p) => p.id === pid);
		return { project, milestone: project?.milestones.find((m) => m.id === mid) };
	});
</script>

<svelte:head><title>Calendar · FlowBoard</title></svelte:head>

<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1 class="page-title">Calendar</h1>
		<p class="page-subtitle">Task deadlines, project milestones, meetings and events.</p>
	</div>
	<button type="button" class="btn-primary" onclick={() => openDay(today())}>Add event</button>
</div>

<div class="mb-4 flex flex-wrap items-center gap-3">
	<div class="flex items-center gap-1">
		<button type="button" class="icon-btn" aria-label="Previous {view}" onclick={() => shift(-1)}><ChevronLeft class="h-5 w-5" /></button>
		<button type="button" class="btn-secondary px-3 py-1.5" onclick={() => (anchor = today())}>Today</button>
		<button type="button" class="icon-btn" aria-label="Next {view}" onclick={() => shift(1)}><ChevronRight class="h-5 w-5" /></button>
	</div>
	<h2 class="min-w-48 text-lg font-semibold text-slate-900 dark:text-white" aria-live="polite">{title}</h2>
	<div class="ml-auto flex flex-wrap items-center gap-3">
		<label for="cal-project" class="sr-only">Project</label>
		<select id="cal-project" class="input w-auto py-1.5" bind:value={projectFilter}>
			<option value="">All projects</option>
			{#each app.data.projects as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
		</select>
		<div class="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700" role="group" aria-label="Calendar view">
			{#each VIEWS as v (v)}
				<button
					type="button"
					class="rounded-md px-3 py-1 text-sm font-medium capitalize {view === v ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}"
					aria-pressed={view === v}
					onclick={() => (view = v)}>{v}</button
				>
			{/each}
		</div>
	</div>
</div>

<fieldset class="mb-4 flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-300">
	<legend class="sr-only">Show on calendar</legend>
	{#each KINDS as [k, label] (k)}
		<label class="flex items-center gap-2"><input type="checkbox" class="h-4 w-4 accent-brand-600" bind:checked={show[k]} /> {label}</label>
	{/each}
</fieldset>

<div class="grid gap-6 2xl:grid-cols-[1fr_300px]">
	<div class="min-w-0">
		{#if view === 'month'}
			<MonthView year={anchorDate.getFullYear()} month={anchorDate.getMonth()} {weekStartsOn} {items} onselect={select} onday={openDay} />
		{:else}
			<WeekView {anchor} {weekStartsOn} {items} onselect={select} onday={openDay} />
		{/if}
	</div>
	<aside class="card h-fit p-5">
		<h2 class="mb-3 font-semibold text-slate-900 dark:text-white">Next 14 days</h2>
		<ul class="space-y-2">
			{#each upcoming as it (it.kind + it.id)}
				<li>
					<p class="mb-0.5 text-xs text-slate-400">{formatDate(it.date, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
					<CalendarChip item={it} onselect={select} wide />
				</li>
			{:else}
				<li class="text-sm text-slate-400">Nothing coming up.</li>
			{/each}
		</ul>
	</aside>
</div>

<!-- Day / new event dialog -->
<Modal open={!!dayOpen} title={dayOpen ? formatDate(dayOpen, { weekday: 'long', month: 'long', day: 'numeric' }) : ''} onclose={() => (dayOpen = null)}>
	{#if dayItems.length}
		<h3 class="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">Scheduled</h3>
		<div class="mb-5 space-y-1">
			{#each dayItems as it (it.kind + it.id)}<CalendarChip item={it} wide onselect={(i) => { dayOpen = null; select(i); }} />{/each}
		</div>
	{/if}
	<h3 class="mb-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">New event</h3>
	<form id="event-form" class="grid gap-4 sm:grid-cols-2" onsubmit={saveEvent} novalidate>
		<div class="sm:col-span-2">
			<label for="ev-title" class="label">Title</label>
			<input id="ev-title" class="input" bind:value={ev.title} aria-invalid={!!evErrors.title} placeholder="e.g. Sprint planning" />
			{#if evErrors.title}<p class="field-error">{evErrors.title}</p>{/if}
		</div>
		<div>
			<label for="ev-date" class="label">Date</label>
			<input id="ev-date" type="date" class="input" bind:value={ev.date} aria-invalid={!!evErrors.date} />
			{#if evErrors.date}<p class="field-error">{evErrors.date}</p>{/if}
		</div>
		<div>
			<label for="ev-time" class="label">Time (optional)</label>
			<input id="ev-time" type="time" class="input" bind:value={ev.time} aria-invalid={!!evErrors.time} />
			{#if evErrors.time}<p class="field-error">{evErrors.time}</p>{/if}
		</div>
		<div>
			<label for="ev-kind" class="label">Type</label>
			<select id="ev-kind" class="input" bind:value={ev.kind}>
				<option value="meeting">Meeting</option>
				<option value="event">Event</option>
			</select>
		</div>
		<div>
			<label for="ev-project" class="label">Project</label>
			<select id="ev-project" class="input" bind:value={ev.projectId}>
				<option value="">None</option>
				{#each app.data.projects as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
			</select>
		</div>
	</form>
	{#snippet footer()}
		<button type="button" class="btn-secondary" onclick={() => (dayOpen = null)}>Cancel</button>
		<button type="submit" form="event-form" class="btn-primary">Add event</button>
	{/snippet}
</Modal>

<!-- Event / milestone detail -->
<Modal open={!!selectedItem} title={selectedItem?.title ?? ''} description={selectedItem ? formatDate(selectedItem.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : ''} size="sm" onclose={() => (selectedItem = null)}>
	{#if selectedEvent}
		<p class="text-sm text-slate-600 dark:text-slate-300">
			{selectedEvent.kind === 'meeting' ? 'Meeting' : 'Event'}{selectedEvent.time ? ` at ${selectedEvent.time}` : ''}
			{#if selectedEvent.projectId}· {app.data.projects.find((p) => p.id === selectedEvent.projectId)?.name}{/if}
		</p>
	{:else if selectedMilestone?.project}
		<p class="text-sm text-slate-600 dark:text-slate-300">
			Project: <a class="text-brand-600 hover:underline dark:text-brand-400" href="/projects/{selectedMilestone.project.id}">{selectedMilestone.project.name}</a>
		</p>
		{#if selectedMilestone.milestone}
			{@const pid = selectedMilestone.project.id}
			{@const mid = selectedMilestone.milestone.id}
			<label class="mt-3 flex items-center gap-2 text-sm">
				<input type="checkbox" class="h-4 w-4 accent-emerald-600" checked={selectedMilestone.milestone.done} onchange={() => app.mutate((d) => toggleMilestone(d, pid, mid))} />
				Milestone completed
			</label>
		{:else}
			<p class="mt-2 text-sm text-slate-500">Project deadline.</p>
		{/if}
	{/if}
	{#snippet footer()}
		{#if selectedEvent}
			<button
				type="button"
				class="btn-ghost mr-auto text-rose-600"
				onclick={() => {
					app.mutate((d) => deleteEvent(d, selectedEvent.id));
					selectedItem = null;
					toast('Event deleted');
				}}><Trash2 class="h-4 w-4" /> Delete event</button
			>
		{/if}
		<button type="button" class="btn-secondary" onclick={() => (selectedItem = null)}>Close</button>
	{/snippet}
</Modal>

<TaskDialogs bind:taskId={openTaskId} />
