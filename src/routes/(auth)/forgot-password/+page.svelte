<script lang="ts">
	import { ArrowLeft, LoaderCircle, MailCheck } from '@lucide/svelte';
	import { requestPasswordReset } from '$lib/services/auth';
	import { forgotPasswordSchema, validate, type FieldErrors } from '$lib/validation/schemas';

	let email = $state('');
	let errors = $state<FieldErrors>({});
	let loading = $state(false);
	let sent = $state<{ email: string; known: boolean } | null>(null);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		const r = validate(forgotPasswordSchema, { email });
		if (!r.ok) {
			errors = r.errors;
			return;
		}
		errors = {};
		loading = true;
		const res = await requestPasswordReset(r.data.email);
		loading = false;
		sent = { email: r.data.email, known: res.known };
	}
</script>

<svelte:head><title>Reset password · FlowBoard</title></svelte:head>

{#if sent}
	<div class="text-center">
		<span class="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15">
			<MailCheck class="h-6 w-6" />
		</span>
		<h1 class="text-2xl font-semibold text-slate-900 dark:text-white">Check your inbox</h1>
		<p class="mt-2 text-sm text-slate-500">
			If an account exists for <span class="font-medium text-slate-700 dark:text-slate-200">{sent.email}</span>, we've sent a reset link.
		</p>
		<p class="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-500 dark:bg-slate-800">
			Demo mode: no email is actually sent.
			{sent.known ? 'This email matches a demo account.' : 'No demo account uses this email.'}
		</p>
		<button type="button" class="btn-secondary mt-6" onclick={() => (sent = null)}>Try another email</button>
	</div>
{:else}
	<h1 class="text-2xl font-semibold text-slate-900 dark:text-white">Forgot your password?</h1>
	<p class="mt-1 text-sm text-slate-500">Enter your email and we'll send you a reset link.</p>
	<form class="mt-6 space-y-4" onsubmit={submit} novalidate>
		<div>
			<label class="label" for="email">Email</label>
			<input id="email" type="email" class="input" autocomplete="email" bind:value={email} aria-invalid={!!errors.email} />
			{#if errors.email}<p class="field-error">{errors.email}</p>{/if}
		</div>
		<button type="submit" class="btn-primary w-full py-2.5" disabled={loading}>
			{#if loading}<LoaderCircle class="h-4 w-4 animate-spin" /> Sending…{:else}Send reset link{/if}
		</button>
	</form>
{/if}

<p class="mt-6 text-center text-sm">
	<a href="/login" class="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline dark:text-brand-400"><ArrowLeft class="h-4 w-4" /> Back to sign in</a>
</p>
