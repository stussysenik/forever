<script lang="ts">
	import { profile } from '$lib/data/content';
	import LiveBoard from '$lib/components/likes/LiveBoard.svelte';
	import LikesCollections from '$lib/components/likes/LikesCollections.svelte';
	import type { LikesData } from '$lib/arena/types';

	let { data }: { data: LikesData } = $props();
</script>

<svelte:head>
	<title>Likes · {profile.name}</title>
</svelte:head>

<!-- The HUB: the live board AND the curated shelves. /friendly-reminder is the
     same board on its own. One LiveBoard, two framings. -->
<LiveBoard
	{data}
	fallbackTitle="Things I Like"
	lead="The hub — a live Are.na board, plus the curated shelves below."
>
	{#snippet headerAction()}
		<a
			class="ml-auto font-mono text-2xs text-subtle no-underline hover:text-accent"
			href="/likes/miscellaneous">miscellaneous →</a
		>
	{/snippet}
	{#snippet intro()}
		<LikesCollections />
	{/snippet}
</LiveBoard>
