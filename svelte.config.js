import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		// FlowBoard is a client-side demo app (data lives in localStorage),
		// so it is built as a static single-page app with an SPA fallback.
		adapter: adapter({ fallback: '200.html' })
	}
};

export default config;
