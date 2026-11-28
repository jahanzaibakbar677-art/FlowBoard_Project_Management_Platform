<script lang="ts">
	import { Download } from '@lucide/svelte';
	import type { ChartConfiguration } from 'chart.js';
	import ChartCanvas from '$lib/components/charts/ChartCanvas.svelte';
	import { priorityColor, taskStatusColor } from '$lib/components/ui/Badges';
	import { app } from '$lib/state/app.svelte';
	import {
		activitySummary,
		countByPriority,
		countByStatus,
		dailyThroughput,
		localDay,
		memberWorkload,
		projectProgress,
		taskSummary
	} from '$lib/services/stats';
	import { baseOptions, chartColors, doughnutOptions } from '$lib/utils/chartTheme';
	import { addDays, diffDays, formatDate, formatShort, today } from '$lib/utils/date';
	import { PRIORITIES, TASK_STATUSES } from '$lib/types';

	let range = $state<7 | 14 | 30 | 'custom'>(14);
	let customFrom = $state(addDays(today(), -13));
	let customTo = $state(today());
	let projectId = $state('');

	const from = $derived(range === 'custom' ? customFrom : addDays(today(), -(range - 1)));
	const to = $derived(range === 'custom' ? customTo : today());
	const days = $derived(Math.max(1, Math.min(90, diffDays(from, to) + 1)));
	const rangeValid = $derived(from <= to);

	const tasks = $derived(projectId ? app.data.tasks.filter((t) => t.projectId === projectId) : app.data.tasks);
	const summary = $derived(taskSummary(tasks));
	const period = $derived(activitySummary({ ...app.data, tasks }, from, to));

	const metrics = $derived([
		{ label: 'Tasks created', value: period.created },
		{ label: 'Tasks completed', value: period.completed },
		{ label: 'Comments posted', value: period.comments },
		{ label: 'Completion rate (all time)', value: `${Math.round(summary.completionRate * 100)}%` }
	]);

	const completionConfig = $derived.by((): ChartConfiguration => {
		const t = dailyThroughput(tasks, days, to);
		return {
			type: 'bar',
			data: {
				labels: t.labels.map(formatShort),
				datasets: [
					{ label: 'Completed', data: t.completed, backgroundColor: '#10b981', borderRadius: 4 },
					{ label: 'Created', data: t.created, backgroundColor: '#a5b4fc', borderRadius: 4 }
				]
			},
			options: baseOptions(app.isDark)
		};
	});

	const projectConfig = $derived.by((): ChartConfiguration => {
		const projects = app.data.projects;
		const c = chartColors(app.isDark);
		return {
			type: 'bar',
			data: {
				labels: projects.map((p) => p.name),
				datasets: [
					{
						label: 'Progress %',
						data: projects.map((p) => Math.round(projectProgress(p, app.data.tasks) * 100)),
						backgroundColor: projects.map((p) => p.color),
						borderRadius: 4,
						barThickness: 18
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				indexAxis: 'y',
				plugins: { legend: { display: false } },
				scales: {
					x: { min: 0, max: 100, ticks: { color: c.text }, grid: { color: c.grid }, border: { display: false } },
					y: { ticks: { color: c.text }, grid: { display: false }, border: { display: false } }
				}
			}
		} as ChartConfiguration;
	});

	const priorityConfig = $derived.by((): ChartConfiguration => {
		const c = countByPriority(tasks);
		return {
			type: 'doughnut',
			data: {
				labels: PRIORITIES.map((p) => p.label),
				datasets: [{ data: PRIORITIES.map((p) => c[p.id]), backgroundColor: PRIORITIES.map((p) => priorityColor[p.id]), borderColor: app.isDark ? '#0f172a' : '#fff', borderWidth: 2 }]
			},
			options: doughnutOptions(app.isDark)
		};
	});

	const statusConfig = $derived.by((): ChartConfiguration => {
		const c = countByStatus(tasks);
		return {
			type: 'bar',
			data: {
				labels: TASK_STATUSES.map((s) => s.label),
				datasets: [{ label: 'Tasks', data: TASK_STATUSES.map((s) => c[s.id]), backgroundColor: TASK_STATUSES.map((s) => taskStatusColor[s.id]), borderRadius: 6 }]
			},
			options: baseOptions(app.isDark, { legend: false })
		};
	});

	const workloadConfig = $derived.by((): ChartConfiguration => {
		const w = memberWorkload({ ...app.data, tasks });
		return {
			type: 'bar',
			data: {
				labels: w.map((x) => x.member.name.split(' ')[0]),
				datasets: [
					{ label: 'Open', data: w.map((x) => x.open - x.overdue), backgroundColor: '#6366f1', borderRadius: 4 },
					{ label: 'Overdue', data: w.map((x) => x.overdue), backgroundColor: '#f43f5e', borderRadius: 4 },
					{ label: 'Completed', data: w.map((x) => x.completed), backgroundColor: '#10b981', borderRadius: 4 },
					{ type: 'line', label: 'Capacity', data: w.map((x) => x.member.capacity), borderColor: '#f59e0b', borderDash: [6, 4], pointRadius: 3, backgroundColor: '#f59e0b' }
				]
			},
			options: baseOptions(app.isDark, { stacked: true })
		} as ChartConfiguration;
	});

	/** Per-day breakdown for the selected range (newest first). */
	const daily = $derived.by(() => {
		if (!rangeValid) return [];
		return Array.from({ length: days }, (_, i) => {
			const day = addDays(to, -i);
			return {
				day,
				created: tasks.filter((t) => localDay(t.createdAt) === day).length,
				completed: tasks.filter((t) => t.completedAt && localDay(t.completedAt) === day).length,
				comments: app.data.comments.filter((c) => localDay(c.createdAt) === day && tasks.some((t) => t.id === c.taskId)).length
			};
		});
	});

	function exportCsv() {
		const rows = [['Date', 'Created', 'Completed', 'Comments'], ...daily.map((d) => [d.day, d.created, d.completed, d.comments])];
		const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
		const a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = `flowboard-activity-${from}_to_${to}.csv`;
		a.click();
		URL.revokeObjectURL(a.href);
	}
</script>

<svelte:head><title>Reports · FlowBoard</title></svelte:head>

<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1 class="page-title">Reports & analytics</h1>
		<p class="page-subtitle">Live metrics calculated from your workspace data.</p>
	</div>
	<div class="flex flex-wrap items-center gap-2">
		<label for="r-project" class="sr-only">Project</label>
		<select id="r-project" class="input w-auto" bind:value={projectId}>
			<option value="">All projects</option>
			{#each app.data.projects as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
		</select>
		<label for="r-range" class="sr-only">Date range</label>
		<select id="r-range" class="input w-auto" bind:value={range}>
			<option value={7}>Last 7 days</option>
			<option value={14}>Last 14 days</option>
			<option value={30}>Last 30 days</option>
			<option value="custom">Custom range</option>
		</select>
		{#if range === 'custom'}
			<label class="sr-only" for="r-from">From</label>
			<input id="r-from" type="date" class="input w-auto" bind:value={customFrom} max={customTo} />
			<label class="sr-only" for="r-to">To</label>
			<input id="r-to" type="date" class="input w-auto" bind:value={customTo} min={customFrom} />
		{/if}
	</div>
</div>

{#if !rangeValid}
	<p class="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">The start date must be before the end date.</p>
{/if}

<section class="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Summary for selected period">
	{#each metrics as m (m.label)}
		<div class="card p-4">
			<p class="text-sm text-slate-500">{m.label}</p>
			<p class="mt-1 text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">{m.value}</p>
			<p class="text-xs text-slate-400">{m.label.includes('all time') ? `${summary.completed} of ${summary.total} tasks` : `${formatDate(from)} – ${formatDate(to)}`}</p>
		</div>
	{/each}
</section>

<div class="grid gap-6 xl:grid-cols-2">
	<section class="card p-5 xl:col-span-2">
		<h2 class="font-semibold text-slate-900 dark:text-white">Task completion</h2>
		<p class="mb-4 text-sm text-slate-500">Tasks completed and created per day</p>
		<ChartCanvas config={completionConfig} label="Bar chart of tasks completed and created per day in the selected range" height={280} />
	</section>

	<section class="card p-5">
		<h2 class="font-semibold text-slate-900 dark:text-white">Project progress</h2>
		<p class="mb-4 text-sm text-slate-500">Share of tasks completed per project</p>
		<ChartCanvas config={projectConfig} label="Horizontal bar chart of completion percentage per project" />
	</section>

	<section class="card p-5">
		<h2 class="font-semibold text-slate-900 dark:text-white">Tasks by priority</h2>
		<p class="mb-4 text-sm text-slate-500">All tasks{projectId ? ' in this project' : ''}</p>
		<ChartCanvas config={priorityConfig} label="Doughnut chart of tasks by priority" />
	</section>

	<section class="card p-5">
		<h2 class="font-semibold text-slate-900 dark:text-white">Tasks by status</h2>
		<p class="mb-4 text-sm text-slate-500">Where work currently sits</p>
		<ChartCanvas config={statusConfig} label="Bar chart of tasks by status" />
	</section>

	<section class="card p-5">
		<h2 class="font-semibold text-slate-900 dark:text-white">Team workload</h2>
		<p class="mb-4 text-sm text-slate-500">Open, overdue and completed tasks vs capacity</p>
		<ChartCanvas config={workloadConfig} label="Stacked bar chart of each member's open, overdue and completed tasks with a capacity line" />
	</section>

	<section class="card overflow-hidden xl:col-span-2">
		<div class="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
			<div>
				<h2 class="font-semibold text-slate-900 dark:text-white">Daily activity summary</h2>
				<p class="text-sm text-slate-500">{formatDate(from)} – {formatDate(to)}</p>
			</div>
			<button type="button" class="btn-secondary" onclick={exportCsv} disabled={!daily.length}><Download class="h-4 w-4" /> Export CSV</button>
		</div>
		<div class="max-h-96 overflow-auto">
			<table class="w-full text-left text-sm">
				<thead class="sticky top-0 border-y border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-900">
					<tr>
						<th scope="col" class="px-5 py-2.5 font-medium">Date</th>
						<th scope="col" class="px-5 py-2.5 text-right font-medium">Created</th>
						<th scope="col" class="px-5 py-2.5 text-right font-medium">Completed</th>
						<th scope="col" class="px-5 py-2.5 text-right font-medium">Comments</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-slate-100 dark:divide-slate-800">
					{#each daily as d (d.day)}
						<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40 {d.day === today() ? 'font-medium' : ''}">
							<td class="px-5 py-2 text-slate-700 dark:text-slate-300">{formatDate(d.day, { weekday: 'short', month: 'short', day: 'numeric' })}</td>
							<td class="px-5 py-2 text-right tabular-nums">{d.created}</td>
							<td class="px-5 py-2 text-right text-emerald-600 tabular-nums dark:text-emerald-400">{d.completed}</td>
							<td class="px-5 py-2 text-right tabular-nums">{d.comments}</td>
						</tr>
					{:else}
						<tr><td colspan="4" class="px-5 py-6 text-center text-slate-400">No data for this range.</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</div>
