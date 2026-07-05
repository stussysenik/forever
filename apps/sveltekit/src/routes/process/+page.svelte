<script lang="ts">
    import { profile } from "$lib/data/content";
    import ProcessCycle from "$lib/components/ProcessCycle.svelte";
</script>

<svelte:head>
    <title>Process | {profile.name}</title>
    <meta name="description" content="Imagine, re-think, ship." />
</svelte:head>

<ProcessCycle />
