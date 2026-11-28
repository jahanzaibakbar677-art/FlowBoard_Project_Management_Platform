// Date helpers that work on local calendar dates ('YYYY-MM-DD') to avoid
// timezone off-by-one bugs that come from parsing date-only strings as UTC.

export function toISODate(d: Date): string {
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	return `${y}-${m}-${day}`;
}

export function parseISODate(s: string): Date {
	const [y, m, d] = s.split('-').map(Number);
	return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function today(): string {
	return toISODate(new Date());
}

export function addDays(date: string, days: number): string {
	const d = parseISODate(date);
	d.setDate(d.getDate() + days);
	return toISODate(d);
}

/** Whole days from `from` to `to` (positive if `to` is later). */
export function diffDays(from: string, to: string): number {
	const ms = parseISODate(to).getTime() - parseISODate(from).getTime();
	return Math.round(ms / 86_400_000);
}

export function startOfWeek(date: string, weekStartsOn: 0 | 1 = 1): string {
	const d = parseISODate(date);
	const offset = (d.getDay() - weekStartsOn + 7) % 7;
	d.setDate(d.getDate() - offset);
	return toISODate(d);
}

/** 7 consecutive ISO dates for the week containing `date`. */
export function weekDays(date: string, weekStartsOn: 0 | 1 = 1): string[] {
	const start = startOfWeek(date, weekStartsOn);
	return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/**
 * Calendar grid for a month: always whole weeks (35 or 42 cells),
 * including leading/trailing days from adjacent months.
 */
export function monthGrid(year: number, month: number, weekStartsOn: 0 | 1 = 1): string[] {
	const first = toISODate(new Date(year, month, 1));
	const start = startOfWeek(first, weekStartsOn);
	const daysInMonth = new Date(year, month + 1, 0).getDate();
	const lead = diffDays(start, first);
	const cells = Math.ceil((lead + daysInMonth) / 7) * 7;
	return Array.from({ length: cells }, (_, i) => addDays(start, i));
}

export function formatDate(date: string | null | undefined, opts?: Intl.DateTimeFormatOptions): string {
	if (!date) return '—';
	const d = date.length > 10 ? new Date(date) : parseISODate(date);
	return d.toLocaleDateString('en-US', opts ?? { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatShort(date: string | null | undefined): string {
	return formatDate(date, { month: 'short', day: 'numeric' });
}

export function relativeTime(iso: string, now: Date = new Date()): string {
	const diff = (now.getTime() - new Date(iso).getTime()) / 1000;
	if (diff < 45) return 'just now';
	const minutes = Math.round(diff / 60);
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.round(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	const days = Math.round(hours / 24);
	if (days < 7) return `${days}d ago`;
	return formatDate(iso.slice(0, 10));
}

/** Human label for a due date relative to today: "Due today", "3 days overdue"... */
export function dueLabel(date: string, ref: string = today()): string {
	const d = diffDays(ref, date);
	if (d === 0) return 'Due today';
	if (d === 1) return 'Due tomorrow';
	if (d === -1) return '1 day overdue';
	if (d < 0) return `${-d} days overdue`;
	if (d < 7) return `Due in ${d} days`;
	return `Due ${formatShort(date)}`;
}
