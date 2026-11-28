# Tech Stack

| Area | Technology | Why |
|---|---|---|
| Framework | **SvelteKit 2** | File-based routing, layouts, route groups, static adapter |
| UI library | **Svelte 5** | Runes (`$state`, `$derived`, `$effect`, `$props`, `$bindable`), snippets, native event attributes |
| Language | **TypeScript 5** (strict) | Typed domain model, services and components |
| Styling | **Tailwind CSS 4** via `@tailwindcss/vite` | Utility-first styling, `@theme` design tokens, class-based dark mode |
| State | **Svelte 5 runes** + **Svelte stores** | Runes for the global workspace state (`app.svelte.ts`); a `writable` store for transient toasts |
| Charts | **Chart.js 4** | Line, bar, stacked/mixed and doughnut charts; tree-shaken registration |
| Icons | **Lucide** (`@lucide/svelte`) | Consistent, accessible SVG icons with Svelte 5 components |
| Validation | **Zod 3** | Schemas for every form (auth, projects, tasks, comments, events, settings) |
| Persistence | **localStorage** | Demo data survives refreshes; multi-tab sync via the `storage` event |
| Auth (demo) | Web Crypto **SHA-256** | Passwords are hashed before storage (demo only, not production security) |
| Testing | **Vitest 3** | Fast unit tests for services, analytics, dates and validation |
| Type checking | **svelte-check** | Checks `.svelte` and `.ts` files together |
| Build | **Vite 7** + `@sveltejs/adapter-static` | Static SPA output with a `200.html` fallback |

## Dependencies

Runtime: `@lucide/svelte`, `chart.js`, `zod` — nothing else.

Dev: `@sveltejs/kit`, `@sveltejs/adapter-static`, `@sveltejs/vite-plugin-svelte`, `svelte`, `svelte-check`, `tailwindcss`, `@tailwindcss/vite`, `typescript`, `vite`, `vitest`.

No drag-and-drop, date, UI-kit or state-management libraries were added: drag-and-drop uses the native HTML5 API, dates use small local helpers, and state uses Svelte's built-ins.

## Browser APIs used

HTML5 Drag and Drop · localStorage · Web Crypto (`crypto.subtle`, `randomUUID`) · `matchMedia` (system theme) · `Blob`/object URLs (CSV export).
