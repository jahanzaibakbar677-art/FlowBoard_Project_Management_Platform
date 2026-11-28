<script lang="ts">
	import { goto } from '$app/navigation';
	import { app } from '$lib/state/app.svelte';

	$effect(() => {
		goto(app.user ? '/dashboard' : '/login', { replaceState: true });
	});
</script>
