// Domain operations on WorkspaceData. These functions mutate the object they
// receive, so they work both on plain objects (unit tests) and on Svelte 5
// $state proxies (the running app), where mutation triggers reactivity.

import type {
	Activity,
	ActivityType,
	AppNotification,
	CalendarEvent,
	Comment,
	NotificationKind,
	Project,
	Task,
	TaskFilters,
	TaskStatus,
	WorkspaceData
} from '$lib/types';
import { TASK_STATUSES } from '$lib/types';
import { addDays, diffDays, today } from '$lib/utils/date';
import { uid } from '$lib/utils/id';

const MAX_ACTIVITY = 200;
const MAX_NOTIFICATIONS = 100;

export const statusLabel = (s: TaskStatus) => TASK_STATUSES.find((x) => x.id === s)?.label ?? s;

export function memberName(data: WorkspaceData, id: string | null | undefined): string {
	if (!id) return 'Unassigned';
	return data.members.find((m) => m.id === id)?.name ?? 'Unknown';
}

// ─── Activity & notifications ────────────────────────────────────────────────

export function logActivity(
	data: WorkspaceData,
	actorId: string,
	type: ActivityType,
	message: string,
	refs: { projectId?: string; taskId?: string } = {}
): Activity {
	const entry: Activity = { id: uid('a'), type, actorId, message, ...refs, createdAt: new Date().toISOString() };
	data.activity.unshift(entry);
	if (data.activity.length > MAX_ACTIVITY) data.activity.length = MAX_ACTIVITY;
	return entry;
}

/** Adds a notification if the user has that category enabled (and the key is new). */
export function notify(
	data: WorkspaceData,
	kind: NotificationKind,
	title: string,
	body: string,
	opts: { href?: string; key?: string } = {}
): AppNotification | null {
	if (!data.settings.notifications[kind]) return null;
	if (opts.key && data.notifications.some((n) => n.key === opts.key)) return null;
	const n: AppNotification = {
		id: uid('n'),
		kind,
		title,
		body,
		href: opts.href,
		key: opts.key,
		read: false,
		createdAt: new Date().toISOString()
	};
	data.notifications.unshift(n);
	if (data.notifications.length > MAX_NOTIFICATIONS) data.notifications.length = MAX_NOTIFICATIONS;
	return n;
}

/** Create "due soon" reminders for the current user's open tasks due within 2 days. */
export function generateDueSoonNotifications(data: WorkspaceData, userMemberId: string, ref = today()): number {
	let created = 0;
	for (const t of data.tasks) {
		if (t.assigneeId !== userMemberId || t.status === 'completed' || !t.dueDate) continue;
		const d = diffDays(ref, t.dueDate);
		if (d < 0 || d > 2) continue;
		const when = d === 0 ? 'today' : d === 1 ? 'tomorrow' : 'in 2 days';
		const n = notify(data, 'dueSoon', 'Deadline approaching', `“${t.title}” is due ${when}.`, {
			href: `/board?task=${t.id}`,
			key: `due:${t.id}:${t.dueDate}`
		});
		if (n) created++;
	}
	return created;
}

// ─── Projects ────────────────────────────────────────────────────────────────

export type ProjectInput = Omit<Project, 'id' | 'createdAt' | 'milestones'> & {
	milestones?: Project['milestones'];
};

export function createProject(data: WorkspaceData, input: ProjectInput, actorId: string): Project {
	const project: Project = {
		...input,
		milestones: input.milestones ?? [],
		id: uid('p'),
		createdAt: new Date().toISOString()
	};
	data.projects.unshift(project);
	logActivity(data, actorId, 'project_created', `created project “${project.name}”`, { projectId: project.id });
	return project;
}

export function updateProject(
	data: WorkspaceData,
	id: string,
	patch: Partial<Omit<Project, 'id' | 'createdAt'>>,
	actorId: string
): Project | null {
	const project = data.projects.find((p) => p.id === id);
	if (!project) return null;
	const statusChanged = patch.status && patch.status !== project.status;
	Object.assign(project, patch);
	logActivity(data, actorId, 'project_updated', `updated project “${project.name}”`, { projectId: id });
	if (statusChanged) {
		notify(data, 'projectUpdates', 'Project status changed', `${project.name} is now ${project.status.replace('_', ' ')}.`, {
			href: `/projects/${id}`
		});
	}
	return project;
}

/** Deletes a project together with its tasks, their comments and its events. */
export function deleteProject(data: WorkspaceData, id: string, actorId: string): boolean {
	const project = data.projects.find((p) => p.id === id);
	if (!project) return false;
	const taskIds = new Set(data.tasks.filter((t) => t.projectId === id).map((t) => t.id));
	data.projects = data.projects.filter((p) => p.id !== id);
	data.tasks = data.tasks.filter((t) => t.projectId !== id);
	data.comments = data.comments.filter((c) => !taskIds.has(c.taskId));
	data.events = data.events.filter((e) => e.projectId !== id);
	logActivity(data, actorId, 'project_deleted', `deleted project “${project.name}”`);
	return true;
}

export function toggleMilestone(data: WorkspaceData, projectId: string, milestoneId: string): void {
	const ms = data.projects.find((p) => p.id === projectId)?.milestones.find((m) => m.id === milestoneId);
	if (ms) ms.done = !ms.done;
}

export function addMilestone(data: WorkspaceData, projectId: string, title: string, date: string) {
	const project = data.projects.find((p) => p.id === projectId);
	if (!project) return null;
	const ms = { id: uid('ms'), title, date, done: false };
	project.milestones.push(ms);
	project.milestones.sort((a, b) => a.date.localeCompare(b.date));
	return ms;
}

export function removeMilestone(data: WorkspaceData, projectId: string, milestoneId: string): void {
	const project = data.projects.find((p) => p.id === projectId);
	if (project) project.milestones = project.milestones.filter((m) => m.id !== milestoneId);
}

// ─── Tasks ───────────────────────────────────────────────────────────────────

export type TaskInput = Pick<
	Task,
	'title' | 'description' | 'projectId' | 'status' | 'priority' | 'assigneeId' | 'dueDate' | 'labels'
>;

function nextOrder(data: WorkspaceData, status: TaskStatus): number {
	const orders = data.tasks.filter((t) => t.status === status).map((t) => t.order);
	return orders.length ? Math.max(...orders) + 1 : 0;
}

export function createTask(data: WorkspaceData, input: TaskInput, actorId: string): Task {
	const now = new Date().toISOString();
	const task: Task = {
		...input,
		labels: [...input.labels],
		id: uid('t'),
		order: nextOrder(data, input.status),
		createdAt: now,
		updatedAt: now,
		completedAt: input.status === 'completed' ? now : null
	};
	data.tasks.push(task);
	logActivity(data, actorId, 'task_created', `created “${task.title}”`, { projectId: task.projectId, taskId: task.id });
	if (task.assigneeId) onAssigned(data, task, actorId);
	return task;
}

function onAssigned(data: WorkspaceData, task: Task, actorId: string) {
	const assignee = memberName(data, task.assigneeId);
	logActivity(data, actorId, 'task_assigned', `assigned “${task.title}” to ${assignee}`, {
		projectId: task.projectId,
		taskId: task.id
	});
	// The demo is single-user: "you" are the actor. Notify when work lands on
	// you, so the notifications feature is visible and testable.
	if (task.assigneeId === actorId) {
		notify(data, 'taskAssigned', 'Task assigned to you', `“${task.title}” is now on your plate.`, {
			href: `/board?task=${task.id}`
		});
	}
}

export function updateTask(
	data: WorkspaceData,
	id: string,
	patch: Partial<TaskInput>,
	actorId: string
): Task | null {
	const task = data.tasks.find((t) => t.id === id);
	if (!task) return null;
	const prevAssignee = task.assigneeId;
	const prevStatus = task.status;
	if (patch.status && patch.status !== prevStatus) {
		// Status changes go through moveTask so ordering & completion stay consistent.
		moveTask(data, id, patch.status, null, actorId);
	}
	const { status: _ignored, ...rest } = patch;
	Object.assign(task, rest, { updatedAt: new Date().toISOString() });
	if (rest.labels) task.labels = [...rest.labels];
	if ('assigneeId' in patch && patch.assigneeId !== prevAssignee && task.assigneeId) {
		onAssigned(data, task, actorId);
	} else if (!patch.status || patch.status === prevStatus) {
		logActivity(data, actorId, 'task_updated', `updated “${task.title}”`, { projectId: task.projectId, taskId: id });
	}
	return task;
}

export function assignTask(data: WorkspaceData, id: string, memberId: string | null, actorId: string) {
	return updateTask(data, id, { assigneeId: memberId }, actorId);
}

/**
 * Move a task to `status`, inserting it before `beforeTaskId` (or at the end of
 * the column when null). Re-numbers `order` in the affected columns.
 */
export function moveTask(
	data: WorkspaceData,
	id: string,
	status: TaskStatus,
	beforeTaskId: string | null,
	actorId: string
): Task | null {
	const task = data.tasks.find((t) => t.id === id);
	if (!task) return null;
	const from = task.status;

	const column = data.tasks
		.filter((t) => t.status === status && t.id !== id)
		.sort((a, b) => a.order - b.order);
	const idx = beforeTaskId ? column.findIndex((t) => t.id === beforeTaskId) : -1;
	column.splice(idx === -1 ? column.length : idx, 0, task);
	column.forEach((t, i) => (t.order = i));

	if (from !== status) {
		task.status = status;
		data.tasks
			.filter((t) => t.status === from)
			.sort((a, b) => a.order - b.order)
			.forEach((t, i) => (t.order = i));
		const now = new Date().toISOString();
		task.updatedAt = now;
		task.completedAt = status === 'completed' ? now : null;
		if (status === 'completed') {
			logActivity(data, actorId, 'task_completed', `completed “${task.title}”`, { projectId: task.projectId, taskId: id });
		} else {
			logActivity(data, actorId, 'task_moved', `moved “${task.title}” to ${statusLabel(status)}`, {
				projectId: task.projectId,
				taskId: id
			});
		}
	}
	return task;
}

export function deleteTask(data: WorkspaceData, id: string, actorId: string): boolean {
	const task = data.tasks.find((t) => t.id === id);
	if (!task) return false;
	data.tasks = data.tasks.filter((t) => t.id !== id);
	data.comments = data.comments.filter((c) => c.taskId !== id);
	data.tasks
		.filter((t) => t.status === task.status)
		.sort((a, b) => a.order - b.order)
		.forEach((t, i) => (t.order = i));
	logActivity(data, actorId, 'task_deleted', `deleted “${task.title}”`, { projectId: task.projectId });
	return true;
}

export function addComment(data: WorkspaceData, taskId: string, body: string, authorId: string): Comment | null {
	const task = data.tasks.find((t) => t.id === taskId);
	if (!task) return null;
	const comment: Comment = { id: uid('c'), taskId, authorId, body: body.trim(), createdAt: new Date().toISOString() };
	data.comments.push(comment);
	logActivity(data, authorId, 'comment_added', `commented on “${task.title}”`, { projectId: task.projectId, taskId });
	if (task.assigneeId && task.assigneeId !== authorId) {
		// In a real product this would notify the assignee; here we confirm to the user.
		notify(data, 'comments', 'Comment posted', `Your comment on “${task.title}” was shared with ${memberName(data, task.assigneeId)}.`, {
			href: `/board?task=${taskId}`
		});
	}
	return comment;
}

export function deleteComment(data: WorkspaceData, commentId: string): void {
	data.comments = data.comments.filter((c) => c.id !== commentId);
}

// ─── Events ──────────────────────────────────────────────────────────────────

export function createEvent(data: WorkspaceData, input: Omit<CalendarEvent, 'id'>): CalendarEvent {
	const ev: CalendarEvent = { ...input, id: uid('e') };
	data.events.push(ev);
	return ev;
}

export function deleteEvent(data: WorkspaceData, id: string): void {
	data.events = data.events.filter((e) => e.id !== id);
}

// ─── Queries ─────────────────────────────────────────────────────────────────

export const emptyFilters = (): TaskFilters => ({
	search: '',
	projectId: '',
	assigneeId: '',
	priority: '',
	label: '',
	due: ''
});

export function isOverdue(task: Task, ref = today()): boolean {
	return !!task.dueDate && task.status !== 'completed' && task.dueDate < ref;
}

export function filterTasks(data: WorkspaceData, tasks: Task[], f: TaskFilters, ref = today()): Task[] {
	const q = f.search.trim().toLowerCase();
	const weekEnd = addDays(ref, 7);
	return tasks.filter((t) => {
		if (f.projectId && t.projectId !== f.projectId) return false;
		if (f.assigneeId === 'unassigned' ? t.assigneeId !== null : f.assigneeId && t.assigneeId !== f.assigneeId)
			return false;
		if (f.priority && t.priority !== f.priority) return false;
		if (f.label && !t.labels.includes(f.label)) return false;
		if (f.due === 'overdue' && !isOverdue(t, ref)) return false;
		if (f.due === 'week' && (!t.dueDate || t.dueDate < ref || t.dueDate > weekEnd)) return false;
		if (f.due === 'none' && t.dueDate) return false;
		if (q) {
			const hay = [t.title, t.description, ...t.labels, memberName(data, t.assigneeId)].join(' ').toLowerCase();
			if (!hay.includes(q)) return false;
		}
		return true;
	});
}

export function allLabels(data: WorkspaceData): string[] {
	return [...new Set(data.tasks.flatMap((t) => t.labels))].sort();
}

export function tasksByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
	const out = Object.fromEntries(TASK_STATUSES.map((s) => [s.id, [] as Task[]])) as Record<TaskStatus, Task[]>;
	for (const t of tasks) out[t.status].push(t);
	for (const k of Object.keys(out) as TaskStatus[]) out[k].sort((a, b) => a.order - b.order);
	return out;
}
