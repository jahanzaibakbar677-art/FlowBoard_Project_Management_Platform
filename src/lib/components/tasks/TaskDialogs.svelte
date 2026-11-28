<!--
	Bundles the task detail view, the edit form and the delete confirmation so
	every page can open a task with a single bindable `taskId`.
-->
<script lang="ts">
	import TaskDetail from './TaskDetail.svelte';
	import TaskForm from './TaskForm.svelte';
	import ConfirmDialog from '$lib/components/ui/ConfirmDialog.svelte';
	import { app } from '$lib/state/app.svelte';
	import { deleteTask } from '$lib/services/workspace';
	import { toast } from '$lib/stores/toast';

	interface Props {
		taskId: string | null;
		onclose?: () => void;
	}
	let { taskId = $bindable(), onclose }: Props = $props();

	let editId = $state<string | null>(null);
	let deleteId = $state<string | null>(null);
	const editTask = $derived(editId ? (app.data.tasks.find((t) => t.id === editId) ?? null) : null);
	const deleteTitle = $derived(app.data.tasks.find((t) => t.id === deleteId)?.title ?? '');

	function close() {
		taskId = null;
		onclose?.();
	}

	function confirmDelete() {
		if (!deleteId) return;
		app.mutate((d) => deleteTask(d, deleteId!, app.meId));
		toast('Task deleted');
		deleteId = null;
		close();
	}
</script>

<TaskDetail
	taskId={editId || deleteId ? null : taskId}
	onclose={close}
	onedit={(id) => (editId = id)}
	ondelete={(id) => (deleteId = id)}
/>

<TaskForm open={!!editTask} task={editTask} onclose={() => (editId = null)} />

<ConfirmDialog
	open={!!deleteId}
	title="Delete task?"
	message="“{deleteTitle}” and its comments will be permanently removed."
	onconfirm={confirmDelete}
	oncancel={() => (deleteId = null)}
/>
