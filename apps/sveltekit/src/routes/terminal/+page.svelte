<script lang="ts">
	type Line = { type: 'input' | 'output'; content: string };

	let history = $state<Line[]>([
		{ type: 'output', content: 'Welcome to Portfolio Terminal v1.0.0' },
		{ type: 'output', content: 'Type "help" to see available commands.' },
	]);
	let currentInput = $state('');
	let historyIndex = $state(-1);
	let commandHistory = $state<string[]>([]);
	let inputEl: HTMLInputElement;

	const commands: Record<string, (args: string[]) => string> = {
		help: () => 'Available commands: <span class="cmd-help">help</span>, <span class="cmd-help">clear</span>, <span class="cmd-help">ls</span>, <span class="cmd-help">cat</span>, <span class="cmd-help">whoami</span>, <span class="cmd-help">echo</span>, <span class="cmd-help">date</span>',
		clear: () => { history = []; return ''; },
		ls: () => '<span class="file">about.txt</span>  <span class="dir">works/</span>  <span class="file">contact.nfo</span>  <span class="dir">secrets/</span>',
		whoami: () => '<span class="user">guest</span>',
		echo: (args) => args.join(' '),
		date: () => `<span class="date">${new Date().toLocaleString()}</span>`,
		cat: (args) => {
			const file = args[0];
			if (!file) return 'Usage: cat <filename>';
			if (file === 'about.txt') return 'Creative Technologist & Digital Craftsman.';
			if (file === 'contact.nfo') return 'Find me on GitHub, LinkedIn, or Email.';
			return `<span class="error">cat: ${file}: No such file or directory</span>`;
		}
	};

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			const cmd = currentInput.trim();
			if (cmd) {
				history = [...history, { type: 'input', content: cmd }];
				commandHistory = [...commandHistory, cmd];
				historyIndex = commandHistory.length;

				const [c, ...args] = cmd.split(' ');
				if (commands[c]) {
					const output = commands[c](args);
					if (output) history = [...history, { type: 'output', content: output }];
				} else {
					history = [...history, { type: 'output', content: `command not found: ${c}` }];
				}
			}
			currentInput = '';
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (historyIndex > 0) {
				historyIndex--;
				currentInput = commandHistory[historyIndex];
			}
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			if (historyIndex < commandHistory.length - 1) {
				historyIndex++;
				currentInput = commandHistory[historyIndex];
			} else {
				historyIndex = commandHistory.length;
				currentInput = '';
			}
		}
	}

	function focusTerminal() { inputEl?.focus(); }

	$effect(() => { inputEl?.focus(); });
</script>

<svelte:head>
	<title>Terminal</title>
	<meta name="theme-color" content="#1a1b26" />
</svelte:head>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="min-h-[80vh] p-md font-mono text-sm leading-relaxed cursor-text" onclick={focusTerminal}>
	<div>
		{#each history as line}
			<div class="flex gap-1 mb-1 whitespace-pre-wrap break-all" class:input-line={line.type === 'input'}>
				{#if line.type === 'input'}
					<span class="text-[#7aa2f7] font-700 select-none">➜ ~</span>
				{/if}
				<span>{@html line.content}</span>
			</div>
		{/each}
	</div>
	<div class="flex gap-1 items-center">
		<span class="text-[#7aa2f7] font-700 select-none">➜ ~</span>
		<input
			bind:this={inputEl}
			bind:value={currentInput}
			onkeydown={handleKeydown}
			type="text"
			class="flex-1 bg-transparent border-none text-inherit font-inherit text-inherit p-0 outline-none"
			style="caret-color:#7aa2f7"
			spellcheck="false"
			autocomplete="off"
		/>
	</div>
</div>

<style>
	:global(.cmd-help) { color: #bb9af7; }
	:global(.file) { color: #9aa5ce; }
	:global(.dir) { color: #7aa2f7; font-weight: bold; }
	:global(.user) { color: #e0af68; }
	:global(.date) { color: #2ac3de; }
	:global(.error) { color: #f7768e; }
</style>
