// Global application state built with Svelte 5 runes.
// `app.data` is a deeply reactive $state proxy of the whole workspace; every
// mutation goes through `app.mutate()` which persists to localStorage.

import type { Member, UserAccount, WorkspaceData } from '$lib/types';
import { createSeedWorkspace, SCHEMA_VERSION } from '$lib/data/mock';
import * as auth from '$lib/services/auth';
import { readJSON, STORAGE_KEYS, writeJSON } from '$lib/services/storage';
import { generateDueSoonNotifications } from '$lib/services/workspace';
import { today } from '$lib/utils/date';
import { uid } from '$lib/utils/id';

const MEMBER_COLORS = ['#4f46e5', '#0891b2', '#059669', '#db2777', '#d97706', '#7c3aed', '#dc2626', '#2563eb'];

function loadWorkspace(): WorkspaceData {
	const saved = readJSON<WorkspaceData>(STORAGE_KEYS.workspace);
	if (saved && saved.version === SCHEMA_VERSION && Array.isArray(saved.tasks)) return saved;
	const fresh = createSeedWorkspace(today());
	writeJSON(STORAGE_KEYS.workspace, fresh);
	return fresh;
}

class AppState {
	data = $state<WorkspaceData>(loadWorkspace());
	user = $state<UserAccount | null>(null);
	ready = $state(false);
	systemPrefersDark = $state(false);

	/** The workspace member that represents the signed-in user. */
	me: Member | undefined = $derived(this.data.members.find((m) => m.id === this.user?.memberId));
	meId: string = $derived(this.user?.memberId ?? '');

	isDark: boolean = $derived(
		this.data.settings.theme === 'dark' || (this.data.settings.theme === 'system' && this.systemPrefersDark)
	);

	unreadCount: number = $derived(this.data.notifications.filter((n) => !n.read).length);

	/** Restore the session and wire up browser listeners. Call once from the root layout. */
	async init(): Promise<() => void> {
		await auth.ensureDemoAccount();
		const session = auth.getSession();
		this.user = session ? auth.getAccount(session.userId) : null;
		if (this.user) this.mutate((d) => generateDueSoonNotifications(d, this.meId));

		const mq = window.matchMedia('(prefers-color-scheme: dark)');
		this.systemPrefersDark = mq.matches;
		const onScheme = (e: MediaQueryListEvent) => (this.systemPrefersDark = e.matches);
		mq.addEventListener('change', onScheme);

		// Keep multiple open tabs in sync.
		const onStorage = (e: StorageEvent) => {
			if (e.key === STORAGE_KEYS.workspace && e.newValue) {
				try {
					this.data = JSON.parse(e.newValue);
				} catch {
					/* ignore */
				}
			}
		};
		window.addEventListener('storage', onStorage);
		this.ready = true;

		return () => {
			mq.removeEventListener('change', onScheme);
			window.removeEventListener('storage', onStorage);
		};
	}

	save(): void {
		writeJSON(STORAGE_KEYS.workspace, $state.snapshot(this.data));
	}

	/** Run a mutation against the workspace and persist the result. */
	mutate<T>(fn: (data: WorkspaceData) => T): T {
		const result = fn(this.data);
		this.save();
		return result;
	}

	async login(email: string, password: string) {
		const res = await auth.login(email, password);
		if (res.ok) {
			this.user = res.account;
			this.mutate((d) => generateDueSoonNotifications(d, this.meId));
		}
		return res;
	}

	async register(name: string, email: string, password: string) {
		const memberId = uid('m');
		const res = await auth.register(name, email, password, memberId);
		if (res.ok) {
			this.mutate((d) => {
				d.members.push({
					id: memberId,
					name: name.trim(),
					email: email.trim().toLowerCase(),
					title: 'Team Member',
					department: 'General',
					location: 'Remote',
					color: MEMBER_COLORS[d.members.length % MEMBER_COLORS.length],
					capacity: 6,
					online: true
				});
				// New users join every active project so they can be assigned work.
				for (const p of d.projects) if (p.status !== 'completed') p.memberIds.push(memberId);
			});
			this.user = res.account;
		}
		return res;
	}

	logout(): void {
		auth.logout();
		this.user = null;
	}

	updateProfile(patch: { name: string; email: string; title: string; bio: string }): void {
		if (!this.user) return;
		const acc = auth.updateAccount(this.user.id, { name: patch.name, email: patch.email, bio: patch.bio });
		if (acc) this.user = acc;
		this.mutate((d) => {
			const m = d.members.find((x) => x.id === this.meId);
			if (m) Object.assign(m, { name: patch.name, email: patch.email, title: patch.title });
		});
	}

	/** Wipe local changes and restore the original demo workspace. */
	resetDemoData(): void {
		this.data = createSeedWorkspace(today());
		// Keep a registered user's member record so their account stays valid.
		if (this.user && !this.data.members.some((m) => m.id === this.user!.memberId)) {
			this.data.members.push({
				id: this.user.memberId,
				name: this.user.name,
				email: this.user.email,
				title: 'Team Member',
				department: 'General',
				location: 'Remote',
				color: '#64748b',
				capacity: 6,
				online: true
			});
		}
		this.save();
	}
}

export const app = new AppState();
