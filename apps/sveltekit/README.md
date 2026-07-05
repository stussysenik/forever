# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@0.15.3 create --template minimal --types ts --add mdsvex sveltekit-adapter="adapter:static" --no-install /data/05-25-2026/sveltekit-portfolio-forever
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

## Deployment

This site is hosted on **Vercel** (`@sveltejs/adapter-vercel`) and served at **stussysenik.com**.
The Vercel project (`sveltekit-portfolio-forever`, team `senik's playground`) is connected to
this GitHub repo with `master` as the production branch — **just `git push` to `master` and it
auto-deploys**. No `vercel --prod` needed.

### ⚠️ Commits must be authored by the Vercel team email

Vercel enforces "the git commit author must be a team member" on this project. If you commit with
an email that isn't tied to a member of the `senik's playground` team, Vercel **accepts the push but
silently refuses to build it** — the deployment sits in state `BLOCKED` (shown as `UNKNOWN` in
`vercel ls`), production stays frozen on the last good build, and nothing errors loudly.

This repo is therefore configured (repo-local) to commit as the team email:

```sh
git config user.email senik456@gmail.com
git config user.name  mxzou
```

If you clone fresh elsewhere, **re-run those two commands** in that copy, or your pushes won't deploy.

### Diagnosing a stuck deploy

`vercel ls` showing `UNKNOWN` is misleading. Check the real state via the API (uses the CLI token at
`~/Library/Application Support/com.vercel.cli/auth.json`):

```sh
# real state + commit author of recent deploys
curl -s "https://api.vercel.com/v6/deployments?projectId=$PID&teamId=$TEAM&limit=5" \
  -H "Authorization: Bearer $TOKEN"
# block reason for a specific deploy -> look at readyStateReason / seatBlock
curl -s "https://api.vercel.com/v13/deployments/$DEP?teamId=$TEAM" \
  -H "Authorization: Bearer $TOKEN"
```

A `readyStateReason` of "Git author … must have access to the team" means the author-email gate above.

## AI pair programming with aider

This repo is configured for [aider](https://aider.chat) running Claude, via `.aider.conf.yml` (model `claude-sonnet-4-6`, diff edit format, auto-commits off, watch mode on).

### One-time setup

Install aider as a global [uv](https://docs.astral.sh/uv/) tool — don't use `uv init` (that scaffolds a Python project inside the repo):

```sh
uv tool install --force --python python3.12 aider-chat@latest
```

Aider calls the Anthropic API directly (it can't use a Claude Code subscription), so create a key at [console.anthropic.com](https://console.anthropic.com) and put it in a `.env` file at the repo root (gitignored; aider auto-loads it):

```sh
ANTHROPIC_API_KEY=sk-ant-...
```

### Usage

From the VS Code integrated terminal, run aider with whatever file you're working on, e.g. the /now page:

```sh
aider src/routes/now/+page.md
```

Then chat your edits. Watch mode is enabled, so in code files (`.svelte`, `.ts`) you can instead leave a comment ending in `AI!` — e.g. `// center this vertically AI!` — save, and aider acts on it while you stay in the editor. For markdown pages, use the chat.

Aider does not auto-commit (`auto-commits: false`): review its edits and commit yourself.
