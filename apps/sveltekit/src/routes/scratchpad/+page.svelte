<script lang="ts">
	import { heading, text, label } from '$lib/styles/typography';
	let scratchpadContent = $state('');
	let lastSaved = $state('');
	let wordCount = $state(0);

	const magic8Ball = [
		'It is certain.', 'Without a doubt.', 'You may rely on it.', 'Yes definitely.',
		'It is decidedly so.', 'As I see it, yes.', 'Most likely.', 'Outlook good.',
		'Signs point to yes.', 'Reply hazy, try again.', 'Ask again later.',
		'Better not tell you now.', 'Cannot predict now.', 'Concentrate and ask again.',
		"Don't count on it.", 'My reply is no.', 'My sources say no.', 'Outlook not so good.',
		'Very doubtful.', 'Absolutely not.',
	];

	function updateWordCount() {
		wordCount = scratchpadContent.trim() ? scratchpadContent.trim().split(/\s+/).length : 0;
	}

	function save() {
		localStorage.setItem('scratchpad-content', scratchpadContent);
		lastSaved = new Date().toLocaleString();
		localStorage.setItem('scratchpad-saved', lastSaved);
	}

	function clearContent() {
		scratchpadContent = '';
		lastSaved = '';
		localStorage.removeItem('scratchpad-content');
		localStorage.removeItem('scratchpad-saved');
	}

	function askMagic8() {
		return magic8Ball[Math.floor(Math.random() * magic8Ball.length)];
	}

	$effect(() => {
		const saved = localStorage.getItem('scratchpad-content');
		if (saved) {
			scratchpadContent = saved;
			updateWordCount();
		}
		const savedTime = localStorage.getItem('scratchpad-saved');
		if (savedTime) lastSaved = savedTime;
	});
</script>

<svelte:head>
	<title>Scratchpad</title>
</svelte:head>

<div class="flex flex-col gap-lg max-w-2xl">
	<header class="flex items-baseline justify-between gap-sm">
		<h1 class={text({ size: 'xl', weight: 'medium' })}>Scratchpad</h1>
		<div class={`flex items-center gap-md ${label({ size: '2xs', color: 'muted' })}`}>
			<span>{wordCount} words</span>
			{#if lastSaved}
				<span>saved {lastSaved}</span>
			{/if}
		</div>
	</header>

	<textarea
		bind:value={scratchpadContent}
		oninput={updateWordCount}
		class={`w-full min-h-[300px] p-md ${text({ size: 'sm', family: 'mono', color: 'text' })} bg-surface border border-color rounded-md resize-y outline-none focus:border-accent`}
		placeholder="Start typing..."
	></textarea>

	<div class="flex gap-sm">
		<button onclick={save} class={`px-md py-sm ${text({ size: 'xs', family: 'mono' })} bg-accent text-white rounded-sm border-none cursor-pointer hover:bg-accent-hover transition-colors`}>Save</button>
		<button onclick={clearContent} class={`px-md py-sm ${text({ size: 'xs', family: 'mono', color: 'muted' })} bg-surface border border-color rounded-sm cursor-pointer hover:text-danger transition-colors`}>Clear</button>
		<button onclick={() => { const answer = askMagic8(); scratchpadContent += `\n\n🎱 ${answer}`; }} class={`px-md py-sm ${text({ size: 'xs', family: 'mono', color: 'muted' })} bg-surface border border-color rounded-sm cursor-pointer hover:text-accent transition-colors`}>🎱 Magic 8-Ball</button>
	</div>
</div>
