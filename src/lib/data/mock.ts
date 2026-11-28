import type {
	Activity,
	AppNotification,
	CalendarEvent,
	Comment,
	Member,
	Priority,
	Project,
	Task,
	TaskStatus,
	UserAccount,
	WorkspaceData
} from '$lib/types';
import { addDays } from '$lib/utils/date';

export const SCHEMA_VERSION = 1;

/** Demo login shown on the sign-in screen. */
export const DEMO_EMAIL = 'demo@flowboard.app';
export const DEMO_PASSWORD = 'Demo1234';

export const DEMO_USER_ID = 'u_demo';
export const DEMO_MEMBER_ID = 'm_alex';

export const members: Member[] = [
	{ id: 'm_alex', name: 'Alex Morgan', email: DEMO_EMAIL, title: 'Product Lead', department: 'Product', location: 'Lahore', color: '#4f46e5', capacity: 8, online: true },
	{ id: 'm_sara', name: 'Sara Khan', email: 'sara@flowboard.app', title: 'Senior Frontend Engineer', department: 'Engineering', location: 'Karachi', color: '#0891b2', capacity: 7, online: true },
	{ id: 'm_daniel', name: 'Daniel Okafor', email: 'daniel@flowboard.app', title: 'Backend Engineer', department: 'Engineering', location: 'Lagos', color: '#059669', capacity: 7, online: false },
	{ id: 'm_mei', name: 'Mei Chen', email: 'mei@flowboard.app', title: 'Product Designer', department: 'Design', location: 'Singapore', color: '#db2777', capacity: 6, online: true },
	{ id: 'm_lucas', name: 'Lucas Silva', email: 'lucas@flowboard.app', title: 'QA Engineer', department: 'Engineering', location: 'São Paulo', color: '#d97706', capacity: 6, online: false },
	{ id: 'm_hana', name: 'Hana Yusuf', email: 'hana@flowboard.app', title: 'Marketing Manager', department: 'Marketing', location: 'Dubai', color: '#7c3aed', capacity: 5, online: true },
	{ id: 'm_omar', name: 'Omar Siddiqui', email: 'omar@flowboard.app', title: 'DevOps Engineer', department: 'Engineering', location: 'Islamabad', color: '#dc2626', capacity: 6, online: false },
	{ id: 'm_emma', name: 'Emma Novak', email: 'emma@flowboard.app', title: 'Data Analyst', department: 'Analytics', location: 'Prague', color: '#2563eb', capacity: 5, online: true }
];

type TaskSeed = [
	projectId: string,
	title: string,
	status: TaskStatus,
	priority: Priority,
	assigneeId: string | null,
	dueOffset: number | null,
	labels: string[],
	description?: string
];

const taskSeeds: TaskSeed[] = [
	// Mobile app redesign
	['p_mobile', 'Audit current onboarding flow', 'completed', 'medium', 'm_mei', -12, ['research', 'ux'], 'Document every screen in the current onboarding and note drop-off points from analytics.'],
	['p_mobile', 'Design new onboarding screens', 'review', 'high', 'm_mei', 2, ['design', 'ux'], 'High-fidelity screens for the 4-step onboarding, light and dark variants.'],
	['p_mobile', 'Implement bottom navigation', 'in_progress', 'high', 'm_sara', 4, ['frontend'], 'Replace the hamburger menu with a 5-tab bottom navigation.'],
	['p_mobile', 'Accessibility pass on forms', 'todo', 'medium', 'm_lucas', 9, ['a11y', 'qa']],
	['p_mobile', 'Push notification preferences', 'backlog', 'low', null, null, ['frontend', 'backend']],
	['p_mobile', 'Fix keyboard overlap on login', 'todo', 'urgent', 'm_sara', -1, ['bug', 'frontend'], 'On small Android devices the keyboard hides the submit button.'],
	['p_mobile', 'Dark mode color tokens', 'completed', 'medium', 'm_mei', -6, ['design']],
	['p_mobile', 'Beta release checklist', 'backlog', 'medium', 'm_alex', 21, ['release']],
	// Website relaunch
	['p_web', 'Homepage hero copy', 'completed', 'medium', 'm_hana', -9, ['content']],
	['p_web', 'Pricing page layout', 'in_progress', 'high', 'm_sara', 1, ['frontend', 'design']],
	['p_web', 'SEO metadata for all pages', 'todo', 'medium', 'm_hana', 6, ['seo']],
	['p_web', 'Migrate blog to new CMS', 'in_progress', 'high', 'm_daniel', -2, ['backend', 'migration'], 'Export 120 posts, map categories, set up redirects.'],
	['p_web', 'Lighthouse performance budget', 'review', 'medium', 'm_omar', 3, ['performance']],
	['p_web', 'Customer logo wall', 'backlog', 'low', 'm_mei', null, ['design']],
	['p_web', 'Cookie consent banner', 'todo', 'high', 'm_sara', 0, ['legal', 'frontend']],
	// Analytics platform
	['p_data', 'Define core KPI list', 'completed', 'high', 'm_emma', -15, ['analytics']],
	['p_data', 'Event tracking plan', 'completed', 'high', 'm_emma', -8, ['analytics', 'docs']],
	['p_data', 'Build ingestion pipeline', 'in_progress', 'urgent', 'm_daniel', 5, ['backend', 'data']],
	['p_data', 'Retention cohort dashboard', 'todo', 'medium', 'm_emma', 12, ['analytics', 'frontend']],
	['p_data', 'Data retention policy review', 'review', 'medium', 'm_alex', -3, ['legal']],
	['p_data', 'Warehouse cost alerting', 'backlog', 'low', 'm_omar', 25, ['devops']],
	// Infrastructure
	['p_infra', 'Kubernetes cluster upgrade', 'in_progress', 'urgent', 'm_omar', 2, ['devops']],
	['p_infra', 'Staging environment parity', 'todo', 'high', 'm_omar', 7, ['devops']],
	['p_infra', 'Rotate API secrets', 'completed', 'urgent', 'm_omar', -4, ['security']],
	['p_infra', 'Load test checkout service', 'todo', 'high', 'm_lucas', 10, ['qa', 'performance']],
	['p_infra', 'Incident runbook update', 'backlog', 'medium', 'm_daniel', 18, ['docs']],
	['p_infra', 'Error budget dashboard', 'review', 'medium', 'm_emma', 1, ['analytics', 'devops']],
	// Q1 campaign
	['p_campaign', 'Campaign brief', 'completed', 'high', 'm_hana', -20, ['marketing']],
	['p_campaign', 'Landing page variants', 'todo', 'medium', 'm_mei', 14, ['design', 'marketing']],
	['p_campaign', 'Email nurture sequence', 'backlog', 'medium', 'm_hana', 28, ['marketing', 'content']],
	['p_campaign', 'Paid social creatives', 'backlog', 'low', null, 30, ['marketing']],
	['p_campaign', 'Budget approval', 'review', 'high', 'm_alex', 3, ['finance']],
	// Extra items for the demo user
	['p_mobile', 'Sprint 14 planning', 'todo', 'medium', 'm_alex', 1, ['planning']],
	['p_web', 'Review analytics consent wording', 'in_progress', 'medium', 'm_alex', 5, ['legal', 'content']],
	['p_data', 'Stakeholder demo', 'todo', 'high', 'm_alex', 8, ['meeting']]
];

function ts(ref: string, dayOffset: number, hour = 10): string {
	const [y, m, d] = addDays(ref, dayOffset).split('-').map(Number);
	return new Date(y, m - 1, d, hour, (dayOffset * 7 + 13) % 60).toISOString();
}

/** Build a fresh demo workspace whose dates are relative to `ref` (YYYY-MM-DD). */
export function createSeedWorkspace(ref: string): WorkspaceData {
	const projects: Project[] = [
		{
			id: 'p_mobile',
			name: 'Mobile App Redesign',
			description: 'A ground-up refresh of the iOS and Android apps: new onboarding, bottom navigation and a dark theme.',
			status: 'active',
			priority: 'high',
			startDate: addDays(ref, -30),
			dueDate: addDays(ref, 24),
			color: '#4f46e5',
			memberIds: ['m_alex', 'm_sara', 'm_mei', 'm_lucas'],
			milestones: [
				{ id: 'ms_1', title: 'Design sign-off', date: addDays(ref, 3), done: false },
				{ id: 'ms_2', title: 'Public beta', date: addDays(ref, 24), done: false }
			],
			createdAt: ts(ref, -30)
		},
		{
			id: 'p_web',
			name: 'Website Relaunch',
			description: 'New marketing site with a faster stack, refreshed pricing page and a migrated blog.',
			status: 'active',
			priority: 'medium',
			startDate: addDays(ref, -21),
			dueDate: addDays(ref, 12),
			color: '#0891b2',
			memberIds: ['m_sara', 'm_daniel', 'm_hana', 'm_omar', 'm_mei', 'm_alex'],
			milestones: [{ id: 'ms_3', title: 'Content freeze', date: addDays(ref, 8), done: false }],
			createdAt: ts(ref, -21)
		},
		{
			id: 'p_data',
			name: 'Analytics Platform',
			description: 'Self-serve product analytics: event tracking, ingestion pipeline and KPI dashboards.',
			status: 'active',
			priority: 'urgent',
			startDate: addDays(ref, -40),
			dueDate: addDays(ref, 35),
			color: '#059669',
			memberIds: ['m_emma', 'm_daniel', 'm_alex', 'm_omar'],
			milestones: [
				{ id: 'ms_4', title: 'Tracking plan approved', date: addDays(ref, -8), done: true },
				{ id: 'ms_5', title: 'Pipeline in production', date: addDays(ref, 15), done: false }
			],
			createdAt: ts(ref, -40)
		},
		{
			id: 'p_infra',
			name: 'Infrastructure Hardening',
			description: 'Cluster upgrade, secret rotation, staging parity and better incident tooling.',
			status: 'active',
			priority: 'high',
			startDate: addDays(ref, -14),
			dueDate: addDays(ref, 20),
			color: '#dc2626',
			memberIds: ['m_omar', 'm_daniel', 'm_lucas', 'm_emma'],
			milestones: [{ id: 'ms_6', title: 'Cluster upgrade complete', date: addDays(ref, 4), done: false }],
			createdAt: ts(ref, -14)
		},
		{
			id: 'p_campaign',
			name: 'Q1 Growth Campaign',
			description: 'Multi-channel acquisition campaign: landing pages, nurture emails and paid social.',
			status: 'planning',
			priority: 'medium',
			startDate: addDays(ref, 5),
			dueDate: addDays(ref, 60),
			color: '#db2777',
			memberIds: ['m_hana', 'm_mei', 'm_alex'],
			milestones: [{ id: 'ms_7', title: 'Campaign launch', date: addDays(ref, 30), done: false }],
			createdAt: ts(ref, -25)
		}
	];

	const orderByStatus: Record<string, number> = {};
	const tasks: Task[] = taskSeeds.map((s, i) => {
		const [projectId, title, status, priority, assigneeId, dueOffset, labels, description] = s;
		const order = (orderByStatus[status] = (orderByStatus[status] ?? -1) + 1);
		const created = ts(ref, -18 + (i % 14), 9 + (i % 8));
		const completed = status === 'completed' ? ts(ref, Math.min(dueOffset ?? 0, 0) - (i % 3), 16) : null;
		return {
			id: `t_${i + 1}`,
			projectId,
			title,
			description: description ?? '',
			status,
			priority,
			assigneeId,
			dueDate: dueOffset === null ? null : addDays(ref, dueOffset),
			labels,
			order,
			createdAt: created,
			updatedAt: completed ?? created,
			completedAt: completed
		};
	});

	const comments: Comment[] = [
		{ id: 'c_1', taskId: 't_2', authorId: 'm_alex', body: 'Looks great! Can we try a lighter illustration style on step 3?', createdAt: ts(ref, -1, 11) },
		{ id: 'c_2', taskId: 't_2', authorId: 'm_mei', body: 'Sure, I will upload a variant this afternoon.', createdAt: ts(ref, -1, 14) },
		{ id: 'c_3', taskId: 't_12', authorId: 'm_daniel', body: 'Redirect map is done. 14 posts still have broken images.', createdAt: ts(ref, 0, 9) },
		{ id: 'c_4', taskId: 't_22', authorId: 'm_omar', body: 'Upgrade scheduled for the maintenance window on Thursday.', createdAt: ts(ref, -2, 17) },
		{ id: 'c_5', taskId: 't_6', authorId: 'm_lucas', body: 'Reproduced on Pixel 6a and Galaxy A14.', createdAt: ts(ref, -1, 10) }
	];

	const activity: Activity[] = [
		{ id: 'a_1', type: 'task_completed', actorId: 'm_omar', message: 'completed “Rotate API secrets”', projectId: 'p_infra', taskId: 't_24', createdAt: ts(ref, -4, 16) },
		{ id: 'a_2', type: 'task_moved', actorId: 'm_mei', message: 'moved “Design new onboarding screens” to Review', projectId: 'p_mobile', taskId: 't_2', createdAt: ts(ref, -2, 12) },
		{ id: 'a_3', type: 'comment_added', actorId: 'm_omar', message: 'commented on “Kubernetes cluster upgrade”', projectId: 'p_infra', taskId: 't_22', createdAt: ts(ref, -2, 17) },
		{ id: 'a_4', type: 'task_assigned', actorId: 'm_alex', message: 'assigned “Accessibility pass on forms” to Lucas Silva', projectId: 'p_mobile', taskId: 't_4', createdAt: ts(ref, -1, 9) },
		{ id: 'a_5', type: 'comment_added', actorId: 'm_mei', message: 'commented on “Design new onboarding screens”', projectId: 'p_mobile', taskId: 't_2', createdAt: ts(ref, -1, 14) },
		{ id: 'a_6', type: 'task_created', actorId: 'm_hana', message: 'created “Email nurture sequence”', projectId: 'p_campaign', taskId: 't_30', createdAt: ts(ref, -1, 15) },
		{ id: 'a_7', type: 'comment_added', actorId: 'm_daniel', message: 'commented on “Migrate blog to new CMS”', projectId: 'p_web', taskId: 't_12', createdAt: ts(ref, 0, 9) }
	];
	activity.reverse(); // newest first

	const notifications: AppNotification[] = [
		{ id: 'n_1', kind: 'comments', title: 'New comment', body: 'Mei Chen replied on “Design new onboarding screens”.', href: '/board?task=t_2', read: false, createdAt: ts(ref, -1, 14) },
		{ id: 'n_2', kind: 'taskAssigned', title: 'Task assigned to you', body: 'Hana Yusuf assigned you “Budget approval”.', href: '/board?task=t_32', read: false, createdAt: ts(ref, -2, 10) },
		{ id: 'n_3', kind: 'projectUpdates', title: 'Milestone reached', body: 'Analytics Platform: “Tracking plan approved” is done.', href: '/projects/p_data', read: true, createdAt: ts(ref, -8, 12) }
	];

	const events: CalendarEvent[] = [
		{ id: 'e_1', title: 'Sprint review', date: addDays(ref, 2), time: '15:00', projectId: 'p_mobile', kind: 'meeting' },
		{ id: 'e_2', title: 'Design critique', date: addDays(ref, 1), time: '11:00', projectId: 'p_mobile', kind: 'meeting' },
		{ id: 'e_3', title: 'All-hands', date: addDays(ref, 6), time: '17:00', kind: 'event' },
		{ id: 'e_4', title: 'Infra maintenance window', date: addDays(ref, 4), time: '22:00', projectId: 'p_infra', kind: 'event' },
		{ id: 'e_5', title: 'Campaign kickoff', date: addDays(ref, 5), time: '10:00', projectId: 'p_campaign', kind: 'meeting' }
	];

	return {
		version: SCHEMA_VERSION,
		projects,
		tasks,
		members: structuredClone(members),
		comments,
		activity,
		notifications,
		events,
		settings: {
			workspaceName: 'Acme Product Team',
			workspaceSlug: 'acme-product',
			weekStartsOn: 1,
			theme: 'system',
			compactCards: false,
			notifications: {
				taskAssigned: true,
				comments: true,
				dueSoon: true,
				projectUpdates: true,
				emailDigest: false
			}
		}
	};
}

export function createDemoAccount(passwordHash: string): UserAccount {
	return {
		id: DEMO_USER_ID,
		name: 'Alex Morgan',
		email: DEMO_EMAIL,
		passwordHash,
		memberId: DEMO_MEMBER_ID,
		bio: 'Product lead. Coffee, roadmaps and well-groomed backlogs.'
	};
}
