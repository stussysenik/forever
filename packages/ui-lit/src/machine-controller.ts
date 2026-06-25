import type { ReactiveController, ReactiveControllerHost } from 'lit';
import {
	createActor,
	type Actor,
	type AnyStateMachine,
	type SnapshotFrom,
	type EventFromLogic
} from 'xstate';

/**
 * A Lit reactive controller that owns an xstate actor for the lifetime of its
 * host element. This is the framework-agnostic replacement for the
 * `@xstate/svelte` `useMachine` binding: the actor starts on `hostConnected`,
 * stops on `hostDisconnected` (no leaked subscriptions), and every snapshot
 * triggers `host.requestUpdate()` — so the host re-renders reactively without
 * the host having to know anything about xstate.
 *
 * Notably *cleaner* than the Svelte original, which had to keep a manual
 * `$state` mirror because `@xstate/svelte`'s snapshot reference didn't stay
 * reactive (see `ThemeSwitcher.svelte`'s comment in the source repo). Here the
 * snapshot IS the source of truth and the host reads it directly.
 */
export class MachineController<M extends AnyStateMachine> implements ReactiveController {
	private readonly host: ReactiveControllerHost;
	private readonly machine: M;
	private actor?: Actor<M>;
	private sub?: { unsubscribe(): void };

	/** Latest actor snapshot. `undefined` only before `hostConnected`. */
	snapshot?: SnapshotFrom<M>;

	constructor(host: ReactiveControllerHost, machine: M) {
		this.host = host;
		this.machine = machine;
		host.addController(this);
	}

	/** Send an event to the underlying actor. */
	send = (event: EventFromLogic<M>): void => {
		this.actor?.send(event);
	};

	hostConnected(): void {
		const actor = createActor(this.machine);
		this.actor = actor;
		this.sub = actor.subscribe((snapshot) => {
			this.snapshot = snapshot as SnapshotFrom<M>;
			this.host.requestUpdate();
		});
		actor.start();
	}

	hostDisconnected(): void {
		this.sub?.unsubscribe();
		this.sub = undefined;
		this.actor?.stop();
		this.actor = undefined;
	}
}
