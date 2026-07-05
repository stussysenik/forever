import { setup, assign } from 'xstate';

export type Font = 'inter' | 'jetbrains' | 'crimson';

const FONTS: Font[] = ['inter', 'jetbrains', 'crimson'];

function getStoredFont(): Font {
	if (typeof document === 'undefined') return 'inter';
	const saved = localStorage.getItem('preferred-font') as Font | null;
	if (saved && FONTS.includes(saved)) {
		return saved;
	}
	return 'inter';
}

function applyFont(font: Font) {
	if (typeof document === 'undefined') return;
	document.documentElement.setAttribute('data-font', font);
	localStorage.setItem('preferred-font', font);
}

export const fontMachine = setup({
	types: {
		context: {} as { font: Font },
		events: {} as { type: 'SET_FONT'; font: Font } | { type: 'CYCLE' }
	}
}).createMachine({
	id: 'font',
	context: { font: getStoredFont() },
	entry: ({ context }) => applyFont(context.font),
	on: {
		SET_FONT: {
			actions: [
				assign({ font: ({ event }) => event.font }),
				({ context }) => applyFont(context.font)
			]
		},
		CYCLE: {
			actions: [
				assign({
					font: ({ context }) => {
						const idx = FONTS.indexOf(context.font);
						return FONTS[(idx + 1) % FONTS.length];
					}
				}),
				({ context }) => applyFont(context.font)
			]
		}
	}
});
