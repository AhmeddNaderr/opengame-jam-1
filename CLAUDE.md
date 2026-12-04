# Pigeon Post: OpenGame Game Jam #1 entry

An original browser game for OpenGame Game Jam #1 (jam slug `global-ai-game-jam-2026`).
**Entries close 18 December 2026, 11:59 pm PT (19 Dec, 08:00 UTC).**

Read [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md) first: it has the full design, every asset, the status and the next steps. [docs/HANDOFF.md](docs/HANDOFF.md) is the shorter version.

## Hard rules (from the creator)

- **Ask before every `opengame deploy` and every `opengame publish`**, and wait for a clear
  yes. Show the game, its title, and for the jam entry the track and models you suggest.
  An update to a live game goes live by itself, and a deploy can use one of the account's
  2 jam entries.
- **Sign in to OpenGame or GitHub only with the creator's approval.** They approve the
  device code themselves.
- **Commit and push only when the creator asks.**
- **No API keys or tokens** in the repo, the game bundle, commands, logs or chat. `.env`
  is gitignored.
- **Match the quality of the Sumi Washi reference clip, never its look.** Sumi Washi is a
  competing jam entry (ink-and-paper theme, cat heroes, shrine glade): do not copy it.
- The repo is **public**. Anything committed is visible to everyone.

## OpenGame setup on a new machine

```bash
npm i -g @opengamehq/cli
opengame setup
```

If the global install fails with EACCES, install to a user prefix instead of using sudo:
`npm i -g --prefix "$HOME/.npm-global" @opengamehq/cli`, then run
`~/.npm-global/bin/opengame`.

Then read https://opengame.io/for-agents.md and the `AGENTS.md` inside the installed CLI
package, and use the `opengame-router` skill (installed by `opengame setup`) to pick the
right skills: `opengame-deploy`, `opengame-jam`, `opengame-quality-bar`, `opengame-look`,
`opengame-game-feel`, `opengame-assets`, `opengame-front-end`, `opengame-sdk`.

Check sign-in with `opengame whoami --json`. The creator's OpenGame handle is `@Mado`.
If not signed in, run `opengame login --json`, give the creator the link and code, and run
`opengame login --continue --json` once they say they approved.

## Project layout

- `docs/HANDOFF.md`: status, decisions, next steps. Keep it current.
- `docs/ART_DIRECTION.md`: art bar, reference breakdown, pipeline rules.
- `docs/BEANCAT_PROMPTS.md`: the image prompts the creator runs on beancat.ai.
- `art/reference/`: the creator's original concept art (style source).
- `art/incoming/`: generated images from beancat, before processing.
- Game code: `src/` (Vite + Three.js, bundled locally, no CDN). Art pipeline: `tools/process_art.py` writes `public/assets/`.
- `docs/ART_REVIEW.md`: art review results. `docs/PROMPTS_ROUND2.md`: prompts for the missing art.
