import { describe, expect, it } from 'vitest';
import { addDays, diffDays, dueLabel, monthGrid, relativeTime, startOfWeek, weekDays } from './date';

describe('date utils', () => {
	it('adds days across month and year boundaries', () => {
		expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
		expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
	});

	it('computes whole-day differences', () => {
		expect(diffDays('2026-11-18', '2026-11-25')).toBe(7);
		expect(diffDays('2026-11-18', '2026-11-10')).toBe(-8);
	});

	it('finds the start of the week for Monday and Sunday starts', () => {
		// 2026-11-18 is a Wednesday
		expect(startOfWeek('2026-11-18', 1)).toBe('2026-11-16');
		expect(startOfWeek('2026-11-18', 0)).toBe('2026-11-15');
		expect(weekDays('2026-11-18', 1)).toHaveLength(7);
	});

	it('builds a month grid of whole weeks that contains every day of the month', () => {
		const grid = monthGrid(2026, 1, 1); // February 2026
		expect(grid.length % 7).toBe(0);
		expect(grid).toContain('2026-02-01');
		expect(grid).toContain('2026-02-28');
		expect(grid[0]).toBe(startOfWeek('2026-02-01', 1));
	});

	it('produces readable due labels', () => {
		const ref = '2026-11-18';
		expect(dueLabel('2026-11-18', ref)).toBe('Due today');
		expect(dueLabel('2026-11-19', ref)).toBe('Due tomorrow');
		expect(dueLabel('2026-11-15', ref)).toBe('3 days overdue');
		expect(dueLabel('2026-11-21', ref)).toBe('Due in 3 days');
	});

	it('describes recent timestamps relative to now', () => {
		const now = new Date(2026, 10, 18, 12, 0);
		const ago = (seconds: number) => new Date(now.getTime() - seconds * 1000).toISOString();
		expect(relativeTime(ago(10), now)).toBe('just now');
		expect(relativeTime(ago(5 * 60), now)).toBe('5m ago');
		expect(relativeTime(ago(3 * 3600), now)).toBe('3h ago');
		expect(relativeTime(ago(2 * 86_400), now)).toBe('2d ago');
	});

	it('shows the local calendar day for timestamps a week or more old', () => {
		const now = new Date(2026, 10, 18, 12, 0);
		// Just after and just before local midnight, so the UTC day differs in most time zones.
		expect(relativeTime(new Date(2026, 10, 2, 0, 30).toISOString(), now)).toBe('Nov 2, 2026');
		expect(relativeTime(new Date(2026, 10, 2, 23, 30).toISOString(), now)).toBe('Nov 2, 2026');
	});
});
