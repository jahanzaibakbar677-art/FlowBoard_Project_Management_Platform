<script lang="ts">
	import type { Priority, ProjectStatus, TaskStatus } from '$lib/types';
	import { PRIORITIES, PROJECT_STATUSES, TASK_STATUSES } from '$lib/types';
	import { priorityClass, projectStatusClass, taskStatusClass } from './Badges';

	type Props =
		| { kind: 'priority'; value: Priority }
		| { kind: 'task'; value: TaskStatus }
		| { kind: 'project'; value: ProjectStatus };

	let props: Props = $props();

	const info = $derived.by(() => {
		switch (props.kind) {
			case 'priority':
				return { cls: priorityClass[props.value], label: PRIORITIES.find((p) => p.id === props.value)?.label };
			case 'task':
				return { cls: taskStatusClass[props.value], label: TASK_STATUSES.find((p) => p.id === props.value)?.label };
			default:
				return {
					cls: projectStatusClass[props.value],
					label: PROJECT_STATUSES.find((p) => p.id === props.value)?.label
				};
		}
	});
</script>

<span class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap {info.cls}">
	{info.label}
</span>
