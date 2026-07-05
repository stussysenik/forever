<script lang="ts">
	import { checkAllFeatures, type LabExperiment } from '$lib/data/labs';

	let { experiment }: { experiment: LabExperiment } = $props();

	let support = $state({ supported: false, missing: [] as string[] });
	let isLoading = $state(true);
	let hasError = $state(false);
	let errorMessage = $state('');
	let container: HTMLDivElement;

	$effect(() => {
		support = checkAllFeatures(experiment.requiredFeatures);
		if (!support.supported) {
			isLoading = false;
			hasError = true;
			errorMessage = `Missing features: ${support.missing.join(', ')}`;
		}
	});
</script>

<div class="flex flex-col gap-2 p-4 bg-surface border border-color rounded-md">
	{#if hasError}
		<div class="flex flex-col gap-2 items-center py-8">
			<span class="text-xs font-mono text-danger">⚠ Experiment not supported</span>
			<span class="text-2xs font-mono text-text-muted">{errorMessage}</span>
		</div>
	{:else if isLoading}
		<div class="flex items-center justify-center py-8">
			<span class="text-xs font-mono text-text-muted animate-pulse">Loading experiment...</span>
		</div>
	{/if}
	<div bind:this={container} class:hidden={isLoading || hasError}></div>
</div>
