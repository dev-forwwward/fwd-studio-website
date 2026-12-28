// Blog page v2: nav hides on scroll down and shows on scroll up, and All articles
// (service filters, search and "Older articles").
// Does nothing on pages without [data-blog="articles"]. Styles: css/pages/blog-v2.css (loaded by the /blog-v2 page only).

export function blogV2Init() {
  const section = document.querySelector('[data-blog="articles"]');
  if (!section) return;

  // Already set up (e.g. the old copy of this code is still in the page's custom code in Webflow)
  const list = section.querySelector('[data-blog="list"]');
  if (list && list.hasAttribute("data-ready")) return;

  navHideOnScroll();
  allArticles(section);
}

/* Same movement as the "Show Nav" / "Hide Nav" interaction on the other pages.
   Remove this if that interaction is added to the page in the Designer. */
function navHideOnScroll() {
  const nav = document.querySelector(".fwd-navbar");
  if (!nav) return;

  let last = window.scrollY;
  const show = (on) => {
    nav.style.transform = on ? "translate3d(0, 0%, 0)" : "translate3d(0, -100%, 0)";
  };

  nav.style.transition = "transform 450ms ease";
  show(true);

  window.addEventListener(
    "scroll",
    () => {
      const y = Math.max(0, window.scrollY);
      if (y === last) return;
      show(y < last || y === 0 || nav.classList.contains("is-open"));
      last = y;
    },
    { passive: true }
  );
  nav.addEventListener("focusin", () => show(true));
}

/* All articles: service filters, search and "Older articles". */
function allArticles(section) {
  const LATEST = 2; // already shown in Latest articles
  const STEP = 9; // cards shown at first and added per click

  const get = (name) => section.querySelector('[data-blog="' + name + '"]');
  const list = get("list");
  const filters = get("filters");
  const search = get("search");
  const status = get("status");
  const empty = get("empty");
  const more = get("more");
  const clear = get("clear");
  if (!list || !filters) return;

  const clean = (text) =>
    (text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  const cards = Array.from(list.children).map((el) => {
    const tag = el.querySelector("[data-service]");
    const title = el.querySelector("h3");
    return {
      el: el,
      service: tag ? tag.getAttribute("data-service") : "",
      text: clean((title ? title.textContent : "") + " " + (tag ? tag.parentElement.textContent : "")),
    };
  });
  const pills = Array.from(filters.querySelectorAll("[data-service]"));
  const selected = new Set();
  let visible = STEP;

  function render() {
    const words = clean(search && search.value).split(/\s+/).filter(Boolean);
    const filtering = selected.size > 0 || words.length > 0;

    // Without filters the 2 latest are skipped. With filters every article counts.
    const matches = filtering
      ? cards.filter(
          (card) =>
            (!selected.size || selected.has(card.service)) &&
            words.every((word) => card.text.includes(word))
        )
      : cards.slice(LATEST);
    const shown = new Set(matches.slice(0, visible));

    cards.forEach((card) => {
      card.el.hidden = !shown.has(card);
    });
    pills.forEach((pill) => {
      const service = pill.getAttribute("data-service");
      const on = service === "all" ? !selected.size : selected.has(service);
      pill.classList.toggle("is-active", on);
      pill.setAttribute("aria-pressed", String(on));
    });

    if (more) more.hidden = matches.length <= visible;
    if (empty) empty.hidden = matches.length > 0;
    if (status) {
      const parts = [matches.length + (matches.length === 1 ? " article" : " articles")];
      pills.forEach((pill) => {
        if (selected.has(pill.getAttribute("data-service"))) parts.push(pill.textContent.trim());
      });
      if (words.length) parts.push("\u201C" + search.value.trim() + "\u201D");
      status.textContent = filtering ? parts.join(" \u00B7 ") : "";
    }

    list.setAttribute("data-ready", "");
    if (empty) empty.setAttribute("data-ready", "");
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    return matches;
  }

  function update() {
    visible = STEP;
    render();
  }

  // Phone: bring the tapped pill fully into view, once it has finished widening
  function centre(pill) {
    setTimeout(() => {
      const row = filters.getBoundingClientRect();
      const box = pill.getBoundingClientRect();
      filters.scrollBy({ left: box.left - row.left - (row.width - box.width) / 2, behavior: "smooth" });
    }, 300);
  }

  filters.addEventListener("click", (event) => {
    const pill = event.target.closest("[data-service]");
    if (!pill) return;
    const service = pill.getAttribute("data-service");
    if (service === "all") selected.clear();
    else if (!selected.delete(service)) selected.add(service);
    update();
    centre(pill);
  });

  if (search) search.addEventListener("input", update);

  if (clear) {
    clear.addEventListener("click", () => {
      selected.clear();
      if (search) search.value = "";
      update();
      pills[0].focus({ preventScroll: true });
    });
  }

  if (more) {
    more.addEventListener("click", (event) => {
      if (!event.target.closest("button")) return;
      const first = visible;
      visible += STEP;
      const next = render()[first];
      const link = next && next.el.querySelector("a");
      if (link) link.focus({ preventScroll: true });
    });
  }

  render();
}
