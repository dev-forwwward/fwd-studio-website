// Work page v2: Grid / List view, card reveals and hover.
// The filter and Load more are Finsweet Attributes, set up in Webflow as on /work.
// Does nothing on pages without the [data-work] elements. Styles: css/pages/work-v2.css (loaded by the /work-v2 page only).

// The rest of the site animates even when a visitor's device asks for reduced motion.
// Same here, for consistency: set to true to skip this page's animations for them.
const RESPECT_REDUCED_MOTION = false;

export function workV2Init() {
  var get = function (name) { return document.querySelector('[data-work="' + name + '"]'); };
  var list = get('list'), section = get('projects'), view = get('view'), preview = get('preview');
  if (!list || !section) return;

  var calm = { matches: RESPECT_REDUCED_MOTION && window.matchMedia('(prefers-reduced-motion: reduce)').matches };
  var tile = section.querySelector('.fwd-work-v2-cta');
  var cards = Array.from(list.children).concat(tile || []); // cards added by Load more just appear, as on /work
  var wide = window.matchMedia('(min-width: 992px)'); // List view is desktop only
  var wantsList = false;
  var isList = function () { return wantsList && wide.matches; };
  var viewButtons = view ? Array.from(view.querySelectorAll('[data-view]')) : [];
  var hover = rowPreview();
  var reveal = cardReveals();

  // Quick swap to Grid view
  function fadeIn(items) {
    if (calm.matches) return;
    items.forEach(function (item) {
      item.animate(
        [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 300, easing: 'ease-out' }
      );
    });
  }

  // List rows rise one after the other, like the site's .fwd-sequence
  function riseIn(rows) {
    if (calm.matches) return;
    rows.forEach(function (row, i) {
      row.animate(
        [{ opacity: 0, transform: 'translateY(20%)' }, { opacity: 1, transform: 'none' }],
        { duration: 600, delay: i * 50, easing: 'cubic-bezier(0.165, 0.84, 0.44, 1)', fill: 'backwards' }
      );
    });
  }

  // The list changed: show every card, and let scroll animations recalculate for the new page height
  function refresh() {
    hover.hide();
    reveal.finish();
    window.ScrollTrigger.refresh();
  }

  function setView() {
    var listing = isList();
    section.classList.toggle('is-list', listing);
    viewButtons.forEach(function (button) {
      var on = (button.getAttribute('data-view') === 'list') === listing;
      button.classList.toggle('is-active', on);
      button.setAttribute('aria-pressed', String(on));
    });
    refresh();
  }

  viewButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var next = button.getAttribute('data-view') === 'list';
      if (next === wantsList) return;
      wantsList = next;
      setView();
      (isList() ? riseIn : fadeIn)(Array.from(list.children));
    });
  });
  wide.addEventListener('change', function () { if (wantsList) setView(); });
  new MutationObserver(refresh).observe(list, { childList: true }); // Finsweet's filter and Load more

  // Card reveal on scroll: same wipe, timing and easing as the site's image reveals (reveals.js).
  // It lives here because cards come and go with the filter.
  function cardReveals() {
    var none = function () {};
    if (calm.matches || !window.IntersectionObserver) return { watch: none, finish: none };
    var waiting = new Set(), queue = [], ready = false;
    // The wipe follows the element's own rounded corners, so its moving edge is rounded too
    var clip = function (node, right) {
      var radius = getComputedStyle(node).borderRadius;
      return 'inset(0% ' + right + ' 0% 0%' + (radius ? ' round ' + radius : '') + ')';
    };
    var image = function (el) { return el.querySelector('.fwd-work-v2-card-media') || el; };
    var texts = function (el) {
      var link = el.querySelector('.fwd-work-v2-card-link');
      return link ? [link.lastElementChild, link.nextElementSibling].filter(Boolean) : [];
    };

    // Plays once the top of a card passes 70% of the screen (anything above counts too)
    var observer = new IntersectionObserver(function (entries) {
      entries.filter(function (entry) { return entry.isIntersecting; }).forEach(function (entry, i) {
        play(entry.target, i * 100);
      });
    }, { root: document, rootMargin: '100000px 0px -30% 0px' }); // root: document makes the margin work inside Webflow's Preview too

    function watch(items) {
      items.forEach(function (el) {
        waiting.add(el);
        el.revealed = false;
        image(el).style.clipPath = clip(image(el), '100%');
        texts(el).forEach(function (text) { text.style.opacity = '0'; });
        if (ready) observer.observe(el);
        else queue.push(el);
      });
    }

    function show(node, from, to, duration, delay) {
      node.style.clipPath = node.style.opacity = '';
      node.animate([from, to], { duration: duration, delay: delay, easing: 'cubic-bezier(0.165, 0.84, 0.44, 1)', fill: 'backwards' });
    }

    function play(el, delay) {
      observer.unobserve(el);
      if (!waiting.delete(el)) return;
      var img = el.querySelector('img');
      if (img) img.loading = 'eager';
      var start = function () {
        if (el.revealed) return; // finished meanwhile by a filter or view change
        el.revealed = true;
        var media = image(el);
        show(media, { clipPath: clip(media, '100%') }, { clipPath: clip(media, '0%') }, 1000, delay);
        texts(el).forEach(function (text, i) {
          show(text, { opacity: 0, transform: 'translateY(8%)' }, { opacity: 1, transform: 'none' }, 1500, delay + 200 + i * 100);
        });
      };
      if (!img || img.complete) return start();
      img.addEventListener('load', start, { once: true });
      img.addEventListener('error', start, { once: true });
      setTimeout(start, 1000); // never keep a card hidden for a slow image
    }

    // Filter, Load more or view change: show everything at once
    function finish() {
      cards.forEach(function (el) {
        waiting.delete(el);
        observer.unobserve(el);
        el.revealed = true;
        [image(el)].concat(texts(el)).forEach(function (node) {
          node.getAnimations().forEach(function (animation) { if (!(animation instanceof CSSTransition)) animation.cancel(); });
          node.style.clipPath = node.style.opacity = '';
        });
      });
    }

    // Start under the preloader fade, not before it
    setTimeout(function () {
      ready = true;
      queue.forEach(function (el) { if (waiting.has(el)) observer.observe(el); });
      queue = [];
    }, document.querySelector('.preloader') ? 600 : 0);
    return { watch: watch, finish: finish };
  }

  // List view hover: an image trails the cursor vertically, and each new
  // project slides over the last one, following the direction of travel
  function rowPreview() {
    if (!preview) return { hide: function () {} };
    var images = new Map(), current = null, pointerY = 0, moveTo = null;
    var time = function (seconds) { return calm.matches ? 0 : seconds; };

    function load(item) {
      var source = item.querySelector('.fwd-work-v2-card-img');
      if (!source || images.has(item)) return images.get(item);
      var image = new Image();
      image.alt = '';
      image.sizes = '384px';
      if (source.srcset) image.srcset = source.srcset;
      image.src = source.src;
      images.set(item, image);
      return image;
    }

    // Centred on the cursor, but always inside the section
    function target() {
      var home = preview.offsetParent.getBoundingClientRect(), area = section.getBoundingClientRect();
      var height = preview.offsetHeight;
      var y = Math.min(Math.max(pointerY - height / 2, area.top + 16), area.bottom - height - 16);
      return Math.round(y - home.top);
    }

    function follow() {
      if (!current) return;
      if (calm.matches) window.gsap.set(preview, { y: target() });
      else moveTo(target());
    }

    function show(item) {
      var image = load(item), gsap = window.gsap;
      if (!image || !gsap || !gsap.quickTo || item === current) return;
      var rows = Array.from(list.children);
      var down = !current || rows.indexOf(item) > rows.indexOf(current);
      moveTo = moveTo || gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' });
      if (!current) { // first row: start at the cursor, no travel
        preview.replaceChildren();
        moveTo(target(), target());
        gsap.to(preview, { autoAlpha: 1, duration: time(0.4), overwrite: 'auto' });
      }
      current = item;
      preview.append(image);
      gsap.fromTo(image, { yPercent: down ? -100 : 100 }, {
        yPercent: 0, duration: time(0.6), ease: 'power3.out', overwrite: true,
        onComplete: function () { // drop the images now covered
          while (image.parentNode === preview && preview.firstChild !== image) preview.firstChild.remove();
        }
      });
    }

    function hide() {
      if (!current) return;
      current = null;
      window.gsap.to(preview, { autoAlpha: 0, duration: time(0.2), overwrite: 'auto' });
    }

    list.addEventListener('pointerover', function (event) {
      var item = event.target.closest('.fwd-work-v2-item');
      if (event.pointerType !== 'mouse' || !item || !isList()) return;
      pointerY = event.clientY;
      show(item);
    });
    list.addEventListener('pointermove', function (event) { pointerY = event.clientY; follow(); });
    list.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', follow, { passive: true });
    return { hide: hide };
  }

  reveal.watch(Array.from(document.querySelectorAll('.fwd-work-v2-item.is-featured')).concat(cards));
}
