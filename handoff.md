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

## 2026-12-31 — Selected work carousel review (/outstanding-websites)

**Repo state:** branch `main`, this `handoff.md` entry uncommitted. No code or Webflow changes.

### ✅ Done — Loop review of `.fwd-landing-selected-work-section.row-carousel-container`
- Live page checked in the in-app browser. Both rows loop without a jump: natural wrap observed at 1024px, seam offset 0px by measurement at 375, 768, 1024, 1440 and 2560px, no empty space at any point of the cycle.
- **Open (minor):** the `.right` row's 25% start offset (`RIGHT_ROW_START_OFFSET`) is lost when the vertical scrollbar appears after the preloader. The width change triggers a rebuild in `js/row-auto-scroll.js`, which restarts both rows at 0. Browsers with overlay scrollbars should not be affected (not tested).
- **Open (minor):** card widths depend on their lazy images (`flex: 1 1 auto`), so cards can be briefly uneven while images load. Seen once after a resize. Equal widths would need `flex-basis: 0` on `.fwd-carousel-card`; not tested, check against the fixed 326px image width at 991px and below.

## 2026-12-31 — CookieYes check and modal scroll lock

**Repo state:** branch `main`, clean. Scroll lock committed and pushed to `main`, not live yet (Webflow pins an older commit). No Webflow, GTM or CookieYes changes.

### ✅ Done — CookieYes inspection, live and staging homepages
- CookieYes is loaded through GTM (`GTM-KHW94FZT`), not directly in Webflow. The custom cookie button is in Webflow's site head code.
- Live: banner, Reject All and the custom button's preferences modal work.
- Staging (`forwwward-studio-dev.webflow.io`): CookieYes throws "Looks like your website URL has changed" and renders nothing, so the custom button has nothing to open. The registered URL does not match the staging domain.
- Live: GA4, Google Ads, Meta, LinkedIn, Hotjar and Clarity requests start before CookieYes loads. After Reject All and a reload, GA4, Meta, LinkedIn, Hotjar and Clarity still send requests. Hotjar and LinkedIn are hardcoded in Webflow site code. No Google `consent default` command was seen.
- **Open:** decide how to gate trackers behind consent. Accept All and other pages not tested. Staging not working was judged irrelevant.

### 🟡 In progress — Lock page scroll while the CookieYes modal is open
- `js/main.js`: the CookieYes block now also watches `.cky-modal` for `cky-modal-open` and calls `lenis.stop()` / `lenis.start()`. The modal body still scrolls through `data-lenis-prevent`.
- Verified by running the new block inside the live homepage (desktop, 1024px): page stays put when scrolling outside, inside and past the end of the modal; scrolling returns after X, Reject All and Save My Preferences. Not tested: the edited file loaded normally, touch devices, Accept All.
- With classic scrollbars the page behind shifts about 15px, because `.lenis-stopped` hides the scrollbar.
- **Open:** update the pinned commit hash in Webflow's site footer code (`script-loader.js` is pinned to `892e4c1`, so a push alone does not reach the live site) and publish.

## 2026-12-28 — Review of work-v2 against main

**Repo state:** merged to `main` and pushed (`7028b09`, 2026-12-28), live through jsDelivr. Later commits on `main` only touch `.vscode/settings.json` and this log.

### ✅ Done — Code review: redundancy, slop, new code
- Read the full code diff (`css/styles.css` is identical to `main`) and checked it against the Webflow page "Work v2" and its staging copy.
- Ran the branch's JS/CSS on a local copy of the staging page (desktop, Chromium): filter, Load more and Grid / List work. Phone and tablet, Safari and Firefox not checked. All classes used by the code exist in the markup, and no card has a second reveal class.
- Removed `enterBubble()` from `js/work-v2.js`. The "Enter" bubble now uses the site's own `.fwd-hover-area` handling in `main.js`: the class was added in Webflow to both `.fwd-work-v2-card-media` wrappers on "Work v2" (published to staging). Tested locally in Chromium: hover, scroll, image wiping in, List view, featured cards.
- `/work-v2` filter and Load more moved from custom JS to Finsweet, one service at a time as on `/work`. The code for both is gone from `js/work-v2.js`; the selected and filtered styles are in `css/pages/work-v2.css`.
  - Webflow, page "Work v2" (published to staging): "Filter Form" with an "All" button and radios from the Project Services collection (no sort set), pagination of 9 on the project list, Finsweet v2 script in the page head. Old buttons, Load more and status text removed.
  - Uses Finsweet v2 for both jobs. `/work` pairs a v1 filter (hidden) with v2 Load more; tested together, the v1 filter only covers the first page of projects.
  - Tested on a local copy with the same markup (Chromium): filter, Load more, both combined, Grid / List, List preview; at phone width, layout and filter.
- "Enter" bubble fixed for projects added by Load more, on `/work-v2` and `/work`: `js/main.js` now listens for `.fwd-hover-area` on the document instead of binding each element at page load. Tested on local copies of both pages (Chromium), including the "Password Protected" and "Swipe" labels.
- Published Webflow to staging only (`forwwward-studio-dev.webflow.io`, 2026-12-28 12:19 UTC). Production unchanged (last published 2026-12-18; `/work-v2` is a 404 there).
- Tested the published staging HTML with the local JS/CSS (Chromium, tracking scripts removed): filter counts, Load more to 24, Grid / List, bubble on a loaded card, filter and layout at phone width, bubble on all 16 `/blog` areas.
- Final check before commit: full diff read, syntax fine, branch level with `origin/work-v2` and 0 behind `main`. Also passed on the staging HTML (Chromium): submitting the filter form sends nothing, the filter survives the Back button, tablet width (768px). Not tested: Safari, Firefox, sliders with the new bubble code.
- "Work v2" metadata in Webflow (saved, not published): SEO title "Work | Forwwward", description, share title/description copied from SEO, the site's share image, and a `CollectionPage` JSON-LD with all 26 projects shown on the page. Slug and page name unchanged.
- After the merge: live JS/CSS match `main`; bubble and "Swipe" label work on production `/`, `/services` and `/work` (Chromium). The Webflow pages were swapped outside this session: the new page is now "Work" at `/work`, the old one is a draft at `/work-bk`. New `/work` works on staging; production Webflow is not published yet.
- **Open:**
  - Comments in `js/work-v2.js` and `css/pages/work-v2.css` still name the old `/work-v2` address.
  - The project list in the JSON-LD is typed by hand, as on `/work`: update it when projects are added. `/work` itself is missing Remynd, Plann and GoPlaces, and the `/services` JSON-LD still has `url` `/services-v2`.
  - Filter button order: sorting by name does not save through the Webflow API (conflict error). Set it in the Designer on the services list if wanted.
  - Merge `work-v2` and publish Webflow together: the new markup needs the new CSS and JS. "Work v2" is not a draft, so a production publish makes `/work-v2` public.
  - "Blog v2" still has its own custom filter in its page code.
  - Clean-up of `js/work-v2.js`: reduced-motion flag is off while the page CSS respects the setting; duplicate helpers and unreachable fallbacks.

### 🟡 Published to staging only — Blog v2 filter, search and "Older articles" moved to Finsweet
- Page "Blog v2" (Webflow): the custom filter script is gone. The filter row is now a form ("Blog Filter Form") like the one on Work: "All" clears the service, services are checkboxes from the Project Services collection (several can be on), search covers title + service.
- Finsweet attributes: list = `load=more`, `itemsperpage=11`, `loadcount=9`. CSS hides the 2 latest while nothing is filtered, so 9 show. No Webflow pagination: all articles are in the page (limit 100).
- Each card has a hidden copy of the title (`fs-list-field="title"`) for the search, because the reveal splits the visible title into lines.
- Page code kept: hero/tag/title styles, nav hide/show, temporary card links and short dates. Added: Finsweet v2 loader and a small observer that calls `ScrollTrigger.refresh()` when the list changes.
- Behaviour changes: service order comes from the CMS (Brand, Intelligent, AI on Work); the count reads "Articles found: 4"; search matches the exact phrase, not separate words; phone no longer centres the tapped pill; focus no longer jumps to the first new card.
- Published to staging on 28 Dec 2026, 16:01 UTC (no custom domains) and tested on the real page in Chromium at 1440 and 390 px. Not tested in Safari or Firefox.
- ⚠️ During this work someone else renamed the page to "Blog" (`/blog`) and moved the old blog to draft `/blog-bk`, then published staging (15:50 UTC, before this rebuild was finished). Production still has the old blog (published 18 Dec). `noindex` is now removed, see below.
- Published card links are still `#` and are filled by the temporary script, although Webflow shows "Current Blog Post" as set.
- ✅ Links to the retired pages re-pointed in Webflow (navbar, mobile menu, footer, HP Hero 1, two service-card components, 404, Password page, and 29 links on 12 locked/draft pages): Work → `/work`, Blog → `/blog`; retired Home/Services/Studio targets on the Password and draft pages also go to the current pages. Published to staging only, 28 Dec 2026 16:30 UTC. Re-check on staging: 61 pages return 200, no broken internal pages, no link to an old page. The 18 locked `/misc` pages return the password screen, so their own links were checked in Webflow, not on staging.
- Published to staging only, 28 Dec 2026 16:34 UTC, and re-checked (no broken internal links or missing sections): Facebook share button on the Blog Posts template now uses `#` like its twin (was `javascript:fbshareCurrentPage()`; `js/share.js` does the sharing on click); Password page footer no longer uses staging URLs: Talent and Team → `/studio#fwd-team`, Testimonials → `/#fwd-testimonials`, Process → `/studio#fwd-process`, Industries → Services.
- Found, not changed: "See live project" on `/work/westcode` has no address (needs the project URL).
- ✅ `noindex` removed from the new Blog page: the tag in its head code, and Webflow's sitemap setting, which was off and added a second tag. The new Work page had neither. Published to staging only, 28 Dec 2026 16:37 UTC: both tags are gone and all links still pass.
- `/blog` was missing from the staging sitemap right after that publish; it is there since the next one.
- ✅ New Blog page: `Blog` JSON-LD added (adapted from the old Blog page, all 14 articles) and a specific SEO description. Work JSON-LD `url` corrected to `https://www.forwwward.studio/work`. Published to staging by this session, 28 Dec 2026 16:44 UTC. The article list is typed by hand: update it when articles are added.
- **Open:** the articles' own schema gives 23 Dec 2026 as `datePublished` on all 14. The Blog Posts template uses "Published On" (Webflow's publish time) instead of the CMS field "Publish Date". The Webflow API refuses schemas with CMS placeholders ("must be valid JSON"), so it has to be changed by hand in the Designer: Blog Posts Template > page settings > Schema markup.
- ✅ **Production was published on 28 Dec 2026 16:43:58 UTC** (intended, confirmed by Tizu; not done by this session, nor was the staging publish at 16:45:10). The new Blog and Work pages, link fixes, `noindex` removal and schemas are live. Checked after: 60 pages load, no broken internal links, no `noindex`, `/blog` and `/work` serve the new pages.
- Next: the `blog-v2` branch still has the old filter (`allArticles()` in `js/blog-v2.js` and its CSS) and must be updated before merging.

### ✅ Done — Review of `blog-v2` (branch and Webflow page "Blog v2"); nothing changed
- Branch `origin/blog-v2` (`e2a8b53`): 1 commit on top of `0872d27`, behind `main`. Trial merge: conflicts in `js/script-loader.js` (keep both the Work v2 and Blog v2 lines) and `handoff.md`.
- The same CSS/JS is also still inline in the Webflow page. While it is there, `blogV2Init()` stops at its `data-ready` check, and `css/pages/blog-v2.css` is not loaded by the page.
- Tested on staging HTML (Chromium): live version, and merged code with the inline copy removed. Filter, search, "Older articles", nav and "Enter" bubble work. Phone: filter and layout checked. Not tested: Safari, Firefox.
- **Open:**
  - Filter, search and "Older articles" are custom JS (about 120 lines); `/blog` and `/work` use Finsweet.
  - Nav hide/show is custom JS because the page lacks the Webflow interaction that `/blog` and `/work` have.
  - All 16 article cards have `href="#"` in Webflow; an inline "temporary" script fills in links and short dates.
  - Launch: `noindex` tag, no JSON-LD (old `/blog` schema lists 11 of 14 posts), generic SEO description. The page is not a draft, so a production publish makes `/blog-v2` public.
  - Swapping the Blog pages will break "Blog" links the same way the Work swap did (links follow the page, not the slug).
  - The hero title's full stop is cut off at 768px wide with a visible scrollbar.
- `origin/work-v2` has a newer commit, `311760c` (rounded corner reveals), not in `main`.

## 2026-12-28 — Work v2 CSS moved to its own page file

**Repo state:** branch `work-v2`, committed locally, not pushed, not merged. Nothing changed in Webflow.

### ✅ Done — Page-specific CSS out of `css/styles.css`
- "WORK PAGE V2" section moved from `css/styles.css` to new `css/pages/work-v2.css`. Rules byte-identical (checked with `diff` against the section in the previous commit); only one header comment line added. `css/styles.css` is now identical to `main` (`git diff main -- css/styles.css` empty).
- `js/work-v2.js` (comment on line 2 now points at the new file) and its import + call in `js/script-loader.js` kept.
- `CLAUDE.md`: new "Page-specific code" section (page CSS in `css/pages/<page>.css`, page JS in `js/<page>.js`, nothing page-specific in shared files, ask before editing `css/styles.css`).
- New `.claude/settings.json` (committed, for the team): `permissions.ask` = `Edit(/css/styles.css)`. No such file existed before.
- The purge workflow already covers `css/**`, so the new file is purged on push with no workflow change.
- **Open:** the `/work-v2` page in Webflow must load `css/pages/work-v2.css` (page settings > Custom code, head), with the same `?dev=true` switch to Live Server as the site head code. Until that is added, the page gets the JS but none of this CSS. Not done (Webflow change).
- **Open:** `css/pages/` has no "This page is protected" `index.html` placeholder like `css/` has. Add one if the jsDelivr directory listing should stay hidden.

---

## 2026-12-23 — Work v2 code moved from Webflow to the repo

**Repo state:** branch `work-v2` (from `main` at `0872d27`), committed as `cb6d609`. Nothing changed in Webflow.

### 🟡 In progress — Move `/work-v2` custom code into the repo
- **Done in the repo:** CSS in `css/pages/work-v2.css` since 2026-12-28 (first appended to `css/styles.css`), script in `js/work-v2.js`, `workV2Init()` called right after `youIfDirectedInit()`. Both files are the provided ones, unedited, and match the code in Webflow (only comments and the init wrapper differ).
- **Tested in a simulation** (headless Chrome, saved staging page, Webflow copy vs this branch, at 1920, 1440, 1100, 800 and 390px): no differences in position, size, colours, font size, display or opacity in the projects section and title, across Grid, Load more, one and two filters, All, List and back to Grid. Card reveals, List hover image and "Enter" bubble gave the same results. No new JS errors.
- **Not tested:** real staging with `?dev=true`, other browsers, real phones, animation smoothness.
- The code stays in the repo by team decision (exception to the "single-page CSS goes in Webflow page settings" rule).
- **Next, in this order:**
  1. Webflow > Work v2 > settings > Custom code: save a copy of both boxes, then empty them. Leave the site-wide code alone. Publish to **staging only** (Bernardo publishes).
  2. Live Server on port 5500, open `https://forwwward-studio-dev.webflow.io/work-v2?dev=true` and check filters, Grid / List, Load more, reveals, hover, phone width.
  3. Commit, merge to `main`, check staging without `?dev=true`. Until the merge, staging without `?dev=true` shows the page without this code.
- **Before launch:** the live site is locked to commit `d63e131` in Webflow's site-wide custom code (head: CSS, footer: JS; confirmed in the live HTML 2026-12-23). Both must point to a commit that includes this work. That also brings live the other `main` changes made since 2026-12-18.

### Environment notes
- Staging loads `@latest` (= `main`); live loads the locked commit. So a push to `main` reaches staging, not live, while the lock is in place. `CLAUDE.md` still says a push to `main` is a production deploy.

---

## 2026-12-18 — Navbar reveal conflict check

**Repo state:** branch `main`, uncommitted changes from earlier work (not from this task). No code changes in this task; Webflow only read, nothing edited.

### ✅ Done — Navbar reveal conflict audit
- Read the `Navbar` component definition on the Forwwward Studio site (component id `0012b3a7-55c9-fed6-22b8-05f22c30faaa`) and compared its classes with `js/main.js`, `js/reveals.js` and `docs/reveals.md` section 6.
- **No double-driven element found.** The navbar is revealed only by `navbarReveal()` in `js/main.js` (GSAP `from` on `.fwd-navbar-el`, stagger 0.1). The 7 `.fwd-navbar-el` elements are siblings: left wrapper, 5 centre links, right wrapper. None nests another, none carries a `reveals.js` trigger class, and no `.fwd-sequence` / `.fwd-text` container sits inside the navbar.
- **Watch item, tested live (www.forwwward.studio, 375px emulation, DOM read, no screenshot):** `div.fwd-overline.fwd-overline-nav` ("Get in touch", in `.fwd-navbar-mobile`) gets the overline reveal and the SplitType split while the menu is `display: none`. Before opening the menu its ScrollTrigger was already complete (progress 1, start -812) and the reveal had played unseen. After opening, the text is one `.line`, 107px wide, opacity 1, identity transform: it shows correctly, just without the fade-in. The hidden-split risk did not show up. The page has two navbar instances; only the first got `.is-open`.
- **Fade-in added (code only, not pushed, not tested in a browser):** `js/navigation.js` fades `.fwd-navbar-mobile` in (0.4s) when the hamburger opens the menu. `js/reveals.js` overline selector now excludes `.fwd-overline-nav`, so the overline has one driver. `docs/reveals.md` overline row updated. Test with Live Server on a Webflow staging page at ≤ 991px before pushing (push = production deploy).
- **Home page shows two navbars (found 2026-12-18, live site + Webflow read-only):** the Home page (`69fb1ae176ab9a85177e5329`) has two `Navbar` component instances: one at the top of `<body>` (with the `*-hp-navbar-*` tracking IDs overridden) and one at the bottom after `.fwd-cursor-container` (no overrides). Both are `position: fixed` at the same spot, so they stack and the later one is on top. On mobile a tap on the burger hits the second navbar, but `navigationInit()` binds `document.querySelector(".fwd-navbar")` / the first burger only, so the menu never opens. `navbarReveal()` also animates both sets of `.fwd-navbar-el`, which fits the in-and-out on load. Not changed yet. Not checked: other pages, and whether a Webflow interaction on the navbar root also fades it (it has an inline opacity/transform style and `data-w-id`).
- **Navbar hides and reveals on Home refresh (traced 2026-12-18, live site, read-only):** two systems drive the navbar. (1) Legacy Webflow IX2 action list `a-24` "Page Intro ALT" (PAGE_FINISH on the Home page) sets the navbar root (`data-w-id 0012b3a7-55c9-fed6-22b8-05f22c30faaa`, i.e. the component root) to opacity 0 about 120ms into the intro, then fades it back to 1 over 500ms at ~+500ms of the last step (also a TRANSFORM_MOVE on the same target). (2) `navbarReveal()` in `js/main.js` does `gsap.from(".fwd-navbar-el")` (opacity 0, y 20%, 0.2s delay, or 2.4s on a first visit), so the children snap from visible to hidden once the module loads, then fade in. Sampled timeline (iframe, throttled): visible at ~150ms → children hidden ~740ms → root hidden ~2.4s → children fade in ~3.7s → root fades in ~4.2s. IX2 does not show up in `data_interactions_tool` (that only lists IX3), so it must be edited in the Designer's Interactions panel. The live site still rendered 2 navbars when sampled, so the duplicate-instance fix was not published yet. Nothing changed.
- **Decision (2026-12-18): keep GSAP only for the Home navbar reveal.** Remove the Navbar steps (move + opacity, at the intro's 120ms and 500ms steps) from the legacy IX2 list "Page Intro ALT" (`a-24`). Webflow MCP cannot edit legacy IX2 (`data_interactions_tool` is IX3 only), so this is a **manual Designer step, not done yet**. `a-24` is shared with `/misc/old-home` and `/misc/new-home-dev` (ignored on purpose). After publishing, re-check on Home: no root fade, and no flash of the nav over the preloader on a first visit.
- **Open:** confirm the page-level wrapper of the Navbar instance is not inside a trigger container (only the component was checked). Decide whether the missing fade-in on the menu overline matters.


**Repo state:** branch `main`, uncommitted change in `css/styles.css` (plus earlier uncommitted files). Not pushed.

### 🟡 In progress — `.line` taller than its heading / `.word` children
- Cause, checked live on https://www.forwwward.studio/website-sprint: (1) Webflow head custom code has `.line { line-height: normal; }`, loaded after `styles.css`, so it beats the `line-height: inherit` at `styles.css:570`; `.word` had `line-height: initial` (= normal). (2) `.word` is `inline-block`, so baseline alignment adds a descender gap to the `.line` box.
- Changed `css/styles.css`: `.word { line-height: initial }` replaced by `.word { vertical-align: top }` (line-height now inherits).
- Tested only by injecting CSS in the live page: hero heading 140px → 123px (one line 61.6px = 56px × 1.1) with `.line` line-height `inherit` and `.word` `vertical-align: top`.
- **Open:** the `.line { line-height: normal; }` rule in Webflow head custom code still overrides `inherit`; it must be removed (check first why it was added; it sits next to `.fwd-landing-faq-question`). Until then the `styles.css` change only fixes the `.word` side.
- **Open:** not checked for clipped descenders/accents (`overflow: hidden`) on `line-height: 1` headings, or on other pages. Global effect on all `heading-style-*_custom` / `.fwd-h*` headings.

---

## 2026-12-18 — Blurred background audit + `fwd-blur-reveal`

**Repo state (reviewed 2026-12-18):** branch `main` = `origin/main` at `8d026ac`, so the reveal code below is **pushed and live via jsDelivr** (commits `cf02163` blur reveal, `8d026ac` instant fade-in; `f4addf7` is an unrelated `.word` line-height CSS fix). Uncommitted, not from this task: `js/main.js` (first-visit `navbarReveal` delay 2.4→4.5, text-scrub stagger 0.2→0.5, `scrub` 3→1) and `js/navigation.js` (only commented-out code, no effect), plus this file.

### ✅ Done — `[fwd-blur-reveal]` reveal (code only)
- Added to `js/reveals.js` (after the `.fwd-fade-in` block): `[fwd-blur-reveal]` elements fade in and scale from 0.05, 1.6s `power3.out`, ScrollTrigger `top bottom`, plays once. Uses `gsap.from`, so opacity ends on the CSS value (.8 / .6 on the blooms). Documented in `docs/reveals.md` section 3. Syntax checked with `node --check`; not tested in a browser.
- **Open:** `.gradient_bloom` on the test page `/misc/home-v3-test-v2` was left without the attribute (`main.js` also moves it with GSAP, so the scale would conflict). `fwd-fade-in-instant` is not on any element yet.
- Added `[fwd-fade-in-instant]` to `js/reveals.js` (opacity-only fade on page load, 1s, 0.5s delay, no ScrollTrigger) and documented it in `docs/reveals.md`. Not used on any element yet; syntax-checked only.
- **Code review of the pushed reveal code (2026-12-18):** both blocks use `gsap.from`, are guarded by `.length > 0`, and don't touch other reveals; syntax passes `node --check`. Not yet verified in a browser. Notes: `[fwd-fade-in-instant]` runs with a fixed 0.5s delay and tweens all matches as one batch; the blur reveal ignores the `.fwd-overline-nav` change (separate session: overline reveal now skips `.fwd-overline-nav`, documented in `docs/reveals.md`).
- **Webflow changes (not published at the time of writing; the live site only gets them when published):** `fwd-blur-reveal` attribute added to `.fwd-trust-section-glow` (Home), the blooms in the CTA v2 / CTA v3 / CTA AboutPage components, and `.fwd-landing-bg-bloom` (Outstanding Websites, where the dormant `.fwd-sequence-el` class was also removed). Also created combo `.vert-gradient-blue.fwd-fade-in` and applied it to the only `.vert-gradient-blue` element, on Website Sprint (checked all non-draft pages and components).
- **Open:** legacy Webflow IX2 interactions could not be read through the Webflow tool (IX3 list is empty); check the Designer.

## 2026-12-18 — Stats Row "5,0" check


**Repo state:** branch `main`, uncommitted changes in `handoff.md` (this entry) and `js/reveals.js` (counter fix, **not committed or pushed**). No Webflow changes.

### ✅ Done — Check Stats Row instances for "5,0" instead of "5,000+"
- `Stats Row` component (`cc98df33-6550-406e-0ec0-43ef9d399eab`, 5 instances) has no text of its own: it is a Collection List bound to the **Stats** CMS collection (`67b5afb8a3478762e52566a1`). All 3 items are correct and published: `5,000+`, `120+`, `45+`. No instance has bad source data.
- The live site **does** show `5,0+`. Cause is in `js/reveals.js` ("Counter Number Rotation Reveal", ~line 1000): `replace(/(\d+)/g, '<span>$1</span>')` splits `5,000+` into `<span>5</span>,<span>000</span>+`, then the GSAP tween targets every span. The `000` span parses to 0 and ends as `0`, so the final text is `5,0+`.
- Verified on the live site (DOM read after the count-up): `/website-sprint` → `<span>5</span>,<span>0</span>+`, `/webflow` → same. `/outstanding-websites` has the identical split markup (`0,0` / `2,0` while still counting); the animation was too slow in the test browser to see its final value.
- Server HTML on all three pages has the correct `5,000+`, so the bug is purely the JS.
- Pages with the Stats Row (live, found by fetching HTML): `/website-sprint`, `/webflow`, `/outstanding-websites`. The other 2 instances are not on a live public page (not found; likely drafts or hidden pages).
- 🟡 **Fix applied locally in `js/reveals.js`** (Counter Number Rotation Reveal, ~lines 996-1040): regex is now `/\d[\d,]*/` (one span per number, value in `data-value`), and each span is tweened from a plain `{v}` object (via `numberWithCommas`) instead of `textContent`, same 0.25s stagger and 2s duration; the text fade-in starts at 0 like the old `"<"`. Checked: `node --check` passes, and the regex/format logic gives `5,000+`, `120+`, `45+`, `10,000+`. **Not tested in a browser**, not committed, not pushed.
- **Open:** user tests locally (Live Server on a page with the Stats Row, e.g. `/website-sprint`), then commits and pushes (push to `main` = production deploy). After deploy, re-check `/website-sprint`, `/webflow`, `/outstanding-websites` end at `5,000+`. Old dead code (`countUp`, `swapNodes`, `counterLimit`) left untouched.

### 🟡 In progress — Reveals reference doc (draft)
- Added `docs/reveals.md` (draft, from reading `reveals.js`, `services.js`, `article_reveals.js`, `parallax.js`, `script-loader.js`, top of `main.js`, related CSS) and a pointer in `CLAUDE.md` ("Reveals and scroll animations" section). Uncommitted.
- Webflow-side markup and per-page usage were **not** checked. Unconfirmed items are marked `(?)` in the doc, and section 9 lists open questions for the user. Section 6 ("Conflicts", added 2026-12-18 on user's request) states the hard rule that no element may be driven by two reveals (combo classes, nesting, descendant selectors such as `.fwd-sequence-el div`, which also hits SplitType's generated lines/words). The rule is also in the `CLAUDE.md` pointer. **Live scan done (59 pages, static HTML, class-driven reveals only): 2 conflicts**, recorded in the doc ("Known conflicts"): (1) `h4.fwd-overline.fwd-h4` "Head of Design" in the contact modal, on 58 of 59 pages; (2) `div.fwd-overline.fwd-sequence-el` "SERVICES /" on `/services/ai-strategy`, `/brand-systems`, `/intelligent-experiences`. Not fixed (Webflow changes need the user's OK). Dormant: unwrapped `.fwd-sequence-el` block on `/outstanding-websites`. **Open:** user decides on the 2 fixes in Webflow, and whether to make the JS selectors exclude nested/combined triggers.
- **Open:** user reviews and corrects the doc (design intent, deprecated reveals, which pages use what), then it can be committed. Fix commit `d63e131` (stats counter) is committed locally on `main`, **not pushed**.

### Environment notes
- Correction to the 2026-12-17 audit below: the `/misc/*` pages return HTTP 401 on the live site (password-protected), so the missing Preloader there is lower priority.

---

## 2026-12-17 — Preloader coverage audit (Webflow)

**Repo state:** branch `main`, uncommitted change in `handoff.md` (this entry). No code changes (read-only audit of Webflow).

### ✅ Done — Check every published page for the Preloader component
- Site `64e4df4b5857407e7ec7bbe5`, component `Preloader` (`d7bbb31e-4219-fcf5-ac76-fa7620e2c92f`, 49 instances site-wide). Listed 82 pages, skipped the 8 drafts, queried each of the other 74 for a Preloader instance via Webflow MCP.
- **46 pages have it**, including Home, Services (+3 sub-pages), Studio, Work, all case studies, Contact, Blog, Webflow, Thank You, 404, 401, Blog Posts and Legals templates.
- **28 pages do not.** Every live, user-facing page has it; the gaps are all test/backup pages or CMS templates not set to publish:
  - `/misc/` test and backup pages (18): new-home-dev, home-v3-test-v1, home-v3-test-v2, reel-page, home---dev, home---dev-spline, tst-calendly-page-2, tst-calendly-page-3, tst-form-2, branding, branding-tst, ui-ux-landing---section-backup, case-test-1, case-test-2, work-test, components-backups, case-backup, old-home.
  - CMS templates with `shouldPublish: false` (10): label-awwwards, stats, blog-categorie, faq, projects-test, team, testimonials, project-category, projects, industries.
- Not checked visually. Tool counts instances only; it does not check the instance is visible or placed correctly.
- **Open:** user decides if any of the 18 `/misc/` pages are still reachable and need a Preloader or should be unpublished. Nothing was changed.

### Environment notes
- Webflow data API rate-limits at about 6 element queries per 20 s. Run page checks in batches of 5-6 with a pause.

---

## 2026-12-16 — Message field shown in all modal forms

**Repo state:** branch `main`, in sync with `origin/main`. No code changes from this session (Webflow + Make only). 2026-12-22: merged `origin/main` (Beatriz's 17–18 Dec reveal/nav/stats commits, no conflicts) into local `main` and pushed (`9141892`); the push changed only `handoff.md`. Branch `feature/forms-hubspot-standard` holds only old handoff-log commits (its code went out in PR #4); not merged, can be deleted.

### 🟡 In progress — Show the Message field in modal and page forms (done in Designer, **not published**)
- Webflow Designer via MCP bridge, site `64e4df4b5857407e7ec7bbe5`. Set the `fwd-field-wrapper` around the `Message` textarea from Hidden (static visibility off) to Visible in:
  - **Contact Modal** component (`f75c6012-…98eb`, form "Nav modal", 48 instances): wrapper `b14a29da-…0fb7`. Message optional (already was).
  - **UX/UI page** (`659d2a542d0dce00163efba8`): form "UX/UI modal" wrapper `271018e3-…7261`, Message set **optional** (`required` false); form "UX/UI page" wrapper `530c87d8-…69bf`, Message **required** (unchanged).
  - **Webflow page** (`657b22fc2984dadea9f2d286`): form "Webflow modal" wrapper `70a6c800-…9cec`, Message set **optional**; form "Webflow page" wrapper `7a0a536f-…e1be`, Message **required** (unchanged).
- User decision (2026-12-16): Message optional in all modals; page forms show Message.
- Not changed: "Marketing LP Form" and "New Marketing LP Form" components (Message visible and required, both in the LP modal and section). User said "all modals", but these LP modal forms are still required: ask whether to make them optional too.
- Verified by re-reading the elements (visibility true, required flags as above). Element snapshot failed (modal hidden on canvas), so not checked visually.
- Make already maps `Message` (`ifempty(...)`), so nothing to change there.
- **Open:** user publishes, then checks the modals and page forms visually.
- User's test submissions after publish (2026-12-16 20:53–20:56 UTC, `/`, `/contact`, `/webflow`) reached Make (runs `06fffa04…`, `931d6d4d…`, `4120e52d…`, 2 operations each) but **not HubSpot**: emails used `@forwwward.stuido` (typo, invalid TLD) → contact upsert `400 INVALID_EMAIL` → Skip handler, run shows success. Checked module 2 output for runs `06fffa04…` and `4120e52d…`. Message mapped fine (`message` = submitted text). Not a bug. **Open:** user re-tests with a real address (e.g. `test+…@forwwward.studio`).
- Second time this silent drop hit a test (see `.commm` case below).
### 🟡 In progress — Make email alert when HubSpot refuses a contact (re-added, awaiting test)
- Added 21:08 UTC (user OK): contact module 2's error handler → `email:ActionSendEmail` (connection "FWD website email connection" 6559688, to the user's own address, subject "Website lead NOT in HubSpot: <email>", body with `{{2.error.message}}` + all submission fields) → Ignore.
- User's real test (21:18 UTC, `tst-msg-form-error@forwwward.stuido`): run `5842a970…` **failed before any module ran**: "Failed to verify connection 'FWD website email connection'. Invalid refresh token. Please reauthorize the connection." Make checks every connection in the scenario at start, so the broken email connection blocked **all** leads, and Make switched the scenario off.
- Fixed 21:19 UTC: alert modules removed, plain Ignore restored as module 11 (lastEdit 2026-12-16T21:19:28.600Z), scenario reactivated (active, HubSpot connection ok). Scenario was broken 21:08–21:19 UTC; the only submissions in that window were the user's test (no real lead lost). A second run from 21:18:52 still showed "pending" at last check.
- 21:30 UTC: user reauthorized "FWD website email connection" (Google, account = user's own, scope `mail.google.com`); Make **Verify** passed. Alert re-added: module 12 (`email:ActionSendEmail`, same config) → module 13 (Ignore). lastEdit 2026-12-16T21:30:51.017Z, scenario active.
- ✅ Tested 21:34 UTC (user's real submission, nav modal on `/blog`, `tst-msg-form-error2@forwwward.stuido`): run `70c5adfe…` success, 3 operations; module 12 sent the alert (messageId returned), `{{2.error.message}}` filled with HubSpot's full INVALID_EMAIL error. No HubSpot record.
- User concern (2026-12-16): the email connection made a new single point of failure for all leads if its Google token expires. User approved replacing it.
- 21:45 UTC: email alert removed (modules 12, 13). Contact module 2's error handler is now `hubspotcrm:createDeal` (module 14, existing HubSpot connection 14708894, no association, pipeline default, stage Leads `6494838005`, `fwd_lead_source` website_form; name "⚠ Invalid email: <email> — <form> — <date>"; description = rejection note, `{{2.error.message}}`, all submission fields) → Ignore (module 15). Module 14 has its own Ignore error handler (module 16), so a failed flagged deal still ends the run green. Scenario uses only the HubSpot connection again. lastEdit 2026-12-16T21:45:26.228Z, active.
- "FWD website email connection" (6559688) still exists in Make, now unused by this scenario.
- ✅ Tested 21:49 UTC (user's submission, nav modal on `/studio`, `tst-msg-form-error10@forwwward.stuido`): run `3050e5ea…` success, 3 operations; module 14 created deal **556582925519** "⚠ Invalid email: … — Nav modal — 2026-12-16" in Leads, 0 contacts, description has submission + HubSpot error.
- **Open:** user deletes test deal 556582925519 in HubSpot. Optional: HubSpot notification for new deals (deal owner / workflow) so someone sees flagged deals.
- Make notification options (Organization → Notification options, checked in browser 21:51 UTC): "Warning in scenario run", "Errors in scenario run", "Scenario deactivation", credit-limit pause and connection-use alerts are all **on** for the user's Make account. Not checked: whether the 21:18 deactivation email actually arrived. Blind spot: if Webflow stops sending to the Make webhook, the scenario stays active with no runs and no alert.
- Lesson: any connection added to this scenario becomes a single point of failure for all leads. Check a connection works before adding it.

### ✅ Done — Weekly Make check: Webflow submissions vs HubSpot deals (2026-12-21)
- New, separate scenario **10386327** "FWD | Weekly check: Webflow leads vs HubSpot" (https://eu2.make.com/1532311/scenarios/10386327), active, weekly Monday 09:00 (Make org timezone, not checked). First scheduled run: 2026-12-28.
- Flow: Webflow "Make an API Call" (connection "FWD website" 6559054, `GET /sites/64e4df4b5857407e7ec7bbe5/form_submissions?limit=100`, newest first) → HubSpot "Make an API Call" (connection 14708894, deals search `fwd_lead_source = website_form` and `createdate` ≥ now−7d) → Iterator over submissions → Text aggregator (one line per submission from the last 7 days, no filter so it always outputs, even with 0) → Email (connection "FWD website email connection" 6559688, to the user's own address) every week. Subject "✅ counts match" / "⚠ counts do NOT match" / "⚠ 0 form submissions", with both counts and both lists. Submissions without `youremail` show as "(NO youremail FIELD)".
- Counts every submission: all 100 recent site submissions are lead forms with `youremail` (checked via Webflow `list_site_form_submissions`).
- First version used the Code module: Make refused to activate ("app for paid plans only"). Replaced with Iterator + Text aggregator.
- Test run 2026-12-21 (`72252b16…`): success, email sent. Webflow 21 / HubSpot 9: mismatch explained by 16 Dec test submissions (fake emails dropped by the old Skip, `test+…` before the Make filter fix, deleted test records). Real leads (2026-12-21 Contact page, 2026-12-18 LP) are in HubSpot.
- Separate scenario on purpose: if its email connection breaks, only the report fails (Make error notification), the lead scenario is unaffected.
- **Open:** check the 2026-12-28 report (window then has no test data). Limit: only the newest 100 submissions are read (current volume is a few a week).

---

## 2026-12-16 — Per-LP thank-you page (/website-sprint → /tk-website-sprint)

**Repo state:** branch `main`, PR https://github.com/dev-forwwward/fwd-studio-website/pull/6 merged 2026-12-16 20:20 UTC (`5c399fd`). This handoff update committed on `main`. Untracked `.DS_Store` left alone.

### ✅ Done — Each marketing LP gets its own thank-you page
- Both LPs use the same form component, Webflow redirect `/thank-you`, so a Webflow-side change would hit every LP. Done in JS instead.
- `js/form.js`: `THANK_YOU_PAGES` map (path → thank-you path), now `'/website-sprint': '/tk-website-sprint'`. Sets `data-redirect` on every form of a listed page **and** the form's jQuery data (`jQuery.data(form, '.w-form').redirect`), because webflow.js copies `data-redirect` there at form build time and redirects to that copy on success. Re-applied in the capture-phase `submit` listener. New LP = one line in the map (publish its thank-you page live first).
- Verified on staging before merge (Playwright, all POSTs mocked, nothing sent): both `/website-sprint` forms land on `/tk-website-sprint`; `/outstanding-websites` keeps `/thank-you`.
- Verified after merge: purge run 49895616654 succeeded (`@main` + `@latest`, two passes); both `@latest` and `@main` `js/form.js` serve the new code. Live `www.forwwward.studio/website-sprint`: both forms' Webflow redirect = `/tk-website-sprint`; live `/outstanding-websites`: all 3 forms `/thank-you`. `/tk-website-sprint` live returns 200 (published by the user). No live test submission sent.
- **Open:** returning visitors may keep the old `form.js` up to 7 days (browser cache) and still get `/thank-you`. Optional: one real test submission on live `/website-sprint` (then delete the HubSpot test contact/deal).

---

## 2026-12-16 — Branch picker added, then rolled back

**Repo state:** branch `main`, uncommitted change in `handoff.md` (this entry). Untracked `.DS_Store` left alone. Branch `chore/branch-picker` kept locally and on GitHub, not merged.

### ⏸ Paused — Branch picker from `~/.claude/templates/branch-picker.md`
- Built on `chore/branch-picker` (commits `4b3e2b3`, plus a handoff commit) and opened PR https://github.com/dev-forwwward/fwd-studio-website/pull/3. Hook tested, it worked.
- An automated security review flagged that commit subjects go into Claude's context (possible prompt injection). The user decided to hold the feature until the repo is private, and to set up Cloudflare Pages first. PR #3 **closed, not merged**; nothing reached `main`.
- To resume: reopen PR #3, or create a new PR from `chore/branch-picker` (merge `main` into it first).

### ⏸ Not started — Cloudflare Pages, then make the repo private
- Template: `~/.claude/templates/cloudflare-pages.md`.
- **Order matters:** the live site loads `js/` and `css/` from jsDelivr, which only works while the repo is public. Set up Cloudflare Pages, switch the Webflow script/link URLs, check the live site, **then** make the repo private. Making it private first breaks the live site.

### 🟡 In progress — All site forms → HubSpot: Tasks 1-2 done, Task 3 edits done (unpublished)
- Plan: `docs/superpowers/plans/2026-12-16-forms-hubspot-standard.md`, branch `feature/forms-hubspot-standard`.
- Make scenario 10074215 (lastEdit 2026-12-16T16:44:32.938Z): module 2 filter is now "Lead form (has youremail)" (any form with `youremail`; dead "Contact Form" rule removed). Message = `ifempty(ifempty(Message; message); Field)` in modules 2, 3, 7 and paused module 4. Deal stage changed from Appointment Scheduled to **Leads** (`6494838005`, Sales Pipeline) at the user's request. Scenario active, connection ok.
- Effect: nav modal (50 pages), Contact page, UX/UI and Webflow forms reach HubSpot now, on staging and live.
- Verified by the user's own test submissions (LP, nav modal, Contact page). Contact page test showed Page `/contact` and the message from `Field`.
- **Open:** test records to delete by hand in HubSpot (the MCP connector has no delete): deal 556254123231 (Appointment Scheduled) and contacts `test+lp`, `test+navmodal`, `test+navmodal-case`, `test+lp-2`, `test+contact-forml` (@forwwward.studio). Contacts end at lifecycle "opportunity" (known).
- ✅ Task 2 (`js/form.js`, committed on the branch, not merged): hidden fields are now filled per form, looked up by `name` inside that form (both LP forms share `id="source-page"`, so the old `#source-page` lookup only filled the modal; section-form leads had no page). Fills on load, on every `submit` (capture phase on `document`, before Webflow/jQuery Validate read the form), and on the modal/send button clicks. `formname` is now set by `form.js` to `modal` or `section` (inside `.modal-container` or not); before, only `/website-sprint` had a page-code script for it (values `Marketing-Landing-Page-Form-Modal` / the input id) and `/outstanding-websites` sent it empty. Verified with a Playwright harness copying the live LP markup (scratchpad, not committed): RED 6/7 before, 7/7 after.
- LP pages (user, 2026-12-16): both stay live. `/website-sprint` = new page `6b096ad9fcfcf22109488fab`; `/outstanding-websites` = previous page `6791fc1d390b16de59f91c02`. Both use form name "Marketing Landing Page"; the lead shows the page via `source-page` and modal/section via `formname`.
- Page custom code on both LP pages still has its own copies of the journey + `#source-page` scripts (and the formname script on `/website-sprint`). Harmless after Task 2 (`form.js` writes last, same values), but can be removed in Webflow later.
- Task 2 PR: https://github.com/dev-forwwward/fwd-studio-website/pull/4 (open, not merged). After merge: check the jsDelivr purge run and that `@latest/js/form.js` serves the new code (live pages load `script-loader.js` from `@latest`; no tags, so it follows `main`).
- ✅ PR #4 merged 2026-12-16 17:35 UTC (`c0e1338`); purge workflow ran OK. **But the workflow only purges `@main` URLs, and the live loader uses `@latest`**: `@latest/js/form.js` kept serving the old file until Claude purged `https://purge.jsdelivr.net/gh/dev-forwwward/fwd-studio-website@latest/js/form.js` by hand (twice, about a minute apart; the first purge refetched the old commit). Also: jsDelivr sends `max-age=604800`, so returning visitors' browsers may keep the old `form.js` up to 7 days (`script-loader.js` gets `?v=Date.now()`, its imports don't).
- Verified live (headless Chromium, no submission): `/website-sprint` and `/outstanding-websites` load `@latest/js/form.js` with the fix; modal form `formname=modal`, section form(s) `formname=section`, `source-page` = page path on every form. `/contact`: nav modal and Contact page form both get `source-page=/contact`.
- ✅ Purge fix: PR https://github.com/dev-forwwward/fwd-studio-website/pull/5 merged 2026-12-16 17:53 UTC (`72e7e87`): purges `@main` and `@latest`, two passes 60 s apart; CLAUDE.md corrected (site loads from `@latest`). Dry-run tested with a stubbed `curl`. Not yet seen in a real run: the next JS/CSS push or a manual `workflow_dispatch` will show it.
- ✅ Task 3 (Webflow Designer via MCP bridge, **not published yet**):
  - Nav modal component: textarea `Field` → `Message`; form renamed "Nav modal".
  - Contact page: textarea `Field` → `Message`; form renamed "Contact page".
  - UX/UI page (`659d2a542d0dce00163efba8`) and Webflow page (`657b22fc2984dadea9f2d286`): added a `hide` block with hidden `source-page` + `navigation-journey` inputs (class `fwd-text-field`, **not required**) before the reCAPTCHA in all 4 forms; forms renamed "UX/UI modal", "UX/UI page", "Webflow modal", "Webflow page".
  - The builder made new inputs required by default; Claude set required off (a required hidden input that JS failed to fill would block submit).
  - Checked in the Designer element tree. `list_forms` (Data API) still shows the published state, so the new names/fields appear there only after publish.
  - Finding: the Message field wrapper is hidden (visibility off) in the nav modal and all 4 UX/UI / Webflow forms, so those forms collect only name + email. Left as is; the user's call.
  - **Open:** user publishes the site, then one test submission per changed form (user OK first).
- Next: Task 4 (after publish: confirm no submissions still send `Field`, then simplify Make expressions to `Message`).

### ⏸ Design notes — All site forms → HubSpot (standardized fields)
- Paused by the user until the LP issue below was checked. That check is done (no bug), so this can resume.
- Form inventory (Webflow `list_forms`, 212 instances, dev site `64e4df4b5857407e7ec7bbe5`). Lead forms to connect: "Forwwward Website - Form Nav Modal" (component, 50 pages; fields `yourname`, `youremail`, `Field`, `source-page`, `navigation-journey`), "Forwwward Website - Form Contact Page" (same fields), "Forwwward Website - Form UX/UI Page 2" and "… UX/UI Page Modal", "Forwwward Website - Form Webflow Page Modal", "Webflow page form" (these 4: `yourname`, `youremail`, `Message` only). Already connected: "Marketing Landing Page".
- Out of scope (user: not live): "Email Form" on Contact (`Name 2`/`Email 2`), "Marketing page form modal", "Branding Page Form". Also "Services - v1" form (name+email only, assumed old, not confirmed). Ignored: Filter Form (Blog/Work), Style Guide / Work Test demo forms.
- Make scenario 10074215 filter still lists "Contact Form", which no longer exists.
- Approaches discussed: one scenario per form (rejected: Make webhook feeds one scenario only, so each submission would run every scenario), router in one scenario (approved first), then **user proposed standardizing field names**. Revised design (awaiting approval):
  1. Make: one mapping accepting old and new names (`ifempty`) so nothing is lost during the switch; filter = `youremail` exists.
  2. Webflow: standard fields `yourname`, `youremail`, `Message` (rename `Field`), optional `yourcompanyname`, hidden `source-page` + `navigation-journey` (add to UX/UI and Webflow forms); rename forms to short labels (e.g. "Nav modal", "Contact page") so HubSpot shows which form; publish. Needs Designer (user or MCP bridge app).
  3. JS: `js/form.js` fills `#source-page`/`#navigation-journey` with `querySelector` (first match only); pages with 2 forms may leave the second empty. Fix to fill fields inside the submitted form. Branch + PR (deploys live).
  4. Test each form on staging (ask first), then drop the old-name fallbacks.

### ✅ Done — New LP form submissions not reaching HubSpot (no bug; test used a fake email)
- User report: forms on the new Marketing LP ("Outstanding Websites (NEW)", `6b096ad9fcfcf22109488fab`) don't arrive in HubSpot; the previous LP did. Must work before the new campaign.
- **Root cause: the test email was invalid, and the pipeline drops invalid emails without telling anyone.** Webflow has exactly 1 submission ever for this page's form (form id `6b1034db2735b028a1441710`, element `1d9e36c7-…cd3a`): 2026-12-16 15:46:07 UTC, email `ed@ed.tst.commm`. It reached Make (hook 4584112 delivery `9917b523…`, run `149b2bcb0cdf4bc780a36a7acbbbabec`), passed the filter (name "Marketing Landing Page", `youremail` present), and the HubSpot contact upsert returned `400 INVALID_EMAIL` ("Email address ed@ed.tst.commm is invalid", `.commm` is not a real TLD). The Skip handler (module 6) swallowed the error, so the run shows as SUCCESS with 2 operations and no deal, note or alert. The same thing happened to the `ed@ed.ed` test on 2026-12-12.
- Verified working: Make scenario 10074215 active, 0 incomplete runs, 0 queued deliveries, HubSpot connection 14708894 status ok. Every Webflow submission since 2026-12-12 (2 on the whole site) reached the Make hook, so nothing is lost between Webflow and Make. Form name and field names on the new page match the scenario (`Marketing Landing Page`; `yourname`, `youremail`, `yourcompanyname`, `Message`, `formname`, `source-page`, `navigation-journey`).
- Page state: since the 15:44 UTC publish today the new page is served at **`/outstanding-websites`**; the old page `6791fc1d390b16de59f91c02` is now `/outstanding-websites-old-v-26-12-16`. Both "New Marketing LP Form" instances post as the same Webflow form (same `data-wf-element-id`), with Turnstile enabled.
- Data-quality bug (not the cause): the submission's `source-page` and `navigation-journey` are empty. Both instances render duplicate ids (`#source-page`, `#navigation-journey`, `#Marketing-Landing-Page-Form-3`, `#youremail`, submit button id). `js/form.js` fills only the first match (`querySelector`), which is the modal form (first in the DOM), so the bottom-section form always sends them empty. The test came from the bottom form. Also, the modal form gets `formname` = `Marketing-Landing-Page-Form-3` from the original footer script, so the fallback's `…-Form-Modal` label never applies and HubSpot can't tell the two forms apart.
- Client-side check (`customEmail` regex in `js/form.js`, `[a-zA-Z]{2,}` TLD) accepts fake TLDs like `.commm` or `.ed`, so the user sees the thank-you page while HubSpot rejects the lead.
- No changes made in Make, Webflow, HubSpot or the repo code. Claude sent no test submission.
- **Confirmed by the user (2026-12-16):** their own test on the live page with a real email arrived in HubSpot. Pipeline works for the new LP. **Open:** delete that test contact/deal in HubSpot if not done (Claude didn't check which records).
- **Optional follow-ups (not approved yet, not urgent):**
  1. Make: stop silent drops. Keep the contact error handler, but instead of Skip, send an alert (email/Slack) with the submission data, or create the deal without a contact. Today any contact error (bad email, expired HubSpot token) loses the lead from HubSpot silently.
  2. `js/form.js`: fill `source-page`/`navigation-journey` inside every form (or the submitted one), not only the first match. Branch + PR, since `main` deploys live.
  3. Give each "New Marketing LP Form" instance a distinct `formname` (component prop) so modal and bottom-section leads are distinguishable.

---

## 2026-12-14 — /outstanding-websites-v2: stats gradient and scroll pauses

**Repo state:** branch `main`, uncommitted change in `js/reveals.js` (carried over, unrelated). No code or Webflow changes from this session, investigation only.

### ✅ Done — Stats h2 gradient not visible on the live page
- Site "Forwwward Studio" (`64e4df4b5857407e7ec7bbe5`), page `6b096ad9fcfcf22109488fab`. The h2s are in the **Stats Row** component (`cc98df33-6550-406e-0ec0-43ef9d399eab`), class `fwd-landing-success-stories-header`.
- Cause: opaque `color: var(--neutral--400)` on the h2 and span paints over the `background-clip: text` gradient; no transparent text fill is set in Webflow or in `css/`. The user applied a fix and confirmed it works.

### 🟡 In progress — Scroll pauses at ~2 points, then goes away
- No scroll lock found: no Webflow interactions on the page, page custom code has no scroll logic, `lenis.stop()` is only commented out (`modal_script.js`), and the only pin is the hero one (`hero-showreel.js:45-66`, top of page).
- Ruled out by the user: the bar loaders (`reveals.js:1094-1166`). With them commented out on localhost the stalls still happen, more than twice, each over 10 s.
- No sticky/pinned elements on the page besides the hero pin: no `fwd-sticky`/`services*` classes on it.
- Console output from a stall (user): wheel events keep firing, `defaultPrevented: false`, Lenis not stopped, no active pins, `body` overflow visible, and the wheel `target` was inside the form modal (`fwd-landing-form-modal-column-img`, `fwd-field-label`). The scrollbar stays put.
- Likely cause (from Webflow styles + `css/styles.css:782-787`, not yet confirmed in a browser): the closed modal is only hidden with `opacity: 0; pointer-events: none` on `.modal-container` (fixed, full viewport, centered), but its child `.fwd-landing-form-modal-column-container` has `pointer-events: auto`, `overflow: auto`, `max-height: 90lvh` and `data-lenis-prevent="true"`. The invisible container sits under the pointer, Lenis ignores wheel events over it, and the wheel scrolls the container's own content until it runs out, then the page moves.
- Fix applied in `css/styles.css` (~line 782), uncommitted and not pushed: `.modal-container { visibility: hidden; }` and `body.contact-modal-open .modal-container { visibility: visible; }`.
- **Open:** not tested in a browser. Test on localhost (scroll over the previously stalling spots, then open and close the contact modal, check the close fade-out still plays). Optional quick check before: `document.querySelector('.modal-container').style.visibility='hidden'` in the console.

### ✅ Done — `[multi-bar-load-timeline]` as a looping CSS animation with hover-to-pause (not tested in a browser)
- `js/reveals.js` (~1129-1146): the GSAP timeline is gone; a `ScrollTrigger.create({ start: "top 45%", once: true })` only adds `.active` to the section.
- `css/styles.css` ("MKT PAGE - BAR LOADER TIMELINE"): under `[multi-bar-load-timeline].active`, one shared 5.25 s loop (0.5 s lead-in, 3 × 1.25 s fills, 1 s hold, then all reset). Bars and phase text colours are keyframed per phase via `.fwd-mkt-phaseswrapper > [bar-load-container]:nth-child(1|2|3)`. Inactive text colour is `inherit`; active colours are `--neutral--600/900/600`. The Phases "Waiting" variant already sets the bar width to 0%.
- Hover on a whole `[bar-load-container]` (not only the thin `[bar-load-el]`, agreed with the user) pauses everything via `:has()`, highlights that phase and dims the others (`!important` to beat the animation). Only under `@media (hover: hover)`. `prefers-reduced-motion`: no loop, bars full.
- Fixes after user report ("hover effect missing"): (1) the hover `animation-play-state: paused` lost to the higher-specificity `animation:` shorthand rules, so it is now `!important`; (2) the hover rules sat in `@media (hover: hover)`, which is false when the primary pointer is not hover-capable (headless Chrome reports false; possibly the user's machine too), silently disabling them. Now `@media (any-pointer: fine), (any-hover: hover)`.
- Verified in headless Chrome (CDP, real mouse events, real `css/styles.css` on a minimal copy of the DOM, scratchpad `hovertest/`): with the media guard neutralised, hover on a phase sets all 3 bar animations to `paused`, bar widths stay frozen, hovered phase highlighted. The final media query itself could not be tested there (headless has no pointer). Not yet re-tested by the user on the real page.
- Hover pause delay (`HOVER_PAUSE_DELAY`) was later reduced from 500 ms to 150 ms at the user's request (not re-run in the headless test; only the constant changed). Hover pause now has a delay and no longer uses `:hover`/`:has()`/media queries (supersedes the two hover fixes above): `js/reveals.js` (~1148-1168) adds `.is-hovered` to the phase and `.is-paused` to the section after the pointer has stayed 500 ms (`HOVER_PAUSE_DELAY`), via `pointerenter`/`pointerleave` (touch ignored); `css/styles.css` keys the pause, highlight and dimming on those classes. Verified in headless Chrome with the real JS snippet and CSS: quick pass (200 ms) never pauses, still running at +0.25 s, paused and frozen at +0.7 s and +1.5 s, resumes on leave.
- While `.is-paused`, all `[bar-load-el]` (not only the hovered phase's) turn `var(--neutral--500)` (`#717878`, exists in Webflow), with a 250 ms background-color transition (added by me to match the text transitions; not requested, remove the `transition` rule in `css/styles.css` if unwanted). Verified in headless Chrome: colour flips on pause and returns on leave.
- Keyframe percentages are hard-coded for 3 phases and the 5.25 s cycle; changing either means editing the keyframes (comment in the CSS).
- **Open:** test on localhost with `?dev=true` (loop, hover pause/resume, tablet/mobile, reduced motion). Uncommitted, not pushed.

### Environment notes
- Component-internal elements need `scope_component_id` on `get_all_elements`; a plain `query_elements` on the page doesn't see inside component instances.

---

## 2026-12-12 — Connect website forms to HubSpot via Make

**Repo state:** branch `docs/handoff-hubspot-make` (from `origin/main` 6fae00d), no code changes. Only this `handoff.md` entry, via PR. All integration changes were made in Make, Webflow and HubSpot.

### ✅ Done — LP form on /outstanding-websites-v2 → HubSpot
- Route chosen: Webflow site webhook → Make → HubSpot (user decision; not the Webflow HubSpot app).
- Make connection "FWD website" (Webflow, id 6559054) reauthorized by the user to include site `forwwward-studio-dev` (`64e4df4b5857407e7ec7bbe5`).
- New Make hook "FWD website (dev site) – form submission" (id 4584112), Webflow `form_submission` on the dev site.
- Scenario 10074215 renamed "FWD | Webflow Forms → HubSpot", trigger switched from the test-site hook (4477785) to 4584112. Filter passes form name "Marketing Landing Page" (needs `youremail`) or "Contact Form" (needs `email`).
- Mapping: `youremail`→email, `yourname` split into firstname/lastname, `yourcompanyname`→company, `Message`→message. Deal named `<company or email> — <form name> — <date>`, description holds message + `formname` + `source-page` + `navigation-journey` (no HubSpot properties exist for those). The CRM POST step (forwwward-crm.vercel.app) gets the same values.
- Verified with one approved test submission on staging (2026-12-12 09:26 UTC): Make run SUCCESS, HubSpot contact 952451693768 and deal 554324203751 created with correct values.
- Page footer `formname` fix was already published by someone before this session (null-checks + fallback). Confirmed on the live page.
- Test contact and deal deleted in HubSpot (restorable delete, recycle bin 90 days); search confirms both gone.
- **Open:** delete the test lead in the Forwwward CRM app (`test+make-lp@forwwward.studio`). Claude has no access.
- **Open:** contacts end up at lifecycle "opportunity" (HubSpot bumps it when the deal is created). The scenario sets "lead" first; if a contact is already past lead, HubSpot may reject the backwards change.
- **Open:** the old test-site hook 4477785 is no longer attached to any scenario; old inactive scenario 4246217 "Integration Webflow" still holds hook 1908022. Both can be deleted.
- Blueprint backup from before the change: scratchpad only (not durable). Make keeps its own scenario version history.
- 🔴→✅ 10:00 UTC: Make stopped the scenario after a live test on www.forwwward.studio/outstanding-websites with email `ed@ed.ed`. HubSpot returned 400 INVALID_EMAIL on the contact upsert, and Make deactivates on an unhandled error. Fix: added a Skip (`builtin:Ignore`) error handler on the HubSpot contact step, then reactivated. Invalid emails are now dropped (no contact, deal or CRM POST; Webflow still stores the submission). Trade-off: any other contact-step error, such as an expired HubSpot connection, is also skipped silently, so check Make history if leads stop arriving.
- Confirmed the live custom domain posts to the same dev-site hook (4584112), so the integration is live on www.forwwward.studio.
- **Open:** incomplete executions queue now holds 2 items: the `ed@ed.ed` run, and probably the 10:04 live test (deal 554320521437 created, run marked SUCCESS). The second one most likely means the CRM POST (forwwward-crm.vercel.app) failed and is waiting to retry. Not confirmed: the Make plan can't search run data. Check both in Make.
- 10:10 UTC: added step 7 `hubspotcrm:createANote` (last in flow, Skip error handler). It writes an HTML note (name, email, company, message, form, page, journey, submitted time in Europe/Lisbon) associated to the deal (type 214) and contact (type 202). **Not yet tested**: needs the next valid submission.
- HubSpot: "About this deal" card now shows **Deal Description** (bottom of the card; drag-to-reorder didn't work). This is a portal-wide record layout change for deals.
- 10:17 UTC: the 10:13 live test (contact "ed 2", Deal Description OK) created no Note. Cause: the flow stopped at the CRM POST, before the Note step. Vercel runtime logs for project `forwwward-crm` (prj_nDM2v0Cr44XpUKUsxnJWti8omgha) show every POST /api/webhooks/lead since at least 09:56 failing with `[webhook/lead] db error … TypeError: fetch failed`: the CRM app can't reach its database. Make's Break handler stores each run as incomplete (queue now 3) and retries, so later steps never run. Fix in Make: moved the Note (id 7) before the CRM POST. Flow is now contact → deal → note → CRM POST. Not yet verified with a new submission.
- 🔴 **Open (CRM app, separate repo):** fix the forwwward-crm database connection. Then the queued runs retry the POST. The test lead in the CRM app probably never got created, so there may be nothing to delete. The queued runs include deal 554324203751 (already deleted in HubSpot).
- Root cause (from the CRM side session): Supabase project `dbmkkpcvhyjehupckuof` (forwwward-crm, eu-west-1, free tier) returns NXDOMAIN, most likely auto-paused. Fix: user clicks **Restore project** in the Supabase dashboard. It will pause again after a quiet week unless upgraded or pinged.
- 10:58 UTC: **CRM POST step paused** (user request, too many Make error alerts). Module 4 now has the filter "CRM PAUSED — change 'off' to 'on' to re-enable" (`off` text:equal `on`, never true); config otherwise unchanged. To re-enable: edit the filter in Make, or remove it. 11:00 UTC: Claude deleted the 3 incomplete executions (09:26, 10:04, 10:13; all had used their 3 retries) at the user's request. The queue is empty. Those leads were never sent to the CRM; after Supabase is restored, the CRM won't get them unless they're re-entered.

### ✅ Done — Designer cleanup on "Outstanding Websites (NEW)"
- Stray instances: already gone before this step. Body now ends with `fwd-cursor-container`. The page has 2 "New Marketing LP Form" instances (modal + bottom section) and 2 old "Marketing LP Form" instances in hidden sections.
- "Send to" on a Webflow form lists **site-level webhooks**, not a per-form action. The old `9ktt8…` Make hook was registered on the dev site, so every dev-site form was also sending to that orphaned hook. Deleted it from Send to (Webflow deletes it site-wide). Send to now: Webflow, Email Notifications, `uwq9s…` (hook 4584112).
- Form action is empty (method GET, redirect `/thank-you`), so Webflow handles submissions natively. Webhooks are site settings, not publish-dependent: no publish needed for this.
- Webflow MCP Bridge App was launched in a Designer tab to do this; it needs relaunching in future sessions.

### ⏸ Not started — Other site forms
- Other forms using `yourname`/`youremail`: "Forwwward Website - Form Nav Modal" (~40 pages), "Form Contact Page" (message field `Field`), "Marketing page form modal", "Webflow page form", UX/UI forms, "Branding Page Form" (`Name`). To add one: add its form name to the scenario filter and map its message field (e.g. `Field`). Decide whether name+email-only forms should also create a deal.

### Environment notes
- Make: zone eu2, org 3337783, team 1532311. Webflow dev site id `64e4df4b5857407e7ec7bbe5`, page "Outstanding Websites (NEW)" id `6b096ad9fcfcf22109488fab`. HubSpot portal 149667644 (EU1).
- Make's Webflow OAuth popup opens outside the Claude tab group: the user must complete it.

## 2026-12-11 — Review and fix the MKT bar loader timeline

**Repo state:** branch `main`, uncommitted changes in `css/styles.css` and `js/reveals.js` (plus the user's earlier edits in the same files). Not committed or pushed, so not live. Webflow was not reached this session: the claude.ai Webflow connector needs sign-in through `/mcp`.

### ✅ Done — `[multi-bar-load-timeline]` block in `js/reveals.js` (~1095-1125) and its CSS
- Removed `markers: true` (debug flag).
- Highlight is now continuous: `delay: .5` only on the first bar, and the per-bar `onComplete` that removed `.active` is gone (`onStart` already clears the previous one). Side effect: the last bar stays highlighted at the end.
- Containers without a `[bar-load-el]` are filtered out before building the timeline.
- `css/styles.css` ("MKT PAGE - BAR LOADER TIMELINE"): native nested rule flattened to three plain selectors for older browsers.
- **Checked:** `node --check` on `js/reveals.js` only; not run in a browser.
- 🟡 **Bar animation already finished when scrolling to it (reported on localhost, 2026-12-11).** Hypothesis, not confirmed in a browser: the trigger was created in `document.fonts.ready` before images loaded, so the section sat too high and `top 45%` was already passed. Change: the triggers are now built inside `preloadImages.then(...)` followed by `ScrollTrigger.refresh()`. **Open:** retest on localhost; if it still finishes early, check the scroll position and trigger `start` in the console (the cause could be Lenis/preloader timing or a layout shift from another reveal).
- ✅ **Same revision applied to `[load-bar-section]` (single bar, `js/reveals.js` ~1094-1117).** The `trigger`/`start`/`end`/`toggleActions` options were set on the timeline itself instead of inside `scrollTrigger: {}`, so no ScrollTrigger existed and the bar played on load. Now inside `scrollTrigger`, built after `preloadImages`, skips sections without `[load-bar-el]`, then `ScrollTrigger.refresh()`. Syntax-checked only, not run in a browser.
- ✅ **Selected-work rows never at opacity 0 (2026-12-11).** `js/row-auto-scroll.js`: removed the clone's `opacity: 0` and its delayed fade-in. `js/reveals.js`: both `.fwd-sequence` / `.fwd-sequence-fast` reveals now skip anything inside `.row-carousel-list` (`SEQUENCE_EL`, `SEQUENCE_EL_CHILDREN` constants). Syntax-checked only, not run in a browser. **Open:** if `.fwd-sequence-el` is on an ANCESTOR of `.row-carousel-list` (not on the rows), that ancestor is still faded; not checked in Webflow. `dev/reveals.js` shows an uncommitted change not made by Claude.
- ✅ **`.right` rows start 25% further along on page load (2026-12-11).** `js/row-auto-scroll.js`: constant `RIGHT_ROW_START_OFFSET = 0.25`, applied with `tween.progress()` on the first build only (resize rebuilds start from 0). Interpreted as 25% of the loop distance (row width + gap), not 25% of the viewport. Syntax-checked only, not run in a browser.
- **Open:** one trigger plays all bars from `top 45%` of the section. If the containers stack on tablet/mobile, later bars animate off-screen. Needs the markup checked in the Designer (not done) and possibly per-container triggers on mobile.
- **Open:** no `ScrollTrigger.refresh()` after images load, so late layout shifts can move the trigger point until the window `load` refresh.
- **Open:** confirm whether the last bar should stay highlighted, and whether the `.fwd-overline` / phase text colours need a transition (none in the repo).

## 2026-12-07 — Move "You, if directed" embed code into the repo

**Repo state:** branch `main`, equal to `origin/main` at `cc5e9f8` ("Added New Mkt page graphics embed", committed and pushed by the user; contains the CSS/JS extraction below). Uncommitted: `handoff.md` and `js/reveals.js` (user's edit, see the review item). One Webflow edit, saved in the Designer, **not published** (see below).

### ✅ Done — Extract the `.you-if-directed` embed's CSS and JS (pushed, not tested in a browser)
- Page "Outstanding Websites (NEW)" (`6b096ad9fcfcf22109488fab`, `/outstanding-websites-v2`), embed `.you-if-directed` (element `775376b4-7e57-0995-1fda-3456e35d6dc9`) inside `.you-if-directed-wrapper`, between the first `.fwd-section` and `.fwd-mkt-standoutnow`.
- **Webflow embed now holds only the markup:** `div.fw-yid` with the two empty SVGs (`--d` desktop, `--m` mobile, `data-layout`), plus one comment pointing at the repo files. The `<style>` and `<script>` were removed. Read back after saving to confirm.
- **`css/styles.css`:** new section "YOU, IF DIRECTED" at the end, same rules as the old `<style>` (`.fw-yid`, `.fw-yid__svg`, `--m` hidden, swap at max-width 767px).
- **`js/you-if-directed.js`:** exports `youIfDirectedInit()`, same logic as the old script, written out in readable form. Does nothing when there is no `.fw-yid`. `js/script-loader.js` imports it and calls it right after `mainInit()`, so a throw in a later module can't stop it.
- **Checked:** ran the old script and the new module against a stub DOM and compared every SVG attribute at 21 sampled times, both layouts, plus the reduced-motion path: identical. Also `.mjs` syntax check on the loader and the module. Not run in a real browser.
- ⛔ **Not live yet through `@latest` (checked 17:44 UTC, about 1 min after the push).** The site head code loads `css/styles.css` and `js/script-loader.js` from `@latest`, and those two were still the old versions there (no `youIfDirected` import, no "YOU, IF DIRECTED" section), while the same URLs on `@main` were new. `js/you-if-directed.js` itself returned 200 on `@latest`. `.github/workflows/purge-jsdelivr.yml` only purges `@main` (`BRANCH: main`), so it never purges `@latest`. The repo has no tags. **Do not publish the Webflow site until `@latest` serves the new loader and CSS** (re-run the same two URL checks), otherwise the published page has empty SVGs and no animation. Fix options: also purge `@latest` in the workflow, or point the head code at `@main`. Not changed.
- Decision (user, 2026-12-07): no purge for now, testing on localhost (`?dev=true` loads `css/` and `js/` from `127.0.0.1:5500`). Note: the published staging page still has the OLD embed (inline style and script) until the site is published; the old script sets `data-ready` on `.fw-yid`, so the new module skips it and the new code is not exercised there. Test the new module in the Designer preview or on a staging publish of the markup-only embed.
- **Open:** after that, confirm the animation on `/outstanding-websites-v2` (desktop, mobile, reduced motion).
- **Open:** until `css/styles.css` loads (it is added by a script in the site head), both empty SVGs have their default size, so there may be a brief layout jump. The block is below the fold; not checked.
- **Revert:** original embed (markup + style + script) saved at `/tmp/claude-1000/s/207712697433/scratchpad/you-if-directed-embed-original.html` (scratchpad, may be cleared). To revert, paste it back into the embed and drop the repo changes.
- Site head code loads `css/styles.css` and `js/script-loader.js` from `@latest` (the old `e970c2f` pin noted on 2026-12-02 is gone).

### ✅ Done — Review of `js/reveals.js` from line 852 (read only, nothing changed)
- The uncommitted diff in that block (renames `beyondSection` to `textScrollHighlight`, adds the `.fwd-text-scroll-highlight-component .fwd-text-scroll-highlight` selector, adds `markers: true` at line 862) is the user's working-tree edit; HEAD has none of it.
- **Problem 1:** `markers: true` (line 862) is a debug flag. Remove it before committing, or the ScrollTrigger markers show on every page with `.fwd-beyond-section`.
- **Problem 2:** the guard is still `document.querySelector(".fwd-beyond-section")`, so the new selector only runs on pages that also have `.fwd-beyond-section`. The repo CSS for `.highlight-text` is also scoped to `.fwd-beyond-section` (`css/styles.css` ~823-844). Not checked in Webflow whether the new component is always inside `.fwd-beyond-section` or has its own highlight styles.
- Later in the same function, older code (not changed): `getTotalLength()` on `#stairs-path` throws if `.fwd-animate` is present without that element; the stats block throws if an item has no `.fwd-landing-success-stories-header` or no digits; `countUp`/`swapNodes`/`counterLimit`/`n0`/`n1` and `clone1`/`clone2`/`value` are dead code. Checked on gsap 3.11.5 that the `onUpdate` inside the counter's `stagger` object does fire.

## 2026-12-07 — Audit how `.fwd-button` is built in Webflow

**Repo state:** branch `main`; uncommitted: `css/styles.css` (BUTTONS section) and `handoff.md`. Nothing published. Webflow was read only until the Style Guide edit below (draft page, two empty combo styles created).

### ✅ Done — Button construction audit (read only)
- Checked through the Webflow MCP on site `64e4df4b5857407e7ec7bbe5`: button styles (`query_styles`), the old Home page (`64e4df4b5857407e7ec7bbe8`) and the Outstanding Websites (NEW) page elements, and the CTA v2 component definition. Not every page was sampled (about 80 pages on the site).
- **Markup:** a `Link` element with `.fwd-button` plus combos, containing (a) a `div` with the label (`.fwd-btn-text-block` on newer pages, unclassed on older ones) and (b) an HtmlEmbed `.fwd-button-arrow` (inline SVG). CTA v2 also adds a leading `.fwd-button-gradient` div (absolute, radial-gradient, opacity 0). Buttons are often wrapped in `.fwd-button-wrapper` (flex, centred, `margin-top` 32 px, 48 px on tablet).
- **Base `.fwd-button`:** pill, 12/24 px padding, 1 px border, 32 px radius, flex with 8 px gap, `overflow:hidden`, hover `rgba(0,0,0,.04)`, 400 ms background transition, 20 px side padding at the tiny breakpoint. Colours use swatches (`@swatch_02391b4a` text and border).
- **Variants are combo classes:** `.fwd-fill` (solid dark), `.fwd-white` (transparent, white text), `.fwd-white-filled`, `.fwd-lime`, `.fwd-black`, `.fwd-icon-only` (12 px side padding, rotates 90 deg), `.fwd-button-shadow`. Behaviour hooks (no styles of their own, picked up by `js/`): `.fwd-button-modal` (`js/modal_script.js`, `js/form.js`), `.fwd-button-reveal` (`js/reveals.js`), `.fwd-button-hero`, `.fwd-sequence-el`.
- **Duplicated base class:** the same declarations exist in `.fwd-button`, `.fwd-button-2` (hard-coded `#0f1010`, no swatches), `.fwd-button-nav` and `.fwd-landing-button`, so a base change must be made 4 times. Landing pages use `.fwd-landing-button` + `.fwd-lime` / `.fwd-black` / `.fwd-white` / `.fwd-white-filled`; those combos set their own borders and radius (50 px on lime) instead of reusing `.fwd-button` ones. `.fwd-spot-button` is a separate pill (different structure).
- **Button components (corrected 2026-12-07; an earlier version of this line wrongly said there were none):** `FWD-BTN` (17 instances; root Link `.fwd-button` + `.fwd-button-gradient` + label + `.fwd-button-arrow`) exists. Most buttons on pages are still loose Link elements. Buttons are also encapsulated inside Navbar (60 instances), CTA (12), CTA v2 (33), CTA v3 (5), CTA AboutPage (1), Footer (cookie button) and the Marketing LP Form components. The CTA components expose `BTN Get a quote` and `BTN See our work` visibility and ID props.
- ✅ **Base classes vs FWD-BTN variants (2026-12-07, read only):** FWD-BTN (`ceee7d01-92f2-5ce6-69fd-0c61295e710e`) has 4 variants: Base, Filled Dark, "Fille White" (typo in the name), Lime. The root element only carries `.fwd-button`; each variant overrides that one style. Compared the root link at main breakpoint, rest and hover, against the site classes (values resolved from variables: Neutral/900 `#0f1010`, Neutral/50 `#f7f8f8`, Neutral/400 `#adb1b1`, White, Lime `#cf0`; published CSS `forwwward-studio-dev.webflow.shared.23020a63b.css` checked for rule order).
  - **Match:** Base = `.fwd-button` (same style object). Filled Dark = `.fwd-button.fwd-fill` (the variant pins the hover background; the class sets none, but `.fwd-fill` comes after `.fwd-button:hover` in the CSS so both stay dark on hover). Fille White = `.fwd-button.fwd-white-filled` (identical). Lime = `.fwd-button.fwd-lime` (same; no hover change in either).
  - **No variant for:** `.fwd-button.fwd-white` (outline, transparent, hover rgba(255,255,255,.06)), `.fwd-button.fwd-black` (border `#adb1b1` + light text, no fill, keeps the 4% black hover), `.fwd-button-shadow` (global class, `box-shadow: 0 4px 46px 0 rgba(0,0,0,.24)`), `.fwd-icon-only`.
  - **Landing and spot:** `.fwd-landing-button` base equals `.fwd-button` base except it has no `cursor: pointer`. `.fwd-landing-button.fwd-white-filled` equals Fille White. `.fwd-landing-button.fwd-lime` does NOT match Lime (no border, 50 px radius, `align-self: flex-start`). `.fwd-landing-button.fwd-black` is a solid `#0f1010` pill with no border (2 px smaller than Filled Dark), so the same class name `fwd-black` means a different look on `.fwd-button` (light outline) and `.fwd-landing-button` (solid dark). `.fwd-landing-button.fwd-white` has no border, `.fwd-button.fwd-white` has one. `.fwd-spot-button` is unrelated (0.5/1/0.5/0.5 rem padding, 999 px radius, `#f7f8f8` fill, lime 2.25 rem circle).
  - **Not compared:** other breakpoints (e.g. the 20 px side padding at the tiny breakpoint), active/focus states, and the child elements (`.fwd-button-gradient`, `.fwd-button-arrow`, label). Nothing was changed in Webflow or the repo.
- ✅ **Style Guide: examples of the variants FWD-BTN is missing (2026-12-07, Webflow write, draft page, not published).** Draft page "Style Guide" (`69ef50d21f789cceaee0516c`, `/style-guide`) > UI Elements > Buttons list (`rl-styleguide_list` `38045f48-3ba2-fa7a-cd70-d12b21763791`). Appended at the end of that list: a note line, a light `rl-styleguide_button-list` (`d0a19daa-8b9f-9a2c-a675-ca492a850e4c`) and a dark one with `background-color-black` (`9871adb1-0c92-c76f-7274-d18006e5b93e`), each with a class-label row and one `.button-group` wrapper holding loose (non-component) links, markup copied from the live pages (link > `.fwd-btn-text-block` div + `.fwd-button-arrow` SVG embed, url `#`).
  - Light group: `.fwd-button.fwd-fill.fwd-button-shadow`, `.fwd-landing-button.fwd-lime`, `.fwd-landing-button.fwd-lime.fwd-button-shadow`, `.fwd-landing-button.fwd-black`. Dark group: `.fwd-button.fwd-white`, `.fwd-button.fwd-black`, `.fwd-landing-button.fwd-white`.
  - Created two empty combo styles so the shadow class could be applied: `.fwd-button.fwd-fill.fwd-button-shadow` (`9e87b3ab-960d-b9ba-aac2-f6f7743091c2`) and `.fwd-landing-button.fwd-lime.fwd-button-shadow` (`134269e2-e390-20b7-8fc0-781130df02a6`). The shadow itself comes from the existing global `.fwd-button-shadow` rule.
  - Left out on purpose: JS hook classes (`fwd-button-modal`, `fwd-sequence-el`, `fwd-button-hero`), `.fwd-icon-only` (on no published page), `.fwd-spot-button`, and the role-specific buttons (load more, show less, filter chip, pagination, form submit).
  - **Open:** not checked visually (the element snapshot call failed, probably because the Designer isn't on that page); open the page in the Designer and look at both rows. The page was last edited at 12:20 on 2026-12-07 before this change, so someone else may be working in it.
- ✅ **Button type count, loose buttons only (components excluded, as requested):** 3 base classes in use (`.fwd-button`, `.fwd-landing-button`, `.fwd-spot-button`); 19 distinct class combinations once behaviour hooks (`fwd-button-modal`, `fwd-sequence-el`, `fwd-button-reveal`, `fwd-button-hero`) and layout utilities are ignored; about 12 visual styles (`.fwd-button` x6: outline, `fwd-fill`, `fwd-lime`, `fwd-black`, `fwd-white-filled`, `fwd-fill`+`fwd-button-shadow`; `.fwd-landing-button` x5: `fwd-black`, `fwd-lime`, `fwd-lime`+`fwd-button-shadow`, `fwd-white`, `fwd-white-filled`; `.fwd-spot-button` x1) plus 7 role-specific combos (`fwd-load-more`, `fwd-show-less` and its white version, `fwd-filter-all fwd-white` chip, `w-pagination-next`, and two form-submit inputs on the Contact page). Component-only classes (`.fwd-button-nav`, `.fwd-cookie-btn`, `.fwd-landing-send-btn`, mobile menu link) are excluded. `.fwd-button-2` is defined in Webflow but appears on no published page.
  - Method: parsed the 60 published staging pages in the scratchpad as text and dropped anything inside the navbar, footer, CTA components or the LP form. A subagent cross-check through `query_elements` only completed 6 pages (Webflow returned 429 from the 5th page on); its results match this list. Draft-only content is not counted. FWD-BTN instances render as plain `.fwd-button` in the published HTML, so they can't be told apart from loose buttons and may be counted in the plain / `fwd-fill` rows (the type count is unaffected). Visual styles are inferred from class names, not checked in a browser.
- **Repo side:** `.fwd-button` is queried in `js/main.js:189`, `js/reveals.js:539`, `js/services.js:151`, `js/project-list.js:45`; `css/styles.css` overrides `.fwd-button.fwd-icon-only` in an open dropdown (~line 345) and `.fwd-navbar-right-wrapper>.fwd-button` (~line 426).
- **Open:** decide whether to consolidate `.fwd-button-2`, `.fwd-button-nav` and `.fwd-landing-button` into `.fwd-button` combos; not checked which pages still use `.fwd-button-2` / `.fwd-button-nav`.
- ✅ **Button icon hover: cause found and converted to CSS (not tested in a browser, not committed).** The effect is legacy Webflow (IX2) interactions "Btn Hover Primary IN/OUT" (`a-5`/`a-6`, copy `a-44`/`a-45`) and "Btn Hover Secondary IN/OUT" (`a-7`/`a-8`). They are **bound to individual elements** (`data-w-id`), not to the `.fwd-button` class, so any button without its own binding has no effect: a copied page or section gets nothing. Neither the repo JS nor the MCP (IX3 only, lists 0) showed this. Read from the published Webflow bundle `https://cdn.prod.website-files.com/64e4df4b5857407e7ec7bbe5/js/webflow.schunk.6fa77a91c807a896.js` (staging site, published 2026-12-07 10:20; parsed as text, 326 events, 44 action lists).
  - Primary: arrow `.fwd-button-arrow` `translateX(6px)` (400 ms ease, 100 ms delay, back with the same timing); gradient `.fwd-button-gradient` `translateY(2px)` (600 ms) and opacity 0 to .25 (1000 ms ease, 100 ms delay). Secondary: arrow only, same values.
  - Live homepage is page `69fb1ae176ab9a85177e5329` (not New Home DEV). Its "All case studies" buttons (next to "Work that sets the course.") are bound to Primary; the page's "Take the lead" button (`.fwd-button.fwd-fill.fwd-button-modal`) has no binding, so it has no hover effect today.
  - Outstanding Websites v2 (`6b096ad9fcfcf22109488fab`) and New Home DEV (`69eb9731418de199f8ad4b8c`) are copies: only `69eb9731…|16d900d1-…` (CTA "Let's talk") is bound on New Home DEV; the "Discover more" and "More work" buttons have no binding. Same cause for the reported symptom.
  - Added a `BUTTONS` section to `css/styles.css` (before `LENIS SCROLL`, about line 142): same values on `.fwd-button:not(.fwd-icon-only)` and `.fwd-landing-button`, hover-only inside `@media (hover: hover)`. The Webflow interactions were **not** removed (they end at the same values, inline styles win, so no double movement).
  - **Not converted (Webflow interactions only):** "Btn Social Hover" `a-9`/`a-10` (4 buttons on draft page Studio Nov 2026 `64f76c2c7b157227dd4d40c4`; arrow 6 px, gradient 6 px), "Btn Send Hover" `a-11` (contact page `64ff92c655ed77f0f2f98a37`, send gradient), and the same arrow/gradient interactions bound to non-button elements such as service rows on Services (`6a465032fd30baed73001d96`) and AI Strategy / Intelligent Experiences pages. These need their own selectors.
  - **Open:** push to `main` to deploy (css is loaded from `@latest` via the site head code); then test hover on the live homepage, /outstanding-websites-v2, New Home DEV, a CTA v2 button, and touch devices. Then unbind the button hover triggers in the Designer (keep the animations).
  - ⛔ **Unbinding the Webflow button hover interactions: blocked, must be done by hand in the Designer.** Requested 2026-12-07 (remove the bindings, keep the saved animations). No Webflow MCP tool can edit legacy (IX2) bindings: `data_interactions_tool` is IX3 only (returns 0), `designer_tool` and the element tools expose no interaction data, and `get_more_tools` (INTERACTIONS) returned no extra tool. Nothing was changed in Webflow.
  - Checklist of every binding (83 elements: 34 real buttons covered by the new CSS and safe to unbind, 5 NOT covered (Btn Social Hover x4 on draft Studio page, Btn Send Hover on Contact), 44 not found in the published HTML = drafts, deleted elements or components) is in the session scratchpad: `/tmp/claude-1000/s/694120529219/scratchpad/button-interactions-checklist.md` (may be cleared; regenerate from the bundle if needed). Also `a-25`/`a-26` "Btn Hover Primary IN/OUT 2" exist but are bound to nothing.
  - CTA, CTA v2, CTA v3 and CTA AboutPage bindings live inside the components: unbind once in the component definition, not per instance. Unbind one element first and confirm the animation stays in the saved animations list before doing the rest.
  - **Open:** the repo's custom cursor (`.fwd-hover-area` in `js/main.js:226-285`) is a separate JS hover effect and is unrelated to this.
  - Two scratch tools used to read the bundle live in the session scratchpad only (not in the repo).
- **Open:** `.fwd-button-hero` and `.fwd-button-modal` combos exist on many different parent chains (about 15 separate style entries), which is why they show no properties. Not verified how many elements rely on them for JS only.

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
