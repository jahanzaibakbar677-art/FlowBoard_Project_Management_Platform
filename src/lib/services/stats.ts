// Pure analytics helpers used by the dashboard and reports pages.

import type { Member, Priority, Project, Task, TaskStatus, WorkspaceData } from '$lib/types';
import { PRIORITIES, TASK_STATUSES } from '$lib/types';
import { addDays, diffDays, today } from '$lib/utils/date';
import { isOverdue } from './workspace';

export interface TaskSummary {
	total: number;
	completed: number;
	pending: number;
	overdue: number;
	completionRate: number; // 0..1
}

export function taskSummary(tasks: Task[], ref = today()): TaskSummary {
	const completed = tasks.filter((t) => t.status === 'completed').length;
	const overdue = tasks.filter((t) => isOverdue(t, ref)).length;
	return {
		total: tasks.length,
		completed,
		pending: tasks.length - completed,
		overdue,
		completionRate: tasks.length ? completed / tasks.length : 0
	};
}

export function projectProgress(project: Project, tasks: Task[]): number {
	const own = tasks.filter((t) => t.projectId === project.id);
	if (!own.length) return project.status === 'completed' ? 1 : 0;
	return own.filter((t) => t.status === 'completed').length / own.length;
}

export function countByStatus(tasks: Task[]): Record<TaskStatus, number> {
	const out = Object.fromEntries(TASK_STATUSES.map((s) => [s.id, 0])) as Record<TaskStatus, number>;
	for (const t of tasks) out[t.status]++;
	return out;
}

export function countByPriority(tasks: Task[]): Record<Priority, number> {
	const out = Object.fromEntries(PRIORITIES.map((p) => [p.id, 0])) as Record<Priority, number>;
	for (const t of tasks) out[t.priority]++;
	return out;
}

export interface Workload {
	member: Member;
	open: number;
	completed: number;
	overdue: number;
	/** open / capacity, can exceed 1 when overloaded. */
	load: number;
}

export function memberWorkload(data: WorkspaceData, ref = today()): Workload[] {
	return data.members.map((member) => {
		const mine = data.tasks.filter((t) => t.assigneeId === member.id);
		const open = mine.filter((t) => t.status !== 'completed').length;
		return {
			member,
			open,
			completed: mine.length - open,
			overdue: mine.filter((t) => isOverdue(t, ref)).length,
			load: member.capacity ? open / member.capacity : 0
		};
	});
}

export function workloadLevel(load: number): 'light' | 'balanced' | 'heavy' | 'over' {
	if (load > 1) return 'over';
	if (load >= 0.75) return 'heavy';
	if (load >= 0.35) return 'balanced';
	return 'light';
}

/** Completed vs created tasks per day for the last `days` days (oldest first). */
export function dailyThroughput(tasks: Task[], days: number, ref = today()) {
	const labels: string[] = [];
	const created: number[] = [];
	const completed: number[] = [];
	for (let i = days - 1; i >= 0; i--) {
		const day = addDays(ref, -i);
		labels.push(day);
		created.push(tasks.filter((t) => localDay(t.createdAt) === day).length);
		completed.push(tasks.filter((t) => t.completedAt && localDay(t.completedAt) === day).length);
	}
	return { labels, created, completed };
}

/** Convert an ISO timestamp to the local calendar day. */
export function localDay(iso: string): string {
	const d = new Date(iso);
	const m = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	return `${d.getFullYear()}-${m}-${day}`;
}

export function upcomingDeadlines(tasks: Task[], withinDays = 14, ref = today()): Task[] {
	return tasks
		.filter((t) => t.dueDate && t.status !== 'completed' && diffDays(ref, t.dueDate) <= withinDays)
		.sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1));
}

export interface ActivitySummary {
	created: number;
	completed: number;
	comments: number;
	moves: number;
}

/** Counts of activity types within an inclusive date range. */
export function activitySummary(data: WorkspaceData, from: string, to: string): ActivitySummary {
	const inRange = (iso: string) => {
		const d = localDay(iso);
		return d >= from && d <= to;
	};
	const acts = data.activity.filter((a) => inRange(a.createdAt));
	return {
		created: data.tasks.filter((t) => inRange(t.createdAt)).length,
		completed: data.tasks.filter((t) => t.completedAt && inRange(t.completedAt)).length,
		comments: data.comments.filter((c) => inRange(c.createdAt)).length,
		moves: acts.filter((a) => a.type === 'task_moved' || a.type === 'task_completed').length
	};
}
