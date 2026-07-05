<script lang="ts">
	import { text } from '$lib/styles/typography';

	let { showAfter = 300 } = $props();

	let visible = $state(false);
	let soundEnabled = $state(true);
	let elevating = $state(false);
	let currentFloor = $state(0);
	let totalFloors = $state(0);

	const ELEVATOR_MUSIC = 'https://tholman.com/elevator.js/music/elevator.mp3';
	const DING_SOUND = 'https://tholman.com/elevator.js/music/ding.mp3';

	$effect(() => {
		function handleScroll() {
			visible = window.scrollY > showAfter;
		}
		window.addEventListener('scroll', handleScroll, { passive: true });
		return () => window.removeEventListener('scroll', handleScroll);
	});

	function goToTop() {
		const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
		totalFloors = Math.ceil(maxScroll / 100);
		currentFloor = totalFloors;
		elevating = true;

		if (soundEnabled) {
			const audio = new Audio(ELEVATOR_MUSIC);
			audio.volume = 0.3;
			audio.play().catch(() => {});
		}

		const start = window.scrollY;
		const duration = 3000;
		const startTime = performance.now();

		function animate(currentTime: number) {
			const elapsed = currentTime - startTime;
			const progress = Math.min(elapsed / duration, 1);
			const eased = 1 - Math.pow(1 - progress, 3);
			const current = start * (1 - eased);
			window.scrollTo(0, current);
			currentFloor = Math.ceil(totalFloors * (1 - eased));

			if (progress < 1) {
				requestAnimationFrame(animate);
			} else {
				elevating = false;
				if (soundEnabled) {
					const ding = new Audio(DING_SOUND);
					ding.volume = 0.5;
					ding.play().catch(() => {});
				}
			}
		}
		requestAnimationFrame(animate);
	}
</script>

{#if visible}
	<button
		onclick={goToTop}
		aria-label="Back to top"
		class="elevator"
	>
		<span class="elevator-arrow" aria-hidden="true">&#8593;</span>
		<span class="elevator-floor">{currentFloor || '—'}</span>
	</button>
{/if}

<style>
	.elevator {
		position: fixed;
		bottom: calc(var(--space-sm) + 32px);
		right: var(--space-sm);
		z-index: 90;
		display: flex;
		align-items: center;
		gap: var(--space-xs);
		padding: var(--space-xs) var(--space-sm);
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-muted);
		background: color-mix(in srgb, var(--color-surface), transparent 20%);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		border: 1px solid color-mix(in srgb, var(--border-color), transparent 50%);
		border-radius: var(--radius-sm);
		cursor: pointer;
		transition:
			color var(--duration-fast) cubic-bezier(0,0,0.2,1),
			border-color var(--duration-fast) cubic-bezier(0,0,0.2,1),
			background var(--duration-fast) cubic-bezier(0,0,0.2,1);
	}
	.elevator:hover {
		color: var(--color-highlight);
		border-color: color-mix(in srgb, var(--color-highlight), transparent 60%);
		background: color-mix(in srgb, var(--color-highlight), transparent 94%);
	}
	.elevator:active {
		transform: scale(0.96);
	}
	.elevator-arrow {
		font-size: var(--font-size-xs);
		line-height: 1;
	}
	.elevator-floor {
		font-variant-numeric: tabular-nums;
		opacity: 0.6;
	}
</style>
