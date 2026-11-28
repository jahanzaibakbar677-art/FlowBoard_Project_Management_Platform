<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { untrack } from 'svelte';
	import { Plus } from '@lucide/svelte';
	import KanbanBoard from '$lib/components/kanban/KanbanBoard.svelte';
	import TaskFilters from '$lib/components/tasks/TaskFilters.svelte';
	import TaskDialogs from '$lib/components/tasks/TaskDialogs.svelte';
	import TaskForm from '$lib/components/tasks/TaskForm.svelte';
	import { app } from '$lib/state/app.svelte';
	import { emptyFilters, filterTasks } from '$lib/services/workspace';
	import type { TaskFilters as Filters, TaskStatus } from '$lib/types';

	let filters = $state<Filters>(emptyFilters());
	let openTaskId = $state<string | null>(null);
	let newTaskStatus = $state<TaskStatus | null>(null);

	// Set when we strip ?task= ourselves, so that URL change doesn't reset filters.
	let skipSync = false;

	// Deep links: /board?q=…&assignee=me&due=overdue&project=…&task=…
	$effect(() => {
		const p = page.url.searchParams;
		if (skipSync) {
			skipSync = false;
			return;
		}
		untrack(() => {
			filters = {
				...emptyFilters(),
				search: p.get('q') ?? '',
				assigneeId: p.get('assignee') === 'me' ? app.meId : (p.get('assignee') ?? ''),
				due: (p.get('due') as Filters['due']) ?? '',
				projectId: p.get('project') ?? ''
			};
			openTaskId = p.get('task');
		});
	});

	const visible = $derived(filterTasks(app.data, app.data.tasks, filters));

	function closeTask() {
		if (page.url.searchParams.has('task')) {
			const url = new URL(page.url);
			url.searchParams.delete('task');
			skipSync = true;
			goto(url.pathname + url.search, { replaceState: true, noScroll: true, keepFocus: true });
		}
	}
</script>

<svelte:head><title>Kanban Board · FlowBoard</title></svelte:head>

<div class="mb-5 flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1 class="page-title">Kanban board</h1>
		<p class="page-subtitle">Drag cards between columns, or use the ⇄ menu / Alt + arrow keys.</p>
	</div>
	<button type="button" class="btn-primary" onclick={() => (newTaskStatus = 'todo')}><Plus class="h-4 w-4" /> Add task</button>
</div>

<div class="mb-5">
	<TaskFilters bind:filters resultCount={visible.length} />
</div>

<KanbanBoard tasks={visible} onopen={(id) => (openTaskId = id)} onadd={(s) => (newTaskStatus = s)} />

<TaskDialogs bind:taskId={openTaskId} onclose={closeTask} />
<TaskForm
	open={newTaskStatus !== null}
	defaults={{ status: newTaskStatus ?? 'todo', ...(filters.projectId ? { projectId: filters.projectId } : {}) }}
	onclose={() => (newTaskStatus = null)}
/>
