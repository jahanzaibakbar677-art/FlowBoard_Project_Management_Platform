# FlowBoard – Project Management & Team Collaboration Platform

**Portfolio Project 04** · SvelteKit · Svelte 5 · TypeScript · Tailwind CSS

FlowBoard is a modern project management SaaS frontend. Teams can organize projects, run a drag-and-drop Kanban board, assign work, comment on tasks, follow deadlines on a calendar and monitor progress with live analytics — with full light/dark mode and a responsive layout for desktop, tablet and mobile.

All data is realistic mock data served through a typed service layer and **persisted in the browser (localStorage)**, so every change survives a page refresh. No backend or paid API is needed.

---

## Quick start

**Requirements:** Node.js **20.19+** or **22.12+** (required by Vite 7) and npm.

```bash
cd 04_FlowBoard_Project_Management_Platform
npm install          # install dependencies
npm run dev          # start the dev server → http://localhost:5173
```

Sign in with the demo account (also shown on the login screen):

| Email | Password |
|---|---|
| `demo@flowboard.app` | `Demo1234` |

Or create your own account on the **Register** page — new users join the demo workspace automatically.

### All scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (static SPA in `build/`) |
| `npm run preview` | Serve the production build locally |
| `npm run check` | Type-check `.ts` and `.svelte` files with `svelte-check` |
| `npm test` | Run the Vitest unit tests once |
| `npm run test:watch` | Run tests in watch mode |

### Environment variables

None are required. FlowBoard runs entirely in the browser, so there is no `.env` file.

### Resetting the demo

**Settings → Demo data → Reset demo data** restores the original sample workspace. To start completely fresh (including accounts), clear the site's localStorage in your browser dev tools.

---

## Pages

| Route | Page |
|---|---|
| `/login`, `/register`, `/forgot-password` | Authentication (Zod-validated forms, demo auth) |
| `/dashboard` | KPIs, throughput & status charts, project progress, deadlines, activity |
| `/projects` | Project grid / table with search, filter, sort, create/edit/delete |
| `/projects/[id]` | Project detail: Kanban, milestones, team, activity |
| `/board` | Kanban board for all tasks with search & filters |
| `/team` | Member cards, workload, task assignment, activity feed |
| `/calendar` | Month & week views: deadlines, milestones, meetings, events |
| `/reports` | Analytics charts and date-range activity summary with CSV export |
| `/notifications` | Notification center |
| `/settings` | Profile, workspace, theme and notification preferences |

See **[FEATURES.md](FEATURES.md)** for the full feature list, **[TECH_STACK.md](TECH_STACK.md)** for the libraries, and **[ARCHITECTURE.md](ARCHITECTURE.md)** for how the code is organized.

---

## Verification status

Be aware of exactly what has and hasn't been run:

**Verified while building**
- **Unit tests – 28/28 passing.** All four test files (`date`, `workspace`, `stats`, `schemas`) were executed on Node 22, in three time zones (Asia/Karachi, America/Los_Angeles, Pacific/Auckland). They cover project/task CRUD, drag-and-drop ordering logic, status changes, assignment, comments, search & filters, notifications, analytics and form validation.
- **Strict TypeScript check** of all non-Svelte modules (types, services, state, stores, utils, validation, mock data, tests): 0 errors.
- **Tailwind CSS 4 compile** of `app.css` against every class used in the components: compiles cleanly.

**Not yet run** (the build environment had no access to the npm registry)
- `npm install`, `npm run build`, `npm run check` (svelte-check of `.svelte` files)
- Running the app in a browser: UI drag-and-drop, responsive layouts and console checks.

Run these on your machine to complete verification:

```bash
npm install
npm run check
npm test
npm run build
npm run preview
```

---

## Project structure

```
04_FlowBoard_Project_Management_Platform/
├── src/
│   ├── app.css / app.html / app.d.ts
│   ├── lib/
│   │   ├── components/   calendar · charts · kanban · layout · projects · tasks · team · ui
│   │   ├── data/         mock.ts (seed workspace, demo account)
│   │   ├── services/     workspace.ts · stats.ts · auth.ts · storage.ts (+ tests)
│   │   ├── state/        app.svelte.ts (global Svelte 5 runes state)
│   │   ├── stores/       toast.ts (Svelte store)
│   │   ├── utils/        date · id · actions · chartTheme
│   │   ├── validation/   schemas.ts (Zod)
│   │   └── types.ts
│   └── routes/           (auth)/… · (app)/… · +layout.svelte
├── static/favicon.svg
├── README.md · FEATURES.md · TECH_STACK.md · ARCHITECTURE.md
└── package.json · svelte.config.js · vite.config.ts · tsconfig.json
```

## Deployment

`npm run build` outputs a static single-page app to `build/` (via `@sveltejs/adapter-static` with a `200.html` fallback). It can be deployed to Netlify, Vercel, Cloudflare Pages or GitHub Pages; configure the host to serve `200.html` for unknown routes.

## License

Portfolio project — free to use for learning and demonstration.
