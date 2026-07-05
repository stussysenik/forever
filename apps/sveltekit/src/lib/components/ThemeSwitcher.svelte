<script lang="ts">
	import { onMount } from 'svelte';
	import { useMachine } from '@xstate/svelte';
	import { themeMachine, type Theme } from '$lib/machines';

	let send = $state<any>(null);
	// Local mirror of the applied theme — xstate's snapshot reference is captured
	// once in onMount and doesn't stay reactive, so we drive the icon from $state.
	let isDark = $state(false);

	onMount(() => {
		const m = useMachine(themeMachine);
		send = m.send;
		isDark = document.documentElement.getAttribute('data-theme') === 'terminal';
	});

	function toggle() {
		isDark = !isDark;
		const next: Theme = isDark ? 'terminal' : 'minimal';
		if (send) send({ type: 'SET_THEME', theme: next });
		else {
			document.documentElement.setAttribute('data-theme', next);
			localStorage.setItem('theme', next);
		}
	}
</script>

<button
	onclick={toggle}
	class="theme-toggle"
	class:dark={isDark}
	aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
	title={isDark ? 'Light' : 'Dark'}
>
	<!-- Hollow ring in light, filled in dark — matches the original command bar -->
	<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
		<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.6" />
		{#if isDark}
			<circle cx="8" cy="8" r="3.4" fill="currentColor" />
		{/if}
	</svg>
</button>

<style>
	.theme-toggle {
		display: inline-flex; align-items: center; justify-content: center;
		background: transparent; border: none; cursor: pointer;
		padding: 2px; line-height: 0;
		color: var(--color-text-subtle);
		transition: color 120ms linear;
	}
	.theme-toggle:hover { color: var(--color-text); }
	.theme-toggle.dark { color: var(--color-text-muted); }
	.theme-toggle.dark:hover { color: var(--color-text); }
</style>
