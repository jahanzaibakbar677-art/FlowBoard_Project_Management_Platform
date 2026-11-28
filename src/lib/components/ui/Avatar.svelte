<script lang="ts">
	import type { Member } from '$lib/types';
	import { initials } from '$lib/utils/id';

	interface Props {
		member: Member | undefined | null;
		size?: 'xs' | 'sm' | 'md' | 'lg';
		showStatus?: boolean;
	}

	let { member, size = 'sm', showStatus = false }: Props = $props();

	const sizes = {
		xs: 'h-6 w-6 text-[10px]',
		sm: 'h-8 w-8 text-xs',
		md: 'h-10 w-10 text-sm',
		lg: 'h-16 w-16 text-xl'
	};
</script>

{#if member}
	<span class="relative inline-flex shrink-0" title={member.name}>
		<span
			class="inline-flex {sizes[size]} items-center justify-center rounded-full font-semibold text-white ring-2 ring-white dark:ring-slate-900"
			style:background-color={member.color}
			aria-hidden="true"
		>
			{initials(member.name)}
		</span>
		<span class="sr-only">{member.name}</span>
		{#if showStatus}
			<span
				class="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 {member.online
					? 'bg-emerald-500'
					: 'bg-slate-400'}"
				title={member.online ? 'Online' : 'Offline'}
			></span>
		{/if}
	</span>
{:else}
	<span
		class="inline-flex {sizes[size]} items-center justify-center rounded-full border border-dashed border-slate-300 text-slate-400 dark:border-slate-600"
		title="Unassigned"
	>
		?
		<span class="sr-only">Unassigned</span>
	</span>
{/if}
