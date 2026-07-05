<script lang="ts">
	let { src = '', label = '' } = $props();
</script>

{#if src}
	<div class="flex flex-col gap-1">
		{#if label}
			<span class="text-2xs font-mono text-text-subtle uppercase tracking-wider">{label}</span>
		{/if}
		<video
			src={src}
			muted
			loop
			playsinline
			autoplay
			class="w-full rounded-md border border-color"
			style="max-height:320px;object-fit:cover"
		></video>
	</div>
{/if}
