<script lang="ts">
	import { Eye, EyeOff, LoaderCircle, LogIn } from '@lucide/svelte';
	import { app } from '$lib/state/app.svelte';
	import { DEMO_EMAIL, DEMO_PASSWORD } from '$lib/data/mock';
	import { loginSchema, validate, type FieldErrors } from '$lib/validation/schemas';
	import { toast } from '$lib/stores/toast';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let errors = $state<FieldErrors>({});
	let formError = $state('');
	let loading = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		formError = '';
		const r = validate(loginSchema, { email, password });
		if (!r.ok) {
			errors = r.errors;
			return;
		}
		errors = {};
		loading = true;
		const res = await app.login(r.data.email, r.data.password);
		loading = false;
		if (!res.ok) {
			formError = res.error;
			return;
		}
		toast(`Welcome back, ${res.account.name.split(' ')[0]}!`);
		// The (auth) layout redirects once app.user is set.
	}

	function fillDemo() {
		email = DEMO_EMAIL;
		password = DEMO_PASSWORD;
		errors = {};
	}
</script>

<svelte:head><title>Sign in · FlowBoard</title></svelte:head>

<h1 class="text-2xl font-semibold text-slate-900 dark:text-white">Sign in</h1>
<p class="mt-1 text-sm text-slate-500">Welcome back! Enter your details to continue.</p>

<div class="mt-6 rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm dark:border-brand-500/30 dark:bg-brand-500/10">
	<p class="text-slate-700 dark:text-slate-200">
		Demo account: <span class="font-medium">{DEMO_EMAIL}</span> / <span class="font-medium">{DEMO_PASSWORD}</span>
	</p>
	<button type="button" class="mt-1 font-medium text-brand-700 hover:underline dark:text-brand-300" onclick={fillDemo}>Fill in demo credentials</button>
</div>

<form class="mt-6 space-y-4" onsubmit={submit} novalidate>
	{#if formError}
		<p class="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{formError}</p>
	{/if}
	<div>
		<label class="label" for="email">Email</label>
		<input id="email" type="email" class="input" autocomplete="email" bind:value={email} aria-invalid={!!errors.email} aria-describedby="email-err" />
		{#if errors.email}<p id="email-err" class="field-error">{errors.email}</p>{/if}
	</div>
	<div>
		<div class="flex items-center justify-between">
			<label class="label" for="password">Password</label>
			<a href="/forgot-password" class="mb-1.5 text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">Forgot password?</a>
		</div>
		<div class="relative">
			<input
				id="password"
				type={showPassword ? 'text' : 'password'}
				class="input pr-10"
				autocomplete="current-password"
				bind:value={password}
				aria-invalid={!!errors.password}
				aria-describedby="password-err"
			/>
			<button type="button" class="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600" aria-label={showPassword ? 'Hide password' : 'Show password'} onclick={() => (showPassword = !showPassword)}>
				{#if showPassword}<EyeOff class="h-4 w-4" />{:else}<Eye class="h-4 w-4" />{/if}
			</button>
		</div>
		{#if errors.password}<p id="password-err" class="field-error">{errors.password}</p>{/if}
	</div>
	<button type="submit" class="btn-primary w-full py-2.5" disabled={loading}>
		{#if loading}<LoaderCircle class="h-4 w-4 animate-spin" /> Signing in…{:else}<LogIn class="h-4 w-4" /> Sign in{/if}
	</button>
</form>

<p class="mt-6 text-center text-sm text-slate-500">
	New to FlowBoard? <a href="/register" class="font-medium text-brand-600 hover:underline dark:text-brand-400">Create an account</a>
</p>
