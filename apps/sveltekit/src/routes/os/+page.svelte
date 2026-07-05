<script lang="ts">
	import { text, label } from '$lib/styles/typography';
	import { goto } from '$app/navigation';

	interface Window {
		id: number;
		title: string;
		content: string;
		x: number;
		y: number;
		z: number;
	}

	let windows = $state<Window[]>([
		{ id: 1, title: 'Welcome.txt', content: 'Welcome to OS Mode.\nDouble click icons to open.\nDrag windows to organize.', x: 100, y: 100, z: 1 },
		{ id: 2, title: 'System Info', content: 'CPU: Neural Engine\nRAM: Infinite\nOS: S3NIK OS v1', x: 200, y: 200, z: 2 },
	]);

	let activeWindowId = $state(2);

	const icons = [
		{ label: 'My Computer', icon: '💻', content: 'Nothing here yet.' },
		{ label: 'Trash', icon: '🗑️', content: 'Empty.' },
		{ label: 'Documents', icon: '📁', content: 'CV.pdf\nProjects.txt' },
		{ label: 'Exit OS', icon: '🔌', action: 'exit' as const },
	];

	function getMaxZ() { return Math.max(...windows.map(w => w.z), 0); }

	function handleIconClick(icon: typeof icons[number]) {
		if ('action' in icon && icon.action === 'exit') { goto('/'); return; }
		const existing = windows.find(w => w.title === icon.label);
		if (existing) { focusWindow(existing.id); return; }
		const newId = Date.now();
		windows = [...windows, { id: newId, title: icon.label, content: icon.content || 'Folder is empty.', x: 100 + (windows.length * 20), y: 100 + (windows.length * 20), z: getMaxZ() + 1 }];
		activeWindowId = newId;
	}

	function closeWindow(id: number) { windows = windows.filter(w => w.id !== id); }

	function focusWindow(id: number) {
		activeWindowId = id;
		windows = windows.map(w => w.id === id ? { ...w, z: getMaxZ() + 1 } : w);
	}
</script>

<svelte:head>
	<title>OS Mode</title>
</svelte:head>

<div class="min-h-[60vh] bg-bg-alt border border-color rounded-md p-xl relative overflow-hidden">
	<div class="flex gap-md mb-xl">
		{#each icons as icon}
			<button
				onclick={() => handleIconClick(icon)}
				class="flex flex-col items-center gap-1 p-2 rounded-md hover:bg-surface transition-colors bg-transparent border-none cursor-pointer"
			>
				<span class="text-2xl">{icon.icon}</span>
				<span class="{label({ size: '2xs', color: 'muted' })}">{icon.label}</span>
			</button>
		{/each}
	</div>
	{#each windows as win (win.id)}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="absolute bg-surface border border-color rounded-md shadow-lg flex flex-col"
			style="left:{win.x}px;top:{win.y}px;z-index:{win.z};min-width:200px"
			onclick={() => focusWindow(win.id)}
		>
			<div class="flex items-center justify-between px-2 py-1 border-b border-color bg-bg-alt rounded-t-md">
				<span class="{label({ size: '2xs', color: 'muted' })}">{win.title}</span>
				<button onclick={() => closeWindow(win.id)} class="bg-transparent border-none cursor-pointer text-xs text-text-subtle hover:text-danger">&times;</button>
			</div>
			<div class="p-2">
				<pre class="{text({ size: 'xs', family: 'mono', color: 'muted' })} whitespace-pre-wrap">{win.content}</pre>
			</div>
		</div>
	{/each}
</div>
