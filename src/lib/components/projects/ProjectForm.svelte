<script lang="ts">
	import { untrack } from 'svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import { app } from '$lib/state/app.svelte';
	import { createProject, updateProject } from '$lib/services/workspace';
	import { projectSchema, validate, type FieldErrors } from '$lib/validation/schemas';
	import { toast } from '$lib/stores/toast';
	import { addDays, today } from '$lib/utils/date';
	import { PRIORITIES, PROJECT_STATUSES, type Priority, type Project, type ProjectStatus } from '$lib/types';

	interface Props {
		open: boolean;
		project?: Project | null;
		onclose: () => void;
		onsaved?: (p: Project) => void;
	}
	let { open, project = null, onclose, onsaved }: Props = $props();

	const COLORS = ['#4f46e5', '#0891b2', '#059669', '#d97706', '#dc2626', '#db2777', '#7c3aed', '#2563eb'];

	interface FormState {
		name: string;
		description: string;
		status: ProjectStatus;
		priority: Priority;
		startDate: string;
		dueDate: string;
		color: string;
		memberIds: string[];
	}

	let form = $state<FormState>(blank());
	let errors = $state<FieldErrors>({});

	function blank(): FormState {
		return {
			name: '',
			description: '',
			status: 'planning',
			priority: 'medium',
			startDate: today(),
			dueDate: addDays(today(), 30),
			color: COLORS[0],
			memberIds: app.meId ? [app.meId] : []
		};
	}

	$effect(() => {
		if (!open) return;
		const p = project;
		untrack(() => {
			form = p
				? {
						name: p.name,
						description: p.description,
						status: p.status,
						priority: p.priority,
						startDate: p.startDate,
						dueDate: p.dueDate,
						color: p.color,
						memberIds: [...p.memberIds]
					}
				: blank();
			errors = {};
		});
	});

	function toggleMember(id: string) {
		form.memberIds = form.memberIds.includes(id) ? form.memberIds.filter((m) => m !== id) : [...form.memberIds, id];
	}

	function submit(e: SubmitEvent) {
		e.preventDefault();
		const r = validate(projectSchema, form);
		if (!r.ok) {
			errors = r.errors;
			return;
		}
		const saved = app.mutate((d) =>
			project ? updateProject(d, project.id, r.data, app.meId) : createProject(d, r.data, app.meId)
		);
		if (saved) {
			toast(project ? 'Project updated' : 'Project created');
			onsaved?.(saved);
		}
		onclose();
	}
</script>

<Modal {open} title={project ? 'Edit project' : 'New project'} size="lg" {onclose}>
	<form id="project-form" class="grid gap-4 sm:grid-cols-2" onsubmit={submit} novalidate>
		<div class="sm:col-span-2">
			<label class="label" for="p-name">Project name</label>
			<input id="p-name" class="input" bind:value={form.name} aria-invalid={!!errors.name} placeholder="e.g. Customer Portal v2" />
			{#if errors.name}<p class="field-error">{errors.name}</p>{/if}
		</div>
		<div class="sm:col-span-2">
			<label class="label" for="p-desc">Description</label>
			<textarea id="p-desc" class="input min-h-24" rows="3" bind:value={form.description} aria-invalid={!!errors.description} placeholder="What is this project about?"></textarea>
			{#if errors.description}<p class="field-error">{errors.description}</p>{/if}
		</div>
		<div>
			<label class="label" for="p-status">Status</label>
			<select id="p-status" class="input" bind:value={form.status}>
				{#each PROJECT_STATUSES as s (s.id)}<option value={s.id}>{s.label}</option>{/each}
			</select>
		</div>
		<div>
			<label class="label" for="p-priority">Priority</label>
			<select id="p-priority" class="input" bind:value={form.priority}>
				{#each PRIORITIES as p (p.id)}<option value={p.id}>{p.label}</option>{/each}
			</select>
		</div>
		<div>
			<label class="label" for="p-start">Start date</label>
			<input id="p-start" type="date" class="input" bind:value={form.startDate} aria-invalid={!!errors.startDate} />
			{#if errors.startDate}<p class="field-error">{errors.startDate}</p>{/if}
		</div>
		<div>
			<label class="label" for="p-due">Deadline</label>
			<input id="p-due" type="date" class="input" bind:value={form.dueDate} aria-invalid={!!errors.dueDate} />
			{#if errors.dueDate}<p class="field-error">{errors.dueDate}</p>{/if}
		</div>
		<fieldset class="sm:col-span-2">
			<legend class="label">Color</legend>
			<div class="flex flex-wrap gap-2">
				{#each COLORS as c (c)}
					<button
						type="button"
						class="h-8 w-8 rounded-full ring-offset-2 transition dark:ring-offset-slate-900 {form.color === c ? 'ring-2 ring-slate-900 dark:ring-white' : ''}"
						style:background-color={c}
						aria-label="Color {c}"
						aria-pressed={form.color === c}
						onclick={() => (form.color = c)}
					></button>
				{/each}
			</div>
		</fieldset>
		<fieldset class="sm:col-span-2">
			<legend class="label">Team members</legend>
			<div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
				{#each app.data.members as m (m.id)}
					<label class="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 dark:border-slate-700 dark:has-[:checked]:bg-brand-500/10">
						<input type="checkbox" class="h-4 w-4 accent-brand-600" checked={form.memberIds.includes(m.id)} onchange={() => toggleMember(m.id)} />
						<Avatar member={m} size="xs" />
						<span class="min-w-0">
							<span class="block truncate text-sm font-medium">{m.name}</span>
							<span class="block truncate text-xs text-slate-500">{m.title}</span>
						</span>
					</label>
				{/each}
			</div>
			{#if errors.memberIds}<p class="field-error">{errors.memberIds}</p>{/if}
		</fieldset>
	</form>
	{#snippet footer()}
		<button type="button" class="btn-secondary" onclick={onclose}>Cancel</button>
		<button type="submit" form="project-form" class="btn-primary">{project ? 'Save changes' : 'Create project'}</button>
	{/snippet}
</Modal>
