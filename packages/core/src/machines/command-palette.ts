import { setup, assign } from 'xstate';

export interface Command {
	keys: string;
	label: string;
	action: () => void;
	category: 'navigation' | 'action';
}

export const commandPaletteMachine = setup({
	types: {
		context: {} as {
			isOpen: boolean;
			query: string;
			commands: Command[];
		},
		events: {} as
			| { type: 'OPEN' }
			| { type: 'CLOSE' }
			| { type: 'TOGGLE' }
			| { type: 'SET_QUERY'; query: string }
			| { type: 'EXECUTE'; command: Command }
	},
	actions: {
		executeCommand: ({ event }) => {
			if (event.type === 'EXECUTE') {
				event.command.action();
			}
		}
	}
}).createMachine({
	id: 'commandPalette',
	initial: 'closed',
	context: {
		isOpen: false,
		query: '',
		commands: []
	},
	states: {
		closed: {
			entry: assign({ isOpen: false, query: '' }),
			on: {
				OPEN: 'open',
				TOGGLE: 'open'
			}
		},
		open: {
			entry: assign({ isOpen: true }),
			on: {
				CLOSE: 'closed',
				TOGGLE: 'closed',
				SET_QUERY: {
					actions: assign({ query: ({ event }) => event.query })
				},
				EXECUTE: {
					actions: 'executeCommand'
				}
			}
		}
	}
});
