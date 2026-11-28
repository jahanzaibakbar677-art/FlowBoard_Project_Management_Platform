<script lang="ts">
	import { ArrowRightLeft, CalendarDays, GripVertical, MessageSquare } from '@lucide/svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Pill from '$lib/components/ui/Pill.svelte';
	import { app } from '$lib/state/app.svelte';
	import { isOverdue } from '$lib/services/workspace';
	import { dueLabel, formatShort } from '$lib/utils/date';
	import { TASK_STATUSES, type Task, type TaskStatus } from '$lib/types';

	interface Props {
		task: Task;
		compact?: boolean;
		dragging?: boolean;
		showProject?: boolean;
		onopen: (id: string) => void;
		onmove: (id: string, status: TaskStatus) => void;
		onkeymove: (id: string, dir: 'left' | 'right' | 'up' | 'down') => void;
		ondragstart: (e: DragEvent, id: string) => void;
		ondragend: () => void;
	}

	let { task, compact = false, dragging = false, showProject = true, onopen, onmove, onkeymove, ondragstart, ondragend }: Props =
		$props();

	const assignee = $derived(app.data.members.find((m) => m.id === task.assigneeId));
	const project = $derived(app.data.projects.find((p) => p.id === task.projectId));
	const commentCount = $derived(app.data.comments.filter((c) => c.taskId === task.id).length);
	const overdue = $derived(isOverdue(task));

	function onkeydown(e: KeyboardEvent) {
		if (!e.altKey) return;
		const map: Record<string, 'left' | 'right' | 'up' | 'down'> = {
			ArrowLeft: 'left',
			ArrowRight: 'right',
			ArrowUp: 'up',
			ArrowDown: 'down'
		};
		const dir = map[e.key];
		if (dir) {
			e.preventDefault();
			onkeymove(task.id, dir);
		}
	}
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<article
	data-task-id={task.id}
	draggable="true"
	ondragstart={(e) => ondragstart(e, task.id)}
	{ondragend}
	class="group relative cursor-grab rounded-lg border border-slate-200 bg-white shadow-sm transition-all hover:border-slate-300 hover:shadow-md active:cursor-grabbing dark:border-slate-700/80 dark:bg-slate-800 dark:hover:border-slate-600 {dragging
		? 'scale-[0.98] opacity-40'
		: ''} {compact ? 'p-2.5' : 'p-3'}"
	style:border-left="3px solid {project?.color ?? '#94a3b8'}"
>
	<div class="flex items-start gap-1.5">
		<GripVertical class="mt-0.5 h-4 w-4 shrink-0 text-slate-300 group-hover:text-slate-400 dark:text-slate-600" aria-hidden="true" />
		<button
			type="button"
			class="min-w-0 flex-1 text-left text-sm font-medium text-slate-800 after:absolute after:inset-0 after:content-[''] hover:text-brand-700 focus:outline-none dark:text-slate-100 dark:hover:text-brand-300"
			onclick={() => onopen(task.id)}
			{onkeydown}
			aria-describedby="kb-hint"
		>
			{task.title}
		</button>
	</div>

	{#if !compact}
		{#if showProject && project}
			<p class="mt-1 truncate pl-5.5 text-xs text-slate-400">{project.name}</p>
		{/if}
		{#if task.labels.length}
			<div class="mt-2 flex flex-wrap gap-1 pl-5.5">
				{#each task.labels.slice(0, 3) as l (l)}
					<span class="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-700 dark:text-slate-300">{l}</span>
				{/each}
				{#if task.labels.length > 3}<span class="text-[11px] text-slate-400">+{task.labels.length - 3}</span>{/if}
			</div>
		{/if}
	{/if}

	<div class="mt-2.5 flex items-center gap-2 pl-5.5">
		<Pill kind="priority" value={task.priority} />
		{#if task.dueDate}
			<span
				class="inline-flex items-center gap-1 text-xs {overdue ? 'font-medium text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}"
				title={task.status === 'completed' ? 'Completed' : dueLabel(task.dueDate)}
			>
				<CalendarDays class="h-3.5 w-3.5" />
				{formatShort(task.dueDate)}
			</span>
		{/if}
		{#if commentCount}
			<span class="inline-flex items-center gap-1 text-xs text-slate-400" title="{commentCount} comments">
				<MessageSquare class="h-3.5 w-3.5" />{commentCount}
			</span>
		{/if}
		<span class="relative z-10 ml-auto flex items-center gap-1">
			<!-- Touch & keyboard friendly alternative to drag-and-drop -->
			<label class="sr-only" for="move-{task.id}">Move “{task.title}” to</label>
			<span
				class="relative inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 focus-within:ring-2 focus-within:ring-brand-500 hover:bg-slate-100 dark:hover:bg-slate-700"
				title="Move to column"
			>
				<ArrowRightLeft class="h-4 w-4" aria-hidden="true" />
				<select
					id="move-{task.id}"
					class="absolute inset-0 cursor-pointer opacity-0"
					value={task.status}
					onchange={(e) => onmove(task.id, e.currentTarget.value as TaskStatus)}
				>
					{#each TASK_STATUSES as s (s.id)}<option value={s.id}>{s.label}</option>{/each}
				</select>
			</span>
			<Avatar member={assignee} size="xs" />
		</span>
	</div>
</article>
