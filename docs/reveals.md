# Reveals and scroll animations

How the site's scroll/load animations work, how to use them from Webflow, and how to add or change one.

> **Status: DRAFT (2026-12-18).** Written by reading `js/reveals.js`, `js/services.js`, `js/article_reveals.js`, `js/parallax.js`, `js/script-loader.js`, the top of `js/main.js` and the matching parts of `css/styles.css`. The Webflow Designer side (actual markup, which page uses what) was **not** checked. Items marked **(?)** are unconfirmed: confirm or correct them, then remove the mark.

## 1. How it fits together

- `js/script-loader.js` calls `mainInit()` first, then the other modules, including `revealsInit()`, `servicesInit()`, `articleReveal()` and `parallaxInit()`. Every module runs on every page and guards itself by checking for its own elements. There is no per-page routing.
- `mainInit()` (`js/main.js`) registers ScrollTrigger, sets `gsap.config({ nullTargetWarn: false, autoSleep: 60 })`, starts Lenis (`window.lenis`), resets scroll to the top (unless the URL has an anchor), and fades out `.preloader` (`delay .3, duration .5`, `overflow-hidden` on `<body>` meanwhile). Nothing in the code ties the reveals to the end of the preloader: reveals use their own fixed delays.
- GSAP, ScrollTrigger, Lenis, SplitType, imagesLoaded and (for one reveal) MotionPathPlugin are **globals** loaded by Webflow. Never `import` them.
- Everything in `revealsInit()` runs inside `document.fonts.ready.then(...)`. This is required: SplitType measures lines, which depends on the final font.
- Images: `revealsInit()` builds a `preloadImages` promise (`imagesLoaded` on every `<img>` present at init). Reveals that depend on image size are created inside `preloadImages.then(...)` / `Promise.all([preloadImages]).then(...)`, then `ScrollTrigger.refresh()` is called. Images added to the DOM later are not covered.
- `services.js` also waits on `document.fonts.ready`. `parallax.js` refreshes ScrollTrigger on `window.load`. `article_reveals.js` runs immediately.
- `js/p5_*.js` are not part of this. They are global p5 sketches loaded per Webflow page.

## 2. How reveals are applied (the common pattern)

Almost every reveal is: **one GSAP timeline per element, one ScrollTrigger on it, `.from()` / `.fromTo()` for the effect.** No shared helper: each block is copy-paste with small differences.

```js
gsap.timeline({
    scrollTrigger: { trigger: el, start: "top bottom", toggleActions: "play none play none" }
}).from(el, { opacity: 0, y: "100%", duration: 0.4, ease: "power3.out", delay: 0.1 });
```

- `toggleActions: "play none play none"` means it plays when scrolled into view and again when scrolled back into view going up (`onEnterBack`), and never reverses. Some use `"play none none none"` (plays once).
- `scrollTrigger` options must live **inside** `scrollTrigger: {}`. Put `trigger`/`start`/`toggleActions` directly on the timeline and they are silently ignored (the bar loader had exactly this bug).
- Text is split once, globally, at the top of `revealsInit()` (SplitType), and the reveals animate the generated `.word` / `.line` elements.

## 3. Text reveals (class-driven: add the class in Webflow)

Split at init (SplitType): `.fwd-h1, .heading-style-h1_custom` (words, lines); `.fwd-h2, .heading-style-h2_custom` (words, lines); `.h2` (words); `.fwd-h3/.fwd-h4/.fwd-h5` and the `heading-style-h3/4/5_custom` classes (lines); `.fwd-overline, .fwd-overline-v2` (lines).

| Selector | Animates | Trigger start | Notes |
|---|---|---|---|
| `.fwd-overline` | the element: fade + y 80% | `top bottom` | `.fwd-overline-v2` is split but has no reveal here **(?)**. `.fwd-overline-nav` (mobile menu "Get in touch") is excluded: the whole `.fwd-navbar-mobile` fades in on open from `js/navigation.js` |
| `.fwd-h1:not(.fwd-hero-header)`, `.heading-style-h1_custom` | `.word`: fade + y 80% | `top bottom` | `.fwd-hero-header` is split but not animated here; probably animated elsewhere (hero-showreel?) **(?)** |
| `.fwd-h2`, `.heading-style-h2_custom` | `.line` then `.word` together | `top bottom` | plays once |
| `.fwd-h3`, `.fwd-h4` (+ `_custom`) | `.line`: fade + y 150% | `bottom bottom` | plays once |
| `h5` | not animated | – | reveal is commented out ("only used in Works page") |
| `.h2` | split only, reveal commented out | – | |
| `.fwd-text` | the element, then its `p, div` children | `top bottom` | nested `p/div` also animate, so don't nest `.fwd-text` blocks |
| `.fwd-fade-in` | element fade + y 100%; add `no-y-up` to skip the y move | `top bottom` | does not include children |
| `[fwd-blur-reveal]` (custom attribute, not a class) | the element: fade + scale from 0.05, 1.6s `power3.out`, plays once | `top bottom` | for the blurred background shapes (`.fwd-*-glow`, `.*bloom*`). Opacity ends on the element's CSS opacity (`from`, not `fromTo`). Scales from the centre, and it also writes `transform`, so don't put it on an element that another GSAP tween moves (e.g. `.gradient_bloom` is moved by `main.js`) or that carries a trigger class (`.fwd-fade-in`, `.fwd-sequence-el` inside a `.fwd-sequence`) |
| `[fwd-fade-in-instant]` (custom attribute, not a class) | the element: opacity only, 1s `power2.out`, 0.5s delay (clears the preloader fade) | page load, **no ScrollTrigger** | all matching elements fade together. Opacity ends on the element's CSS opacity. Content that starts visible flashes before the fade unless it is hidden by CSS; if needed set `opacity: 0` on the element in Webflow. Same one-reveal-per-element rule applies |
| `.fwd-line-divider` | width 0→100%, origin left | `top bottom` | |
| `.fwd-line-vertical` | height 0→100%, origin top | `bottom 85%` | |
| `.fwd-button-reveal` | fade + y 20% | `bottom 80%` | |
| `.fwd-sequence` + children `.fwd-sequence-el` | children stagger 0.1, inner `div, p, a:not(.fwd-button-reveal)` follow | `top bottom` | `.fwd-sequence-fast` is the same with a much smaller inner stagger (0.015) |
| `.fwd-tab-sequence` + `.fwd-tab-sequence-bg` + `.fwd-tab-sequence-el` | bg width 0→100%, then els | `top bottom` | |

Article rich text (`js/article_reveals.js`, runs on `.fwd-article-content-section .w-richtext`): headings (h1–h5, split but animated as a whole), `p`, and images. For images it adds `.fwd-image-wrapper` to the image's parent and uses the image-wrapper effect below.

## 4. Image reveals

- **`.fwd-image-wrapper`** (CSS: `visibility: hidden` in `css/styles.css` ~line 608): on scroll (`top 70%`), JS sets `autoAlpha: 1`, slides the wrapper in from the left (xPercent −100) and the inner `img` / `.fwd-video-container` in from the right. This is the "mask wipe" effect. Excludes `figure.w-richtext-figure-type-image > .fwd-image-wrapper` (article script handles those).
- **`.fwd-image-wrapper-auto`**: same effect, plays on page load, no ScrollTrigger. Whether CSS hides it initially is **(?)**.
- Homepage featured work: `.fwd-section-selected-work` triggers (`top 45%`) the same wipe on `.fwd-collection-grid-image-wrapper` and `.fwd-collection-grid-item-image`, then fades in `.fwd-collection-grid-title-wrapper`.
- Work page (`.fwd-work-hero` plus the grid wrappers): same wipe, timed on page load (`delay: 1`), not scroll.
- **Work page v2 cards** (`/work-v2`, `cardReveals()` in `js/work-v2.js`, not `reveals.js`): covers featured cards (`.fwd-work-v2-item.is-featured`), the project cards in `[data-work="list"]` and the "Your project?" tile (`.fwd-work-v2-cta`).
  - **Effect:** `.fwd-work-v2-card-media` (or the tile itself) wipes open left to right with `clip-path` (1s), using the element's own `border-radius` so the moving edge is rounded too; then the last child of `.fwd-work-v2-card-link` and the element after the link fade in with y 8% (1.5s, 0.2s later, 0.1s apart).
  - **Trigger:** once, when the top of the card passes 70% of the screen. Uses IntersectionObserver and the Web Animations API, not GSAP / ScrollTrigger, because cards come and go with the filter. Starts 0.6s after init if there is a `.preloader`, and waits up to 1s for the card image.
  - **Filter, Load more (both Finsweet, set up in Webflow) or Grid / List change:** pending reveals finish at once. Grid / List then plays a short fade (0.3s), or a staggered rise for List rows (0.6s, 0.05s apart). Cards added by Load more just appear, with no reveal, as on `/work`.
  - **Conflicts:** don't put a trigger class (section 6) on, inside or around these cards. The page title is separate: it uses the normal `.fwd-h1` reveal.

## 5. Page/section-specific reveals (selector-guarded)

- **Counter / stats** (`.fwd-stats-collection`, items `.fwd-stats-collection-item`, number in `.fwd-landing-success-stories-header`): the number is wrapped in one `<span data-value="5000">` and tweened 0 → value (2s, 0.25s stagger), formatted with commas, then `.fwd-landing-text` fades in. Gotchas: GSAP reads `"5,000"` as 5 (so tween a plain number, not `textContent`); one span per number because CSS styles `.fwd-landing-success-stories-header span` (transparent text fill, `3ch` width on item 2). The numbers come from the **Stats** CMS collection (field `value`, e.g. `5,000+`). `countUp` / `swapNodes` below it are dead code.
- **Landing hero** (`.fwd-landing-hero`, desktop ≥ 991 only): scrubbed vertical parallax on `.fwd-landing-hero-img-container:nth-child(1..5) img`. Depends on child order.
- **Text scroll highlight** (`.fwd-text-scroll-highlight-container`; targets `.fwd-beyond-section .fwd-h1-style` and `.fwd-text-scroll-highlight`): toggles `.highlight-text` while the element is within `top 50%` – `bottom 50%`.
- **People-first AI section** (`.section-ppl-1st-ai`, trigger `.section_layout484`): scrubbed `yPercent` on `.hand-left`, `.hand-right`, `.bg_radial`.
- **Outstanding Websites hero** (`.fwd-landing-hero-corporate`, marked "temporary" in code): stairs, star on an SVG path (`#stairs-path`, needs MotionPathPlugin), uses a fixed `startDelay` of 2.5s (so it appears after the preloader). Only plays the stairs if `.fwd-stairs-container-holder` has `.fwd-animate`. Also `.fwd-stairs-section-top/bottom` with `.stairs-discovery` height reveals.
- **Single bar loader** (`[load-bar-section]` containing `[load-bar-el]`): bar fades in, then width 0→100% over 4s, triggered at `top 45%`. Built after images load.
- **Multi-bar timeline** (`[multi-bar-load-timeline]` with `[bar-load-container]` phases): JS only adds `.active` once when the section reaches `top 45%`. The looping bars/phases are **CSS** (`css/styles.css`, "MKT PAGE - BAR LOADER TIMELINE"). Hover pauses it after 150ms via `.is-paused` on the section and `.is-hovered` on the phase (touch ignored).
- **Parallax** (`js/parallax.js`): `[parallax-container]` with `[parallax-item]` children; scrubbed `y` from container `top top` to `bottom top`; travel is `-item.offsetHeight * innerHeight * 0.002` (0.005 under 480px).
- **Services page** (`js/services.js`): hero intro + scrubbed hero-out (`.fwd-services-section-hero`, `.services_*` classes); listing (`.services-list-item-fixed-content-container`) with a scrubbed per-item title (SplitType chars with blur) that toggles `.active` on the fixed content. Desktop (> 991) and tablet/mobile are separate code paths. **It hard-codes 3 items** (`i != 2`, `i < 2`, `i != 0`): adding or removing a service breaks it.

## 6. Conflicts: one element, one reveal (HARD RULE)

**Every element must be driven by at most one reveal, directly or indirectly. Two reveals must never touch the same element.** Each reveal is its own GSAP timeline and they know nothing about each other: they set conflicting start states, add their delays on top of each other, and overwrite each other's tweens, so the result looks visibly broken (jumps, double fades, wrong delays, elements stuck at a start state).

**What counts as a "reveal trigger".** Not only the obvious animation classes. In this codebase all of these start an animation on the element that has them:
- the heading classes: `.fwd-h1`–`.fwd-h5` and `.heading-style-h1_custom`–`h5_custom` (they are split by SplitType and revealed automatically), plus `.fwd-overline` and `.fwd-overline-v2`, `.h2`;
- `.fwd-text`, `.fwd-fade-in`, `.fwd-line-divider`, `.fwd-line-vertical`, `.fwd-button-reveal`;
- `.fwd-sequence` / `.fwd-sequence-fast` (+ `.fwd-sequence-el`), `.fwd-tab-sequence` (+ `-bg`, `-el`);
- `.fwd-image-wrapper`, `.fwd-image-wrapper-auto`;
- the Work page v2 cards and tile (`.fwd-work-v2-item`, `.fwd-work-v2-cta`, section 4);
- the attribute/section reveals in section 5 (`[parallax-item]`, `[load-bar-section]`, `[multi-bar-load-timeline]`, stats, services, and so on).

**The ways it goes wrong:**
1. **Combo classes on one element**, e.g. `.heading-style-h2_custom.fwd-sequence-el` (heading reveal on the lines/words + sequence reveal on the element and its children). Never put two trigger classes on one element.
2. **Nesting a trigger inside another trigger's container**, e.g. a heading or `.fwd-text` inside `.fwd-sequence-el`, `.fwd-fade-in` inside `.fwd-sequence`, `.fwd-button-reveal` inside `.fwd-text`.
3. **Indirect hits through descendant selectors** (the easy one to miss, nothing looks wrong in the Designer). Some reveals animate all descendants of a type:
   - `.fwd-sequence` / `.fwd-sequence-fast` also animate `.fwd-sequence-el div, p, a:not(.fwd-button-reveal)`;
   - `.fwd-text` also animates its `p, div`;
   - `.fwd-tab-sequence` animates every `.fwd-tab-sequence-bg` / `-el` inside;
   - `.fwd-image-wrapper` animates its `img`, `.fwd-video-container`.

   SplitType wraps text in generated `.line` / `.word` elements, which are `<div>`s (checked on the live site), so a heading inside `.fwd-sequence-el` or `.fwd-text` has its lines and words animated by both the heading reveal and the container reveal. Likewise a `.fwd-line-divider` (a `div`) inside a sequence element is animated by both.

**Consequences for how reveals are built:**
- In Webflow: one trigger per element, and don't nest triggers. Wrap with a plain, unclassed element if you need to group things.
- **As the code stands, a heading inside `.fwd-sequence-el` or `.fwd-text` conflicts** through rule 3. I have not tested how it looks. If this layout is needed, fix it in the JS selectors (exclude trigger elements, e.g. with `:not(...)` or by skipping elements that have another trigger class or sit inside another reveal), don't work around it in Webflow, and document the exclusion here.
- When writing a new reveal: before choosing selectors, list every existing reveal whose selector could match the same element or one of its descendants (including generated `.line`/`.word`/`div`/`p`/`img` matches), and make the new selector exclude them, or exclude the new one from theirs. A new reveal that only works when nothing else is on the page is not done.
- Reviewing existing work: look for elements with two trigger classes, and for trigger elements inside another trigger's container.

### Known conflicts (live scan, 2026-12-18)

Scanned the server-rendered HTML of 59 live pages (all public static pages, 14 blog posts, 2 legal pages; `/misc/*` is password-protected and was not scanned). Modelled the `reveals.js` and `article_reveals.js` class-driven reveals as the JS selects them. Found **2 conflicts**:

1. **`h4.fwd-overline.fwd-landing-studio-position.fwd-h4`** ("Head of Design", the co-founder card in the contact modal): carries both the overline reveal (animates the element, fade + y 80%) and the h4 reveal (animates its `.line`s, fade + y 150%), and SplitType splits it twice. Present on **58 of 59 pages** because the modal is on every page. Fix: drop one of the two classes in the Webflow modal component, or give it one text class only.
2. **`div.fwd-overline.fwd-sequence-el.margin-0`** ("SERVICES /", inside `.fwd-sequence`): overline reveal and sequence reveal both animate the element (opacity and y), and the sequence also animates its generated lines. On `/services/ai-strategy`, `/services/brand-systems` and `/services/intelligent-experiences`. Fix: remove `.fwd-overline` (keep `.fwd-sequence-el`) or move it out of the sequence.

Dormant, not a conflict today: on `/outstanding-websites`, `.fwd-discovery-container.fwd-sequence-el` has an `h2.fwd-h2`, three `p.fwd-sequence-el` and an `a.fwd-sequence-el` inside it, but it has **no `.fwd-sequence` ancestor**, and the sequence reveal only looks for `.fwd-sequence-el` inside a `.fwd-sequence` root. So the sequence never animates them. If someone wraps that block in `.fwd-sequence` it will become a nested conflict.

Scan limits: only class-driven reveals (not parallax, bar loaders, stats, services, landing/hero and other attribute/page-specific ones); static HTML only (not classes added by JS, or CMS content loaded later); not tested visually.

## 7. Gotchas

- **Order matters.** Fonts first (SplitType), then images (size-dependent reveals), then `ScrollTrigger.refresh()`. A reveal created before images load can have a wrong trigger position and fire before the user scrolls to it (see the bar loader comments).
- **GSAP `textContent` tweens** parse numbers with `parseFloat`: commas, `+`, `%` truncate. Tween a plain number and format yourself.
- **Initial state:** `.from()` reveals rely on GSAP setting the start state at creation; apart from `.fwd-image-wrapper` (CSS hidden) I did not see CSS hiding the elements before JS runs **(?)**.
- **Stagger with a single target** does nothing; the `stagger` options on single-element reveals are leftovers.
- **Selector coupling:** several reveals use `:nth-child` or fixed indexes (landing hero images, stats item styling in CSS, services listing). Reordering in Webflow can silently break them.
- **Lenis:** scrollable overlays need `data-lenis-prevent` (see `js/main.js`). `window.lenis` is available to other modules.
- **Breakpoints** are hard-coded `window.innerWidth` checks: 991, 767/769, 479/480. They are evaluated once at init, not on resize.
- **Dead/commented code** in `reveals.js`: `.h2`, h5, `buttonsGroup`, `iconsBtns`, `headings_reveal`, the `countUp` / `swapNodes` counter, and the commented clone code in the stats block. Leave it unless asked.

## 8. How to add or change a reveal

1. **Check if a class already does it** (section 3/4). Prefer adding the existing class in Webflow over new JS.
1b. **Check for conflicts** (section 6): no element may end up with two reveals, directly, nested, or through descendant selectors.
2. **New JS:** add a block in `revealsInit()` (inside the `document.fonts.ready` callback; inside the `preloadImages` callback if it depends on image size). Guard it with a selector check. Copy the nearest existing reveal and keep the `scrollTrigger: {}` structure.
3. **Own file instead:** only for a distinct feature (like `services.js`): export `xxxInit()`, import and call it in `js/script-loader.js`.
4. If the effect needs a start state, set it in `css/styles.css` or via `gsap.set`, and call `ScrollTrigger.refresh()` after layout changes.
5. **Test:** serve with Live Server, point the Webflow staging site's loader at it (see `CLAUDE.md`). Check desktop, tablet, mobile and a reload with the page already scrolled.
6. Pushing to `main` deploys to production: don't push until the user has checked.
7. Update this doc.

## 9. Open questions (for the project owner)

- Are there existing pages where trigger classes are combined or nested today? (Can be audited from the live HTML or the Webflow project.)
- If a heading inside a sequence/text block is a layout you want, should the JS selectors be changed to exclude it?
- Which pages use which reveals? (Not derivable from the code.)
- Which reveals are deprecated or "do not copy"?
- Is `.fwd-hero-header` animated by `hero-showreel.js`? Is `.fwd-overline-v2` meant to have a reveal?
- Should hero-level reveals wait for the preloader to finish instead of using fixed delays?
- Webflow-side structure for each attribute-driven reveal (`parallax-*`, `load-bar-*`, `multi-bar-*`): worth a short checklist per reveal (required child elements, required classes).
