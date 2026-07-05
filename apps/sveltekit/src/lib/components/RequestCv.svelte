<script lang="ts">
	import { tick } from 'svelte';
	import { text, label } from '$lib/styles/typography';

	// Same loose check the server uses — instant feedback, server re-validates.
	const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

	type Status = 'idle' | 'submitting' | 'success' | 'error';

	// Progressive, additive disclosure:
	//   rest → (confirm + reveal email) → (email valid adds name + send) → sent
	let revealed = $state(false); // first click: confirms intent, reveals email
	let showName = $state(false); // latches once email is valid; never retracts
	let status = $state<Status>('idle');

	let name = $state('');
	let email = $state('');
	let company = $state(''); // honeypot — must stay empty
	let formError = $state('');
	let fieldErrors = $state<{ name?: string; email?: string }>({});

	let emailInput = $state<HTMLInputElement>();
	let nameInput = $state<HTMLInputElement>();
	let successHeading = $state<HTMLParagraphElement>();

	const emailValid = $derived(EMAIL_RE.test(email.trim()));

	// The additive moment: once the email looks valid, the name field discovers
	// in. We latch it so a later edit doesn't make the field jump away.
	$effect(() => {
		if (emailValid && !showName) showName = true;
	});

	async function confirmAndReveal() {
		revealed = true;
		await tick();
		emailInput?.focus();
	}

	function validate(): boolean {
		const next: { name?: string; email?: string } = {};
		if (!EMAIL_RE.test(email.trim())) next.email = 'Please enter a valid email address.';
		if (!name.trim()) next.name = 'Please enter your name.';
		fieldErrors = next;
		return Object.keys(next).length === 0;
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		formError = '';

		if (!validate()) {
			await tick();
			const target = fieldErrors.email ? 'cv-email' : 'cv-name';
			document.getElementById(target)?.focus();
			return;
		}

		status = 'submitting';
		try {
			const res = await fetch('/api/cv-request', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name: name.trim(), email: email.trim(), company })
			});
			const data = await res.json().catch(() => ({}));

			if (!res.ok) {
				if (data?.field === 'name' || data?.field === 'email') {
					fieldErrors = { [data.field]: data.error };
					status = 'idle';
					await tick();
					document.getElementById(`cv-${data.field}`)?.focus();
					return;
				}
				throw new Error(data?.error || 'Request failed.');
			}

			status = 'success';
			await tick();
			successHeading?.focus();
		} catch (err) {
			status = 'error';
			formError = err instanceof Error ? err.message : 'Something went wrong — please try again.';
		}
	}
</script>

<section class="request-cv" aria-label="Request full CV and résumé">
	{#if status === 'success'}
		<p
			bind:this={successHeading}
			tabindex="-1"
			class={`${text({ size: 'sm' })} max-w-prose request-cv__success`}
			aria-live="polite"
		>
			Thanks{name ? `, ${name.trim()}` : ''} — your request is in. I'll email the full CV +
			résumé to <strong>{email.trim()}</strong> shortly.
		</p>
	{:else if !revealed}
		<!-- Rest: one lowkey line. Click reveals the same ask (email → name → send). -->
		<button type="button" class="request-cv__ask" onclick={confirmAndReveal}>
			Full CV + résumé available on request →
		</button>
	{:else}
		<form class="request-cv__form" onsubmit={handleSubmit} novalidate>
			<!-- Honeypot: off-screen, hidden from assistive tech, skipped by keyboard. -->
			<div class="request-cv__hp" aria-hidden="true">
				<label for="cv-company">Company (leave blank)</label>
				<input id="cv-company" type="text" tabindex="-1" autocomplete="off" bind:value={company} />
			</div>

			<!-- Step 1: the confirm-and-reveal. Just the email — the essential ask. -->
			<div class="request-cv__step">
				<label for="cv-email" class={label({ size: 'xs', color: 'secondary', upper: true })}>
					Where should I send it?
				</label>
				<div class="request-cv__row">
					<input
						id="cv-email"
						type="email"
						bind:this={emailInput}
						bind:value={email}
						placeholder="you@email.com"
						autocomplete="email"
						inputmode="email"
						maxlength="200"
						disabled={status === 'submitting'}
						aria-invalid={fieldErrors.email ? 'true' : undefined}
						aria-describedby={fieldErrors.email ? 'cv-email-err' : undefined}
						oninput={() => (fieldErrors = { ...fieldErrors, email: undefined })}
					/>
					{#if emailValid}
						<span class="request-cv__check" aria-hidden="true">✓</span>
					{/if}
				</div>
				{#if fieldErrors.email}
					<span id="cv-email-err" class="request-cv__error" role="alert">{fieldErrors.email}</span>
				{/if}
			</div>

			<!-- Politely announce the next step for screen-reader users. -->
			<p class="request-cv__sr-status" aria-live="polite">
				{showName ? 'Almost there — add your name to send.' : ''}
			</p>

			<!-- Step 2: discovers in only once the email is valid (additive). -->
			{#if showName}
				<div class="request-cv__step request-cv__step--added">
					<label for="cv-name" class={label({ size: 'xs', color: 'secondary', upper: true })}>
						And your name?
					</label>
					<input
						id="cv-name"
						type="text"
						bind:this={nameInput}
						bind:value={name}
						placeholder="Jane Doe"
						autocomplete="name"
						maxlength="100"
						disabled={status === 'submitting'}
						aria-invalid={fieldErrors.name ? 'true' : undefined}
						aria-describedby={fieldErrors.name ? 'cv-name-err' : undefined}
						oninput={() => (fieldErrors = { ...fieldErrors, name: undefined })}
					/>
					{#if fieldErrors.name}
						<span id="cv-name-err" class="request-cv__error" role="alert">{fieldErrors.name}</span>
					{/if}

					<div class="request-cv__actions">
						<button
							type="submit"
							class="request-cv__cta"
							disabled={status === 'submitting'}
							aria-busy={status === 'submitting'}
						>
							{status === 'submitting' ? 'Sending…' : 'Send request →'}
						</button>
					</div>
				</div>
			{/if}

			<p class="request-cv__error request-cv__error--form" role="alert" aria-live="assertive">
				{status === 'error' ? formError : ''}
			</p>
		</form>
	{/if}
</section>

<style>
	/* Resting state: a quiet one-liner, secondary to the page — no border, no
	   heading. The arrow nudges on hover, matching the section links elsewhere. */
	.request-cv__ask {
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
		font-family: var(--font-mono, monospace);
		font-size: 0.8125rem;
		color: var(--color-muted, var(--color-subtle));
		background: transparent;
		border: none;
		padding: 0;
		cursor: pointer;
		transition: color 150ms ease;
	}
	.request-cv__ask:hover {
		color: var(--color-accent);
	}
	.request-cv__ask:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	.request-cv__cta {
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
		font-family: var(--font-mono, monospace);
		font-size: 0.8125rem;
		color: var(--color-accent);
		background: transparent;
		border: 1px solid var(--color-accent);
		border-radius: 4px;
		padding: 0.5rem 0.9rem;
		cursor: pointer;
		transition:
			background-color 150ms ease,
			color 150ms ease,
			border-color 150ms ease;
	}
	.request-cv__cta:hover:not(:disabled) {
		background: var(--color-accent);
		color: var(--color-bg, #fff);
	}
	.request-cv__cta:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}
	.request-cv__cta:disabled {
		opacity: 0.6;
		cursor: progress;
	}

	.request-cv__form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-width: 22rem;
	}

	.request-cv__step {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	/* The additive reveal — name + send discovering in after a valid email. */
	.request-cv__step--added {
		animation: request-cv-in 240ms cubic-bezier(0, 0, 0.2, 1);
	}

	.request-cv__row {
		position: relative;
		display: flex;
		align-items: center;
	}
	.request-cv__row input {
		flex: 1;
	}
	.request-cv__check {
		position: absolute;
		right: 0.6rem;
		color: var(--color-success, #16a34a);
		font-size: 0.85rem;
		pointer-events: none;
		animation: request-cv-in 160ms ease;
	}

	.request-cv__step input {
		font-family: var(--font-mono, monospace);
		font-size: 0.875rem;
		color: var(--color-text);
		background: var(--color-surface, transparent);
		border: 1px solid var(--color-color, var(--color-border, currentColor));
		border-radius: 4px;
		padding: 0.5rem 2rem 0.5rem 0.65rem;
		width: 100%;
		transition:
			border-color 150ms ease,
			box-shadow 150ms ease;
	}
	.request-cv__step input:focus-visible {
		outline: none;
		border-color: var(--color-accent);
		box-shadow: 0 0 0 2px var(--color-accent-subtle, rgba(0, 0, 0, 0.08));
	}
	.request-cv__step input[aria-invalid='true'] {
		border-color: var(--color-danger, #d33);
	}

	.request-cv__actions {
		margin-top: 0.5rem;
	}

	.request-cv__error {
		font-family: var(--font-mono, monospace);
		font-size: 0.75rem;
		color: var(--color-danger, #d33);
	}
	.request-cv__error--form:empty {
		display: none;
	}

	.request-cv__success strong {
		color: var(--color-accent);
	}

	/* Off-screen but announced: honeypot + the polite next-step status. */
	.request-cv__hp,
	.request-cv__sr-status {
		position: absolute;
		left: -9999px;
		width: 1px;
		height: 1px;
		overflow: hidden;
	}

	@keyframes request-cv-in {
		from {
			opacity: 0;
			transform: translateY(4px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.request-cv__step--added,
		.request-cv__check {
			animation: none;
		}
		.request-cv__cta,
		.request-cv__step input {
			transition: none;
		}
	}
</style>
