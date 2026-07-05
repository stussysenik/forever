<script lang="ts">
	import { urlFor } from '$lib/sanity/image';
	import type { CustomBlockComponentProps } from '@portabletext/svelte';

	let { portableText }: { portableText: CustomBlockComponentProps } = $props();

	let src = $derived(urlFor(portableText.value).url());
</script>

<img {src} alt="" loading="lazy" />
