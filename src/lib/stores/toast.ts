// Toast messages use a classic Svelte store: they are transient UI state that
// any module (including plain .ts services) can push to.
import { writable } from 'svelte/store';

export type ToastTone = 'success' | 'error' | 'info';
export interface Toast {
	id: number;
	message: string;
	tone: ToastTone;
}

let nextId = 1;
export const toasts = writable<Toast[]>([]);

export function toast(message: string, tone: ToastTone = 'success', duration = 3200): void {
	const id = nextId++;
	toasts.update((all) => [...all, { id, message, tone }]);
	setTimeout(() => dismissToast(id), duration);
}

export function dismissToast(id: number): void {
	toasts.update((all) => all.filter((t) => t.id !== id));
}
