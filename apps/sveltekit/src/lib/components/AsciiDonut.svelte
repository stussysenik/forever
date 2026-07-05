<script lang="ts">
	let asciiOutput = $state('');
	let animationFrame: number;
	let lastTime = 0;
	// Rotation speeds in radians/SECOND. Decoupling rotation from the frame count
	// lets us render at the display's native refresh rate (60Hz, or 120Hz on a
	// ProMotion phone) — smooth — while spinning at a fixed, gentle pace on every
	// device. The ratio mirrors Andy Sloane's original donut.c (A tumbles ~2× B):
	// that two-axis tumble is what makes it read as *the* ASCII donut. Kept slow
	// so it's a calm, recognizable rotation rather than a blur.
	const SPEED_A = 0.9;
	const SPEED_B = 0.45;
	let A = 0;
	let B = 0;
	const width = 64;
	const height = 32;
	const bufferSize = width * height;
	const TAU = Math.PI * 2;

	function renderDonut(dt: number) {
		A = (A + SPEED_A * dt) % TAU;
		B = (B + SPEED_B * dt) % TAU;

		const output = new Array(height).fill('').map(() => new Array(width).fill(' '));
		const zBuffer = new Array(bufferSize).fill(0);

		const sinA = Math.sin(A), cosA = Math.cos(A);
		const sinB = Math.sin(B), cosB = Math.cos(B);

		for (let j = 0; j < TAU; j += 0.07) {
			const sinJ = Math.sin(j), cosJ = Math.cos(j);
			for (let i = 0; i < TAU; i += 0.02) {
				const sinI = Math.sin(i), cosI = Math.cos(i);

				const h = cosJ + 2;
				const D = 1 / (sinI * h * sinA + sinJ * cosA + 5);
				const t = sinI * h * cosA - sinJ * sinA;

				const x = Math.floor(width / 2 + (width / 2) * D * (cosI * h * cosB - t * sinB));
				const y = Math.floor(height / 2 + (height * 0.55) * D * (cosI * h * sinB + t * cosB));
				const o = x + width * y;
				const N = Math.floor(8 * ((sinJ * sinA - sinI * cosJ * cosA) * cosB - sinI * cosJ * sinA - sinJ * cosA - cosI * cosJ * sinB));

				if (y < height && y >= 0 && x >= 0 && x < width && D > zBuffer[o]) {
					zBuffer[o] = D;
					output[y][x] = '.,-~:;=!*#$@'[N > 0 ? N : 0];
				}
			}
		}

		asciiOutput = output.map(row => row.join('')).join('\n');
	}

	function loop(time: number) {
		// Render on every animation frame — no FPS cap — so the donut runs at the
		// display's native refresh rate (60Hz, 120Hz on ProMotion). dt keeps the
		// spin speed constant across refresh rates; clamp it so a backgrounded tab
		// returning after a long gap doesn't make the donut jump a half-rotation.
		const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 0;
		lastTime = time;
		renderDonut(dt);
		animationFrame = requestAnimationFrame(loop);
	}

	// Paint one frame synchronously at init so the very first render — SSR HTML
	// and client hydration alike — already shows a full donut. Without this the
	// <pre> mounts empty, the hero box collapses, then snaps open when the first
	// rAF lands: the layout shift that read as "initial placement seems off".
	// renderDonut is deterministic for a given A/B, so SSR and client agree.
	// dt=0 paints the current orientation without advancing it.
	renderDonut(0);

	$effect(() => {
		// Always animate — native-refresh-rate spin on every device, mobile
		// included. We previously bailed out under prefers-reduced-motion, which
		// silently froze the donut on phones with Reduce Motion enabled (a very
		// common setting): that was the "stopped working on mobile" bug.
		animationFrame = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(animationFrame);
	});
</script>

<div class="donut-container">
	<pre class="donut-pre">{asciiOutput}</pre>
</div>

<style>
	.donut-container {
		overflow: hidden;
		max-width: 100%;
		width: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
		/* Become the sizing reference for the glyphs below, so the donut scales
		   to ITS box — not the viewport. At 861–1000px the hero is still two
		   columns and this box is ~half the screen; viewport units would size
		   the art for the full width and clip it. cqw tracks the real box. */
		container-type: inline-size;
	}
	.donut-pre {
		font-family: var(--font-mono);
		/* The art is 64 monospace columns wide. One monospace glyph advances
		   ~0.6em, so the block spans ~38.4em; sizing the font at 2.5cqw keeps
		   all 64 columns inside the box at every width (no clipping on phones),
		   clamped so it never gets unreadably small or cartoonishly large. */
		font-size: clamp(4px, 2.5cqw, var(--font-size-base));
		line-height: 1;
		color: var(--color-highlight);
		white-space: pre;
		margin: 0;
		padding: 0;
		flex-shrink: 0;
	}
</style>
