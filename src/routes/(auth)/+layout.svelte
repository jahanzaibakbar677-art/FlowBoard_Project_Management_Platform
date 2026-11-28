<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { CircleCheck } from '@lucide/svelte';
	import Logo from '$lib/components/layout/Logo.svelte';
	import { app } from '$lib/state/app.svelte';

	let { children } = $props();

	// Signed-in users skip the auth screens (and return to where the guard sent them from).
	$effect(() => {
		if (!app.user) return;
		const target = page.url.searchParams.get('redirect');
		const safe = target && target.startsWith('/') && !target.startsWith('//') ? target : '/dashboard';
		goto(safe, { replaceState: true });
	});

	const points = [
		'Kanban boards with drag-and-drop',
		'Team workload at a glance',
		'Calendar for deadlines & milestones',
		'Reports that update in real time'
	];
</script>

<div class="grid min-h-screen lg:grid-cols-2">
	<aside class="relative hidden overflow-hidden bg-linear-to-br from-brand-700 via-brand-600 to-violet-600 p-12 text-white lg:flex lg:flex-col">
		<div class="flex items-center gap-2.5">
			<Logo />
			<span class="text-xl font-semibold">FlowBoard</span>
		</div>
		<div class="my-auto max-w-md">
			<h2 class="text-4xl leading-tight font-semibold">Plan, track and ship work — together.</h2>
			<p class="mt-4 text-brand-100">FlowBoard keeps projects, tasks and people in one calm, organized place.</p>
			<ul class="mt-8 space-y-3">
				{#each points as p (p)}
					<li class="flex items-center gap-3 text-brand-50"><CircleCheck class="h-5 w-5 text-emerald-300" /> {p}</li>
				{/each}
			</ul>
		</div>
		<p class="text-sm text-brand-200">Portfolio demo · data is stored only in your browser</p>
		<div class="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-white/10 blur-2xl"></div>
	</aside>

	<main class="flex items-center justify-center p-6 sm:p-12">
		<div class="w-full max-w-sm">
			<div class="mb-8 flex items-center gap-2.5 lg:hidden">
				<Logo />
				<span class="text-xl font-semibold text-slate-900 dark:text-white">FlowBoard</span>
			</div>
			{@render children()}
		</div>
	</main>
</div>
