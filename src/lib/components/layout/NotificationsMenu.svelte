<script lang="ts">
	import { clickOutside } from '$lib/utils/actions';
	import { goto } from '$app/navigation';
	import { Bell, CheckCheck } from '@lucide/svelte';
	import { app } from '$lib/state/app.svelte';
	import { relativeTime } from '$lib/utils/date';
	import type { AppNotification } from '$lib/types';

	let open = $state(false);
	const recent = $derived(app.data.notifications.slice(0, 6));

	function markAll() {
		app.mutate((d) => d.notifications.forEach((n) => (n.read = true)));
	}

	function openNotification(n: AppNotification) {
		app.mutate((d) => {
			const x = d.notifications.find((y) => y.id === n.id);
			if (x) x.read = true;
		});
		open = false;
		if (n.href) goto(n.href);
	}

</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (open = false)} />

<div class="relative" use:clickOutside={() => (open = false)}>
	<button
		type="button"
		class="icon-btn relative"
		aria-label="Notifications{app.unreadCount ? ` (${app.unreadCount} unread)` : ''}"
		aria-haspopup="true"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		<Bell class="h-5 w-5" />
		{#if app.unreadCount}
			<span class="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
				{app.unreadCount}
			</span>
		{/if}
	</button>

	{#if open}
		<div class="card fixed inset-x-3 top-16 mt-2 overflow-hidden shadow-xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:w-96">
			<div class="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
				<h2 class="text-sm font-semibold text-slate-900 dark:text-white">Notifications</h2>
				<button type="button" class="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline disabled:opacity-40 dark:text-brand-400" onclick={markAll} disabled={!app.unreadCount}>
					<CheckCheck class="h-3.5 w-3.5" /> Mark all read
				</button>
			</div>
			<ul class="max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
				{#each recent as n (n.id)}
					<li>
						<button type="button" class="flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60" onclick={() => openNotification(n)}>
							<span class="mt-1.5 h-2 w-2 shrink-0 rounded-full {n.read ? 'bg-transparent' : 'bg-brand-500'}"></span>
							<span class="min-w-0 flex-1">
								<span class="block text-sm font-medium text-slate-800 dark:text-slate-100">{n.title}</span>
								<span class="block text-sm text-slate-500 dark:text-slate-400">{n.body}</span>
								<span class="mt-0.5 block text-xs text-slate-400">{relativeTime(n.createdAt)}</span>
							</span>
						</button>
					</li>
				{:else}
					<li class="px-4 py-8 text-center text-sm text-slate-500">You're all caught up.</li>
				{/each}
			</ul>
			<a href="/notifications" class="block border-t border-slate-100 px-4 py-2.5 text-center text-sm font-medium text-brand-600 hover:bg-slate-50 dark:border-slate-800 dark:text-brand-400 dark:hover:bg-slate-800" onclick={() => (open = false)}>
				View all notifications
			</a>
		</div>
	{/if}
</div>
