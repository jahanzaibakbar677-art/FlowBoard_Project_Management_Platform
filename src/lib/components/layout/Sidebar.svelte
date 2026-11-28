<script lang="ts">
	import { page } from '$app/state';
	import {
		ChartColumn,
		CalendarDays,
		FolderKanban,
		LayoutDashboard,
		Settings,
		SquareKanban,
		Users,
		Bell,
		X
	} from '@lucide/svelte';
	import { app } from '$lib/state/app.svelte';
	import Logo from './Logo.svelte';

	interface Props {
		open: boolean;
		onclose: () => void;
	}
	let { open, onclose }: Props = $props();

	const nav = [
		{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
		{ href: '/projects', label: 'Projects', icon: FolderKanban },
		{ href: '/board', label: 'Kanban Board', icon: SquareKanban },
		{ href: '/team', label: 'Team', icon: Users },
		{ href: '/calendar', label: 'Calendar', icon: CalendarDays },
		{ href: '/reports', label: 'Reports', icon: ChartColumn },
		{ href: '/notifications', label: 'Notifications', icon: Bell },
		{ href: '/settings', label: 'Settings', icon: Settings }
	];

	const isActive = (href: string) => page.url.pathname === href || page.url.pathname.startsWith(href + '/');

	const activeProjects = $derived(app.data.projects.filter((p) => p.status === 'active').slice(0, 5));
</script>

<!-- Mobile backdrop -->
{#if open}
	<button
		type="button"
		class="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
		aria-label="Close navigation"
		onclick={onclose}
	></button>
{/if}

<aside
	class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 {open
		? 'translate-x-0'
		: '-translate-x-full'}"
	aria-label="Main navigation"
>
	<div class="flex h-16 items-center justify-between px-5">
		<a href="/dashboard" class="flex items-center gap-2.5" onclick={onclose}>
			<Logo />
			<span class="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">FlowBoard</span>
		</a>
		<button type="button" class="icon-btn lg:hidden" aria-label="Close navigation" onclick={onclose}>
			<X class="h-5 w-5" />
		</button>
	</div>

	<div class="mx-4 mb-4 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
		<p class="text-[11px] font-medium tracking-wide text-slate-400 uppercase">Workspace</p>
		<p class="truncate text-sm font-medium text-slate-700 dark:text-slate-200">{app.data.settings.workspaceName}</p>
	</div>

	<nav class="flex-1 space-y-1 overflow-y-auto px-3">
		{#each nav as item (item.href)}
			{@const active = isActive(item.href)}
			<a
				href={item.href}
				onclick={onclose}
				aria-current={active ? 'page' : undefined}
				class="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors {active
					? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200'
					: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'}"
			>
				<item.icon class="h-[18px] w-[18px] {active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 group-hover:text-slate-600'}" />
				<span class="flex-1">{item.label}</span>
				{#if item.href === '/notifications' && app.unreadCount}
					<span class="rounded-full bg-brand-600 px-1.5 text-[11px] font-semibold text-white">{app.unreadCount}</span>
				{/if}
			</a>
		{/each}

		<div class="pt-6">
			<p class="px-3 pb-2 text-[11px] font-medium tracking-wide text-slate-400 uppercase">Active projects</p>
			{#each activeProjects as p (p.id)}
				<a
					href="/projects/{p.id}"
					onclick={onclose}
					class="flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
				>
					<span class="h-2 w-2 rounded-full" style:background-color={p.color}></span>
					<span class="truncate">{p.name}</span>
				</a>
			{/each}
		</div>
	</nav>

	<div class="border-t border-slate-200 p-4 text-xs text-slate-400 dark:border-slate-800">
		Demo data is stored in your browser.
	</div>
</aside>
