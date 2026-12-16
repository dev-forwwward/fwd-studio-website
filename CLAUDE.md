# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Custom JS/CSS for the Forwwward Studio marketing site, which is built and hosted in **Webflow**. There is no app, no build step, no tests and no linter. The Webflow project loads these files directly from GitHub via **jsDelivr** (`https://cdn.jsdelivr.net/gh/dev-forwwward/fwd-studio-website@main/<path>`). The HTML markup and class names live in Webflow, not here.

The `index.html` files at the root and in `js/`, `css/`, `dev/` are "This page is protected" placeholders so the jsDelivr directory listings don't expose anything. They are not the site.

## Deploy = push to `main`

- Pushing to `main` is a production deploy: the live site picks up the new file from jsDelivr.
- [.github/workflows/purge-jsdelivr.yml](.github/workflows/purge-jsdelivr.yml) purges the jsDelivr cache for every changed `.js`/`.css`/`.html` file on push to `main` (manual `workflow_dispatch` purges all of them). If a change doesn't show up live, check that workflow run.
- Renaming or moving a file breaks the URL Webflow references. Don't do it without the matching change in Webflow's custom code settings.

## Local development

No tooling. Serve the repo with VS Code Live Server (CORS is enabled in [.vscode/settings.json](.vscode/settings.json)) and point the Webflow staging site's script tags at the local URL, or test on the Webflow staging domain after pushing.

## Architecture

### `js/` — production (ES modules)
- [js/script-loader.js](js/script-loader.js) is the single entry point, loaded as `type="module"`. It imports each feature module and calls its `xxxInit()` in order. `mainInit()` runs first and sets up GSAP config, ScrollTrigger registration, Lenis smooth scroll, preloader and cursor.
- Each feature file exports one `xxxInit()` function. To add a feature: create `js/<name>.js` exporting `<name>Init`, then import and call it in `script-loader.js`.
- Modules run on every page. Each one guards itself by querying for its own elements first (`if (document.querySelector(".fwd-…"))`) and does nothing if they're absent. Keep that pattern; there is no per-page routing.
- Third-party libraries are **globals** loaded by Webflow before the loader: `gsap`, `ScrollTrigger`, `Lenis`, `SplitType`, `Swiper`, `imagesLoaded`, jQuery `$`. Don't `import` them.
- Text reveals ([js/reveals.js](js/reveals.js), [js/services.js](js/services.js)) wait on `document.fonts.ready` before splitting text with SplitType, and call `ScrollTrigger.refresh()` after layout changes. New scroll animations that depend on image/font size should do the same (see [js/parallax.js](js/parallax.js)).
- `js/p5_*.js` are **not** modules and not in the loader. They are global-mode p5.js sketches (`setup()`/`draw()`) loaded on individual Webflow pages, each rendering into a `#canvas-…` container.

### Selector and attribute conventions
- Elements are targeted by Webflow class names, mostly prefixed `fwd-` (e.g. `.fwd-navbar`, `.fwd-h1`), plus Webflow state classes like `w--open` / `w--current`.
- Some features use custom attributes set in Webflow, e.g. `[parallax-container]` / `[parallax-item]`.
- Elements inside scrollable overlays need `data-lenis-prevent` so Lenis doesn't hijack their scroll (see the CookieYes handling at the top of [js/main.js](js/main.js)).
- Breakpoints are hard-coded `window.innerWidth` checks matching Webflow's: 991 (tablet), 767/769 (mobile landscape), 479/480 (mobile portrait).

### `css/`
[css/styles.css](css/styles.css) is the global override sheet (it `@import`s `showreel.css`). It mostly adjusts Webflow classes and states.

### `dev/` — legacy, don't edit
Snapshot of an older non-module version (scripts wrapped in `DOMContentLoaded`, plus a Parcel `package.json` pointing at a `src/` that doesn't exist). Unchanged since the initial commit. Work in `js/` and `css/`.

## Branch picker (one branch per topic)

Every topic has its own branch, and the branch keeps that topic's history. Example: all HubSpot/Make form-integration work goes on `feature/hubspot-forms`.

A hook (`.claude/hooks/branch-context.sh`, wired in `.claude/settings.json`) adds the default branch, the current branch, any uncommitted changes and the recent branches to every message.

### When to ask

- **Ask** when a message starts a **new task**: anything other than a pure question. That includes tasks that run checks, send emails or update outside tools: their results usually get written to docs or a status log, so they need a branch too.
- Ask it **as the very first step**, before reading files or calling any other tool. Don't wait for the first edit: a task can stop early or change course, and the branch has to be settled first.
- **Don't ask:**
  - for pure questions or explanations, where the answer is only a reply ("what does X do?", "why did Y fail?");
  - for follow-ups to the task already running on the branch picked earlier in this session ("merge the PR", "fix that typo");
  - when the user names the branch in the message: use that branch.

### How to ask

Use `AskUserQuestion`, single choice, header "Branch". Up to 4 options; the user can always pick "Other" to type a name:

1. The existing branch that best matches the message topic. Put "(Recommended)" on it when it clearly fits.
2. One or two other recent branches that could fit.
3. `New branch: <type>/<short-topic>`, suggested from the message. Put "(Recommended)" on it when no existing branch fits.

Each option's description: the last commit (relative date and subject), and whether the branch is already merged into the default branch or exists only on the remote. Take these from the hook's context.

### After the user picks

- **Uncommitted changes on the current branch:** before switching, ask whether to bring them along (`git switch` carries them if there are no conflicts) or set them aside (`git stash push -m "<topic>"`). Never discard them.
- **Existing branch:**
  - `git switch <branch>`, or `git switch --track origin/<branch>` if it exists only on the remote;
  - `git pull --ff-only` if it has an upstream;
  - then merge the default branch into it (`git merge <default>`). Stop and ask if there are conflicts.
- **New branch:** `git switch <default> && git pull --ff-only && git switch -c <name>`.
- Say in one line which branch you're on, then do the task.
- When the task is done: commit on that branch and open (or update) its PR **only when the user asks**. A merged branch can be reused: a new PR from the same branch is fine.

### Branch names

- `<type>/<short-topic>`, lowercase with hyphens. Types: `feature/`, `fix/`, `docs/`, `chore/`.
- Don't commit directly to the default branch.
- Never start a name with `v` + digit (e.g. `v2-nav`): jsDelivr parses `@v2...` as a version tag, not a branch.
- Merging into `main` is a production deploy (see "Deploy = push to `main`"). Work on a topic branch and merge through a PR only when the user asks.

## Handoff log
- `handoff.md` (repo root) is the running status log for this project. Read it at the start of every session to pick up where the last one stopped.
- After every finished task, and before the final reply of a session, add or update an entry in `handoff.md` following the rules and template inside it.
- If the user says "wrap up", update `handoff.md` immediately, even mid-task.
