# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Custom JS/CSS for the Forwwward Studio marketing site, which is built and hosted in **Webflow**. There is no app, no build step, no tests and no linter. The Webflow project loads these files directly from GitHub via **jsDelivr** (`https://cdn.jsdelivr.net/gh/dev-forwwward/fwd-studio-website@latest/<path>`; the repo has no tags, so `@latest` follows `main`. The loader in Webflow's custom code adds `?dev=true` support for loading `script-loader.js` from Live Server). The HTML markup and class names live in Webflow, not here.

The `index.html` files at the root and in `js/`, `css/`, `dev/` are "This page is protected" placeholders so the jsDelivr directory listings don't expose anything. They are not the site.

## Deploy = push to `main`

- Pushing to `main` is a production deploy: the live site picks up the new file from jsDelivr.
- [.github/workflows/purge-jsdelivr.yml](.github/workflows/purge-jsdelivr.yml) purges the jsDelivr cache (`@main` and `@latest`, two passes a minute apart, since `@latest` can still resolve to the previous commit right after a push) for every changed `.js`/`.css`/`.html` file on push to `main` (manual `workflow_dispatch` purges all of them). If a change doesn't show up live, check that workflow run, then purge by hand: `curl https://purge.jsdelivr.net/gh/dev-forwwward/fwd-studio-website@latest/<path>`. Browsers may cache imported modules up to 7 days (`max-age=604800`).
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

### Reveals and scroll animations
Before adding or changing any reveal, scroll animation, SplitType text effect, counter, parallax or bar loader, read [docs/reveals.md](docs/reveals.md). It lists the class/attribute contract with Webflow, how each reveal is triggered, and the gotchas. Hard rule: an element must never be driven by two reveals (combo classes, nesting, or descendant selectors such as `.fwd-sequence-el div`), see its "Conflicts" section. Update it when you change a reveal.

### `css/`
[css/styles.css](css/styles.css) is the global override sheet (it `@import`s `showreel.css`). It mostly adjusts Webflow classes and states.

### Page-specific code
Page-specific CSS goes in `css/pages/<page>.css`, loaded only by that page in Webflow. Page-specific JS goes in `js/<page>.js`. Never add page-specific code to `css/styles.css` or another shared file. Ask before editing `css/styles.css`.

### `dev/` — legacy, don't edit
Snapshot of an older non-module version (scripts wrapped in `DOMContentLoaded`, plus a Parcel `package.json` pointing at a `src/` that doesn't exist). Unchanged since the initial commit. Work in `js/` and `css/`.

## Handoff log
- `handoff.md` (repo root) is the running status log for this project. Read it at the start of every session to pick up where the last one stopped.
- After every finished task, and before the final reply of a session, add or update an entry in `handoff.md` following the rules and template inside it.
- If the user says "wrap up", update `handoff.md` immediately, even mid-task.
