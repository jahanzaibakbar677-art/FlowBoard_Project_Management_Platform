<script lang="ts">
	import { goto } from '$app/navigation';
	import { Bell, BellOff, CheckCheck, MessageSquare, Clock, FolderKanban, UserPlus, Trash2 } from '@lucide/svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import { app } from '$lib/state/app.svelte';
	import { relativeTime } from '$lib/utils/date';
	import type { AppNotification } from '$lib/types';

	const TABS = ['all', 'unread'] as const;
	let tab = $state<'all' | 'unread'>('all');
	const list = $derived(app.data.notifications.filter((n) => tab === 'all' || !n.read));

	const icons = { taskAssigned: UserPlus, comments: MessageSquare, dueSoon: Clock, projectUpdates: FolderKanban };

	function setRead(id: string, read: boolean) {
		app.mutate((d) => {
			const n = d.notifications.find((x) => x.id === id);
			if (n) n.read = read;
		});
	}
	function remove(id: string) {
		app.mutate((d) => (d.notifications = d.notifications.filter((n) => n.id !== id)));
	}
	function open(n: AppNotification) {
		setRead(n.id, true);
		if (n.href) goto(n.href);
	}
</script>

<svelte:head><title>Notifications · FlowBoard</title></svelte:head>

<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1 class="page-title">Notifications</h1>
		<p class="page-subtitle">{app.unreadCount} unread · manage categories in <a class="text-brand-600 hover:underline dark:text-brand-400" href="/settings">Settings</a></p>
	</div>
	<div class="flex gap-2">
		<button type="button" class="btn-secondary" disabled={!app.unreadCount} onclick={() => app.mutate((d) => d.notifications.forEach((n) => (n.read = true)))}>
			<CheckCheck class="h-4 w-4" /> Mark all read
		</button>
		<button type="button" class="btn-secondary" disabled={!app.data.notifications.length} onclick={() => app.mutate((d) => (d.notifications = []))}>
			<Trash2 class="h-4 w-4" /> Clear all
		</button>
	</div>
</div>

<div class="mx-auto max-w-3xl">
	<div class="mb-4 flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800" role="tablist">
		{#each TABS as t (t)}
			<button type="button" role="tab" aria-selected={tab === t} class="flex-1 rounded-md py-1.5 text-sm font-medium capitalize {tab === t ? 'bg-white shadow-sm dark:bg-slate-900' : 'text-slate-500'}" onclick={() => (tab = t)}>
				{t}{t === 'unread' && app.unreadCount ? ` (${app.unreadCount})` : ''}
			</button>
		{/each}
	</div>

	<div class="card overflow-hidden">
		{#if list.length}
			<ul class="divide-y divide-slate-100 dark:divide-slate-800">
				{#each list as n (n.id)}
					{@const Icon = icons[n.kind] ?? Bell}
					<li class="flex items-start gap-3 px-4 py-3.5 {n.read ? '' : 'bg-brand-50/50 dark:bg-brand-500/5'}">
						<span class="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800"><Icon class="h-4 w-4" /></span>
						<button type="button" class="min-w-0 flex-1 text-left" onclick={() => open(n)}>
							<span class="block text-sm font-medium text-slate-900 dark:text-white">{n.title}{#if !n.read}<span class="ml-2 inline-block h-2 w-2 rounded-full bg-brand-500" aria-label="unread"></span>{/if}</span>
							<span class="block text-sm text-slate-600 dark:text-slate-300">{n.body}</span>
							<span class="mt-0.5 block text-xs text-slate-400">{relativeTime(n.createdAt)}</span>
						</button>
						<div class="flex shrink-0 gap-1">
							<button type="button" class="icon-btn h-8 w-8" aria-label={n.read ? 'Mark as unread' : 'Mark as read'} title={n.read ? 'Mark as unread' : 'Mark as read'} onclick={() => setRead(n.id, !n.read)}>
								{#if n.read}<Bell class="h-4 w-4" />{:else}<CheckCheck class="h-4 w-4" />{/if}
							</button>
							<button type="button" class="icon-btn h-8 w-8" aria-label="Delete notification" onclick={() => remove(n.id)}><Trash2 class="h-4 w-4" /></button>
						</div>
					</li>
				{/each}
			</ul>
		{:else}
			<EmptyState icon={BellOff} title={tab === 'unread' ? 'No unread notifications' : 'No notifications'} message="New assignments, comments and reminders will appear here." />
		{/if}
	</div>
</div>
