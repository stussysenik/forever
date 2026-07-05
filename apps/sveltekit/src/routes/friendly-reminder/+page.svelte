<script lang="ts">
	/**
	 * /friendly-reminder — the Are.na board on its own.
	 *
	 * /likes is the hub (board + curated shelves); this page is JUST the board,
	 * full-width, for when you want to sit with it. Same data, same poll, same
	 * LiveBoard component — so the two can never disagree.
	 */
	import { profile } from '$lib/data/content';
	import LiveBoard from '$lib/components/likes/LiveBoard.svelte';
	import type { LikesData } from '$lib/arena/types';

	let { data }: { data: LikesData } = $props();
</script>

<svelte:head>
	<title>Friendly Reminder · {profile.name}</title>
	<meta name="description" content="A live Are.na board — things worth remembering." />
</svelte:head>

<LiveBoard
	{data}
	fallbackTitle="friendly-reminder"
	lead="Just the board — the same Are.na feed as /likes, full-width and on its own."
/>
