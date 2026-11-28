<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { ArrowLeft, CalendarDays, Flag, FolderX, Pencil, Plus, Trash2, Users } from '@lucide/svelte';
	import KanbanBoard from '$lib/components/kanban/KanbanBoard.svelte';
	import TaskFilters from '$lib/components/tasks/TaskFilters.svelte';
	import TaskDialogs from '$lib/components/tasks/TaskDialogs.svelte';
	import TaskForm from '$lib/components/tasks/TaskForm.svelte';
	import ProjectForm from '$lib/components/projects/ProjectForm.svelte';
	import ActivityFeed from '$lib/components/team/ActivityFeed.svelte';
	import ConfirmDialog from '$lib/components/ui/ConfirmDialog.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Pill from '$lib/components/ui/Pill.svelte';
	import ProgressBar from '$lib/components/ui/ProgressBar.svelte';
	import { app } from '$lib/state/app.svelte';
	import { addMilestone, deleteProject, emptyFilters, filterTasks, removeMilestone, toggleMilestone } from '$lib/services/workspace';
	import { projectProgress, taskSummary } from '$lib/services/stats';
	import { toast } from '$lib/stores/toast';
	import { diffDays, formatDate, today } from '$lib/utils/date';
	import type { TaskFilters as Filters, TaskStatus } from '$lib/types';

	const project = $derived(app.data.projects.find((p) => p.id === page.params.id));
	const tasks = $derived(app.data.tasks.filter((t) => t.projectId === page.params.id));
	const summary = $derived(taskSummary(tasks));
	const progress = $derived(project ? projectProgress(project, app.data.tasks) : 0);
	const members = $derived(project ? app.data.members.filter((m) => project.memberIds.includes(m.id)) : []);
	const activity = $derived(app.data.activity.filter((a) => a.projectId === page.params.id).slice(0, 15));

	let tab = $state<'board' | 'milestones' | 'team' | 'activity'>('board');
	let filters = $state<Filters>({ ...emptyFilters(), projectId: page.params.id ?? '' });
	$effect(() => {
		filters.projectId = page.params.id ?? '';
	});
	const visible = $derived(filterTasks(app.data, tasks, filters));

	let openTaskId = $state<string | null>(null);
	let newTaskStatus = $state<TaskStatus | null>(null);
	let editOpen = $state(false);
	let deleteOpen = $state(false);

	let msTitle = $state('');
	let msDate = $state(today());
	let msError = $state('');

	function submitMilestone(e: SubmitEvent) {
		e.preventDefault();
		if (!project) return;
		if (msTitle.trim().length < 2) {
			msError = 'Milestone title is required';
			return;
		}
		app.mutate((d) => addMilestone(d, project.id, msTitle.trim(), msDate));
		msTitle = '';
		msError = '';
		toast('Milestone added');
	}

	function doDelete() {
		if (!project) return;
		const name = project.name;
		app.mutate((d) => deleteProject(d, project.id, app.meId));
		deleteOpen = false;
		toast(`Deleted “${name}”`);
		goto('/projects');
	}

	const tabs = [
		{ id: 'board', label: 'Tasks' },
		{ id: 'milestones', label: 'Milestones' },
		{ id: 'team', label: 'Team' },
		{ id: 'activity', label: 'Activity' }
	] as const;
</script>

<svelte:head><title>{project?.name ?? 'Project'} · FlowBoard</title></svelte:head>

{#if !project}
	<div class="card">
		<EmptyState icon={FolderX} title="Project not found" message="It may have been deleted.">
			{#snippet action()}<a href="/projects" class="btn-primary">Back to projects</a>{/snippet}
		</EmptyState>
	</div>
{:else}
	{@const daysLeft = diffDays(today(), project.dueDate)}
	<a href="/projects" class="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"><ArrowLeft class="h-4 w-4" /> Projects</a>

	<header class="card mb-6 p-5 sm:p-6">
		<div class="flex flex-wrap items-start justify-between gap-4">
			<div class="flex min-w-0 items-start gap-3">
				<span class="mt-1.5 h-4 w-4 shrink-0 rounded" style:background-color={project.color}></span>
				<div class="min-w-0">
					<h1 class="page-title">{project.name}</h1>
					<div class="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
						<Pill kind="project" value={project.status} />
						<Pill kind="priority" value={project.priority} />
						<span class="inline-flex items-center gap-1"><CalendarDays class="h-4 w-4" /> {formatDate(project.startDate)} – {formatDate(project.dueDate)}</span>
						{#if project.status !== 'completed'}
							<span class={daysLeft < 0 ? 'font-medium text-rose-600' : ''}>· {daysLeft < 0 ? `${-daysLeft} days overdue` : `${daysLeft} days left`}</span>
						{/if}
					</div>
				</div>
			</div>
			<div class="flex gap-2">
				<button type="button" class="btn-secondary" onclick={() => (editOpen = true)}><Pencil class="h-4 w-4" /> Edit</button>
				<button type="button" class="btn-secondary text-rose-600 dark:text-rose-400" onclick={() => (deleteOpen = true)}><Trash2 class="h-4 w-4" /> Delete</button>
			</div>
		</div>
		<p class="mt-4 max-w-3xl text-sm text-slate-600 dark:text-slate-300">{project.description || 'No description.'}</p>
		<div class="mt-5 grid gap-4 sm:grid-cols-4">
			<div class="sm:col-span-2">
				<div class="mb-1.5 flex justify-between text-sm"><span class="text-slate-500">Progress</span><span class="font-medium">{Math.round(progress * 100)}%</span></div>
				<ProgressBar value={progress} color={project.color} label="Project progress" />
			</div>
			<div class="text-sm"><p class="text-slate-500">Tasks</p><p class="font-semibold text-slate-900 dark:text-white">{summary.completed} / {summary.total} done</p></div>
			<div class="text-sm"><p class="text-slate-500">Overdue</p><p class="font-semibold {summary.overdue ? 'text-rose-600' : 'text-slate-900 dark:text-white'}">{summary.overdue}</p></div>
		</div>
	</header>

	<div class="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800" role="tablist">
		{#each tabs as t (t.id)}
			<button
				type="button"
				role="tab"
				aria-selected={tab === t.id}
				class="-mb-px border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors {tab === t.id
					? 'border-brand-600 text-brand-700 dark:text-brand-300'
					: 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}"
				onclick={() => (tab = t.id)}
			>
				{t.label}
			</button>
		{/each}
	</div>

	<div role="tabpanel">
		{#if tab === 'board'}
			<div class="mb-4 flex flex-wrap items-start gap-3">
				<div class="flex-1"><TaskFilters bind:filters hideProject resultCount={visible.length} /></div>
				<button type="button" class="btn-primary" onclick={() => (newTaskStatus = 'todo')}><Plus class="h-4 w-4" /> Add task</button>
			</div>
			<KanbanBoard tasks={visible} showProject={false} onopen={(id) => (openTaskId = id)} onadd={(s) => (newTaskStatus = s)} />
		{:else if tab === 'milestones'}
			<div class="grid gap-6 lg:grid-cols-3">
				<section class="card p-5 lg:col-span-2">
					<h2 class="mb-4 font-semibold text-slate-900 dark:text-white">Milestones</h2>
					<ul class="space-y-2">
						{#each project.milestones as ms (ms.id)}
							<li class="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 dark:border-slate-700">
								<input type="checkbox" class="h-4 w-4 accent-emerald-600" checked={ms.done} aria-label="Mark “{ms.title}” done" onchange={() => app.mutate((d) => toggleMilestone(d, project.id, ms.id))} />
								<Flag class="h-4 w-4 {ms.done ? 'text-emerald-500' : 'text-slate-400'}" />
								<span class="flex-1 text-sm {ms.done ? 'text-slate-400 line-through' : 'font-medium text-slate-800 dark:text-slate-100'}">{ms.title}</span>
								<span class="text-xs text-slate-500">{formatDate(ms.date)}</span>
								<button type="button" class="icon-btn h-7 w-7" aria-label="Remove milestone {ms.title}" onclick={() => app.mutate((d) => removeMilestone(d, project.id, ms.id))}>
									<Trash2 class="h-4 w-4" />
								</button>
							</li>
						{:else}
							<li class="text-sm text-slate-400">No milestones yet.</li>
						{/each}
					</ul>
				</section>
				<form class="card space-y-3 p-5" onsubmit={submitMilestone} novalidate>
					<h2 class="font-semibold text-slate-900 dark:text-white">Add milestone</h2>
					<div>
						<label for="ms-title" class="label">Title</label>
						<input id="ms-title" class="input" bind:value={msTitle} aria-invalid={!!msError} />
						{#if msError}<p class="field-error">{msError}</p>{/if}
					</div>
					<div>
						<label for="ms-date" class="label">Date</label>
						<input id="ms-date" type="date" class="input" bind:value={msDate} />
					</div>
					<button type="submit" class="btn-primary w-full"><Plus class="h-4 w-4" /> Add milestone</button>
				</form>
			</div>
		{:else if tab === 'team'}
			<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{#each members as m (m.id)}
					{@const open = tasks.filter((t) => t.assigneeId === m.id && t.status !== 'completed').length}
					<div class="card flex items-center gap-3 p-4">
						<Avatar member={m} size="md" showStatus />
						<div class="min-w-0 flex-1">
							<p class="truncate font-medium text-slate-900 dark:text-white">{m.name}</p>
							<p class="truncate text-sm text-slate-500">{m.title}</p>
						</div>
						<span class="text-sm text-slate-500"><span class="font-semibold text-slate-800 dark:text-slate-100">{open}</span> open</span>
					</div>
				{:else}
					<p class="text-sm text-slate-400"><Users class="mr-1 inline h-4 w-4" /> No members. Edit the project to add people.</p>
				{/each}
			</div>
		{:else}
			<section class="card p-5"><ActivityFeed items={activity} emptyText="No activity on this project yet." /></section>
		{/if}
	</div>

	<TaskDialogs bind:taskId={openTaskId} />
	<TaskForm open={newTaskStatus !== null} defaults={{ status: newTaskStatus ?? 'todo', projectId: project.id }} onclose={() => (newTaskStatus = null)} />
	<ProjectForm open={editOpen} {project} onclose={() => (editOpen = false)} />
	<ConfirmDialog
		open={deleteOpen}
		title="Delete project?"
		message="“{project.name}” and all of its tasks, comments and events will be permanently deleted."
		onconfirm={doDelete}
		oncancel={() => (deleteOpen = false)}
	/>
{/if}
