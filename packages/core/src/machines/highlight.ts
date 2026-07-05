import { setup, assign } from 'xstate';

export type HighlightColor = 'blue' | 'green';

const COLORS: Record<HighlightColor, string> = {
	blue: '#2563EB',
	green: '#44D62C',
};

function getStoredHighlight(): HighlightColor {
	if (typeof document === 'undefined') return 'blue';
	const saved = localStorage.getItem('highlight-color') as HighlightColor | null;
	if (saved && ['blue', 'green'].includes(saved)) return saved;
	return 'blue';
}

function applyHighlight(color: HighlightColor) {
	if (typeof document === 'undefined') return;
	document.documentElement.style.setProperty('--color-highlight', COLORS[color]);
	localStorage.setItem('highlight-color', color);
}

export const highlightMachine = setup({
	types: {
		context: {} as { color: HighlightColor },
		events: {} as { type: 'SET_HIGHLIGHT'; color: HighlightColor } | { type: 'TOGGLE' },
	},
}).createMachine({
	id: 'highlight',
	context: { color: getStoredHighlight() },
	entry: ({ context }) => applyHighlight(context.color),
	on: {
		SET_HIGHLIGHT: {
			actions: [
				assign({ color: ({ event }) => event.color }),
				({ context }) => applyHighlight(context.color),
			],
		},
		TOGGLE: {
			actions: [
				assign({
					color: ({ context }) => (context.color === 'blue' ? 'green' : 'blue'),
				}),
				({ context }) => applyHighlight(context.color),
			],
		},
	},
});
