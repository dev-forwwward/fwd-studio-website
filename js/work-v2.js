// Work page v2: service filter, Grid / List view, Load more, card reveals and hover.
// Does nothing on pages without the [data-work] elements. Styles: css/pages/work-v2.css (loaded by the /work-v2 page only).

const PAGE = 9; // projects shown before "Load more projects"
// The rest of the site animates even when a visitor's device asks for reduced motion.
// Same here, for consistency: set to true to skip this page's animations for them.
const RESPECT_REDUCED_MOTION = false;

export function workV2Init() {
  var get = function (name) { return document.querySelector('[data-work="' + name + '"]'); };
  var chipsRow = get('filters'), list = get('list'),
      section = get('projects'), more = get('more'), status = get('status'),
      view = get('view'), preview = get('preview');
  if (!chipsRow || !list || !section || !more || list.hasAttribute('data-ready')) return;

  var calm = { matches: RESPECT_REDUCED_MOTION && window.matchMedia('(prefers-reduced-motion: reduce)').matches };
  var clean = function (text) { return (text || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
  var key = function (chip) { return clean(chip.getAttribute('data-service')); };
  var chips = Array.from(chipsRow.querySelectorAll('[data-service]'));
  var projects = Array.from(list.children); // featured projects live in their own section
  var tile = section.querySelector('.fwd-work-v2-cta');
  var active = [], shown = PAGE;
  var wide = window.matchMedia('(min-width: 992px)'); // List view is desktop only
  var wantsList = false;
  var isList = function () { return wantsList && wide.matches; };
  var viewButtons = view ? Array.from(view.querySelectorAll('[data-view]')) : [];
  var hover = rowPreview();
  var reveal = cardReveals();
  var checkBubble = enterBubble();

  // With several chips on, a project shows if it has ANY of them
  function results() {
    if (!active.length) return projects;
    return projects.filter(function (item) {
      return Array.from(item.querySelectorAll('.fwd-work-v2-tag')).some(function (tag) {
        return active.indexOf(clean(tag.textContent)) > -1;
      });
    });
  }

  // Quick swap after a filter or view change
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

  function render() {
    var items = results(), filtering = active.length > 0, listing = isList();
    hover.hide();
    var next = items.slice(0, shown), now = Array.from(list.children);
    // Load more only appends, so the page stays where the visitor was reading
    if (now.every(function (item, i) { return item === next[i]; })) list.append.apply(list, next.slice(now.length));
    else list.replaceChildren.apply(list, next);
    list.setAttribute('data-ready', '');
    more.hidden = items.length <= shown;
    section.classList.toggle('is-filtered', filtering);
    section.classList.toggle('is-list', listing);
    viewButtons.forEach(function (button) {
      var on = (button.getAttribute('data-view') === 'list') === listing;
      button.classList.toggle('is-active', on);
      button.setAttribute('aria-pressed', String(on));
    });
    if (listing) hover.load(items.slice(0, shown));
    chips.forEach(function (chip) {
      var on = key(chip) === 'all' ? !filtering : active.indexOf(key(chip)) > -1;
      chip.classList.toggle('is-active', on);
      chip.setAttribute('aria-pressed', String(on));
    });
    // Page height changed: let scroll animations recalculate
    if (window.ScrollTrigger && window.ScrollTrigger.refresh) window.ScrollTrigger.refresh();
    else window.dispatchEvent(new Event('resize'));
    checkBubble();
    return items.length;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var service = key(chip), at = active.indexOf(service);
      if (service === 'all') active = [];
      else if (at > -1) active.splice(at, 1); // the cross: take this filter out
      else active.push(service);
      shown = PAGE;
      var total = render();
      reveal.finish();
      fadeIn(Array.from(list.children));
      if (status) status.textContent = total + (total === 1 ? ' project' : ' projects');
      chip.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  });

  more.addEventListener('click', function (event) {
    if (!event.target.closest('button')) return;
    var first = shown;
    shown += PAGE;
    render();
    var added = Array.from(list.children).slice(first);
    if (isList()) riseIn(added);
    else reveal.watch(added);
    var link = added[0] && added[0].querySelector('a');
    if (link) link.focus({ preventScroll: true });
  });

  viewButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var next = button.getAttribute('data-view') === 'list';
      if (next === wantsList) return;
      wantsList = next;
      shown = PAGE;
      render();
      reveal.finish();
      (isList() ? riseIn : fadeIn)(Array.from(list.children));
    });
  });
  wide.addEventListener('change', function () { if (wantsList) { render(); reveal.finish(); } });

  // Card reveal on scroll: same wipe, timing and easing as the site's image reveals (reveals.js).
  // It lives here because cards come and go with the filter and Load more.
  function cardReveals() {
    var none = function () {};
    if (calm.matches || !window.IntersectionObserver) return { watch: none, finish: none };
    var waiting = new Set(), queue = [], ready = false;
    var CLOSED = 'inset(0% 100% 0% 0%)', OPEN = 'inset(0% 0% 0% 0%)';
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
        image(el).style.clipPath = CLOSED;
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
        checkBubble();
        show(image(el), { clipPath: CLOSED }, { clipPath: OPEN }, 1000, delay);
        texts(el).forEach(function (text, i) {
          show(text, { opacity: 0, transform: 'translateY(8%)' }, { opacity: 1, transform: 'none' }, 1500, delay + 200 + i * 100);
        });
      };
      if (!img || img.complete) return start();
      img.addEventListener('load', start, { once: true });
      img.addEventListener('error', start, { once: true });
      setTimeout(start, 1000); // never keep a card hidden for a slow image
    }

    // Filter or view change: show everything at once
    function finish() {
      projects.concat(tile || []).forEach(function (el) {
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
    var none = function () {};
    if (!preview) return { load: none, hide: none };
    var images = new Map(), current = null, pointerY = 0, moveTo = null;
    var time = function (seconds) { return calm.matches ? 0 : seconds; };

    function load(items) {
      items.forEach(function (item) {
        var source = item.querySelector('.fwd-work-v2-card-img');
        if (!source || images.has(item)) return;
        var image = new Image();
        image.alt = '';
        image.sizes = '384px';
        if (source.srcset) image.srcset = source.srcset;
        image.src = source.src;
        images.set(item, image);
      });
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
      var image = images.get(item), gsap = window.gsap;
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
    return { load: load, hide: hide };
  }

  // Lime "Enter" bubble over project images: the site's own cursor (main.js moves it).
  // Goes by mouse position, not hover events: an image still wiping in ignores those.
  // Also covers cards added by the filter and Load more, and cards scrolled under a still mouse.
  function enterBubble() {
    var bubble = document.querySelector('.fwd-cursor'), mouse = null, on = false;

    function check() {
      if (!bubble) return;
      var under = mouse && document.elementFromPoint(mouse.x, mouse.y);
      var card = under && under.closest('.fwd-work-v2-item');
      var box = card && card.revealed !== false && card.querySelector('.fwd-work-v2-card-media').getBoundingClientRect();
      var over = !!box && mouse.x >= box.left && mouse.x < box.right && mouse.y >= box.top && mouse.y < box.bottom;
      if (over !== on) bubble.classList.toggle('hovering', on = over);
    }

    document.addEventListener('pointermove', function (event) {
      mouse = event.pointerType === 'mouse' ? { x: event.clientX, y: event.clientY } : null;
      check();
    });
    document.documentElement.addEventListener('pointerleave', function () { mouse = null; check(); });
    window.addEventListener('scroll', check, { passive: true });
    return check;
  }

  render();
  reveal.watch(Array.from(document.querySelectorAll('.fwd-work-v2-item.is-featured')).concat(Array.from(list.children), tile || []));
}
