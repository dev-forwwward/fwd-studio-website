# Handoff

> **How to use this file**
> 1. Copy it into the root of any project as `handoff.md`.
> 2. Nothing else is needed on this machine: the global `~/.claude/CLAUDE.md` already tells Claude to keep this file updated. Paste the snippet below into the project's own `CLAUDE.md` only if the project is shared with teammates or used on another machine.
> 3. Delete the example entry at the bottom once the first real entry exists. Keep this guide block.
>
> ```markdown
> ## Handoff log
> - `handoff.md` (repo root) is the running status log for this project. Read it at the start of every session to pick up where the last one stopped.
> - After every finished task, and before the final reply of a session, add or update an entry in `handoff.md` following the rules and template inside it.
> - If the user says "wrap up", update `handoff.md` immediately, even mid-task.
> ```

## Rules for whoever updates this file

- **Newest entry on top**, under a heading `## YYYY-MM-DD — <short session title>`. Use absolute dates, never "today" or "yesterday".
- **One entry per session.** If the same session finishes more tasks, update that entry instead of adding a new one.
- **Status first.** Every task gets one of these labels:
  - ✅ Done
  - 🟡 In progress
  - ⏸ Paused or not started
  - ⛔ Blocked (say by what)
- **Write facts, not narration.** Say what was verified and how, and what changed: files, CMS items, settings. Leave out the steps it took to get there.
- **List what's open.** Decisions waiting on someone, follow-ups, things not checked. A reader should know the next action without opening the chat.
- **Include references.** Ticket or Notion links, URLs, IDs, and the branch name. Say whether the working tree has uncommitted changes.
- **Never write secrets.** No passwords, tokens, API keys or personal data. Write "credentials shared in chat" instead. Repo files can end up public.
- **Keep it short.** If an old entry is fully superseded, trim it to one line or remove it. The file is a status board, not a history book; git has the history.

## Entry template

```markdown
## YYYY-MM-DD — <session title>

**Repo state:** branch `<branch>`, <clean / uncommitted changes in …>. <Commits made, or "no code changes".>

### ✅ Done — <task name>
Ticket: <link>
- What was done or verified, and how.
- **Open:** <follow-ups, pending decisions>

### ⏸ Not started — <task name>
- What it is, what's planned, what's needed to start (e.g. "screenshot needs re-sharing").

### ⛔ Blocked — <task name>
- Blocked by <what>. Unblock by <who / what action>.

### Environment notes
- URLs, IDs, access quirks, anything the next session would otherwise re-discover.
```

---

## 2026-12-04 — Diagnose "formname required" on /outstanding-websites-v2

**Repo state:** branch `main`, same uncommitted changes as the entries below. No repo code changes. One Webflow change, saved as draft and **not published** (see below).

### 🟡 In progress — LP form won't submit (formname required)
- **Applied (draft, not published, not tested in a browser):** appended a second `<script>` to the footer custom code of page `6b096ad9fcfcf22109488fab` only. It fills any empty `input[name="formname"]`: the value is `Marketing-Landing-Page-Form-Modal` inside `.fwd-landing-form-modal-column`, otherwise the input's own id. The original script is kept byte for byte (it still throws on this page, harmlessly, because the second block is independent). Previous footer content is the original script alone, so revert = delete the second block.
- Why additive: the same footer script is pasted on 4 pages (Outstanding Websites live `6791fc1d390b16de59f91c02`, v1 `6a468390a76bc52306ad3ba9`, Thank You `68baa56e9b1659bbe0039043`, and this one). On the old **Marketing LP Form** component the `form name` prop becomes the hidden input's id, so it works on those pages and must not be changed. Only the "Marketing Landing Page" form has a `formname` field; the other ~190 forms checked (Nav Modal, Branding, Services etc.) don't. Nothing in `js/` or site-wide code touches `formname`.
- Page: "Outstanding Websites (NEW)", id `6b096ad9fcfcf22109488fab`, site `64e4df4b5857407e7ec7bbe5`. Checked through the Webflow MCP (page footer custom code and the component definitions). Not tested in a browser this session.
- Page footer custom code is unchanged since the 2026-12-02 entry. It runs `document.querySelector('#Marketing-Landing-Page-Form-modal' / '-Form-2' / '-Form-3').value = …`. None of those ids exists on the page any more, except `-Form-3` (see below). The first `querySelector` returns `null`, so the script throws at line 1 and sets no `formname` at all.
- The page has 4 form instances: 2 × **New Marketing LP Form** (one in `.fwd-landing-form-modal-column`, one in `.fwd-landing-form-column-2`) and 2 × **Marketing LP Form** (props `form name` = `Marketing-Landing-Page-Form-2` and `-Form-3`).
- In the **New Marketing LP Form** component the hidden `formname` input is `isRequired: true` with the id hard-coded to `Marketing-Landing-Page-Form-3`. It has no prop, so both instances share that id. Even a fixed script using `#id` would only fill the first one.
- The old **Marketing LP Form** component has no `formname` input (only `formID`), so it isn't affected by the required check.
- Cleaner long-term option (not done): give the New component a `form name` prop like the old one, or make its `formname` input not required, then remove the fallback.
- **Open:** test on the Webflow staging domain, then publish. Check what `formname` values the Make scenario expects: the modal form now sends `Marketing-Landing-Page-Form-Modal` and the page forms send their input id (`Marketing-Landing-Page-Form-3` for the New component, which was the only value it could have had before).
- **Open:** the two New instances still share one input id (duplicate ids on the page), which the fallback works around but doesn't fix.
- **Open:** both New instances use the same submit button id `btn-mkt-lp1-book-form3-book-discovery-call`, so analytics can't tell the modal and page forms apart.
- **Open:** the 3 stray New instances noted on 2026-12-02 are down to 2; confirm both are intended.

## 2026-12-04 — Figma audit: font-feature-settings in Section 1 (ready for dev)

**Repo state:** branch `main`, same uncommitted changes as the entries below. No code changes in this task (Figma read-only).

### ✅ Done — List text layers with `font-feature-settings`
- Figma file `SxOTIcgXCiSgyqNRfn0GBE`, page "MKT LP - Outstanding Websites v2" (`6775:12612`), `Section 1` (`9383:2368`, dev status READY_FOR_DEV). The link's node `9425:10882` is only the "YOUR WEBSITE SPEAKS BEFORE YOU DO…" headline inside Section 1 > "New version".
- Desktop frames: "New version" (`9367:2203`, 1440 px) has 194 text layers; "Thank you page" (`9214:4271`) has 13. **Every one** has `font-feature-settings: "ss04" 1` (OpenType Stylistic Set 4 on). No other feature is set and no layer has mixed ranges. Font is Questrial Regular everywhere except `winners` (see below).
- Method: Plugin API `getRangeOpenTypeFeatures` on every text layer (all `{SS04: true}`), plus `get_design_context` on `9425:10883`, which emitted `fontFeatureSettings: '"ss04" 1'`.
- **Open:** `winners` (`9438:12089`, Awards section) uses font "Futura Medium", which is missing in the file (`hasMissingFont`). It still reports SS04 on. Likely a stray style; confirm with design before building.
- **Open:** grep of this repo (`.css`, `.js`, `.html`) finds no `font-feature-settings` or `ss04`. Not checked in the Webflow Designer whether the site's body/Questrial styles set `font-feature-settings: "ss04"`; if not, the live site won't match the design.



**Repo state:** branch `main`, uncommitted changes in `js/hero-showreel.js`, `js/main.js`, plus earlier uncommitted `js/form.js`, `js/script-loader.js`, new `js/row-auto-scroll.js` and `css/styles.css`. Not committed or pushed, so not live.

### ✅ Done — Fix console errors in hero-showreel.js
- Checked with `node --check` only; not yet tested in a browser.
- `lenis` was a local `let` inside `mainInit()` in `js/main.js`, so `lenis.scrollTo(...)` on the video click threw `ReferenceError` (desktop). Now `js/main.js` sets `window.lenis = lenis` and the click handler uses `window.lenis` with a guard.
- Scroll-animation block (inside the 400 ms `setTimeout`) now returns early with a `console.warn` if `.fwd-container.fwd-hero`, `.fwd-hero` or `.section_hero_followup_container` is missing. Removed the dead `endY` calculation and the unused `#section_video` / `.showreel_ref` queries, since `showreelRefEl.getBoundingClientRect()` could throw.
- The mouseover/mouseout handlers on `.hero_video_container` are now guarded, so a missing `.home-video-cursor` no longer throws. Removed the unused `videoCursorButtons`.
- The `pauseIcon` null-check (already in the working tree) is what fixes the `js/hero-showreel.js:109` crash logged on 2026-12-02.
- **Open:** the resize handler sets `endY = +hero.offsetHeight` but the initial value is `-hero.offsetHeight`. This looks like a missing minus sign, so the pinned container probably jumps the wrong way after a resize. Not changed; confirm the intent.
- **Open:** test on localhost/staging, on a page with the full hero and on `/outstanding-websites-v2` (no `#pause-icon`).

### 🟡 In progress — row-auto-scroll.js rows not moving
- Cause (confirmed against the Webflow page "Outstanding Websites (NEW)", id `6b096ad9fcfcf22109488fab`): the script was written for a logo carousel (wrapper with 2+ `.row-carousel-list`). The page instead has three sibling `.row-carousel-list` (right, left, right) under `.fwd-selected-work-grid-container`, each holding ONE `.fwd-mkt-selected-work-grid-row` (flex, 5 cards, `width:150%`, `margin-left:-5%`, `overflow:hidden`; the `.fwd-middle-row` combo has `margin-left:0`). `.row-carousel-list` has no CSS. The old code received a list, found no inner lists and returned silently, so nothing animated.
- Fix: rewrote `js/row-auto-scroll.js` for that structure. Each list gets a cloned row beside it (before it for `.right`, after it for `.left`) and the list is slid by the distance between the copies on a loop. Layout rules (list `display:flex`, rows `flex:0 0 auto`, section `overflow-x:clip`) now live in `css/styles.css` under "ROW AUTO SCROLL". Clones drop `.fwd-sequence-el` and copied inline opacity/transform so `reveals.js` doesn't leave them hidden, then fade in after the reveal. Skipped under `prefers-reduced-motion`. Removed the placeholder `console.log`. Syntax-checked only, not run in a browser.
- Rows started out of frame (hypothesis, from Webflow styles; not yet confirmed in browser): `.fwd-container.fwd-landing-selected-work-container` has `align-items:center`, so `.fwd-selected-work-grid-container` shrink-wraps its content. Two rows per list doubled that width, and the 150%-wide rows grew and re-centered off-screen. Fix in CSS: `.row-carousel-container .fwd-selected-work-grid-container { width:100%; align-self:stretch }` plus `width:100%` on `.row-carousel-list`.
- **Open:** test on localhost/staging: seamless loop on all three rows, no horizontal page scroll, speed (20 px/s gives a loop of about 1.5 x row width, probably 90+ s; raise `ROW_CAROUSEL_SPEED` if too slow), mobile breakpoints.
- **Open:** the cloned cards link to the same pages (`aria-hidden`, `tabindex=-1`). Any analytics or hover handlers keyed on `.fwd-mkt-selected-work-link` will see duplicates.
- Not in scope, ignored on request: the `Cannot set properties of null (setting 'value')` error from Webflow page custom code on `/outstanding-websites-v2` (see 2026-12-02 entry).

## 2026-12-04 — Fix swiper regression in styles.css

**Repo state:** branch `main`, uncommitted changes in `css/styles.css` (this fix) and `js/form.js` (unrelated, from before). Not committed or pushed, so not live.

### ✅ Done — Scope About-cards slider reset to its own swiper
- Diffed the pinned Webflow hash `e970c2f` (working) against `main`: `js/swiper.js` is identical; only `css/styles.css` and `js/main.js` differ.
- Cause: commit `f0ca287` widened `.swiper .mwg003-card` to `.swiper .swiper-slide > div`, which forced `position: relative`, `width: 100%`, `height: auto`, `aspect-ratio: 0.75` and `transform: none` on the first child div of every slide in every swiper.
- Fix: selector is now `.is-about-cards-swiper .swiper-slide > div` in `css/styles.css` (~line 855). Checked with `git diff` only; not yet tested on localhost or staging.
- **Open:** test on localhost: testimonials, case, marketing LP and About sliders.
- **Open:** commit and push to deploy (push to `main` is a production deploy). The Webflow custom code is still pinned to `e970c2f`; move it to the new hash or `@main` after the push.
- **Open:** `f0ca287` also renamed `.mwg003-card` to `.fwd-component-card` in `js/main.js:540`. Confirm in the Webflow Designer that the element has that class; if not, the circle rotation animation silently does nothing.

### Environment notes
- Forwwward Studio site in Webflow: ID `64e4df4b5857407e7ec7bbe5`, short name `forwwward-studio-dev`. Similar names to avoid: "Forwwward Studio Backup - 27-04-26" and "Forwwward Studio - Bernardo play".

## 2026-12-02 — Add CLAUDE.md and handoff log

**Repo state:** branch `main`. `CLAUDE.md`, `handoff.md` and `.gitignore` committed in `cab2970`. Later edits to `handoff.md` are not committed.

### ✅ Done — Create CLAUDE.md
- Wrote `CLAUDE.md`: what the repo is (Webflow custom code served by jsDelivr), deploy flow (push to `main` + purge workflow), `js/script-loader.js` module architecture, library globals, selector and breakpoint conventions, and `dev/` marked as legacy.
- **Open:** review and commit both files.

### 🟡 In progress — Move HubSpot/Make webhook to LP form
- Added webhook `https://hook.eu2.make.com/9ktt8vbr2311a6191i8g9evki4hbijk9` (copied from the `fwd-hubspot-form` test project) to "Send to" on the form block `fwd-landing-modal-form-container` inside the **New Marketing LP Form** component in `forwwward-studio-dev`. Confirmed it was still there after reloading the Designer. Not published.
- **Open:** opening the component from the Components panel accidentally added 3 extra "New Marketing LP Form" instances at the bottom of Body on page "Outstanding Websites (NEW)", after `fwd-cursor-container`. They need deleting before publishing. Keep the original inside its `fwd-section`.
- **Open:** the Make scenario needs re-mapping. The LP form sends `yourname`, `youremail`, `yourcompanyname`, `Message`, `formID`, `formname`, `source-page` and `navigation-journey`, and its form name is "Marketing Landing Page". The test form sent `firstname`, `lastname`, `email`, `company` and `message`, and was named "Contact Form".

### 🟡 In progress — LP form won't submit on /outstanding-websites-v2
- Root cause (confirmed on the staging site with a browser test, nothing submitted): custom code at the end of the page body sets the hidden required `formname` field by id for `#Marketing-Landing-Page-Form-modal`, `-Form-2` and `-Form-3`. `-Form-2` doesn't exist on this page, so the script throws `TypeError: Cannot set properties of null` and never sets `-Form-3`, which is the "Book my call" form. The browser then silently blocks submit because a hidden required field is empty.
- Fix: null-check each element in that custom code (snippet given in chat). Not applied yet.
- Also found: `js/hero-showreel.js:109` (`pauseIcon.style.display`) throws on this page because `.hero_video_wrapper` exists but `#pause-icon` doesn't. That stops `script-loader.js` after `heroShowreelInit()`, so none of the later modules run on this page (navigation, swiper, form validation, reveals, services, parallax). Not fixed.
- The site loads `script-loader.js` pinned to commit `e970c2f` instead of `@main`.

### Environment notes
- Playwright MCP writes snapshots and screenshots to `.playwright-mcp/` in the repo root. This session's files were deleted, and `.gitignore` now excludes that folder.
- Live scripts are served from `cdn.jsdelivr.net/gh/dev-forwwward/fwd-studio-website@main/…`; `.github/workflows/purge-jsdelivr.yml` purges the cache on push to `main`.
