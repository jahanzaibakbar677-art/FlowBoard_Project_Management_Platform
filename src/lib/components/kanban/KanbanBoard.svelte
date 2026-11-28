<script lang="ts">
	import { flip } from 'svelte/animate';
	import { Plus } from '@lucide/svelte';
	import TaskCard from './TaskCard.svelte';
	import { app } from '$lib/state/app.svelte';
	import { moveTask, tasksByStatus } from '$lib/services/workspace';
	import { taskStatusColor } from '$lib/components/ui/Badges';
	import { toast } from '$lib/stores/toast';
	import { TASK_STATUSES, type Task, type TaskStatus } from '$lib/types';

	interface Props {
		tasks: Task[];
		showProject?: boolean;
		onopen: (id: string) => void;
		onadd: (status: TaskStatus) => void;
	}
	let { tasks, showProject = true, onopen, onadd }: Props = $props();

	const columns = $derived(tasksByStatus(tasks));
	const compact = $derived(app.data.settings.compactCards);

	let draggingId = $state<string | null>(null);
	let dropTarget = $state<{ status: TaskStatus; beforeId: string | null } | null>(null);
	let announcement = $state('');

	function move(id: string, status: TaskStatus, beforeId: string | null) {
		const task = app.data.tasks.find((t) => t.id === id);
		if (!task) return;
		if (task.status === status && beforeId === id) return;
		const changed = task.status !== status;
		app.mutate((d) => moveTask(d, id, status, beforeId, app.meId));
		const label = TASK_STATUSES.find((s) => s.id === status)?.label;
		announcement = `Moved ${task.title} to ${label}`;
		if (changed) toast(`Moved to ${label}`, 'info', 1800);
	}

	// ─── Mouse drag-and-drop (HTML5 DnD API) ─────────────────────────────────
	function onDragStart(e: DragEvent, id: string) {
		draggingId = id;
		e.dataTransfer?.setData('text/plain', id);
		if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
	}

	function onDragEnd() {
		draggingId = null;
		dropTarget = null;
	}

	function onDragOver(e: DragEvent, status: TaskStatus) {
		if (!draggingId) return;
		e.preventDefault();
		if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
		// Find the first card whose vertical midpoint is below the pointer.
		const list = e.currentTarget as HTMLElement;
		const cards = [...list.querySelectorAll<HTMLElement>('[data-task-id]')].filter((c) => c.dataset.taskId !== draggingId);
		const before = cards.find((c) => {
			const r = c.getBoundingClientRect();
			return e.clientY < r.top + r.height / 2;
		});
		const beforeId = before?.dataset.taskId ?? null;
		if (dropTarget?.status !== status || dropTarget?.beforeId !== beforeId) dropTarget = { status, beforeId };
	}

	function onDragLeave(e: DragEvent, status: TaskStatus) {
		const list = e.currentTarget as HTMLElement;
		if (!list.contains(e.relatedTarget as Node) && dropTarget?.status === status) dropTarget = null;
	}

	function onDrop(e: DragEvent, status: TaskStatus) {
		e.preventDefault();
		const id = draggingId ?? e.dataTransfer?.getData('text/plain');
		if (id) move(id, status, dropTarget?.status === status ? dropTarget.beforeId : null);
		onDragEnd();
	}

	// ─── Keyboard moves: Alt + Arrow keys on a focused card ─────────────────
	function onKeyMove(id: string, dir: 'left' | 'right' | 'up' | 'down') {
		const task = app.data.tasks.find((t) => t.id === id);
		if (!task) return;
		const colIdx = TASK_STATUSES.findIndex((s) => s.id === task.status);
		const col = columns[task.status];
		const pos = col.findIndex((t) => t.id === id);
		if (dir === 'left' && colIdx > 0) move(id, TASK_STATUSES[colIdx - 1].id, null);
		if (dir === 'right' && colIdx < TASK_STATUSES.length - 1) move(id, TASK_STATUSES[colIdx + 1].id, null);
		if (dir === 'up' && pos > 0) move(id, task.status, col[pos - 1].id);
		if (dir === 'down' && pos < col.length - 1) move(id, task.status, col[pos + 2]?.id ?? null);
		// Keep focus on the moved card after re-render.
		requestAnimationFrame(() =>
			document.querySelector<HTMLElement>(`[data-task-id="${id}"] button`)?.focus()
		);
	}
</script>

<p id="kb-hint" class="sr-only">
	Press Enter to open. Use Alt plus arrow keys to move the task between columns or reorder it.
</p>
<div class="sr-only" aria-live="assertive">{announcement}</div>

<div class="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:snap-none">
	{#each TASK_STATUSES as col (col.id)}
		{@const items = columns[col.id]}
		{@const isTarget = dropTarget?.status === col.id}
		<section
			class="flex w-[82vw] max-w-[320px] shrink-0 snap-start flex-col rounded-xl bg-slate-100/80 sm:w-72 dark:bg-slate-900/60 {isTarget
				? 'ring-2 ring-brand-400/60'
				: ''}"
			aria-labelledby="col-{col.id}"
		>
			<header class="flex items-center gap-2 px-3 pt-3 pb-2">
				<span class="h-2.5 w-2.5 rounded-full" style:background-color={taskStatusColor[col.id]}></span>
				<h2 id="col-{col.id}" class="text-sm font-semibold text-slate-700 dark:text-slate-200">{col.label}</h2>
				<span class="rounded-full bg-white px-2 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">{items.length}</span>
				<button type="button" class="icon-btn ml-auto h-7 w-7" aria-label="Add task to {col.label}" onclick={() => onadd(col.id)}>
					<Plus class="h-4 w-4" />
				</button>
			</header>

			<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
			<ul
				class="flex min-h-32 flex-1 flex-col gap-2 px-2 pb-3"
				ondragover={(e) => onDragOver(e, col.id)}
				ondragleave={(e) => onDragLeave(e, col.id)}
				ondrop={(e) => onDrop(e, col.id)}
				aria-label="{col.label} tasks"
			>
				{#each items as task (task.id)}
					<li animate:flip={{ duration: 200 }}>
						{#if isTarget && dropTarget?.beforeId === task.id}
							<div class="mb-2 h-1 rounded-full bg-brand-500" aria-hidden="true"></div>
						{/if}
						<TaskCard
							{task}
							{compact}
							{showProject}
							dragging={draggingId === task.id}
							{onopen}
							onmove={(id, status) => move(id, status, null)}
							onkeymove={onKeyMove}
							ondragstart={onDragStart}
							ondragend={onDragEnd}
						/>
					</li>
				{/each}
				{#if isTarget && dropTarget?.beforeId === null}
					<li class="h-1 rounded-full bg-brand-500" aria-hidden="true"></li>
				{/if}
				{#if !items.length && !isTarget}
					<li class="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 p-4 text-center text-xs text-slate-400 dark:border-slate-700">
						Drop tasks here
					</li>
				{/if}
			</ul>
		</section>
	{/each}
</div>
