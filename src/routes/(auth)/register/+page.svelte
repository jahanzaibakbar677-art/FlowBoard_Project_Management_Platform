<script lang="ts">
	import { LoaderCircle, UserPlus } from '@lucide/svelte';
	import { app } from '$lib/state/app.svelte';
	import { registerSchema, validate, type FieldErrors } from '$lib/validation/schemas';
	import { toast } from '$lib/stores/toast';

	let form = $state({ name: '', email: '', password: '', confirmPassword: '', acceptTerms: false });
	let errors = $state<FieldErrors>({});
	let formError = $state('');
	let loading = $state(false);

	const strength = $derived.by(() => {
		const p = form.password;
		let s = 0;
		if (p.length >= 8) s++;
		if (/[A-Z]/.test(p)) s++;
		if (/[0-9]/.test(p)) s++;
		if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) s++;
		return s;
	});
	const strengthLabel = $derived(['Too short', 'Weak', 'Fair', 'Good', 'Strong'][strength]);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		formError = '';
		const r = validate(registerSchema, form);
		if (!r.ok) {
			errors = r.errors;
			return;
		}
		errors = {};
		loading = true;
		const res = await app.register(r.data.name, r.data.email, r.data.password);
		loading = false;
		if (!res.ok) {
			formError = res.error;
			return;
		}
		toast('Account created — welcome to FlowBoard!');
		// The (auth) layout redirects once app.user is set.
	}
</script>

<svelte:head><title>Create account · FlowBoard</title></svelte:head>

<h1 class="text-2xl font-semibold text-slate-900 dark:text-white">Create your account</h1>
<p class="mt-1 text-sm text-slate-500">Join the demo workspace in seconds.</p>

<form class="mt-6 space-y-4" onsubmit={submit} novalidate>
	{#if formError}
		<p class="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{formError}</p>
	{/if}
	<div>
		<label class="label" for="name">Full name</label>
		<input id="name" class="input" autocomplete="name" bind:value={form.name} aria-invalid={!!errors.name} />
		{#if errors.name}<p class="field-error">{errors.name}</p>{/if}
	</div>
	<div>
		<label class="label" for="email">Work email</label>
		<input id="email" type="email" class="input" autocomplete="email" bind:value={form.email} aria-invalid={!!errors.email} />
		{#if errors.email}<p class="field-error">{errors.email}</p>{/if}
	</div>
	<div>
		<label class="label" for="password">Password</label>
		<input id="password" type="password" class="input" autocomplete="new-password" bind:value={form.password} aria-invalid={!!errors.password} aria-describedby="pw-strength" />
		<div class="mt-2 flex items-center gap-2" id="pw-strength">
			<div class="flex flex-1 gap-1" aria-hidden="true">
				{#each [1, 2, 3, 4] as i (i)}
					<span class="h-1 flex-1 rounded-full {strength >= i ? ['bg-rose-500', 'bg-amber-500', 'bg-lime-500', 'bg-emerald-500'][strength - 1] : 'bg-slate-200 dark:bg-slate-700'}"></span>
				{/each}
			</div>
			<span class="text-xs text-slate-500">{form.password ? strengthLabel : '8+ chars, 1 uppercase, 1 number'}</span>
		</div>
		{#if errors.password}<p class="field-error">{errors.password}</p>{/if}
	</div>
	<div>
		<label class="label" for="confirm">Confirm password</label>
		<input id="confirm" type="password" class="input" autocomplete="new-password" bind:value={form.confirmPassword} aria-invalid={!!errors.confirmPassword} />
		{#if errors.confirmPassword}<p class="field-error">{errors.confirmPassword}</p>{/if}
	</div>
	<div>
		<label class="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
			<input type="checkbox" class="mt-0.5 h-4 w-4 accent-brand-600" bind:checked={form.acceptTerms} />
			I agree to the demo Terms of Service and Privacy Policy.
		</label>
		{#if errors.acceptTerms}<p class="field-error">{errors.acceptTerms}</p>{/if}
	</div>
	<button type="submit" class="btn-primary w-full py-2.5" disabled={loading}>
		{#if loading}<LoaderCircle class="h-4 w-4 animate-spin" /> Creating account…{:else}<UserPlus class="h-4 w-4" /> Create account{/if}
	</button>
</form>

<p class="mt-6 text-center text-sm text-slate-500">
	Already have an account? <a href="/login" class="font-medium text-brand-600 hover:underline dark:text-brand-400">Sign in</a>
</p>
