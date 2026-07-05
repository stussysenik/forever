<script lang="ts">
	import { heading } from '$lib/styles/typography';
	import { profile } from '$lib/data/content';
</script>

<svelte:head>
	<title>The Promise | {profile.name}</title>
	<meta name="description" content="A creative exchange — I build and design things for free with love." />
</svelte:head>

<div class="flex justify-center py-4xl">
	<article class="flex flex-col gap-xl max-w-prose font-serif">
		<header>
			<h1 class="{heading({ level: 'page' })}">The Promise</h1>
		</header>
		<div class="flex flex-col gap-lg text-lg leading-relaxed text-text-secondary">
			<p>I build and design a lot of things with free value in mind. In return, you could send me kind gifts in the form of art supplies or film medium.</p>
			<p>Every tool, every experiment, every piece of code on this site is built with blood, sweat, and an unreasonable amount of time. It's all free. It's all open. The same energy can flow back — not as payment, but as exchange. Creative energy moving in both directions.</p>
			<p class="text-sm font-mono text-text-muted">Reach out if this resonates.</p>
		</div>
	</article>
</div>
