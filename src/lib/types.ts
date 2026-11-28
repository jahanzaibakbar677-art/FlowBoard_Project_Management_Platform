// Domain model for FlowBoard. All dates are ISO strings:
// - calendar dates (due dates, milestones, events) use 'YYYY-MM-DD'
// - timestamps (createdAt, updatedAt) use full ISO date-times.

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'completed';
export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface Member {
	id: string;
	name: string;
	email: string;
	title: string;
	department: string;
	location: string;
	color: string; // avatar background (hex)
	/** Max number of open tasks this person can comfortably carry. */
	capacity: number;
	online: boolean;
}

export interface Milestone {
	id: string;
	title: string;
	date: string;
	done: boolean;
}

export interface Project {
	id: string;
	name: string;
	description: string;
	status: ProjectStatus;
	priority: Priority;
	startDate: string;
	dueDate: string;
	color: string;
	memberIds: string[];
	milestones: Milestone[];
	createdAt: string;
}

export interface Task {
	id: string;
	projectId: string;
	title: string;
	description: string;
	status: TaskStatus;
	priority: Priority;
	assigneeId: string | null;
	dueDate: string | null;
	labels: string[];
	/** Sort position inside its Kanban column. */
	order: number;
	createdAt: string;
	updatedAt: string;
	completedAt: string | null;
}

export interface Comment {
	id: string;
	taskId: string;
	authorId: string;
	body: string;
	createdAt: string;
}

export type ActivityType =
	| 'project_created'
	| 'project_updated'
	| 'project_deleted'
	| 'task_created'
	| 'task_updated'
	| 'task_moved'
	| 'task_assigned'
	| 'task_completed'
	| 'task_deleted'
	| 'comment_added';

export interface Activity {
	id: string;
	type: ActivityType;
	actorId: string;
	message: string;
	projectId?: string;
	taskId?: string;
	createdAt: string;
}

export type NotificationKind = 'taskAssigned' | 'comments' | 'dueSoon' | 'projectUpdates';

export interface AppNotification {
	id: string;
	kind: NotificationKind;
	title: string;
	body: string;
	href?: string;
	read: boolean;
	createdAt: string;
	/** Optional de-duplication key (e.g. "due:<taskId>:<date>"). */
	key?: string;
}

export interface CalendarEvent {
	id: string;
	title: string;
	date: string;
	time?: string;
	projectId?: string;
	kind: 'meeting' | 'event';
}

export interface NotificationPreferences {
	taskAssigned: boolean;
	comments: boolean;
	dueSoon: boolean;
	projectUpdates: boolean;
	emailDigest: boolean;
}

export interface Settings {
	workspaceName: string;
	workspaceSlug: string;
	weekStartsOn: 0 | 1;
	theme: ThemePreference;
	compactCards: boolean;
	notifications: NotificationPreferences;
}

export interface WorkspaceData {
	version: number;
	projects: Project[];
	tasks: Task[];
	members: Member[];
	comments: Comment[];
	activity: Activity[];
	notifications: AppNotification[];
	events: CalendarEvent[];
	settings: Settings;
}

export interface UserAccount {
	id: string;
	name: string;
	email: string;
	passwordHash: string;
	/** The team member record that represents this user inside the workspace. */
	memberId: string;
	bio: string;
}

export interface Session {
	userId: string;
	createdAt: string;
}

export interface TaskFilters {
	search: string;
	projectId: string; // '' = all
	assigneeId: string; // '' = all, 'unassigned' = no assignee
	priority: Priority | '';
	label: string;
	due: '' | 'overdue' | 'week' | 'none';
}

export const TASK_STATUSES: { id: TaskStatus; label: string }[] = [
	{ id: 'backlog', label: 'Backlog' },
	{ id: 'todo', label: 'To Do' },
	{ id: 'in_progress', label: 'In Progress' },
	{ id: 'review', label: 'Review' },
	{ id: 'completed', label: 'Completed' }
];

export const PRIORITIES: { id: Priority; label: string }[] = [
	{ id: 'low', label: 'Low' },
	{ id: 'medium', label: 'Medium' },
	{ id: 'high', label: 'High' },
	{ id: 'urgent', label: 'Urgent' }
];

export const PROJECT_STATUSES: { id: ProjectStatus; label: string }[] = [
	{ id: 'planning', label: 'Planning' },
	{ id: 'active', label: 'Active' },
	{ id: 'on_hold', label: 'On Hold' },
	{ id: 'completed', label: 'Completed' }
];
