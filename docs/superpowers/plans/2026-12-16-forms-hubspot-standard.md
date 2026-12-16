# Standardized site forms → HubSpot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every live lead form on the Forwwward Webflow site creates a HubSpot contact, deal and note, the way the Marketing LP form does today, using one standard set of field names.

**Architecture:** Webflow site webhook → Make hook 4584112 → scenario 10074215 "FWD | Webflow Forms → HubSpot" (one scenario, one mapping). Make is changed first to accept both old and new field names, so the live LP keeps working and the other forms start arriving immediately. Then `js/form.js` fills the hidden fields inside each form, then the Webflow forms are renamed to the standard, then the old-name fallbacks are removed.

**Tech Stack:** Make (MCP tools `scenario_get`, `scenario_module_get`, `scenario_patch`; load `make-scenario-building` skill before editing), Webflow (Designer via MCP bridge app, or the user by hand), jQuery + ES module in `js/form.js`, HubSpot portal 149667644.

**Spec:** `handoff.md`, entry "2026-12-16", section "All site forms → HubSpot (standardized fields)".

## Global Constraints

- The live Marketing LP flow (form "Marketing Landing Page") must keep working at every step. Never leave scenario 10074215 inactive or with a broken mapping.
- Standard field names: `yourname`, `youremail`, `Message`, optional `yourcompanyname`, hidden `source-page`, `navigation-journey`. LP keeps `formname` and `formID`.
- In scope: "Forwwward Website - Form Nav Modal", "Forwwward Website - Form Contact Page", "Forwwward Website - Form UX/UI Page 2", "Forwwward Website - Form UX/UI Page Modal", "Forwwward Website - Form Webflow Page Modal", "Webflow page form", plus "Marketing Landing Page" (unchanged in Webflow).
- Out of scope (not live): "Email Form" on Contact, "Marketing page form modal", "Branding Page Form", "Services - v1" form.
- No test submission without the user's OK. Test emails must be real-format (e.g. `test+<form>@forwwward.studio`); HubSpot rejects fake TLDs and the contact step's Skip handler hides it.
- Push to `main` = production deploy. JS goes through a PR; merge only when the user says.
- The CRM POST step (module 4) stays paused; don't touch its filter.

## Review Focus

- Pages with two forms (LP modal + bottom, UX/UI page form + modal, Contact page form + nav modal): each submitted form must carry its own page/journey values, not only the first form on the page.
- Nav modal with an empty message: still creates contact + deal (message optional); deal description just has no message line.
- Submission between Make change and Webflow publish (old names): must map exactly as after (Task 1 fallbacks).
- Form without `youremail` (blog/work Filter Form, Style Guide demos): must not run the HubSpot steps.
- Invalid email: dropped silently by module 6 (known, accepted). Don't use one as a test.

---

### Task 1: Make: one mapping for all forms, old and new names (live-safe)

**Files:** none in repo. Make scenario 10074215, modules 2 (contact), 3 (deal), 7 (note).

**Interfaces:**
- Produces: scenario accepting any form with `1.data.youremail`; message read from `Message`, else `message`, else `Field`.

- [ ] **Step 1: Back up.** `scenario_get` 10074215 and `scenario_module_get` [2,3,4,7]; save the output to the scratchpad and note the current scenario version (Make version history is the rollback).
- [ ] **Step 2: Change module 2's filter** "Lead form with email" to a single condition: `{{1.data.youremail}}` exists. Rename it "Lead form (has youremail)". This drops the dead "Contact Form" branch.
- [ ] **Step 3: Message mapping.** Wherever `ifempty(1.data.Message; 1.data.message)` appears (module 2 `message`, module 3 `description`, module 7 `hs_note_body`), replace with `ifempty(ifempty(1.data.Message; 1.data.message); 1.data.Field)`. Leave every other field unchanged.
- [ ] **Step 4: Verify config.** `scenario_get` shows status active, 0 incomplete executions, connection 14708894 `ok`; `scenario_module_get` [2,3,7] shows the new filter and the 3 replaced expressions, and LP fields (`yourcompanyname`, `formname`, `source-page`, `navigation-journey`, `consent`) untouched.
- [ ] **Step 5: Live test, LP (ask user first).** One submission on the staging LP with `test+lp@forwwward.studio`. Expected: Make run SUCCESS with > 2 operations; HubSpot contact, deal, note with the same values as before the change.
- [ ] **Step 6: Live test, nav modal (ask user first).** One submission from the nav modal on staging with `test+navmodal@forwwward.studio` and a message. Expected: contact + deal + note; message from `Field` appears in deal description and note.
- [ ] **Step 7: Clean up.** Delete the test contacts/deals in HubSpot (user OK). Update `handoff.md`.

### Task 2: `js/form.js`: fill hidden fields per form

**Files:**
- Modify: `js/form.js:86-119` (the "Form fields" block)
- Test: scratchpad harness (`formfields/index.html` + Playwright), not committed

**Interfaces:**
- Consumes: none from Task 1.
- Produces: on page load and on every form `submit`, each `form` that contains `[name="source-page"]` / `[name="navigation-journey"]` gets them filled; works with or without the `#source-page` ids.

- [ ] **Step 1: Write the harness.** A static page with jQuery + jquery.validate (same CDN versions as Webflow), the module, and two forms each containing `input[name="source-page"]` and `input[name="navigation-journey"]` (one with ids, one without). Playwright asserts: after `submit` on form B, both its fields equal `location.pathname` (journey falls back to the path when no stored journey); with `sessionStorage.fwd_nav_journey = '["/a","/b"]'` the journey field is `"/a → /b"`.
- [ ] **Step 2: Run it against current `form.js`.** Expected: FAIL for the second form (only `#source-page` first match is filled).
- [ ] **Step 3: Implement.** Replace the `querySelector('#source-page')` / `#navigation-journey` lookups with `fillFormFields(form: HTMLFormElement): void`, which fills `[name="source-page"]` and `[name="navigation-journey"]` inside `form` (same value logic as today's `setFormFields`). Call it for every `form` on load, in a capture-phase `submit` listener on `document` (so it runs before Webflow serializes), and keep the existing `.fwd-button-modal` / send-button click hooks calling it for all forms.
- [ ] **Step 4: Run the harness.** Expected: PASS for both forms and the journey case.
- [ ] **Step 5: Commit** on `feature/forms-hubspot-standard`: `git add js/form.js docs/superpowers/plans/2026-12-16-forms-hubspot-standard.md handoff.md` and commit "Fill form source/journey fields per form". Open PR to `main`; merge only on user OK. After merge, check the jsDelivr purge workflow ran and the live `form.js` has the change.

### Task 3: Webflow: rename fields and forms, add hidden fields

**Files:** none in repo. Webflow dev site `64e4df4b5857407e7ec7bbe5` (Designer). Done by the user, or by Claude through the Webflow MCP bridge app (user launches it).

**Interfaces:**
- Consumes: Task 1 (Make accepts both names), Task 2 merged (hidden fields found by name).
- Produces: all in-scope forms send `yourname`, `youremail`, `Message`, `source-page`, `navigation-journey`.

- [ ] **Step 1: Inspect** how the nav modal component hides `source-page` / `navigation-journey` (class or style); reuse the same for new fields.
- [ ] **Step 2: Nav modal component and Contact page form:** rename field `Field` → `Message`. Rename forms to "Nav modal" and "Contact page".
- [ ] **Step 3: UX/UI page form, UX/UI modal, Webflow page form, Webflow modal:** add hidden text fields named `source-page` and `navigation-journey` (no ids needed after Task 2). Rename forms to "UX/UI page", "UX/UI modal", "Webflow page", "Webflow modal".
- [ ] **Step 4: Verify** with `list_forms` (Webflow MCP): the 6 forms have exactly the standard field names and new display names. Then the user publishes the site.
- [ ] **Step 5: Live test (ask user first)** one submission each from Nav modal, Contact page, UX/UI page, Webflow modal, with `test+<form>@forwwward.studio`. Expected per run: contact + deal + note; note shows the new form name and a non-empty Page line; deal name `<email> — <form name> — <date>`. Delete test records after (user OK).

### Task 4: Make: drop the old-name fallbacks

**Files:** none in repo. Scenario 10074215, modules 2, 3, 7.

- [ ] **Step 1: Confirm** no submissions with `Field` since the Task 3 publish (Webflow `list_site_form_submissions`, newest 25).
- [ ] **Step 2: Simplify** `ifempty(ifempty(1.data.Message; 1.data.message); 1.data.Field)` → `1.data.Message`, `ifempty(1.data.youremail; 1.data.email)` → `1.data.youremail`, `ifempty(1.data.yourcompanyname; 1.data.company)` → `1.data.yourcompanyname`, in modules 2, 3, 7.
- [ ] **Step 3: Verify** with `scenario_module_get`, then one LP test submission (ask user first) and delete the test records.
- [ ] **Step 4: Update `handoff.md`** (all tasks ✅, open items).
