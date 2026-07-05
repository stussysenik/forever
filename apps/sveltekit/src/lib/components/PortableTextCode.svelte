<script lang="ts">
	/**
	 * Renders Sanity `code` blocks (type: 'code', fields: language?, code).
	 *
	 * Sanity's data layer is schemaless — documents can carry `code` blocks
	 * even before the Studio schema grows a matching type — so this renderer
	 * keeps CMS posts at feature parity with markdown's fenced code blocks.
	 * Styling comes from PostLayout's `.post-body pre` rules; markdown blocks
	 * additionally get Shiki colors at build time, which plain CMS strings
	 * can't have without a runtime highlighter (deliberately avoided: zero
	 * client JS for content).
	 */
	import type { CustomBlockComponentProps } from '@portabletext/svelte';

	let { portableText }: { portableText: CustomBlockComponentProps } = $props();

	let value = $derived(portableText.value as { code?: string; language?: string });
</script>

<pre data-language={value.language ?? ''}><code>{value.code ?? ''}</code></pre>
