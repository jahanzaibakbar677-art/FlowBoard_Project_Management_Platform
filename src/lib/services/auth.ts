// Demo authentication. Accounts and the session live in localStorage.
// Passwords are hashed with SHA-256 (Web Crypto) so plain text is never stored —
// this is a frontend demo, NOT a secure auth system.

import type { Session, UserAccount } from '$lib/types';
import { createDemoAccount, DEMO_EMAIL, DEMO_PASSWORD } from '$lib/data/mock';
import { uid } from '$lib/utils/id';
import { readJSON, removeKey, STORAGE_KEYS, writeJSON } from './storage';

const SALT = 'flowboard-demo-salt';

export async function hashPassword(password: string): Promise<string> {
	const bytes = new TextEncoder().encode(`${SALT}:${password}`);
	const digest = await crypto.subtle.digest('SHA-256', bytes);
	return Array.from(new Uint8Array(digest))
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('');
}

function getAccounts(): UserAccount[] {
	return readJSON<UserAccount[]>(STORAGE_KEYS.accounts) ?? [];
}

function saveAccounts(accounts: UserAccount[]) {
	writeJSON(STORAGE_KEYS.accounts, accounts);
}

/** Make sure the demo account exists (first visit). */
export async function ensureDemoAccount(): Promise<void> {
	const accounts = getAccounts();
	if (accounts.some((a) => a.email === DEMO_EMAIL)) return;
	accounts.push(createDemoAccount(await hashPassword(DEMO_PASSWORD)));
	saveAccounts(accounts);
}

export function getAccount(id: string): UserAccount | null {
	return getAccounts().find((a) => a.id === id) ?? null;
}

export function updateAccount(id: string, patch: Partial<Omit<UserAccount, 'id' | 'passwordHash'>>): UserAccount | null {
	const accounts = getAccounts();
	const acc = accounts.find((a) => a.id === id);
	if (!acc) return null;
	Object.assign(acc, patch);
	saveAccounts(accounts);
	return acc;
}

export function getSession(): Session | null {
	return readJSON<Session>(STORAGE_KEYS.session);
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type AuthResult = { ok: true; account: UserAccount } | { ok: false; error: string };

export async function login(email: string, password: string): Promise<AuthResult> {
	await ensureDemoAccount();
	await wait(350); // simulate network latency
	const account = getAccounts().find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
	if (!account || account.passwordHash !== (await hashPassword(password))) {
		return { ok: false, error: 'Incorrect email or password.' };
	}
	writeJSON<Session>(STORAGE_KEYS.session, { userId: account.id, createdAt: new Date().toISOString() });
	return { ok: true, account };
}

export async function register(name: string, email: string, password: string, memberId: string): Promise<AuthResult> {
	await ensureDemoAccount();
	await wait(350);
	const accounts = getAccounts();
	if (accounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase())) {
		return { ok: false, error: 'An account with this email already exists.' };
	}
	const account: UserAccount = {
		id: uid('u'),
		name: name.trim(),
		email: email.trim().toLowerCase(),
		passwordHash: await hashPassword(password),
		memberId,
		bio: ''
	};
	accounts.push(account);
	saveAccounts(accounts);
	writeJSON<Session>(STORAGE_KEYS.session, { userId: account.id, createdAt: new Date().toISOString() });
	return { ok: true, account };
}

/** Mock password reset: always "sends" an email, but tells you if the account is unknown. */
export async function requestPasswordReset(email: string): Promise<{ known: boolean }> {
	await ensureDemoAccount();
	await wait(500);
	return { known: getAccounts().some((a) => a.email.toLowerCase() === email.trim().toLowerCase()) };
}

export function logout(): void {
	removeKey(STORAGE_KEYS.session);
}
