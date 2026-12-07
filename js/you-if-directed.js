export function youIfDirectedInit() {
    // "You, if directed" animation (/outstanding-websites-v2)
    //
    // Webflow structure:
    //   .you-if-directed-wrapper
    //     HtmlEmbed .you-if-directed, containing only the markup:
    //       .fw-yid (aria-hidden)
    //         svg.fw-yid__svg--d[data-layout="d"]   desktop (> 767px)
    //         svg.fw-yid__svg--m[data-layout="m"]   mobile (<= 767px)
    //
    // The SVGs start empty. This script draws a dot grid in each one and loops a 6 s
    // animation: the centre dot turns lime and pops, ripples and a dashed ring appear, a
    // leader line draws out to the "YOU, IF DIRECTED" label, then everything fades back.
    // Layout/visibility rules live in css/styles.css under "YOU, IF DIRECTED".
    const roots = document.querySelectorAll('.fw-yid');
    if (!roots.length) return;

    const NS = 'http://www.w3.org/2000/svg';
    const COLORS = { grey: '#EDEEEE', lime: '#CCFF00', ring: '#A8AAAA', line: '#B6BABA', text: '#1E2020' };
    const LOOP = 6; // seconds

    // Geometry per layout, in the viewBox units of each SVG.
    // cols/rows: dot grid. c: centre dot (the one that animates). rG: grid dot radius,
    // rL: lit dot radius, rR: dashed ring radius, rRip: ripple end radius.
    // p0 -> p1: leader line start and end. lab: label origin. fs/ls: label size and tracking.
    const LAYOUTS = {
        d: {
            cols: [100, 306, 512, 718.5, 924.5, 1130.5, 1336.5],
            rows: [54, 162, 270, 378.5, 486.5],
            c: [1130.5, 270],
            rG: 21, rL: 34, rR: 58.5, rRip: 93.6, ringW: 1.5, lineW: 0.8,
            p0: [1176, 233], p1: [1225.5, 162.5],
            lab: [1231.5, 160], fs: 16.5, ls: '0.12em'
        },
        m: {
            cols: [55, 125, 195, 265, 335],
            rows: [45, 95, 145, 195, 245],
            c: [195, 145],
            rG: 11, rL: 20, rR: 32, rRip: 51, ringW: 1.3, lineW: 1,
            p0: [219, 122], p1: [250, 90],
            lab: [225, 80], fs: 11, ls: '0.14em'
        }
    };

    function el(name, attrs, parent) {
        const node = document.createElementNS(NS, name);
        for (const k in attrs) node.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(node);
        return node;
    }

    // CSS-style cubic-bezier easing (bisection on x, 24 steps)
    function bez(x1, y1, x2, y2) {
        return function (x) {
            if (x <= 0) return 0;
            if (x >= 1) return 1;
            let lo = 0, hi = 1, t;
            for (let i = 0; i < 24; i++) {
                t = (lo + hi) / 2;
                const bx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
                if (bx < x) lo = t; else hi = t;
            }
            t = (lo + hi) / 2;
            return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
        };
    }
    const OUT = bez(0.22, 1, 0.36, 1);
    const INOUT = bez(0.76, 0, 0.24, 1);
    const BACK = bez(0.34, 1.56, 0.64, 1);

    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const seg = (t, a, b) => clamp01((t - a) / (b - a)); // progress of t between a and b, 0..1
    const lerp = (a, b, t) => a + (b - a) * t;
    const hex = (h) => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
    function mix(a, b, t) {
        const ca = hex(a), cb = hex(b);
        return 'rgb(' + Math.round(lerp(ca[0], cb[0], t)) + ',' + Math.round(lerp(ca[1], cb[1], t)) + ',' + Math.round(lerp(ca[2], cb[2], t)) + ')';
    }

    // Builds the SVG contents and returns draw(t), which renders the frame at time t (seconds)
    function build(svg) {
        const g = LAYOUTS[svg.getAttribute('data-layout')];
        if (!g) {
            console.warn('youIfDirected: unknown data-layout on', svg);
            return () => {};
        }
        const cx = g.c[0], cy = g.c[1];

        g.cols.forEach((x) => {
            g.rows.forEach((y) => {
                if (x !== cx || y !== cy) el('circle', { cx: x, cy: y, r: g.rG, fill: COLORS.grey }, svg);
            });
        });

        const rip = [0, 1, 2].map(() =>
            el('circle', { cx, cy, r: g.rL, fill: 'none', stroke: COLORS.lime, 'stroke-width': 1, opacity: 0 }, svg)
        );
        const dash = (2 * Math.PI * g.rR) / 40;
        const ring = el('circle', {
            cx, cy, r: g.rR, fill: 'none', stroke: COLORS.ring, 'stroke-width': g.ringW,
            'stroke-dasharray': (dash * 0.45) + ' ' + (dash * 0.55), opacity: 0
        }, svg);
        const dot = el('circle', { cx, cy, r: g.rG, fill: COLORS.grey }, svg);
        const line = el('line', {
            x1: g.p0[0], y1: g.p0[1], x2: g.p0[0], y2: g.p0[1], stroke: COLORS.line, 'stroke-width': g.lineW
        }, svg);
        const lab = el('text', { x: g.lab[0], y: g.lab[1], fill: COLORS.text, 'font-size': g.fs, opacity: 0 }, svg);
        lab.style.letterSpacing = g.ls;
        lab.style.fontFamily = "'Questrial',sans-serif";
        lab.textContent = 'YOU, IF DIRECTED';

        return function draw(t) {
            // centre dot: grows and turns lime at 0.4-1.1 s, goes back at 4.7-5.4 s
            const on = OUT(seg(t, 0.4, 1.1)) * (1 - INOUT(seg(t, 4.7, 5.4)));
            const pop = t < 4.7 ? BACK(seg(t, 0.4, 1.1)) : 1 - INOUT(seg(t, 4.7, 5.4));
            dot.setAttribute('r', lerp(g.rG, g.rL, pop));
            dot.setAttribute('fill', mix(COLORS.grey, COLORS.lime, on));

            // three staggered ripples between 1.2 s and 4.6 s
            rip.forEach((r, k) => {
                let o = 0, rad = g.rL;
                const s = t - 1.2 - k * 1.1;
                if (t > 1.2 && t < 4.6 && s >= 0) {
                    const u = (s % 3.3) / 1.6;
                    if (u > 0 && u < 1) {
                        o = (1 - u) * 0.5;
                        rad = lerp(g.rL, g.rRip, OUT(u));
                    }
                }
                r.setAttribute('opacity', o.toFixed(3));
                r.setAttribute('r', rad);
            });

            // dashed ring: fades in, rotates 18 deg/s, scales 0.7 -> 1
            const rin = OUT(seg(t, 0.9, 1.6)) * (1 - INOUT(seg(t, 4.5, 5.1)));
            ring.setAttribute('opacity', rin.toFixed(3));
            ring.setAttribute('transform',
                'rotate(' + (t * 18) + ' ' + cx + ' ' + cy + ') translate(' + cx + ' ' + cy + ') scale(' + lerp(0.7, 1, rin) + ') translate(' + (-cx) + ' ' + (-cy) + ')');

            // leader line draws out from p0 to p1
            const ln = INOUT(seg(t, 1.4, 2)) * (1 - INOUT(seg(t, 4.3, 4.8)));
            line.setAttribute('x2', lerp(g.p0[0], g.p1[0], ln));
            line.setAttribute('y2', lerp(g.p0[1], g.p1[1], ln));
            line.setAttribute('opacity', ln > 0 ? 1 : 0);

            // label fades in sliding 7 px (scaled to font size) from the left
            const lb = OUT(seg(t, 1.85, 2.5)) * (1 - INOUT(seg(t, 4.1, 4.6)));
            lab.setAttribute('opacity', lb.toFixed(3));
            lab.setAttribute('x', g.lab[0] - (1 - lb) * 7 * (g.fs / 16.5));
        };
    }

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    roots.forEach((root) => {
        if (root.getAttribute('data-ready')) return;
        root.setAttribute('data-ready', '1');

        const draws = [].map.call(root.querySelectorAll('svg'), (svg) => build(svg));

        // reduced motion: a single static frame with everything visible
        if (reduceMotion) {
            draws.forEach((d) => d(3));
            return;
        }
        draws.forEach((d) => d(0));

        // only animate while at least 25% of the block is on screen
        let start = null, raf = null, visible = false;
        function tick(now) {
            if (start === null) start = now;
            const t = ((now - start) / 1000) % LOOP;
            draws.forEach((d) => d(t));
            raf = visible ? requestAnimationFrame(tick) : null;
        }

        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => {
                entries.forEach((e) => {
                    visible = e.isIntersecting;
                    if (visible && !raf) raf = requestAnimationFrame(tick);
                });
            }, { threshold: 0.25 }).observe(root);
        } else {
            visible = true;
            raf = requestAnimationFrame(tick);
        }
    });
}
