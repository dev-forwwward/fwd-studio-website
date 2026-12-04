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
