<script lang="ts">
	import { AlarmClock, CircleCheckBig, FolderKanban, ListTodo, Hourglass, ArrowRight } from '@lucide/svelte';
	import type { ChartConfiguration } from 'chart.js';
	import StatCard from '$lib/components/ui/StatCard.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Pill from '$lib/components/ui/Pill.svelte';
	import ProgressBar from '$lib/components/ui/ProgressBar.svelte';
	import ChartCanvas from '$lib/components/charts/ChartCanvas.svelte';
	import ActivityFeed from '$lib/components/team/ActivityFeed.svelte';
	import TaskDialogs from '$lib/components/tasks/TaskDialogs.svelte';
	import { taskStatusColor } from '$lib/components/ui/Badges';
	import { app } from '$lib/state/app.svelte';
	import { countByStatus, dailyThroughput, projectProgress, taskSummary, upcomingDeadlines } from '$lib/services/stats';
	import { isOverdue } from '$lib/services/workspace';
	import { baseOptions, doughnutOptions } from '$lib/utils/chartTheme';
	import { dueLabel, formatDate, formatShort, today } from '$lib/utils/date';
	import { TASK_STATUSES } from '$lib/types';

	let openTaskId = $state<string | null>(null);

	const summary = $derived(taskSummary(app.data.tasks));
	const activeProjects = $derived(app.data.projects.filter((p) => p.status === 'active'));
	const deadlines = $derived(upcomingDeadlines(app.data.tasks, 10).slice(0, 7));
	const myOpen = $derived(app.data.tasks.filter((t) => t.assigneeId === app.meId && t.status !== 'completed').length);

	const hour = new Date().getHours();
	const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

	const throughputConfig = $derived.by((): ChartConfiguration => {
		const t = dailyThroughput(app.data.tasks, 14);
		return {
			type: 'line',
			data: {
				labels: t.labels.map(formatShort),
				datasets: [
					{ label: 'Completed', data: t.completed, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.12)', fill: true, tension: 0.35, pointRadius: 2 },
					{ label: 'Created', data: t.created, borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.08)', fill: true, tension: 0.35, pointRadius: 2 }
				]
			},
			options: baseOptions(app.isDark)
		};
	});

	const statusConfig = $derived.by((): ChartConfiguration => {
		const counts = countByStatus(app.data.tasks);
		return {
			type: 'doughnut',
			data: {
				labels: TASK_STATUSES.map((s) => s.label),
				datasets: [
					{
						data: TASK_STATUSES.map((s) => counts[s.id]),
						backgroundColor: TASK_STATUSES.map((s) => taskStatusColor[s.id]),
						borderColor: app.isDark ? '#0f172a' : '#ffffff',
						borderWidth: 2
					}
				]
			},
			options: doughnutOptions(app.isDark)
		};
	});
</script>

<svelte:head><title>Dashboard · FlowBoard</title></svelte:head>

<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1 class="page-title">{greeting}, {app.user?.name.split(' ')[0]} 👋</h1>
		<p class="page-subtitle">
			{formatDate(today(), { weekday: 'long', month: 'long', day: 'numeric' })} · You have {myOpen} open task{myOpen === 1 ? '' : 's'}.
		</p>
	</div>
	<a href="/board?assignee=me" class="btn-secondary">View my tasks <ArrowRight class="h-4 w-4" /></a>
</div>

<section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Key metrics">
	<StatCard label="Active projects" value={activeProjects.length} hint="{app.data.projects.length} total" icon={FolderKanban} tone="indigo" href="/projects" />
	<StatCard label="Total tasks" value={summary.total} hint="Across all projects" icon={ListTodo} tone="sky" href="/board" />
	<StatCard label="Completed" value={summary.completed} hint="{Math.round(summary.completionRate * 100)}% completion rate" icon={CircleCheckBig} tone="emerald" href="/reports" />
	<StatCard label="Pending" value={summary.pending} hint="Not yet completed" icon={Hourglass} tone="amber" href="/board" />
	<StatCard label="Overdue" value={summary.overdue} hint={summary.overdue ? 'Needs attention' : 'All on track'} icon={AlarmClock} tone="rose" href="/board?due=overdue" />
</section>

<div class="mt-6 grid gap-6 xl:grid-cols-3">
	<section class="card p-5 xl:col-span-2">
		<div class="mb-4 flex items-center justify-between">
			<div>
				<h2 class="font-semibold text-slate-900 dark:text-white">Task throughput</h2>
				<p class="text-sm text-slate-500">Created vs completed, last 14 days</p>
			</div>
			<a href="/reports" class="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">Reports</a>
		</div>
		<ChartCanvas config={throughputConfig} label="Line chart of tasks created and completed per day over the last 14 days" />
	</section>

	<section class="card p-5">
		<h2 class="font-semibold text-slate-900 dark:text-white">Tasks by status</h2>
		<p class="mb-4 text-sm text-slate-500">Current distribution</p>
		<ChartCanvas config={statusConfig} label="Doughnut chart of tasks by status" />
	</section>
</div>

<div class="mt-6 grid gap-6 xl:grid-cols-3">
	<section class="card p-5">
		<div class="mb-4 flex items-center justify-between">
			<h2 class="font-semibold text-slate-900 dark:text-white">Project progress</h2>
			<a href="/projects" class="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">All projects</a>
		</div>
		<ul class="space-y-4">
			{#each activeProjects as p (p.id)}
				{@const progress = projectProgress(p, app.data.tasks)}
				<li>
					<div class="mb-1.5 flex items-center justify-between gap-2 text-sm">
						<a href="/projects/{p.id}" class="truncate font-medium text-slate-700 hover:text-brand-700 dark:text-slate-200">{p.name}</a>
						<span class="text-slate-500 tabular-nums">{Math.round(progress * 100)}%</span>
					</div>
					<ProgressBar value={progress} color={p.color} label="{p.name} progress" />
					<p class="mt-1 text-xs text-slate-400">Due {formatDate(p.dueDate)}</p>
				</li>
			{:else}
				<li class="text-sm text-slate-400">No active projects.</li>
			{/each}
		</ul>
	</section>

	<section class="card p-5">
		<div class="mb-4 flex items-center justify-between">
			<h2 class="font-semibold text-slate-900 dark:text-white">Upcoming deadlines</h2>
			<a href="/calendar" class="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">Calendar</a>
		</div>
		<ul class="divide-y divide-slate-100 dark:divide-slate-800">
			{#each deadlines as t (t.id)}
				<li>
					<button type="button" class="flex w-full items-center gap-3 py-2.5 text-left" onclick={() => (openTaskId = t.id)}>
						<Avatar member={app.data.members.find((m) => m.id === t.assigneeId)} size="sm" />
						<span class="min-w-0 flex-1">
							<span class="block truncate text-sm font-medium text-slate-800 hover:text-brand-700 dark:text-slate-100">{t.title}</span>
							<span class="text-xs {isOverdue(t) ? 'font-medium text-rose-600' : 'text-slate-500'}">{dueLabel(t.dueDate!)}</span>
						</span>
						<Pill kind="priority" value={t.priority} />
					</button>
				</li>
			{:else}
				<li class="py-6 text-center text-sm text-slate-400">No upcoming deadlines 🎉</li>
			{/each}
		</ul>
	</section>

	<section class="card p-5">
		<div class="mb-4 flex items-center justify-between">
			<h2 class="font-semibold text-slate-900 dark:text-white">Recent activity</h2>
			<a href="/team" class="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">Team</a>
		</div>
		<ActivityFeed items={app.data.activity.slice(0, 6)} />
	</section>
</div>

<TaskDialogs bind:taskId={openTaskId} />
