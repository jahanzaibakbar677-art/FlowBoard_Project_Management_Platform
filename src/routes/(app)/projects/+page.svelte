<script lang="ts">
	import { FolderPlus, LayoutGrid, List, Search } from '@lucide/svelte';
	import ProjectCard from '$lib/components/projects/ProjectCard.svelte';
	import ProjectForm from '$lib/components/projects/ProjectForm.svelte';
	import ConfirmDialog from '$lib/components/ui/ConfirmDialog.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Pill from '$lib/components/ui/Pill.svelte';
	import ProgressBar from '$lib/components/ui/ProgressBar.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import { app } from '$lib/state/app.svelte';
	import { deleteProject } from '$lib/services/workspace';
	import { projectProgress } from '$lib/services/stats';
	import { toast } from '$lib/stores/toast';
	import { formatDate } from '$lib/utils/date';
	import { PRIORITIES, PROJECT_STATUSES, type Project, type ProjectStatus } from '$lib/types';

	let search = $state('');
	let status = $state<ProjectStatus | ''>('');
	let sort = $state<'due' | 'name' | 'priority' | 'progress'>('due');
	let view = $state<'grid' | 'table'>('grid');

	let formOpen = $state(false);
	let editing = $state<Project | null>(null);
	let deleting = $state<Project | null>(null);

	const priorityRank = Object.fromEntries(PRIORITIES.map((p, i) => [p.id, i]));

	const projects = $derived.by(() => {
		const q = search.trim().toLowerCase();
		const list = app.data.projects.filter(
			(p) => (!status || p.status === status) && (!q || `${p.name} ${p.description}`.toLowerCase().includes(q))
		);
		const by = {
			due: (a: Project, b: Project) => a.dueDate.localeCompare(b.dueDate),
			name: (a: Project, b: Project) => a.name.localeCompare(b.name),
			priority: (a: Project, b: Project) => priorityRank[b.priority] - priorityRank[a.priority],
			progress: (a: Project, b: Project) => projectProgress(b, app.data.tasks) - projectProgress(a, app.data.tasks)
		}[sort];
		return [...list].sort(by);
	});

	function openCreate() {
		editing = null;
		formOpen = true;
	}
	function openEdit(p: Project) {
		editing = p;
		formOpen = true;
	}
	function confirmDelete() {
		if (!deleting) return;
		const name = deleting.name;
		app.mutate((d) => deleteProject(d, deleting!.id, app.meId));
		deleting = null;
		toast(`Deleted “${name}”`);
	}
</script>

<svelte:head><title>Projects · FlowBoard</title></svelte:head>

<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1 class="page-title">Projects</h1>
		<p class="page-subtitle">{app.data.projects.length} projects in {app.data.settings.workspaceName}</p>
	</div>
	<button type="button" class="btn-primary" onclick={openCreate}><FolderPlus class="h-4 w-4" /> New project</button>
</div>

<div class="card mb-6 flex flex-wrap items-center gap-3 p-3">
	<div class="relative min-w-48 flex-1">
		<Search class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
		<label for="p-search" class="sr-only">Search projects</label>
		<input id="p-search" type="search" class="input pl-9" placeholder="Search projects…" bind:value={search} />
	</div>
	<label for="p-status-f" class="sr-only">Status</label>
	<select id="p-status-f" class="input w-auto" bind:value={status}>
		<option value="">All statuses</option>
		{#each PROJECT_STATUSES as s (s.id)}<option value={s.id}>{s.label}</option>{/each}
	</select>
	<label for="p-sort" class="sr-only">Sort by</label>
	<select id="p-sort" class="input w-auto" bind:value={sort}>
		<option value="due">Sort: Deadline</option>
		<option value="name">Sort: Name</option>
		<option value="priority">Sort: Priority</option>
		<option value="progress">Sort: Progress</option>
	</select>
	<div class="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700" role="group" aria-label="View">
		<button type="button" class="rounded-md p-1.5 {view === 'grid' ? 'bg-slate-100 dark:bg-slate-800' : ''}" aria-pressed={view === 'grid'} aria-label="Grid view" onclick={() => (view = 'grid')}><LayoutGrid class="h-4 w-4" /></button>
		<button type="button" class="rounded-md p-1.5 {view === 'table' ? 'bg-slate-100 dark:bg-slate-800' : ''}" aria-pressed={view === 'table'} aria-label="Table view" onclick={() => (view = 'table')}><List class="h-4 w-4" /></button>
	</div>
</div>

{#if !projects.length}
	<div class="card">
		<EmptyState icon={FolderPlus} title="No projects found" message={search || status ? 'Try a different search or filter.' : 'Create your first project to get started.'}>
			{#snippet action()}<button type="button" class="btn-primary" onclick={openCreate}>New project</button>{/snippet}
		</EmptyState>
	</div>
{:else if view === 'grid'}
	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
		{#each projects as p (p.id)}
			<ProjectCard project={p} onedit={openEdit} ondelete={(x) => (deleting = x)} />
		{/each}
	</div>
{:else}
	<div class="card overflow-x-auto">
		<table class="w-full min-w-[760px] text-left text-sm">
			<thead class="border-b border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-900/80">
				<tr>
					<th scope="col" class="px-4 py-3 font-medium">Project</th>
					<th scope="col" class="px-4 py-3 font-medium">Status</th>
					<th scope="col" class="px-4 py-3 font-medium">Priority</th>
					<th scope="col" class="w-48 px-4 py-3 font-medium">Progress</th>
					<th scope="col" class="px-4 py-3 font-medium">Team</th>
					<th scope="col" class="px-4 py-3 font-medium">Deadline</th>
					<th scope="col" class="px-4 py-3 font-medium"><span class="sr-only">Actions</span></th>
				</tr>
			</thead>
			<tbody class="divide-y divide-slate-100 dark:divide-slate-800">
				{#each projects as p (p.id)}
					{@const progress = projectProgress(p, app.data.tasks)}
					<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
						<td class="px-4 py-3">
							<a href="/projects/{p.id}" class="flex items-center gap-2 font-medium text-slate-800 hover:text-brand-700 dark:text-slate-100">
								<span class="h-2.5 w-2.5 rounded-sm" style:background-color={p.color}></span>{p.name}
							</a>
						</td>
						<td class="px-4 py-3"><Pill kind="project" value={p.status} /></td>
						<td class="px-4 py-3"><Pill kind="priority" value={p.priority} /></td>
						<td class="px-4 py-3">
							<div class="flex items-center gap-2"><ProgressBar value={progress} color={p.color} label="{p.name} progress" /><span class="w-9 text-xs text-slate-500 tabular-nums">{Math.round(progress * 100)}%</span></div>
						</td>
						<td class="px-4 py-3">
							<div class="flex -space-x-2">
								{#each app.data.members.filter((m) => p.memberIds.includes(m.id)).slice(0, 4) as m (m.id)}<Avatar member={m} size="xs" />{/each}
							</div>
						</td>
						<td class="px-4 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">{formatDate(p.dueDate)}</td>
						<td class="px-4 py-3 text-right whitespace-nowrap">
							<button type="button" class="btn-ghost px-2 py-1" onclick={() => openEdit(p)}>Edit</button>
							<button type="button" class="btn-ghost px-2 py-1 text-rose-600" onclick={() => (deleting = p)}>Delete</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}

<ProjectForm open={formOpen} project={editing} onclose={() => (formOpen = false)} />
<ConfirmDialog
	open={!!deleting}
	title="Delete project?"
	message="“{deleting?.name}” and all of its tasks, comments and events will be permanently deleted."
	onconfirm={confirmDelete}
	oncancel={() => (deleting = null)}
/>
