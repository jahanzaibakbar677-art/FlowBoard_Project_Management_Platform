# Architecture

## Overview

FlowBoard is a client-only SvelteKit single-page app (`ssr = false`, static adapter). The data flow is one-directional:

```
 UI components / routes
        │  call
        ▼
 app.mutate(fn)  ── global runes state (src/lib/state/app.svelte.ts)
        │  runs
        ▼
 domain services (src/lib/services/workspace.ts) ── mutate WorkspaceData
        │  then
        ▼
 storage service (localStorage)  ◄── loaded at startup / synced across tabs
```

Derived views (dashboards, charts, filtered boards) are computed with `$derived` from `app.data` using pure functions in `services/stats.ts` and `services/workspace.ts`, so the UI always reflects the current data.

## Folders

| Path | Responsibility |
|---|---|
| `src/lib/types.ts` | Domain model (`Project`, `Task`, `Member`, `Comment`, `Activity`, `AppNotification`, `CalendarEvent`, `Settings`, …) and option lists |
| `src/lib/data/mock.ts` | Seed workspace generated **relative to today**, so deadlines and charts always look current |
| `src/lib/services/workspace.ts` | All domain operations: project/task/comment/event CRUD, `moveTask` (column + ordering), assignment, activity log, notifications, filtering |
| `src/lib/services/stats.ts` | Pure analytics: summaries, progress, counts, workload, throughput, date-range summaries |
| `src/lib/services/auth.ts` | Demo accounts, SHA-256 password hashing, session, mock password reset |
| `src/lib/services/storage.ts` | Namespaced, defensive JSON localStorage wrapper |
| `src/lib/state/app.svelte.ts` | `AppState` class: `$state` workspace + user, `$derived` helpers (`me`, `isDark`, `unreadCount`), `mutate()` that persists |
| `src/lib/stores/toast.ts` | `writable` store for toasts — usable from any module |
| `src/lib/validation/schemas.ts` | Zod schemas and `validate()` → `{ ok, data } | { ok: false, errors }` |
| `src/lib/utils/` | Date helpers (local-date safe), ids, `clickOutside` action, Chart.js theme |
| `src/lib/components/` | Reusable UI grouped by feature (see below) |
| `src/routes/(auth)` | Login, register, forgot-password; redirects signed-in users |
| `src/routes/(app)` | Authenticated shell (sidebar + top bar) and feature pages; route guard in the layout |

### Components

- **ui/** – `Modal` (focus trap, transitions), `ConfirmDialog`, `Avatar`, `Pill`, `StatCard`, `ProgressBar`, `EmptyState`, `Toasts`
- **layout/** – `Sidebar`, `Topbar`, `NotificationsMenu`, `Logo`
- **kanban/** – `KanbanBoard` (drag-and-drop, keyboard moves, live announcements), `TaskCard`
- **tasks/** – `TaskForm`, `TaskDetail` (comments), `TaskFilters`, `TaskDialogs` (detail + edit + delete in one bindable component)
- **projects/** – `ProjectForm`, `ProjectCard`
- **calendar/** – `MonthView`, `WeekView`, `CalendarChip`
- **charts/** – `ChartCanvas` (Chart.js lifecycle wrapper that rebuilds when its derived config changes)
- **team/** – `ActivityFeed`

## Key design decisions

**Services mutate the object they receive.** The same function works on a plain object in unit tests and on the Svelte 5 `$state` proxy in the app, where mutation is reactive. This keeps business logic framework-independent and testable without rendering components.

**One write path.** Every change goes through `app.mutate(fn)`, which runs the service and saves a `$state.snapshot` to localStorage. Forms validate with Zod first, then call `mutate`.

**Ordering model.** Each task has an `order` within its status column. `moveTask(id, status, beforeId)` inserts the task and renumbers the affected columns, so drag-and-drop, the move menu and keyboard moves share one tested code path.

**Dates.** Calendar dates are stored as `YYYY-MM-DD` and parsed as *local* dates to avoid time-zone off-by-one bugs; timestamps are ISO strings. Tests run in several time zones.

**Theme.** `settings.theme` (light/dark/system) drives `app.isDark`; the root layout toggles `<html class="dark">`. An inline script in `app.html` applies the saved theme before first paint.

**Accessibility.** Drag-and-drop has keyboard (Alt+Arrows) and touch (move menu) alternatives; modals trap and restore focus; inputs have labels and `aria-invalid` errors.

**Schema versioning.** Stored data carries `version`; if it does not match `SCHEMA_VERSION` a fresh seed is generated instead of crashing.

## Testing

Vitest unit tests sit next to the code they test (`*.test.ts`) and cover services, analytics, dates and validation. Run `npm test`.
