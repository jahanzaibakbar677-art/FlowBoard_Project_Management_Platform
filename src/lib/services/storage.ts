// Thin, typed wrapper around localStorage. Every key is namespaced and
// reads are defensive so corrupted JSON never crashes the app.

export const STORAGE_KEYS = {
	workspace: 'flowboard:workspace:v1',
	accounts: 'flowboard:accounts:v1',
	session: 'flowboard:session:v1'
} as const;

function available(): boolean {
	try {
		return typeof localStorage !== 'undefined';
	} catch {
		return false;
	}
}

export function readJSON<T>(key: string): T | null {
	if (!available()) return null;
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : null;
	} catch (err) {
		console.warn(`[storage] Ignoring unreadable value for ${key}`, err);
		return null;
	}
}

export function writeJSON<T>(key: string, value: T): void {
	if (!available()) return;
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch (err) {
		console.warn(`[storage] Could not save ${key}`, err);
	}
}

export function removeKey(key: string): void {
	if (!available()) return;
	localStorage.removeItem(key);
}
