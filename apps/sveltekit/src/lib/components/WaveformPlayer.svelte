<script lang="ts">
	let { src = '', label = 'audio' } = $props();
	let playing = $state(false);
	let progress = $state(0);
	let audioEl: HTMLAudioElement;

	function toggle() {
		if (!audioEl) return;
		if (playing) {
			audioEl.pause();
		} else {
			audioEl.play().catch(() => {});
		}
		playing = !playing;
	}

	function handleTimeUpdate() {
		if (audioEl) progress = audioEl.currentTime / (audioEl.duration || 1);
	}
</script>

<div class="flex items-center gap-2 px-2 py-1 bg-surface border border-color rounded-sm">
	<button
		onclick={toggle}
		class="bg-transparent border-none cursor-pointer text-xs font-mono text-text-muted hover:text-accent transition-colors"
	>
		{playing ? '⏸' : '▶'}
	</button>
	<span class="text-2xs font-mono text-text-subtle">{label}</span>
	{#if audioEl}
		<div class="flex-1 h-1 bg-bg-alt rounded-full overflow-hidden">
			<div class="h-full bg-accent rounded-full transition-all" style="width:{progress * 100}%"></div>
		</div>
	{/if}
	<!-- svelte-ignore a11y_media_has_audio_desc -->
	<audio bind:this={audioEl} src={src} ontimeupdate={handleTimeUpdate} onended={() => playing = false} preload="none"></audio>
</div>
