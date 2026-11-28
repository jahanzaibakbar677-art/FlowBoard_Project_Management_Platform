<script lang="ts">
	import { Search, X } from '@lucide/svelte';
	import { app } from '$lib/state/app.svelte';
	import { allLabels, emptyFilters } from '$lib/services/workspace';
	import { PRIORITIES, type TaskFilters } from '$lib/types';

	interface Props {
		filters: TaskFilters;
		/** Hide the project filter (e.g. on a project detail page). */
		hideProject?: boolean;
		resultCount: number;
	}
	let { filters = $bindable(), hideProject = false, resultCount }: Props = $props();

	const labels = $derived(allLabels(app.data));
	const active = $derived(
		Object.entries(filters).filter(([k, v]) => v && !(hideProject && k === 'projectId')).length
	);

	function clear() {
		const keepProject = hideProject ? filters.projectId : '';
		filters = { ...emptyFilters(), projectId: keepProject };
	}
</script>

<div class="card flex flex-wrap items-end gap-3 p-3">
	<div class="relative min-w-48 flex-1">
		<label for="f-search" class="sr-only">Search tasks</label>
		<Search class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
		<input id="f-search" type="search" class="input pl-9" placeholder="Search title, description, label, person…" bind:value={filters.search} />
	</div>

	{#if !hideProject}
		<div class="w-full sm:w-auto">
			<label for="f-project" class="sr-only">Project</label>
			<select id="f-project" class="input" bind:value={filters.projectId}>
				<option value="">All projects</option>
				{#each app.data.projects as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
			</select>
		</div>
	{/if}

	<div class="w-[calc(50%-0.375rem)] sm:w-auto">
		<label for="f-assignee" class="sr-only">Assignee</label>
		<select id="f-assignee" class="input" bind:value={filters.assigneeId}>
			<option value="">Everyone</option>
			<option value={app.meId}>Assigned to me</option>
			<option value="unassigned">Unassigned</option>
			{#each app.data.members.filter((m) => m.id !== app.meId) as m (m.id)}<option value={m.id}>{m.name}</option>{/each}
		</select>
	</div>

	<div class="w-[calc(50%-0.375rem)] sm:w-auto">
		<label for="f-priority" class="sr-only">Priority</label>
		<select id="f-priority" class="input" bind:value={filters.priority}>
			<option value="">Any priority</option>
			{#each PRIORITIES as p (p.id)}<option value={p.id}>{p.label}</option>{/each}
		</select>
	</div>

	<div class="w-[calc(50%-0.375rem)] sm:w-auto">
		<label for="f-label" class="sr-only">Label</label>
		<select id="f-label" class="input" bind:value={filters.label}>
			<option value="">Any label</option>
			{#each labels as l (l)}<option value={l}>{l}</option>{/each}
		</select>
	</div>

	<div class="w-[calc(50%-0.375rem)] sm:w-auto">
		<label for="f-due" class="sr-only">Due date</label>
		<select id="f-due" class="input" bind:value={filters.due}>
			<option value="">Any due date</option>
			<option value="overdue">Overdue</option>
			<option value="week">Due in 7 days</option>
			<option value="none">No due date</option>
		</select>
	</div>

	<div class="flex items-center gap-3 text-sm text-slate-500">
		<span aria-live="polite">{resultCount} task{resultCount === 1 ? '' : 's'}</span>
		{#if active}
			<button type="button" class="btn-ghost px-2 py-1.5" onclick={clear}><X class="h-4 w-4" /> Clear ({active})</button>
		{/if}
	</div>
</div>
