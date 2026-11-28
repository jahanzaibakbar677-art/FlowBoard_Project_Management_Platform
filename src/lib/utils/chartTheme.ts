// Shared Chart.js styling that follows light/dark mode.
import type { ChartConfiguration } from 'chart.js';

type Options = ChartConfiguration['options'];

export function chartColors(dark: boolean) {
	return {
		text: dark ? '#cbd5e1' : '#475569',
		grid: dark ? 'rgba(148,163,184,0.15)' : 'rgba(100,116,139,0.15)',
		surface: dark ? '#0f172a' : '#ffffff'
	};
}

export function baseOptions(dark: boolean, opts: { legend?: boolean; stacked?: boolean } = {}): Options {
	const c = chartColors(dark);
	return {
		responsive: true,
		maintainAspectRatio: false,
		interaction: { mode: 'index', intersect: false },
		plugins: {
			legend: {
				display: opts.legend ?? true,
				position: 'bottom',
				labels: { color: c.text, usePointStyle: true, boxWidth: 8, padding: 16 }
			},
			tooltip: { padding: 10, cornerRadius: 8 }
		},
		scales: {
			x: { stacked: opts.stacked, ticks: { color: c.text }, grid: { display: false }, border: { display: false } },
			y: {
				stacked: opts.stacked,
				beginAtZero: true,
				ticks: { color: c.text, precision: 0 },
				grid: { color: c.grid },
				border: { display: false }
			}
		}
	};
}

export function doughnutOptions(dark: boolean): Options {
	const c = chartColors(dark);
	return {
		responsive: true,
		maintainAspectRatio: false,
		cutout: '68%',
		plugins: {
			legend: { position: 'bottom', labels: { color: c.text, usePointStyle: true, boxWidth: 8, padding: 14 } },
			tooltip: { padding: 10, cornerRadius: 8 }
		}
	};
}
