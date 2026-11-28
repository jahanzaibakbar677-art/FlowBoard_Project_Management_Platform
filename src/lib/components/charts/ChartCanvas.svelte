<script lang="ts">
	import { untrack } from 'svelte';
	import {
		ArcElement,
		BarController,
		BarElement,
		CategoryScale,
		Chart,
		DoughnutController,
		Filler,
		Legend,
		LinearScale,
		LineController,
		LineElement,
		PointElement,
		Tooltip,
		type ChartConfiguration
	} from 'chart.js';

	// Register only what FlowBoard uses (keeps the bundle small).
	Chart.register(
		ArcElement,
		BarController,
		BarElement,
		CategoryScale,
		DoughnutController,
		Filler,
		Legend,
		LinearScale,
		LineController,
		LineElement,
		PointElement,
		Tooltip
	);

	interface Props {
		config: ChartConfiguration;
		/** Accessible description of what the chart shows. */
		label: string;
		height?: number;
	}

	let { config, label, height = 260 }: Props = $props();
	let canvas: HTMLCanvasElement | undefined = $state();

	// Re-create the chart whenever the (derived) config object changes.
	$effect(() => {
		const cfg = config;
		const el = canvas;
		if (!el) return;
		const chart = untrack(() => new Chart(el, cfg));
		return () => chart.destroy();
	});
</script>

<div class="relative w-full" style:height="{height}px">
	<canvas bind:this={canvas} role="img" aria-label={label}></canvas>
</div>
