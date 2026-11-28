<script lang="ts">
	import { untrack } from 'svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import { app } from '$lib/state/app.svelte';
	import { createTask, updateTask, type TaskInput } from '$lib/services/workspace';
	import { taskSchema, validate, type FieldErrors } from '$lib/validation/schemas';
	import { toast } from '$lib/stores/toast';
	import { PRIORITIES, TASK_STATUSES, type Task } from '$lib/types';

	interface Props {
		open: boolean;
		/** Task to edit; omit to create a new one. */
		task?: Task | null;
		/** Defaults for a new task (e.g. column or project it was created from). */
		defaults?: Partial<TaskInput>;
		onclose: () => void;
		onsaved?: (task: Task) => void;
	}

	let { open, task = null, defaults = {}, onclose, onsaved }: Props = $props();

	let form = $state(blank());
	let labelsText = $state('');
	let errors = $state<FieldErrors>({});

	function blank(): TaskInput {
		return {
			title: '',
			description: '',
			projectId: app.data.projects[0]?.id ?? '',
			status: 'todo',
			priority: 'medium',
			assigneeId: null,
			dueDate: null,
			labels: []
		};
	}

	// Reset the form each time the dialog opens.
	$effect(() => {
		if (!open) return;
		const current = task;
		untrack(() => reset(current));
	});

	function reset(task: Task | null) {
		const base: TaskInput = task
			? {
					title: task.title,
					description: task.description,
					projectId: task.projectId,
					status: task.status,
					priority: task.priority,
					assigneeId: task.assigneeId,
					dueDate: task.dueDate,
					labels: [...task.labels]
				}
			: { ...blank(), ...defaults };
		form = base;
		labelsText = base.labels.join(', ');
		errors = {};
	}

	const project = $derived(app.data.projects.find((p) => p.id === form.projectId));
	const assignable = $derived(
		project ? app.data.members.filter((m) => project.memberIds.includes(m.id)) : app.data.members
	);
	const openCount = (memberId: string) =>
		app.data.tasks.filter((t) => t.assigneeId === memberId && t.status !== 'completed').length;

	function submit(e: SubmitEvent) {
		e.preventDefault();
		const labels = labelsText
			.split(',')
			.map((l) => l.trim().toLowerCase())
			.filter(Boolean);
		const result = validate(taskSchema, { ...form, labels: [...new Set(labels)] });
		if (!result.ok) {
			errors = result.errors;
			return;
		}
		const input = result.data as TaskInput;
		const saved = app.mutate((d) => (task ? updateTask(d, task.id, input, app.meId) : createTask(d, input, app.meId)));
		if (saved) {
			toast(task ? 'Task updated' : 'Task created');
			onsaved?.(saved);
		}
		onclose();
	}
</script>

<Modal {open} title={task ? 'Edit task' : 'New task'} size="lg" {onclose}>
	<form id="task-form" class="grid gap-4 sm:grid-cols-2" onsubmit={submit} novalidate>
		<div class="sm:col-span-2">
			<label class="label" for="task-title">Title</label>
			<input id="task-title" class="input" bind:value={form.title} aria-invalid={!!errors.title} aria-describedby="task-title-err" placeholder="e.g. Design the pricing page" />
			{#if errors.title}<p id="task-title-err" class="field-error">{errors.title}</p>{/if}
		</div>

		<div class="sm:col-span-2">
			<label class="label" for="task-desc">Description</label>
			<textarea id="task-desc" class="input min-h-24" rows="3" bind:value={form.description} placeholder="Add more detail…"></textarea>
			{#if errors.description}<p class="field-error">{errors.description}</p>{/if}
		</div>

		<div>
			<label class="label" for="task-project">Project</label>
			<select id="task-project" class="input" bind:value={form.projectId} aria-invalid={!!errors.projectId}>
				{#each app.data.projects as p (p.id)}
					<option value={p.id}>{p.name}</option>
				{/each}
			</select>
			{#if errors.projectId}<p class="field-error">{errors.projectId}</p>{/if}
		</div>

		<div>
			<label class="label" for="task-assignee">Assignee</label>
			<select id="task-assignee" class="input" bind:value={form.assigneeId}>
				<option value={null}>Unassigned</option>
				{#each assignable as m (m.id)}
					<option value={m.id}>{m.name} · {openCount(m.id)}/{m.capacity} open</option>
				{/each}
			</select>
		</div>

		<div>
			<label class="label" for="task-status">Status</label>
			<select id="task-status" class="input" bind:value={form.status}>
				{#each TASK_STATUSES as s (s.id)}<option value={s.id}>{s.label}</option>{/each}
			</select>
		</div>

		<div>
			<label class="label" for="task-priority">Priority</label>
			<select id="task-priority" class="input" bind:value={form.priority}>
				{#each PRIORITIES as p (p.id)}<option value={p.id}>{p.label}</option>{/each}
			</select>
		</div>

		<div>
			<label class="label" for="task-due">Due date</label>
			<input
				id="task-due"
				type="date"
				class="input"
				value={form.dueDate ?? ''}
				oninput={(e) => (form.dueDate = e.currentTarget.value || null)}
				aria-invalid={!!errors.dueDate}
			/>
			{#if errors.dueDate}<p class="field-error">{errors.dueDate}</p>{/if}
		</div>

		<div>
			<label class="label" for="task-labels">Labels</label>
			<input id="task-labels" class="input" bind:value={labelsText} placeholder="frontend, bug" aria-describedby="labels-hint" aria-invalid={!!errors.labels} />
			<p id="labels-hint" class="mt-1 text-xs text-slate-400">Separate with commas.</p>
			{#if errors.labels}<p class="field-error">{errors.labels}</p>{/if}
		</div>
	</form>

	{#snippet footer()}
		<button type="button" class="btn-secondary" onclick={onclose}>Cancel</button>
		<button type="submit" form="task-form" class="btn-primary">{task ? 'Save changes' : 'Create task'}</button>
	{/snippet}
</Modal>
