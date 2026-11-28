<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import Toasts from '$lib/components/ui/Toasts.svelte';
	import { app } from '$lib/state/app.svelte';

	let { children } = $props();

	onMount(() => {
		let cleanup: (() => void) | undefined;
		app.init().then((fn) => (cleanup = fn));
		return () => cleanup?.();
	});

	// Keep <html class="dark"> in sync with the theme preference.
	$effect(() => {
		document.documentElement.classList.toggle('dark', app.isDark);
	});
</script>

{#if app.ready}
	{@render children()}
{:else}
	<div class="flex h-screen items-center justify-center" aria-busy="true">
		<div class="h-8 w-8 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" role="status">
			<span class="sr-only">Loading FlowBoard…</span>
		</div>
	</div>
{/if}

<Toasts />
