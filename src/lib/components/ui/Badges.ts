// Shared color mappings for priority / status pills.
import type { Priority, ProjectStatus, TaskStatus } from '$lib/types';

export const priorityClass: Record<Priority, string> = {
	low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
	medium: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
	high: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
	urgent: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
};

export const priorityColor: Record<Priority, string> = {
	low: '#94a3b8',
	medium: '#0ea5e9',
	high: '#f59e0b',
	urgent: '#f43f5e'
};

export const taskStatusClass: Record<TaskStatus, string> = {
	backlog: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
	todo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
	in_progress: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
	review: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
	completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
};

export const taskStatusColor: Record<TaskStatus, string> = {
	backlog: '#94a3b8',
	todo: '#6366f1',
	in_progress: '#f59e0b',
	review: '#8b5cf6',
	completed: '#10b981'
};

export const projectStatusClass: Record<ProjectStatus, string> = {
	planning: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
	active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
	on_hold: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
	completed: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
};
