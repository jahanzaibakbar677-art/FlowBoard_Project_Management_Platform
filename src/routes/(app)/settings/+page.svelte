<script lang="ts">
	import { Monitor, Moon, RotateCcw, Sun } from '@lucide/svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import ConfirmDialog from '$lib/components/ui/ConfirmDialog.svelte';
	import { app } from '$lib/state/app.svelte';
	import { profileSchema, validate, workspaceSchema, type FieldErrors } from '$lib/validation/schemas';
	import { toast } from '$lib/stores/toast';
	import { slugify } from '$lib/utils/id';
	import type { NotificationPreferences, ThemePreference } from '$lib/types';

	// Local copies so edits are only applied on "Save".
	let profile = $state({
		name: app.user?.name ?? '',
		email: app.user?.email ?? '',
		title: app.me?.title ?? '',
		bio: app.user?.bio ?? ''
	});
	let profileErrors = $state<FieldErrors>({});

	let workspace = $state({
		workspaceName: app.data.settings.workspaceName,
		workspaceSlug: app.data.settings.workspaceSlug,
		weekStartsOn: app.data.settings.weekStartsOn
	});
	let workspaceErrors = $state<FieldErrors>({});
	let resetOpen = $state(false);

	function saveProfile(e: SubmitEvent) {
		e.preventDefault();
		const r = validate(profileSchema, profile);
		if (!r.ok) {
			profileErrors = r.errors;
			return;
		}
		profileErrors = {};
		app.updateProfile(r.data);
		toast('Profile saved');
	}

	function saveWorkspace(e: SubmitEvent) {
		e.preventDefault();
		const r = validate(workspaceSchema, { ...workspace, weekStartsOn: Number(workspace.weekStartsOn) });
		if (!r.ok) {
			workspaceErrors = r.errors;
			return;
		}
		workspaceErrors = {};
		app.mutate((d) => Object.assign(d.settings, r.data));
		toast('Workspace settings saved');
	}

	function setTheme(theme: ThemePreference) {
		app.mutate((d) => (d.settings.theme = theme));
	}

	function setNotification(key: keyof NotificationPreferences, value: boolean) {
		app.mutate((d) => (d.settings.notifications[key] = value));
		toast('Notification preferences updated', 'info', 1800);
	}

	function resetData() {
		app.resetDemoData();
		resetOpen = false;
		workspace = {
			workspaceName: app.data.settings.workspaceName,
			workspaceSlug: app.data.settings.workspaceSlug,
			weekStartsOn: app.data.settings.weekStartsOn
		};
		toast('Demo data restored');
	}

	const themes: { id: ThemePreference; label: string; icon: typeof Sun }[] = [
		{ id: 'light', label: 'Light', icon: Sun },
		{ id: 'dark', label: 'Dark', icon: Moon },
		{ id: 'system', label: 'System', icon: Monitor }
	];

	const notificationOptions: { key: keyof NotificationPreferences; label: string; hint: string }[] = [
		{ key: 'taskAssigned', label: 'Task assignments', hint: 'When a task is assigned to you' },
		{ key: 'comments', label: 'Comments', hint: 'Activity on tasks you are involved in' },
		{ key: 'dueSoon', label: 'Deadline reminders', hint: 'Your tasks due within 2 days' },
		{ key: 'projectUpdates', label: 'Project updates', hint: 'Status changes on projects' },
		{ key: 'emailDigest', label: 'Weekly email digest', hint: 'Summary every Monday (demo only — no email is sent)' }
	];
</script>

<svelte:head><title>Settings · FlowBoard</title></svelte:head>

<div class="mb-6">
	<h1 class="page-title">Settings</h1>
	<p class="page-subtitle">Manage your profile, workspace and preferences.</p>
</div>

<div class="mx-auto max-w-3xl space-y-6">
	<!-- Profile -->
	<section class="card" id="profile" aria-labelledby="profile-h">
		<header class="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
			<h2 id="profile-h" class="font-semibold text-slate-900 dark:text-white">User profile</h2>
			<p class="text-sm text-slate-500">How you appear to your team.</p>
		</header>
		<form class="grid gap-4 p-5 sm:grid-cols-2" onsubmit={saveProfile} novalidate>
			<div class="flex items-center gap-4 sm:col-span-2">
				<Avatar member={app.me} size="lg" />
				<div class="text-sm text-slate-500">Your avatar uses your initials and team color.</div>
			</div>
			<div>
				<label class="label" for="s-name">Full name</label>
				<input id="s-name" class="input" bind:value={profile.name} aria-invalid={!!profileErrors.name} />
				{#if profileErrors.name}<p class="field-error">{profileErrors.name}</p>{/if}
			</div>
			<div>
				<label class="label" for="s-email">Email</label>
				<input id="s-email" type="email" class="input" bind:value={profile.email} aria-invalid={!!profileErrors.email} />
				{#if profileErrors.email}<p class="field-error">{profileErrors.email}</p>{/if}
			</div>
			<div class="sm:col-span-2">
				<label class="label" for="s-title">Job title</label>
				<input id="s-title" class="input" bind:value={profile.title} />
			</div>
			<div class="sm:col-span-2">
				<label class="label" for="s-bio">Bio</label>
				<textarea id="s-bio" class="input" rows="3" bind:value={profile.bio} aria-invalid={!!profileErrors.bio}></textarea>
				<p class="mt-1 text-xs text-slate-400">{profile.bio.length}/240</p>
				{#if profileErrors.bio}<p class="field-error">{profileErrors.bio}</p>{/if}
			</div>
			<div class="flex justify-end sm:col-span-2"><button type="submit" class="btn-primary">Save profile</button></div>
		</form>
	</section>

	<!-- Workspace -->
	<section class="card" id="workspace" aria-labelledby="ws-h">
		<header class="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
			<h2 id="ws-h" class="font-semibold text-slate-900 dark:text-white">Workspace</h2>
			<p class="text-sm text-slate-500">Settings shared by everyone in this workspace.</p>
		</header>
		<form class="grid gap-4 p-5 sm:grid-cols-2" onsubmit={saveWorkspace} novalidate>
			<div>
				<label class="label" for="w-name">Workspace name</label>
				<input
					id="w-name"
					class="input"
					bind:value={workspace.workspaceName}
					oninput={() => (workspace.workspaceSlug = slugify(workspace.workspaceName))}
					aria-invalid={!!workspaceErrors.workspaceName}
				/>
				{#if workspaceErrors.workspaceName}<p class="field-error">{workspaceErrors.workspaceName}</p>{/if}
			</div>
			<div>
				<label class="label" for="w-slug">Workspace URL</label>
				<div class="flex">
					<span class="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800">flowboard.app/</span>
					<input id="w-slug" class="input rounded-l-none" bind:value={workspace.workspaceSlug} aria-invalid={!!workspaceErrors.workspaceSlug} />
				</div>
				{#if workspaceErrors.workspaceSlug}<p class="field-error">{workspaceErrors.workspaceSlug}</p>{/if}
			</div>
			<div>
				<label class="label" for="w-week">Week starts on</label>
				<select id="w-week" class="input" bind:value={workspace.weekStartsOn}>
					<option value={1}>Monday</option>
					<option value={0}>Sunday</option>
				</select>
			</div>
			<div class="flex items-end justify-end sm:col-span-2"><button type="submit" class="btn-primary">Save workspace</button></div>
		</form>
	</section>

	<!-- Appearance -->
	<section class="card" aria-labelledby="theme-h">
		<header class="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
			<h2 id="theme-h" class="font-semibold text-slate-900 dark:text-white">Theme preferences</h2>
			<p class="text-sm text-slate-500">Applied instantly and remembered on this device.</p>
		</header>
		<div class="space-y-5 p-5">
			<div class="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Color theme">
				{#each themes as t (t.id)}
					{@const selected = app.data.settings.theme === t.id}
					<button
						type="button"
						role="radio"
						aria-checked={selected}
						class="flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-sm font-medium transition {selected
							? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200'
							: 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300'}"
						onclick={() => setTheme(t.id)}
					>
						<t.icon class="h-5 w-5" />
						{t.label}
					</button>
				{/each}
			</div>
			<label class="flex items-center justify-between gap-4">
				<span>
					<span class="block text-sm font-medium text-slate-800 dark:text-slate-100">Compact Kanban cards</span>
					<span class="block text-sm text-slate-500">Hide labels and project names on board cards.</span>
				</span>
				<input
					type="checkbox"
					role="switch"
					class="peer sr-only"
					checked={app.data.settings.compactCards}
					onchange={(e) => app.mutate((d) => (d.settings.compactCards = e.currentTarget.checked))}
				/>
				<span class="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5 dark:bg-slate-600" aria-hidden="true"></span>
			</label>
		</div>
	</section>

	<!-- Notifications -->
	<section class="card" aria-labelledby="notif-h">
		<header class="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
			<h2 id="notif-h" class="font-semibold text-slate-900 dark:text-white">Notification preferences</h2>
			<p class="text-sm text-slate-500">Choose what shows up in your notification center.</p>
		</header>
		<ul class="divide-y divide-slate-100 dark:divide-slate-800">
			{#each notificationOptions as o (o.key)}
				<li class="px-5 py-3.5">
					<label class="flex items-center justify-between gap-4">
						<span>
							<span class="block text-sm font-medium text-slate-800 dark:text-slate-100">{o.label}</span>
							<span class="block text-sm text-slate-500">{o.hint}</span>
						</span>
						<input
							type="checkbox"
							role="switch"
							class="peer sr-only"
							checked={app.data.settings.notifications[o.key]}
							onchange={(e) => setNotification(o.key, e.currentTarget.checked)}
						/>
						<span class="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5 dark:bg-slate-600" aria-hidden="true"></span>
					</label>
				</li>
			{/each}
		</ul>
	</section>

	<!-- Data -->
	<section class="card p-5" aria-labelledby="data-h">
		<h2 id="data-h" class="font-semibold text-slate-900 dark:text-white">Demo data</h2>
		<p class="mt-1 text-sm text-slate-500">All projects, tasks and settings are stored in this browser's localStorage. Resetting restores the original sample workspace.</p>
		<button type="button" class="btn-secondary mt-4 text-rose-600 dark:text-rose-400" onclick={() => (resetOpen = true)}><RotateCcw class="h-4 w-4" /> Reset demo data</button>
	</section>
</div>

<ConfirmDialog
	open={resetOpen}
	title="Reset demo data?"
	message="Every change you made (projects, tasks, comments, events, settings) will be replaced with the original sample data. Your account stays signed in."
	confirmLabel="Reset data"
	onconfirm={resetData}
	oncancel={() => (resetOpen = false)}
/>
