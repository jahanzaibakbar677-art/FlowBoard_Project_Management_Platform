<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} · FlowBoard</title></svelte:head>

<main class="flex min-h-screen flex-col items-center justify-center p-6 text-center">
	<p class="text-sm font-semibold text-brand-600">{page.status}</p>
	<h1 class="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
		{page.status === 404 ? 'Page not found' : 'Something went wrong'}
	</h1>
	<p class="mt-2 text-slate-500">{page.error?.message}</p>
	<a href="/dashboard" class="btn-primary mt-6">Back to dashboard</a>
</main>
