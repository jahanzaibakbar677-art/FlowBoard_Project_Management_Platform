export type CalendarItemKind = 'task' | 'milestone' | 'meeting' | 'event';

export interface CalendarItem {
	id: string; // id of the underlying task / milestone / event
	kind: CalendarItemKind;
	date: string;
	title: string;
	color: string;
	time?: string;
	done?: boolean;
	projectId?: string;
}

