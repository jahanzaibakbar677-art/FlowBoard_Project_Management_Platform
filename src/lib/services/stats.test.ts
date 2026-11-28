import { describe, expect, it } from 'vitest';
import { createSeedWorkspace } from '$lib/data/mock';
import { activitySummary, countByPriority, countByStatus, memberWorkload, projectProgress, taskSummary, upcomingDeadlines, workloadLevel } from './stats';

const REF = '2026-11-18';
const data = createSeedWorkspace(REF);

describe('stats', () => {
	it('summarises tasks', () => {
		const s = taskSummary(data.tasks, REF);
		expect(s.total).toBe(data.tasks.length);
		expect(s.completed + s.pending).toBe(s.total);
		expect(s.completionRate).toBeCloseTo(s.completed / s.total);
		expect(s.overdue).toBeGreaterThan(0);
	});

	it('counts by status and priority', () => {
		const st = countByStatus(data.tasks);
		const pr = countByPriority(data.tasks);
		expect(Object.values(st).reduce((a, b) => a + b, 0)).toBe(data.tasks.length);
		expect(Object.values(pr).reduce((a, b) => a + b, 0)).toBe(data.tasks.length);
	});

	it('computes project progress between 0 and 1', () => {
		for (const p of data.projects) {
			const v = projectProgress(p, data.tasks);
			expect(v).toBeGreaterThanOrEqual(0);
			expect(v).toBeLessThanOrEqual(1);
		}
	});

	it('computes member workload', () => {
		const w = memberWorkload(data, REF);
		expect(w).toHaveLength(data.members.length);
		const openTotal = w.reduce((n, x) => n + x.open, 0);
		expect(openTotal).toBe(data.tasks.filter((t) => t.assigneeId && t.status !== 'completed').length);
		expect(workloadLevel(1.2)).toBe('over');
		expect(workloadLevel(0.1)).toBe('light');
	});

	it('lists upcoming deadlines sorted by date and excluding completed tasks', () => {
		const list = upcomingDeadlines(data.tasks, 7, REF);
		expect(list.every((t) => t.status !== 'completed')).toBe(true);
		const dates = list.map((t) => t.dueDate!);
		expect([...dates].sort()).toEqual(dates);
	});

	it('summarises activity in a date range', () => {
		const s = activitySummary(data, '2000-01-01', '2100-01-01');
		expect(s.created).toBe(data.tasks.length);
		expect(s.comments).toBe(data.comments.length);
	});
});
