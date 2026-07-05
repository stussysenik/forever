<script lang="ts">
	/**
	 * Post page — a thin switch between the two body renderers. Everything
	 * visual (header, prose styles, footer) lives in PostLayout, so a Sanity
	 * post and a markdown post are indistinguishable to the reader.
	 */
	import { PortableText } from '@portabletext/svelte';
	import type { PortableTextComponents } from '@portabletext/svelte';
	import type { PageData } from './$types';
	import { urlFor } from '$lib/sanity/image';
	import { wordsToReadTime, type BlogPostMeta } from '$lib/posts/types';
	import PortableTextImage from '$lib/components/PortableTextImage.svelte';
	import PortableTextCode from '$lib/components/PortableTextCode.svelte';
	import PortableTextMath from '$lib/components/PortableTextMath.svelte';
	import PostLayout from '$lib/components/blog/PostLayout.svelte';

	const components: PortableTextComponents = {
		types: {
			image: PortableTextImage,
			code: PortableTextCode,
			// Both arrive pre-rendered from the server load — see math.server.ts.
			math: PortableTextMath,
			inlineMath: PortableTextMath,
		},
	};

	let { data }: { data: PageData } = $props();

	// Capitalized so Svelte treats it as a dynamic component in markup.
	let MarkdownBody = $derived(data.markdownBody);

	let sanityWords = $derived(
		data.post?.body
			? data.post.body.reduce((count, block) => {
					if (block._type !== 'block' || !block.children) return count;
					return (
						count +
						block.children.reduce(
							(c: number, child: any) =>
								typeof child.text === 'string' ? c + child.text.split(/\s+/).length : c,
							0
						)
					);
			  }, 0)
			: 0
	);

	// Normalize whichever source loaded into the one meta shape PostLayout takes.
	let meta = $derived<Pick<BlogPostMeta, 'title' | 'publishedAt' | 'tags' | 'readTime'> | null>(
		data.markdownMeta
			? data.markdownMeta
			: data.post
			? {
					title: data.post.title,
					publishedAt: data.post.publishedAt,
					tags: data.post.tags,
					readTime: wordsToReadTime(sanityWords),
			  }
			: null
	);

	let imageUrl = $derived(data.post?.image?.asset ? urlFor(data.post.image).url() : null);
</script>

<svelte:head>
	<title>{meta?.title || 'Post'} | Notes</title>
	{#if data.markdownMeta?.excerpt || data.post?.excerpt}
		<meta name="description" content={data.markdownMeta?.excerpt || data.post?.excerpt} />
	{/if}
</svelte:head>

{#if meta}
	<PostLayout {meta} {imageUrl} newer={data.newer} older={data.older}>
		{#if MarkdownBody}
			<MarkdownBody />
		{:else if data.post?.body}
			<PortableText value={data.post.body} {components} />
		{/if}
	</PostLayout>
{/if}
