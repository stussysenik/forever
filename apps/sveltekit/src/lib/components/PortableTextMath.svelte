<script lang="ts">
	/**
	 * Renders math that was already typeset on the server — see
	 * $lib/sanity/math.server.ts. By the time portable text reaches this
	 * component the LaTeX is gone; `value.html` is finished KaTeX markup,
	 * so this is a pure {@html} passthrough costing zero client JS.
	 *
	 * Registered for two types: `math` (display blocks from the Studio)
	 * and `inlineMath` (synthesized from $...$ in paragraph spans).
	 * Display mode needs no wrapper styling — KaTeX's own .katex-display
	 * class (from the CSS PostLayout imports) centers it.
	 */
	import type { CustomBlockComponentProps } from '@portabletext/svelte';

	let { portableText }: { portableText: CustomBlockComponentProps } = $props();

	let value = $derived(portableText.value as { _type: string; html?: string });
</script>

{#if value._type === 'inlineMath'}
	<span>{@html value.html ?? ''}</span>
{:else}
	<div role="math">{@html value.html ?? ''}</div>
{/if}
