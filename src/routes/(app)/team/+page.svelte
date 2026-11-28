<script lang="ts">
	import { Mail, MapPin, Search, UserRoundCheck } from '@lucide/svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Pill from '$lib/components/ui/Pill.svelte';
	import ActivityFeed from '$lib/components/team/ActivityFeed.svelte';
	import TaskDialogs from '$lib/components/tasks/TaskDialogs.svelte';
	import { app } from '$lib/state/app.svelte';
	import { memberWorkload, workloadLevel } from '$lib/services/stats';
	import { assignTask, isOverdue } from '$lib/services/workspace';
	import { toast } from '$lib/stores/toast';
	import { dueLabel } from '$lib/utils/date';
	import type { Member } from '$lib/types';

	let search = $state('');
	let department = $state('');
	let selected = $state<Member | null>(null);
	let openTaskId = $state<string | null>(null);

	const workload = $derived(memberWorkload(app.data));
	const departments = $derived([...new Set(app.data.members.map((m) => m.department))].sort());
	const filtered = $derived(
		workload.filter(
			(w) =>
				(!department || w.member.department === department) &&
				`${w.member.name} ${w.member.title} ${w.member.email}`.toLowerCase().includes(search.trim().toLowerCase())
		)
	);
	const unassigned = $derived(app.data.tasks.filter((t) => !t.assigneeId && t.status !== 'completed'));
	const selectedTasks = $derived(
		selected ? app.data.tasks.filter((t) => t.assigneeId === selected!.id).sort((a, b) => (a.dueDate ?? '9').localeCompare(b.dueDate ?? '9')) : []
	);

	const levelStyle = {
		light: { bar: 'bg-sky-500', text: 'text-sky-600 dark:text-sky-400', label: 'Light' },
		balanced: { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', label: 'Balanced' },
		heavy: { bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400', label: 'Heavy' },
		over: { bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400', label: 'Over capacity' }
	};

	function assign(taskId: string, memberId: string) {
		if (!memberId) return;
		app.mutate((d) => assignTask(d, taskId, memberId, app.meId));
		toast(`Assigned to ${app.data.members.find((m) => m.id === memberId)?.name}`);
	}

	/** Suggest the member (in the task's project) with the lowest load. */
	function suggest(projectId: string) {
		const project = app.data.projects.find((p) => p.id === projectId);
		const pool = workload.filter((w) => !project || project.memberIds.includes(w.member.id));
		return pool.sort((a, b) => a.load - b.load)[0]?.member;
	}
</script>

<svelte:head><title>Team · FlowBoard</title></svelte:head>

<div class="mb-6">
	<h1 class="page-title">Team</h1>
	<p class="page-subtitle">{app.data.members.length} members · workload is open tasks relative to each person's capacity</p>
</div>

<div class="card mb-6 flex flex-wrap items-center gap-3 p-3">
	<div class="relative min-w-48 flex-1">
		<Search class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
		<label for="m-search" class="sr-only">Search members</label>
		<input id="m-search" type="search" class="input pl-9" placeholder="Search by name, role or email…" bind:value={search} />
	</div>
	<label for="m-dept" class="sr-only">Department</label>
	<select id="m-dept" class="input w-auto" bind:value={department}>
		<option value="">All departments</option>
		{#each departments as d (d)}<option value={d}>{d}</option>{/each}
	</select>
</div>

<div class="grid gap-6 xl:grid-cols-3">
	<section class="xl:col-span-2" aria-label="Team members">
		<div class="grid gap-4 sm:grid-cols-2">
			{#each filtered as w (w.member.id)}
				{@const lvl = levelStyle[workloadLevel(w.load)]}
				<article class="card flex flex-col p-5">
					<div class="flex items-start gap-3">
						<Avatar member={w.member} size="md" showStatus />
						<div class="min-w-0 flex-1">
							<h2 class="truncate font-semibold text-slate-900 dark:text-white">
								{w.member.name}{#if w.member.id === app.meId}<span class="ml-1 text-xs font-normal text-slate-400">(you)</span>{/if}
							</h2>
							<p class="truncate text-sm text-slate-500">{w.member.title} · {w.member.department}</p>
						</div>
					</div>
					<div class="mt-3 space-y-1 text-xs text-slate-500">
						<p class="flex items-center gap-1.5 truncate"><Mail class="h-3.5 w-3.5" /> {w.member.email}</p>
						<p class="flex items-center gap-1.5"><MapPin class="h-3.5 w-3.5" /> {w.member.location}</p>
					</div>
					<div class="mt-4">
						<div class="mb-1 flex justify-between text-xs">
							<span class="font-medium {lvl.text}">{lvl.label}</span>
							<span class="text-slate-500 tabular-nums">{w.open} / {w.member.capacity} open</span>
						</div>
						<div class="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="meter" aria-label="{w.member.name} workload" aria-valuenow={w.open} aria-valuemin={0} aria-valuemax={w.member.capacity}>
							<div class="h-full rounded-full {lvl.bar} transition-[width]" style:width="{Math.min(100, w.load * 100)}%"></div>
						</div>
						<p class="mt-2 text-xs text-slate-500">{w.completed} completed{#if w.overdue} · <span class="font-medium text-rose-600">{w.overdue} overdue</span>{/if}</p>
					</div>
					<button type="button" class="btn-secondary mt-4 w-full" onclick={() => (selected = w.member)}>View profile & tasks</button>
				</article>
			{:else}
				<p class="text-sm text-slate-400">No members match your search.</p>
			{/each}
		</div>
	</section>

	<div class="space-y-6">
		<section class="card p-5" aria-labelledby="unassigned-h">
			<h2 id="unassigned-h" class="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
				<UserRoundCheck class="h-5 w-5 text-brand-600" /> Assign tasks
			</h2>
			<p class="mb-4 text-sm text-slate-500">{unassigned.length} open task{unassigned.length === 1 ? '' : 's'} without an owner.</p>
			<ul class="space-y-3">
				{#each unassigned as t (t.id)}
					{@const s = suggest(t.projectId)}
					<li class="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
						<button type="button" class="text-left text-sm font-medium text-slate-800 hover:text-brand-700 dark:text-slate-100" onclick={() => (openTaskId = t.id)}>{t.title}</button>
						<p class="mb-2 text-xs text-slate-500">{app.data.projects.find((p) => p.id === t.projectId)?.name}</p>
						<div class="flex gap-2">
							<label for="assign-{t.id}" class="sr-only">Assign {t.title}</label>
							<select id="assign-{t.id}" class="input py-1.5" onchange={(e) => assign(t.id, e.currentTarget.value)}>
								<option value="">Choose member…</option>
								{#each workload as w (w.member.id)}<option value={w.member.id}>{w.member.name} ({w.open}/{w.member.capacity})</option>{/each}
							</select>
							{#if s}
								<button type="button" class="btn-secondary shrink-0 px-2.5 py-1.5 text-xs" title="Least-loaded member on this project" onclick={() => assign(t.id, s.id)}>
									Suggest: {s.name.split(' ')[0]}
								</button>
							{/if}
						</div>
					</li>
				{:else}
					<li class="text-sm text-slate-400">Every open task has an owner. 🎉</li>
				{/each}
			</ul>
		</section>

		<section class="card p-5">
			<h2 class="mb-4 font-semibold text-slate-900 dark:text-white">Team activity</h2>
			<ActivityFeed items={app.data.activity.slice(0, 12)} />
		</section>
	</div>
</div>

<Modal open={!!selected} title={selected?.name ?? ''} description={selected ? `${selected.title} · ${selected.department}` : ''} size="lg" onclose={() => (selected = null)}>
	{#if selected}
		<div class="mb-5 flex items-center gap-4">
			<Avatar member={selected} size="lg" showStatus />
			<div class="text-sm text-slate-600 dark:text-slate-300">
				<p class="flex items-center gap-1.5"><Mail class="h-4 w-4" /> <a class="hover:underline" href="mailto:{selected.email}">{selected.email}</a></p>
				<p class="mt-1 flex items-center gap-1.5"><MapPin class="h-4 w-4" /> {selected.location} · {selected.online ? 'Online' : 'Offline'}</p>
			</div>
		</div>
		<h3 class="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">Assigned tasks ({selectedTasks.length})</h3>
		<ul class="divide-y divide-slate-100 dark:divide-slate-800">
			{#each selectedTasks as t (t.id)}
				<li>
					<button type="button" class="flex w-full items-center gap-3 py-2 text-left" onclick={() => { selected = null; openTaskId = t.id; }}>
						<span class="min-w-0 flex-1">
							<span class="block truncate text-sm font-medium {t.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}">{t.title}</span>
							{#if t.dueDate && t.status !== 'completed'}<span class="text-xs {isOverdue(t) ? 'text-rose-600' : 'text-slate-500'}">{dueLabel(t.dueDate)}</span>{/if}
						</span>
						<Pill kind="task" value={t.status} />
					</button>
				</li>
			{:else}
				<li class="py-4 text-sm text-slate-400">No tasks assigned.</li>
			{/each}
		</ul>
	{/if}
</Modal>

<TaskDialogs bind:taskId={openTaskId} />
