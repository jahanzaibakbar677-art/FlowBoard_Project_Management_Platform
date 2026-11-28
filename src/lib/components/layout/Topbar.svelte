<script lang="ts">
	import { clickOutside } from '$lib/utils/actions';
	import { goto } from '$app/navigation';
	import { LogOut, Menu, Moon, Plus, Search, Settings, Sun, User } from '@lucide/svelte';
	import { app } from '$lib/state/app.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import NotificationsMenu from './NotificationsMenu.svelte';

	interface Props {
		onmenu: () => void;
		onnewtask: () => void;
	}
	let { onmenu, onnewtask }: Props = $props();

	let query = $state('');
	let userMenuOpen = $state(false);

	function search(e: SubmitEvent) {
		e.preventDefault();
		goto(`/board?q=${encodeURIComponent(query.trim())}`);
	}

	function toggleTheme() {
		app.mutate((d) => (d.settings.theme = app.isDark ? 'light' : 'dark'));
	}

	function logout() {
		userMenuOpen = false;
		app.logout();
		goto('/login');
	}

</script>

<header
	class="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/80"
>
	<button type="button" class="icon-btn lg:hidden" aria-label="Open navigation" onclick={onmenu}>
		<Menu class="h-5 w-5" />
	</button>

	<form class="relative hidden max-w-md flex-1 sm:block" role="search" onsubmit={search}>
		<Search class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
		<input
			class="input pl-9"
			type="search"
			placeholder="Search tasks, labels, people…"
			aria-label="Search tasks"
			bind:value={query}
		/>
	</form>

	<div class="ml-auto flex items-center gap-1 sm:gap-2">
		<button type="button" class="btn-primary hidden sm:inline-flex" onclick={onnewtask}>
			<Plus class="h-4 w-4" /> New task
		</button>
		<button type="button" class="icon-btn sm:hidden" aria-label="New task" onclick={onnewtask}>
			<Plus class="h-5 w-5" />
		</button>
		<button
			type="button"
			class="icon-btn"
			aria-label={app.isDark ? 'Switch to light mode' : 'Switch to dark mode'}
			onclick={toggleTheme}
		>
			{#if app.isDark}<Sun class="h-5 w-5" />{:else}<Moon class="h-5 w-5" />{/if}
		</button>
		<NotificationsMenu />

		<div class="relative" use:clickOutside={() => (userMenuOpen = false)}>
			<button
				type="button"
				class="ml-1 flex items-center gap-2 rounded-full p-0.5 hover:ring-2 hover:ring-slate-200 dark:hover:ring-slate-700"
				aria-haspopup="menu"
				aria-expanded={userMenuOpen}
				aria-label="Account menu"
				onclick={() => (userMenuOpen = !userMenuOpen)}
			>
				<Avatar member={app.me} />
			</button>
			{#if userMenuOpen}
				<div class="card absolute right-0 mt-2 w-56 overflow-hidden py-1 shadow-lg" role="menu">
					<div class="border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
						<p class="truncate text-sm font-medium text-slate-900 dark:text-white">{app.user?.name}</p>
						<p class="truncate text-xs text-slate-500">{app.user?.email}</p>
					</div>
					<a href="/settings" role="menuitem" class="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800" onclick={() => (userMenuOpen = false)}>
						<User class="h-4 w-4" /> Profile
					</a>
					<a href="/settings#workspace" role="menuitem" class="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800" onclick={() => (userMenuOpen = false)}>
						<Settings class="h-4 w-4" /> Settings
					</a>
					<button type="button" role="menuitem" class="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-600 hover:bg-slate-50 dark:hover:bg-slate-800" onclick={logout}>
						<LogOut class="h-4 w-4" /> Sign out
					</button>
				</div>
			{/if}
		</div>
	</div>
</header>
