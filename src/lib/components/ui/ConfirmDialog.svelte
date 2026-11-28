<script lang="ts">
	import Modal from './Modal.svelte';

	interface Props {
		open: boolean;
		title: string;
		message: string;
		confirmLabel?: string;
		onconfirm: () => void;
		oncancel: () => void;
	}

	let { open, title, message, confirmLabel = 'Delete', onconfirm, oncancel }: Props = $props();
</script>

<Modal {open} {title} size="sm" onclose={oncancel}>
	<p class="text-sm text-slate-600 dark:text-slate-300">{message}</p>
	{#snippet footer()}
		<button type="button" class="btn-secondary" onclick={oncancel}>Cancel</button>
		<button type="button" class="btn-danger" onclick={onconfirm}>{confirmLabel}</button>
	{/snippet}
</Modal>
