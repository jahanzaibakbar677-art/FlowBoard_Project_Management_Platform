# Features

Every button in FlowBoard performs a real action on the persisted demo data.

## Authentication
- **Login** with email/password, show/hide password, "fill demo credentials" shortcut, error message for wrong credentials.
- **Registration** with Zod validation (name, email, strong password with live strength meter, matching confirmation, terms checkbox). Duplicate emails are rejected. New users get a team-member profile and join active projects.
- **Forgot password** flow with validation and a mock "email sent" confirmation.
- Session persisted in localStorage; protected routes redirect to login and return you to the page you wanted.

## Dashboard
- KPI cards: active projects, total, completed, pending and overdue tasks (each links to the relevant view).
- 14-day **throughput chart** (created vs completed) and **tasks-by-status** doughnut.
- **Project progress** bars, **upcoming deadlines** (opens task details) and **recent activity**.

## Project management
- Create, edit and delete projects (delete cascades to tasks, comments and events, with confirmation).
- Fields: name, description, status, priority, start date, deadline (validated to be after start), color, team members.
- Grid and table views; search, status filter and sorting (deadline, name, priority, progress).
- **Project detail page** with header stats, progress, project Kanban board, **milestones** (add, complete, remove), team list and project activity.

## Kanban board
- Columns: **Backlog, To Do, In Progress, Review, Completed** with counts.
- **Drag and drop** between columns and within a column (drop indicator shows the insert position).
- Touch/keyboard alternatives: the **⇄ "move to" menu** on each card and **Alt + Arrow keys** (left/right = column, up/down = reorder), with screen-reader announcements.
- Create (from header or per column), edit and delete tasks.
- Task fields: title, description, project, status, priority, assignee (shows each person's open/capacity count), due date, labels.
- **Search and filters**: text (title, description, labels, assignee name), project, assignee (incl. "assigned to me" and "unassigned"), priority, label, due (overdue / next 7 days / no date). Deep links like `/board?assignee=me&due=overdue`.
- Compact-card mode (Settings).

## Task details & comments
- Detail dialog with description, status and assignee switchers, priority, due status, project link and labels.
- **Comments**: add (Ctrl/⌘ + Enter), delete your own, relative timestamps.

## Team collaboration
- Member listing with search and department filter; profile cards with role, email, location and online status.
- **Workload** bar per member (open tasks vs capacity: light / balanced / heavy / over capacity) plus overdue counts.
- **Assign tasks** panel for unassigned work, with a "suggest" button that picks the least-loaded project member.
- Member profile dialog listing their tasks.
- **Team activity feed** generated from real actions (create, move, complete, assign, comment, delete).

## Notifications
- Bell menu with unread badge, mark-all-read and quick links to the related task/project.
- Full notification center: all/unread tabs, mark read/unread, delete, clear all.
- Generated automatically for tasks assigned to you, comments, project status changes and **deadline reminders** (your tasks due within 2 days, de-duplicated).
- Each category can be switched off in Settings.

## Calendar
- **Month** and **week** views with previous/next/today navigation.
- Shows task deadlines, project milestones, project deadlines, meetings and events — color-coded by project, with type toggles and a project filter.
- Click a day to see its items and **add a meeting/event**; click an event to view/delete it; click a milestone to mark it done; click a task to open it.
- "Next 14 days" agenda. Respects the workspace's week-start setting.

## Reports & analytics
- Task completion chart (completed vs created per day), project progress (horizontal bars), tasks by priority, tasks by status, and **team workload** (stacked open/overdue/completed with a capacity line).
- Date range: last 7/14/30 days or a custom range; project filter.
- Period summary cards and a **daily activity table** with **CSV export**.

## Settings
- User profile (name, email, title, bio) — updates your avatar and account.
- Workspace name, URL slug (auto-generated) and week start day.
- Notification preferences (5 toggles).
- Theme: **Light, Dark or System** (follows the OS live); also toggleable from the top bar.
- Reset demo data.

## UX & accessibility
- Responsive layout: off-canvas sidebar on mobile, swipeable Kanban columns, adaptive grids and tables.
- Smooth transitions (modals, toasts, card reordering with `flip`).
- Accessible modals (focus trap, Escape to close, focus restore), labelled form controls, `aria-invalid` errors, skip link, ARIA live regions, visible focus rings.
- Toast feedback for every save, move and delete.
- Data persistence + multi-tab sync.
