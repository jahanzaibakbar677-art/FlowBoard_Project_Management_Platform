// Reusable Svelte actions.

/** Calls `callback` when a click happens outside `node`. */
export function clickOutside(node: HTMLElement, callback: () => void) {
	let cb = callback;
	const handler = (e: MouseEvent) => {
		if (!node.contains(e.target as Node)) cb();
	};
	document.addEventListener('click', handler, true);
	return {
		update(next: () => void) {
			cb = next;
		},
		destroy() {
			document.removeEventListener('click', handler, true);
		}
	};
}
