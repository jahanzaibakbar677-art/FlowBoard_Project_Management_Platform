<script lang="ts">
	import { CalendarDays, FolderKanban, Pencil, Send, Tag, Trash2, UserRound } from '@lucide/svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Pill from '$lib/components/ui/Pill.svelte';
	import { app } from '$lib/state/app.svelte';
	import { addComment, assignTask, deleteComment, isOverdue, moveTask } from '$lib/services/workspace';
	import { commentSchema, validate } from '$lib/validation/schemas';
	import { toast } from '$lib/stores/toast';
	import { dueLabel, formatDate, relativeTime } from '$lib/utils/date';
	import { TASK_STATUSES, type TaskStatus } from '$lib/types';

	interface Props {
		taskId: string | null;
		onclose: () => void;
		onedit: (id: string) => void;
		ondelete: (id: string) => void;
	}
	let { taskId, onclose, onedit, ondelete }: Props = $props();

	const task = $derived(taskId ? app.data.tasks.find((t) => t.id === taskId) : undefined);
	const project = $derived(task ? app.data.projects.find((p) => p.id === task.projectId) : undefined);
	const assignee = $derived(task ? app.data.members.find((m) => m.id === task.assigneeId) : undefined);
	const comments = $derived(
		task ? app.data.comments.filter((c) => c.taskId === task.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt)) : []
	);
	const assignable = $derived(project ? app.data.members.filter((m) => project.memberIds.includes(m.id)) : app.data.members);

	let draft = $state('');
	let commentError = $state('');

	function post(e: SubmitEvent) {
		e.preventDefault();
		if (!task) return;
		const r = validate(commentSchema, { body: draft });
		if (!r.ok) {
			commentError = r.errors.body;
			return;
		}
		app.mutate((d) => addComment(d, task.id, r.data.body, app.meId));
		draft = '';
		commentError = '';
	}

	function setStatus(status: TaskStatus) {
		if (task) app.mutate((d) => moveTask(d, task.id, status, null, app.meId));
	}

	function setAssignee(id: string) {
		if (!task) return;
		app.mutate((d) => assignTask(d, task.id, id || null, app.meId));
		toast(id ? `Assigned to ${app.data.members.find((m) => m.id === id)?.name}` : 'Task unassigned');
	}
</script>

<Modal open={!!task} title={task?.title ?? ''} description={project?.name} size="lg" {onclose}>
	{#if task}
		<div class="grid gap-6 md:grid-cols-[1fr_220px]">
			<div class="min-w-0 space-y-6">
				<section>
					<h3 class="mb-1.5 text-xs font-semibold tracking-wide text-slate-400 uppercase">Description</h3>
					{#if task.description}
						<p class="text-sm whitespace-pre-line text-slate-700 dark:text-slate-300">{task.description}</p>
					{:else}
						<p class="text-sm text-slate-400 italic">No description yet.</p>
					{/if}
				</section>

				<section aria-labelledby="comments-h">
					<h3 id="comments-h" class="mb-3 text-xs font-semibold tracking-wide text-slate-400 uppercase">
						Comments ({comments.length})
					</h3>
					<ul class="space-y-4">
						{#each comments as c (c.id)}
							{@const author = app.data.members.find((m) => m.id === c.authorId)}
							<li class="flex gap-3">
								<Avatar member={author} size="sm" />
								<div class="min-w-0 flex-1 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
									<div class="flex items-center justify-between gap-2">
										<p class="text-sm font-medium text-slate-800 dark:text-slate-100">{author?.name ?? 'Unknown'}</p>
										<div class="flex items-center gap-2">
											<span class="text-xs text-slate-400">{relativeTime(c.createdAt)}</span>
											{#if c.authorId === app.meId}
												<button type="button" class="text-xs text-slate-400 hover:text-rose-600" aria-label="Delete comment" onclick={() => app.mutate((d) => deleteComment(d, c.id))}>
													<Trash2 class="h-3.5 w-3.5" />
												</button>
											{/if}
										</div>
									</div>
									<p class="mt-0.5 text-sm whitespace-pre-line text-slate-700 dark:text-slate-300">{c.body}</p>
								</div>
							</li>
						{:else}
							<li class="text-sm text-slate-400">No comments yet. Start the conversation.</li>
						{/each}
					</ul>
					<form class="mt-4 flex items-start gap-3" onsubmit={post}>
						<Avatar member={app.me} size="sm" />
						<div class="flex-1">
							<label for="comment-input" class="sr-only">Add a comment</label>
							<textarea
								id="comment-input"
								class="input min-h-16"
								rows="2"
								placeholder="Write a comment…"
								bind:value={draft}
								aria-invalid={!!commentError}
								onkeydown={(e) => {
									if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
								}}
							></textarea>
							{#if commentError}<p class="field-error">{commentError}</p>{/if}
							<div class="mt-2 flex items-center justify-between">
								<span class="text-xs text-slate-400">Ctrl/⌘ + Enter to send</span>
								<button type="submit" class="btn-primary py-1.5"><Send class="h-4 w-4" /> Comment</button>
							</div>
						</div>
					</form>
				</section>
			</div>

			<aside class="space-y-4 text-sm">
				<div>
					<label for="detail-status" class="mb-1 block text-xs font-semibold tracking-wide text-slate-400 uppercase">Status</label>
					<select id="detail-status" class="input" value={task.status} onchange={(e) => setStatus(e.currentTarget.value as TaskStatus)}>
						{#each TASK_STATUSES as s (s.id)}<option value={s.id}>{s.label}</option>{/each}
					</select>
				</div>
				<div>
					<label for="detail-assignee" class="mb-1 flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">
						<UserRound class="h-3.5 w-3.5" /> Assignee
					</label>
					<div class="flex items-center gap-2">
						<Avatar member={assignee} size="sm" />
						<select id="detail-assignee" class="input" value={task.assigneeId ?? ''} onchange={(e) => setAssignee(e.currentTarget.value)}>
							<option value="">Unassigned</option>
							{#each assignable as m (m.id)}<option value={m.id}>{m.name}</option>{/each}
						</select>
					</div>
				</div>
				<dl class="space-y-3">
					<div>
						<dt class="mb-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">Priority</dt>
						<dd><Pill kind="priority" value={task.priority} /></dd>
					</div>
					<div>
						<dt class="mb-1 flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-400 uppercase"><CalendarDays class="h-3.5 w-3.5" /> Due</dt>
						<dd class={isOverdue(task) ? 'font-medium text-rose-600' : 'text-slate-700 dark:text-slate-300'}>
							{#if task.dueDate}{formatDate(task.dueDate)} · {task.status === 'completed' ? 'Done' : dueLabel(task.dueDate)}{:else}No due date{/if}
						</dd>
					</div>
					<div>
						<dt class="mb-1 flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-400 uppercase"><FolderKanban class="h-3.5 w-3.5" /> Project</dt>
						<dd>
							{#if project}<a class="text-brand-600 hover:underline dark:text-brand-400" href="/projects/{project.id}">{project.name}</a>{/if}
						</dd>
					</div>
					<div>
						<dt class="mb-1 flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-400 uppercase"><Tag class="h-3.5 w-3.5" /> Labels</dt>
						<dd class="flex flex-wrap gap-1">
							{#each task.labels as l (l)}
								<span class="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{l}</span>
							{:else}<span class="text-slate-400">None</span>{/each}
						</dd>
					</div>
				</dl>
				<p class="text-xs text-slate-400">Created {relativeTime(task.createdAt)} · Updated {relativeTime(task.updatedAt)}</p>
			</aside>
		</div>
	{/if}

	{#snippet footer()}
		{#if task}
			<button type="button" class="btn-ghost mr-auto text-rose-600 dark:text-rose-400" onclick={() => ondelete(task.id)}>
				<Trash2 class="h-4 w-4" /> Delete
			</button>
			<button type="button" class="btn-secondary" onclick={onclose}>Close</button>
			<button type="button" class="btn-primary" onclick={() => onedit(task.id)}><Pencil class="h-4 w-4" /> Edit</button>
		{/if}
	{/snippet}
</Modal>
