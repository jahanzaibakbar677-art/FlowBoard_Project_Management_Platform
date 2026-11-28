<script lang="ts">
	interface Props {
		value: number; // 0..1
		color?: string;
		label?: string;
	}
	let { value, color = '#4f46e5', label = 'Progress' }: Props = $props();
	const pct = $derived(Math.round(Math.max(0, Math.min(1, value)) * 100));
</script>

<div
	class="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
	role="progressbar"
	aria-label={label}
	aria-valuenow={pct}
	aria-valuemin={0}
	aria-valuemax={100}
>
	<div class="h-full rounded-full transition-[width] duration-500" style:width="{pct}%" style:background-color={color}></div>
</div>
