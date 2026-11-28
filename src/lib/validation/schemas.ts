import { z } from 'zod';

const isoDate = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid date');

export const loginSchema = z.object({
	email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
	password: z.string().min(1, 'Password is required'),
	remember: z.boolean().default(true)
});

export const registerSchema = z
	.object({
		name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
		email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
		password: z
			.string()
			.min(8, 'Password must be at least 8 characters')
			.regex(/[A-Z]/, 'Include at least one uppercase letter')
			.regex(/[0-9]/, 'Include at least one number'),
		confirmPassword: z.string().min(1, 'Please confirm your password'),
		acceptTerms: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) })
	})
	.refine((v) => v.password === v.confirmPassword, {
		message: 'Passwords do not match',
		path: ['confirmPassword']
	});

export const forgotPasswordSchema = z.object({
	email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address')
});

export const projectSchema = z
	.object({
		name: z.string().trim().min(3, 'Project name must be at least 3 characters').max(80),
		description: z.string().trim().max(500, 'Keep the description under 500 characters'),
		status: z.enum(['planning', 'active', 'on_hold', 'completed']),
		priority: z.enum(['low', 'medium', 'high', 'urgent']),
		startDate: isoDate,
		dueDate: isoDate,
		color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Pick a color'),
		memberIds: z.array(z.string()).min(1, 'Add at least one team member')
	})
	.refine((v) => v.dueDate >= v.startDate, {
		message: 'Deadline must be on or after the start date',
		path: ['dueDate']
	});

export const taskSchema = z.object({
	title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
	description: z.string().trim().max(2000),
	projectId: z.string().min(1, 'Choose a project'),
	status: z.enum(['backlog', 'todo', 'in_progress', 'review', 'completed']),
	priority: z.enum(['low', 'medium', 'high', 'urgent']),
	assigneeId: z.string().nullable(),
	dueDate: isoDate.nullable(),
	labels: z
		.array(z.string().trim().min(1).max(24))
		.max(6, 'Use at most 6 labels')
});

export const commentSchema = z.object({
	body: z.string().trim().min(1, 'Comment cannot be empty').max(1000, 'Keep comments under 1000 characters')
});

export const eventSchema = z.object({
	title: z.string().trim().min(2, 'Title is required').max(80),
	date: isoDate,
	time: z
		.string()
		.regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM')
		.optional()
		.or(z.literal('')),
	projectId: z.string().optional(),
	kind: z.enum(['meeting', 'event'])
});

export const profileSchema = z.object({
	name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
	email: z.string().trim().email('Enter a valid email address'),
	title: z.string().trim().max(60),
	bio: z.string().trim().max(240, 'Keep your bio under 240 characters')
});

export const workspaceSchema = z.object({
	workspaceName: z.string().trim().min(2, 'Workspace name is required').max(60),
	workspaceSlug: z
		.string()
		.trim()
		.min(2)
		.max(40)
		.regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers and dashes only'),
	weekStartsOn: z.union([z.literal(0), z.literal(1)])
});

export type FieldErrors = Record<string, string>;

/** Flatten a Zod error into { field: firstMessage }. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
	const out: FieldErrors = {};
	for (const issue of error.issues) {
		const key = issue.path.join('.') || '_form';
		if (!out[key]) out[key] = issue.message;
	}
	return out;
}

/** Validate input; returns parsed data or field errors. */
export function validate<T extends z.ZodTypeAny>(
	schema: T,
	input: unknown
): { ok: true; data: z.infer<T> } | { ok: false; errors: FieldErrors } {
	const result = schema.safeParse(input);
	return result.success
		? { ok: true, data: result.data }
		: { ok: false, errors: toFieldErrors(result.error) };
}
