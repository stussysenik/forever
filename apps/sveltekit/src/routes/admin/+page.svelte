<script lang="ts">
	import { onMount } from 'svelte';
	import { useMachine } from '@xstate/svelte';
	import { highlightMachine, type HighlightColor } from '$lib/machines/highlight';
	import { heading, label, text } from '$lib/styles/typography';

	let snapshot = $state<any>(null);
	let sendFn = $state<any>(null);
	let mounted = $state(false);

	onMount(() => {
		mounted = true;
		const m = useMachine(highlightMachine);
		snapshot = m.snapshot;
		sendFn = m.send;
	});

	const color = () => (mounted ? snapshot?.context?.color : 'blue') as HighlightColor;

	function toggle() {
		if (mounted && sendFn) sendFn({ type: 'TOGGLE' });
	}
</script>

<svelte:head><title>Admin</title></svelte:head>

<div style="max-width:480px;margin:0 auto" class="py-2xl">
	<div class="flex items-baseline gap-sm mb-xl pb-sm border-b border-color">
		<span class={label({ size: '2xs', color: 'subtle' })}>admin</span>
		<h1 class={heading({ level: 'section' })}>CONFIG</h1>
	</div>

	<div class="flex flex-col gap-lg">
		<label class="admin-row">
			<span class="admin-label">Highlight color</span>
			<span class="admin-current">
				<span class="admin-swatch" style="background:{color() === 'blue' ? '#2563EB' : '#44D62C'}"></span>
				{color() === 'blue' ? 'blue' : 'green'}
			</span>
			<input
				type="checkbox"
				checked={color() === 'green'}
				onchange={toggle}
				class="admin-check"
			/>
		</label>

		<label class="admin-row">
			<span class="admin-label">Theme</span>
			<span class="admin-current">minimal</span>
			<input type="checkbox" disabled class="admin-check" />
		</label>

		<label class="admin-row">
			<span class="admin-label">Font</span>
			<span class="admin-current">inter</span>
			<input type="checkbox" disabled class="admin-check" />
		</label>
	</div>

	<div class="mt-2xl pt-md border-t border-color">
		<a href="/" class={text({ size: 'xs', family: 'mono', color: 'subtle' })}>[ back ]</a>
	</div>
</div>

<style>
	.admin-row {
		display: flex; align-items: center; gap: var(--space-md);
		padding: var(--space-sm) 0;
		border-bottom: 1px solid var(--border-color-subtle);
		cursor: pointer;
	}
	.admin-label {
		font-family: var(--font-mono); font-size: var(--font-size-xs);
		color: var(--color-text-secondary); flex: 1;
	}
	.admin-current {
		font-family: var(--font-mono); font-size: var(--font-size-2xs);
		color: var(--color-text-muted); display: flex; align-items: center; gap: var(--space-xs);
	}
	.admin-swatch {
		width: 8px; height: 8px; border-radius: 50%;
		display: inline-block;
	}
	.admin-check {
		appearance: none; -webkit-appearance: none;
		width: 14px; height: 14px; border: 1px solid var(--border-color-strong);
		border-radius: 2px; cursor: pointer; flex-shrink: 0;
		background: transparent;
		transition:
			background-color var(--duration-fast) var(--easing),
			border-color var(--duration-fast) var(--easing);
	}
	.admin-check:checked {
		background: var(--color-highlight); border-color: var(--color-highlight);
	}
	.admin-check:disabled {
		opacity: 0.3; cursor: not-allowed;
	}
</style>
