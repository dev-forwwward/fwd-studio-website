export function rowAutoScrollInit() {
    // Auto-scrolling rows (e.g. "selected work" grid on /outstanding-websites-v2)
    //
    // Webflow structure:
    //   .row-carousel-container            (section)
    //     .row-carousel-list.right|.left   (one per row, the element we move)
    //       .fwd-mkt-selected-work-grid-row  (the actual row of cards)
    //
    // Each list holds a single row. We clone that row next to itself and slide the
    // whole list by the distance between the two copies, then loop. Duration =
    // distance / SPEED, so the visual speed (px/s) stays constant whatever the width.
    const ROW_CAROUSEL_SPEED = 20; // pixels per second

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function initCarouselList(list, direction) {
        // direction: 1 = moves right (left-right), -1 = moves left (right-left)
        const row = list.firstElementChild;
        if (!row) {
            console.warn("rowAutoScroll: .row-carousel-list has no row inside", list);
            return;
        }

        let tween = null;
        let fadeTween = null;
        let clone = null;

        const build = () => {
            tween?.kill();
            fadeTween?.kill();
            clone?.remove();
            gsap.set(list, { x: 0 });
            row.style.marginLeft = '';
            row.style.marginRight = '';

            const gap = parseFloat(getComputedStyle(row).columnGap) || 0;

            // The two copies sit side by side: layout (display:flex, no shrink, fixed list
            // width) lives in css/styles.css under "ROW AUTO SCROLL".
            clone = row.cloneNode(true);
            // The reveal animations (reveals.js) set inline opacity/transform on
            // .fwd-sequence-el rows and their children. Don't inherit those.
            clone.removeAttribute('style');
            clone.classList.remove('fwd-sequence-el');
            clone.querySelectorAll('[style]').forEach(el => {
                el.style.opacity = '';
                el.style.transform = '';
            });
            clone.setAttribute('aria-hidden', 'true');
            clone.querySelectorAll('a').forEach(a => a.setAttribute('tabindex', '-1'));

            // Moving right: clone goes before the row so the space revealed on the left is filled.
            // Moving left: clone goes after the row.
            const first = direction === 1 ? clone : row;
            const second = direction === 1 ? row : clone;
            if (direction === 1) list.insertBefore(clone, row);
            else list.appendChild(clone);

            // Only the first copy keeps the row's negative left margin (bleed), so the
            // period between the copies is exactly row width + gap.
            second.style.marginLeft = '0px';
            first.style.marginRight = gap + 'px';

            const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
            if (distance <= 0) {
                console.warn("rowAutoScroll: could not measure row distance", list);
                return;
            }

            // Hide the clone until the original has been revealed by the page animation
            gsap.set(clone, { opacity: 0 });
            fadeTween = gsap.to(clone, {
                opacity: 1,
                duration: 0.6,
                delay: 1.2,
                clearProps: 'opacity',
                scrollTrigger: { trigger: list, start: 'top bottom', once: true }
            });

            tween = gsap.fromTo(list,
                { x: direction === 1 ? -distance : 0 },
                {
                    x: direction === 1 ? 0 : -distance,
                    duration: distance / ROW_CAROUSEL_SPEED,
                    ease: 'none',
                    repeat: -1
                }
            );
        };

        build();

        // Rebuild when the list width changes (resize, breakpoint changes)
        let lastWidth = list.clientWidth;
        let timer;
        new ResizeObserver(() => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (list.clientWidth === lastWidth) return;
                lastWidth = list.clientWidth;
                build();
            }, 150);
        }).observe(list);
    }

    document.querySelectorAll('.row-carousel-container').forEach(container => {
        container.querySelectorAll('.row-carousel-list').forEach(list => {
            if (list.classList.contains('right')) initCarouselList(list, 1);
            else if (list.classList.contains('left')) initCarouselList(list, -1);
        });
    });
}
