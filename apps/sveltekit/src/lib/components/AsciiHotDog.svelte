<script lang="ts">
	let interval: ReturnType<typeof setInterval>;
	let frame = $state(0);
	const frames = [
		'  ╭───╮\n  │░░░│\n  ╰───╯',
		'  ╭───╮\n  │▓▓▓│\n  ╰───╯',
		'  ╭───╮\n  │▒▒▒│\n  ╰───╯',
	];

	$effect(() => {
		interval = setInterval(() => frame = (frame + 1) % frames.length, 300);
		return () => clearInterval(interval);
	});
</script>

<pre class="font-mono text-xs leading-tight text-text-muted">{frames[frame]}</pre>
