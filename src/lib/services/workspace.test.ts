import { beforeEach, describe, expect, it } from 'vitest';
import { createSeedWorkspace } from '$lib/data/mock';
import type { WorkspaceData } from '$lib/types';
import {
	addComment,
	assignTask,
	createProject,
	createTask,
	deleteProject,
	deleteTask,
	emptyFilters,
	filterTasks,
	generateDueSoonNotifications,
	moveTask,
	tasksByStatus,
	updateProject,
	updateTask
} from './workspace';

const REF = '2026-11-18';
const ME = 'm_alex';
let data: WorkspaceData;

beforeEach(() => {
	data = createSeedWorkspace(REF);
});

const column = (d: WorkspaceData, status: string) =>
	d.tasks.filter((t) => t.status === status).sort((a, b) => a.order - b.order).map((t) => t.id);

describe('projects', () => {
	it('creates, updates and deletes a project (cascading to tasks & comments)', () => {
		const p = createProject(
			data,
			{ name: 'Test Project', description: '', status: 'planning', priority: 'low', startDate: REF, dueDate: REF, color: '#4f46e5', memberIds: [ME] },
			ME
		);
		expect(data.projects[0].id).toBe(p.id);

		updateProject(data, p.id, { status: 'active', name: 'Renamed' }, ME);
		expect(data.projects.find((x) => x.id === p.id)?.name).toBe('Renamed');
		expect(data.notifications[0].kind).toBe('projectUpdates');

		const t = createTask(data, { title: 'Child task', description: '', projectId: p.id, status: 'todo', priority: 'low', assigneeId: null, dueDate: null, labels: [] }, ME);
		addComment(data, t.id, 'hello', ME);

		expect(deleteProject(data, p.id, ME)).toBe(true);
		expect(data.projects.some((x) => x.id === p.id)).toBe(false);
		expect(data.tasks.some((x) => x.id === t.id)).toBe(false);
		expect(data.comments.some((c) => c.taskId === t.id)).toBe(false);
	});
});

describe('tasks', () => {
	it('creates a task at the end of its column and logs activity', () => {
		const before = column(data, 'todo').length;
		const t = createTask(data, { title: 'New thing', description: 'x', projectId: 'p_web', status: 'todo', priority: 'high', assigneeId: 'm_sara', dueDate: REF, labels: ['a'] }, ME);
		expect(column(data, 'todo')).toHaveLength(before + 1);
		expect(column(data, 'todo').at(-1)).toBe(t.id);
		expect(data.activity.some((a) => a.taskId === t.id && a.type === 'task_created')).toBe(true);
		expect(data.activity.some((a) => a.taskId === t.id && a.type === 'task_assigned')).toBe(true);
	});

	it('edits a task and deletes it with its comments', () => {
		updateTask(data, 't_1', { title: 'Edited title', labels: ['x', 'y'] }, ME);
		const t = data.tasks.find((x) => x.id === 't_1')!;
		expect(t.title).toBe('Edited title');
		expect(t.labels).toEqual(['x', 'y']);

		expect(deleteTask(data, 't_2', ME)).toBe(true);
		expect(data.tasks.some((x) => x.id === 't_2')).toBe(false);
		expect(data.comments.some((c) => c.taskId === 't_2')).toBe(false);
	});

	it('moves a task between columns and keeps order contiguous', () => {
		moveTask(data, 't_4', 'in_progress', null, ME);
		const t = data.tasks.find((x) => x.id === 't_4')!;
		expect(t.status).toBe('in_progress');
		expect(column(data, 'in_progress').at(-1)).toBe('t_4');
		for (const status of ['todo', 'in_progress']) {
			const orders = data.tasks.filter((x) => x.status === status).map((x) => x.order).sort((a, b) => a - b);
			expect(orders).toEqual(orders.map((_, i) => i));
		}
	});

	it('inserts before a given card when reordering', () => {
		const col = column(data, 'todo');
		const last = col.at(-1)!;
		moveTask(data, last, 'todo', col[0], ME);
		expect(column(data, 'todo')[0]).toBe(last);
	});

	it('sets and clears completedAt when completing / reopening', () => {
		moveTask(data, 't_3', 'completed', null, ME);
		expect(data.tasks.find((x) => x.id === 't_3')!.completedAt).not.toBeNull();
		moveTask(data, 't_3', 'review', null, ME);
		expect(data.tasks.find((x) => x.id === 't_3')!.completedAt).toBeNull();
	});

	it('routes status changes in updateTask through moveTask', () => {
		updateTask(data, 't_5', { status: 'review' }, ME);
		expect(data.tasks.find((x) => x.id === 't_5')!.status).toBe('review');
		expect(column(data, 'review').at(-1)).toBe('t_5');
	});

	it('assigns tasks and notifies when assigned to the current user', () => {
		const before = data.notifications.length;
		assignTask(data, 't_5', ME, ME);
		expect(data.tasks.find((x) => x.id === 't_5')!.assigneeId).toBe(ME);
		expect(data.notifications.length).toBe(before + 1);
		expect(data.notifications[0].kind).toBe('taskAssigned');
	});

	it('respects disabled notification categories', () => {
		data.settings.notifications.taskAssigned = false;
		const before = data.notifications.length;
		assignTask(data, 't_5', ME, ME);
		expect(data.notifications.length).toBe(before);
	});

	it('adds comments', () => {
		const c = addComment(data, 't_1', '  Nice work  ', ME);
		expect(c?.body).toBe('Nice work');
		expect(data.comments.filter((x) => x.taskId === 't_1')).toHaveLength(1);
	});
});

describe('search & filters', () => {
	it('filters by text, assignee, priority, label and due date', () => {
		const f = emptyFilters();
		expect(filterTasks(data, data.tasks, f, REF)).toHaveLength(data.tasks.length);

		expect(filterTasks(data, data.tasks, { ...f, search: 'kubernetes' }, REF).map((t) => t.id)).toEqual(['t_22']);
		expect(filterTasks(data, data.tasks, { ...f, search: 'sara khan' }, REF).every((t) => t.assigneeId === 'm_sara')).toBe(true);
		expect(filterTasks(data, data.tasks, { ...f, assigneeId: 'unassigned' }, REF).every((t) => t.assigneeId === null)).toBe(true);
		expect(filterTasks(data, data.tasks, { ...f, priority: 'urgent' }, REF).every((t) => t.priority === 'urgent')).toBe(true);
		expect(filterTasks(data, data.tasks, { ...f, label: 'bug' }, REF).map((t) => t.id)).toEqual(['t_6']);

		const overdue = filterTasks(data, data.tasks, { ...f, due: 'overdue' }, REF);
		expect(overdue.length).toBeGreaterThan(0);
		expect(overdue.every((t) => t.dueDate! < REF && t.status !== 'completed')).toBe(true);
	});

	it('groups tasks by status in order', () => {
		const g = tasksByStatus(data.tasks);
		expect(Object.keys(g)).toEqual(['backlog', 'todo', 'in_progress', 'review', 'completed']);
		const total = Object.values(g).reduce((n, l) => n + l.length, 0);
		expect(total).toBe(data.tasks.length);
	});
});

describe('notifications', () => {
	it('creates de-duplicated due-soon reminders', () => {
		const first = generateDueSoonNotifications(data, ME, REF);
		expect(first).toBeGreaterThan(0);
		expect(generateDueSoonNotifications(data, ME, REF)).toBe(0);
	});
});
