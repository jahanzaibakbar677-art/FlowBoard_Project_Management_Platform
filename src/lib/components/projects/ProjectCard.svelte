<script lang="ts">
	import { CalendarDays, CircleCheck, EllipsisVertical, Pencil, Trash2 } from '@lucide/svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Pill from '$lib/components/ui/Pill.svelte';
	import ProgressBar from '$lib/components/ui/ProgressBar.svelte';
	import { app } from '$lib/state/app.svelte';
	import { projectProgress } from '$lib/services/stats';
	import { diffDays, formatDate, today } from '$lib/utils/date';
	import { clickOutside } from '$lib/utils/actions';
	import type { Project } from '$lib/types';

	interface Props {
		project: Project;
		onedit: (p: Project) => void;
		ondelete: (p: Project) => void;
	}
	let { project, onedit, ondelete }: Props = $props();

	let menuOpen = $state(false);
	const tasks = $derived(app.data.tasks.filter((t) => t.projectId === project.id));
	const done = $derived(tasks.filter((t) => t.status === 'completed').length);
	const progress = $derived(projectProgress(project, app.data.tasks));
	const members = $derived(app.data.members.filter((m) => project.memberIds.includes(m.id)));
	const daysLeft = $derived(diffDays(today(), project.dueDate));
</script>

<article class="card relative flex flex-col p-5 transition-shadow hover:shadow-md">
	<div class="flex items-start gap-3">
		<span class="mt-1 h-3 w-3 shrink-0 rounded" style:background-color={project.color}></span>
		<div class="min-w-0 flex-1">
			<a href="/projects/{project.id}" class="font-semibold text-slate-900 after:absolute after:inset-0 hover:text-brand-700 dark:text-white dark:hover:text-brand-300">
				{project.name}
			</a>
			<div class="mt-1.5 flex flex-wrap gap-1.5">
				<Pill kind="project" value={project.status} />
				<Pill kind="priority" value={project.priority} />
			</div>
		</div>
		<div class="relative z-10" use:clickOutside={() => (menuOpen = false)}>
			<button type="button" class="icon-btn h-8 w-8" aria-label="Project actions for {project.name}" aria-haspopup="menu" aria-expanded={menuOpen} onclick={() => (menuOpen = !menuOpen)}>
				<EllipsisVertical class="h-4 w-4" />
			</button>
			{#if menuOpen}
				<div class="card absolute right-0 z-20 mt-1 w-36 py-1 shadow-lg" role="menu">
					<button type="button" role="menuitem" class="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800" onclick={() => { menuOpen = false; onedit(project); }}>
						<Pencil class="h-4 w-4" /> Edit
					</button>
					<button type="button" role="menuitem" class="flex w-full items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-slate-50 dark:hover:bg-slate-800" onclick={() => { menuOpen = false; ondelete(project); }}>
						<Trash2 class="h-4 w-4" /> Delete
					</button>
				</div>
			{/if}
		</div>
	</div>

	<p class="mt-3 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{project.description || 'No description.'}</p>

	<div class="mt-4">
		<div class="mb-1.5 flex justify-between text-xs">
			<span class="flex items-center gap-1 text-slate-500"><CircleCheck class="h-3.5 w-3.5" /> {done}/{tasks.length} tasks</span>
			<span class="font-medium text-slate-700 dark:text-slate-300">{Math.round(progress * 100)}%</span>
		</div>
		<ProgressBar value={progress} color={project.color} label="{project.name} progress" />
	</div>

	<div class="mt-4 flex items-center justify-between">
		<div class="flex -space-x-2">
			{#each members.slice(0, 4) as m (m.id)}<Avatar member={m} size="xs" />{/each}
			{#if members.length > 4}
				<span class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600 ring-2 ring-white dark:bg-slate-700 dark:text-slate-200 dark:ring-slate-900">+{members.length - 4}</span>
			{/if}
		</div>
		<span class="flex items-center gap-1 text-xs {daysLeft < 0 && project.status !== 'completed' ? 'font-medium text-rose-600' : 'text-slate-500'}">
			<CalendarDays class="h-3.5 w-3.5" />
			{formatDate(project.dueDate)}
		</span>
	</div>
</article>
