<script lang="ts">
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import { app } from '$lib/state/app.svelte';
	import { relativeTime } from '$lib/utils/date';
	import type { Activity } from '$lib/types';

	interface Props {
		items: Activity[];
		emptyText?: string;
	}
	let { items, emptyText = 'No activity yet.' }: Props = $props();

	const memberById = (id: string) => app.data.members.find((m) => m.id === id);
	const projectById = (id?: string) => (id ? app.data.projects.find((p) => p.id === id) : undefined);
</script>

<ol class="relative space-y-4">
	{#each items as a (a.id)}
		{@const actor = memberById(a.actorId)}
		{@const project = projectById(a.projectId)}
		<li class="flex gap-3">
			<Avatar member={actor} size="sm" />
			<div class="min-w-0 flex-1 text-sm">
				<p class="text-slate-700 dark:text-slate-300">
					<span class="font-medium text-slate-900 dark:text-white">{actor?.id === app.meId ? 'You' : (actor?.name ?? 'Someone')}</span>
					{a.message}
				</p>
				<p class="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
					{relativeTime(a.createdAt)}
					{#if project}
						<span aria-hidden="true">·</span>
						<a href="/projects/{project.id}" class="inline-flex items-center gap-1 hover:text-slate-600 dark:hover:text-slate-200">
							<span class="h-1.5 w-1.5 rounded-full" style:background-color={project.color}></span>{project.name}
						</a>
					{/if}
				</p>
			</div>
		</li>
	{:else}
		<li class="py-6 text-center text-sm text-slate-400">{emptyText}</li>
	{/each}
</ol>
