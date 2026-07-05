<script lang="ts">
	import { onMount } from 'svelte';
	import { useMachine } from '@xstate/svelte';
	import { fontMachine, type Font } from '$lib/machines';

	let isOpen = $state(false);
	let send = $state<any>(null);
	// Local mirror of the active font — xstate's snapshot ref isn't reactive once
	// captured in onMount, so drive the active highlight from $state.
	let current = $state<Font>('inter');

	onMount(() => {
		const m = useMachine(fontMachine);
		send = m.send;
		current = (document.documentElement.getAttribute('data-font') as Font) || 'inter';
	});

	function setFont(f: Font) {
		current = f;
		if (send) send({ type: 'SET_FONT', font: f });
		else { document.documentElement.setAttribute('data-font', f); localStorage.setItem('preferred-font', f); }
		isOpen = false;
	}
</script>

<div class="relative inline-flex">
	<button
		onclick={() => isOpen = !isOpen}
		class="switcher-btn"
		aria-label="Switch font"
	>
		Aa
	</button>
	{#if isOpen}
		<div class="fixed inset-0 z-10" role="presentation" onclick={() => isOpen = false}></div>
		<div class="switcher-drop">
			<button
				onclick={() => setFont('inter')}
				class="switcher-item face-inter"
				class:active={current === 'inter'}
			>
				<span>Inter</span>
				<span class="switcher-tag">Sans</span>
			</button>
			<button
				onclick={() => setFont('jetbrains')}
				class="switcher-item face-mono"
				class:active={current === 'jetbrains'}
			>
				<span>Mono</span>
				<span class="switcher-tag">Code</span>
			</button>
			<button
				onclick={() => setFont('crimson')}
				class="switcher-item face-crimson"
				class:active={current === 'crimson'}
			>
				<span>Crimson</span>
				<span class="switcher-tag">Serif</span>
			</button>
		</div>
	{/if}
</div>

<style>
	.switcher-btn {
		background: transparent; border: none; cursor: pointer;
		font-family: var(--font-mono); font-size: var(--font-size-2xs);
		font-weight: 500; color: var(--color-text-subtle); padding: 0 2px;
		transition: color 100ms linear;
	}
	.switcher-btn:hover { color: var(--color-text); }
	.switcher-drop {
		position: absolute; bottom: calc(100% + 4px); right: 0;
		background: var(--color-bg); border: 1px solid var(--border-color);
		border-radius: var(--radius-sm); padding: var(--space-2xs);
		box-shadow: var(--shadow-md); z-index: 110; min-width: 124px;
		display: flex; flex-direction: column; gap: 1px;
	}
	.switcher-item {
		display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-sm);
		width: 100%; text-align: left; background: transparent; border: none;
		padding: var(--space-xs) var(--space-sm); border-radius: var(--radius-xs);
		font-size: var(--font-size-2xs);
		color: var(--color-text-muted); cursor: pointer;
		transition:
			color var(--duration-fast) var(--easing),
			background-color var(--duration-fast) var(--easing);
	}
	.switcher-item:hover { background: var(--color-bg-alt); }
	.switcher-item.active { color: var(--color-text); font-weight: 600; }
	/* Preview each option in its own typeface */
	.face-inter { font-family: 'Inter', sans-serif; }
	.face-mono { font-family: var(--font-mono); }
	.face-crimson { font-family: 'Crimson Pro', Georgia, serif; }
	.switcher-tag {
		font-family: var(--font-mono); font-size: var(--font-size-3xs);
		letter-spacing: var(--letter-spacing-wide); color: var(--color-text-subtle);
		text-transform: uppercase;
	}
</style>
