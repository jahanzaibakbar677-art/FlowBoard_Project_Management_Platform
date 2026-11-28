<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Sidebar from '$lib/components/layout/Sidebar.svelte';
	import Topbar from '$lib/components/layout/Topbar.svelte';
	import TaskForm from '$lib/components/tasks/TaskForm.svelte';
	import { app } from '$lib/state/app.svelte';

	let { children } = $props();

	let sidebarOpen = $state(false);
	let newTaskOpen = $state(false);

	// Route guard: the whole (app) group requires a session.
	$effect(() => {
		if (!app.user) goto(`/login?redirect=${encodeURIComponent(page.url.pathname)}`, { replaceState: true });
	});

	// When on a project page, pre-select that project for new tasks.
	const defaults = $derived(page.params.id ? { projectId: page.params.id } : {});
</script>

{#if app.user}
	<a href="#main" class="sr-only z-50 rounded bg-white px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
	<Sidebar open={sidebarOpen} onclose={() => (sidebarOpen = false)} />
	<div class="lg:pl-64">
		<Topbar onmenu={() => (sidebarOpen = true)} onnewtask={() => (newTaskOpen = true)} />
		<main id="main" class="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:py-8">
			{@render children()}
		</main>
	</div>
	<TaskForm open={newTaskOpen} {defaults} onclose={() => (newTaskOpen = false)} />
{/if}
