export function mainInit() {

    const bodyEl = document.querySelector("body");
    const preloaderEL = document.querySelector(".preloader");

    // CookieYes preferences modal: let its body scroll natively and lock the page behind it.
    // CookieYes injects its markup late and marks the open modal with .cky-modal-open.
    function cookieModalInit() {
        const cookieYesContent = document.querySelector(".cky-preference-body-wrapper");
        const cookieModal = cookieYesContent?.closest(".cky-modal");
        if (!cookieModal) return false;

        cookieYesContent.setAttribute("data-lenis-prevent", "true");

        let isLocked = false;
        const syncScrollLock = () => {
            const isOpen = cookieModal.classList.contains("cky-modal-open");
            if (isOpen === isLocked || !window.lenis) return;
            isLocked = isOpen;
            isOpen ? window.lenis.stop() : window.lenis.start();
        };
        new MutationObserver(syncScrollLock).observe(cookieModal, { attributes: true, attributeFilter: ["class"] });
        syncScrollLock();
        return true;
    }

    if (!cookieModalInit()) {
        const cookieObserver = new MutationObserver(() => {
            if (cookieModalInit()) cookieObserver.disconnect();
        });
        cookieObserver.observe(document.body, { childList: true, subtree: true });
    }

    //Smopothscroller
    gsap.registerPlugin(ScrollTrigger);
    gsap.config({
        nullTargetWarn: false,
        autoSleep: 60
    });

    // disable browser scroll restoration default
    if (history.scrollRestoration || window.history.scrollRestoration || 'scrollRestoration' in history) {
        history.scrollRestoration = "manual";
        window.history.scrollRestoration = "manual";
    }

    let goingToAnchor = false;

    let lenis;

    // check if loading from URL with anchor mention
    if (window.location.href.indexOf("#") > -1) {
        goingToAnchor = true;
    } else {
        // reset anchor checker boolean
        goingToAnchor = false;
    }

    const cursorContainer = document.querySelector(".fwd-cursor-container");
    const loader = document.querySelector(".fwd-loader");

    // Show Loader and Cursor Container on page load
    if (cursorContainer) {
        cursorContainer.style.display = "block";
    }
    if (loader) {
        loader.style.display = "block";
    }

    //--------------------------------------------------------------
    // Home Services Accordion Interaction - 1st tab open by default
    if (document.querySelector(".fwd-services-dropdown")) {
        $(".collection-item:first-child .item_accordion_approach .fwd-services-dropdown-toggle").addClass("w--open");
        $(".collection-item:first-child .item_accordion_approach .fwd-services-dropdown-toggle").attr('aria-expanded', 'true');
        $(".collection-item:first-child .item_accordion_approach nav").addClass("w--open");

        $(".fwd-dropdown-wrap").on("click", function () {
            $(".collection-item:first-child .item_accordion_approach .fwd-services-dropdown-toggle").removeClass("w--open");
            $(".collection-item:first-child .item_accordion_approach nav").removeClass("w--open");
        });
    }
    //-----------------------------------------------
    // Lenis Smooth Scroll Setup
    lenis = new Lenis();
    window.lenis = lenis; // expose for other modules (e.g. hero-showreel.js)
    //lenis.on("scroll", (e) => {});

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    //-----------------------------------------------

    // Hide hero content container
    const heroContentContainer = document.querySelector(".fwd-container.fwd-hero");
    if (heroContentContainer) {
        heroContentContainer.style.opacity = 0;
    }

    ///////////////////////////////////////////////////////////////////////////
    // ---- Hero Animation - Removes overflow-hidden class after completion  //
    ///////////////////////////////////////////////////////////////////////////
    // looks for opacity change in canvas container element (last element animation of sequence)

    const target = document.querySelector(".fwd-hero-canvas-container");

    // loader elements observer (keeps page overflow hidden until done)
    var observer = new MutationObserver(function () {
        if (target.style.opacity >= 1) {
            observer.disconnect();

            setTimeout(() => {
                bodyEl.classList.remove("overflow-hidden");
            }, 1100);

            setTimeout(() => {
                // loader.remove();
            }, 5000);
        }
    });

    //-----------------------------------------------
    // Session Storage

    // get session storage var - this var is initialized the moment a tab is opened for the first time
    let sessionInit = sessionStorage.getItem("sessionInit");

    // check if storage var exists - if it doesn't, then this is the first time the tab is loaded
    // show intro loader and init observer
    if (sessionInit == null && target) {
        observer.observe(target, { attributes: true, attributeFilter: ["style"] });

        sessionStorage.setItem("sessionInit", true);

        // Reveal hero content (timed)
        navbarReveal(4.5);
        heroContentReveal(2.8);
    } else {
        navbarReveal(0.2);

        if (loader) {
            bodyEl.classList.remove("overflow-hidden");

            loader.style.display = "none";
            // loader.remove();

            // Reveal hero content
            heroContentReveal(0.25);
            console.log("**** SKIPPING INTRO ANIMATION - SESSION STORAGE DETECTED **** - executing heroCOntentReveal");
        }
    }

    // NAVBAR REVEAL
    function navbarReveal(seconds) {
        gsap.from(".fwd-navbar-el", {
            opacity: 0,
            y: "20%",
            stagger: 0.1,
            duration: 0.45,
            delay: seconds,
        });
    }

    // HERO REVEAL
    function heroContentReveal(seconds) {
        // Hero Content Reveal

        if (heroContentContainer) {
            console.log("RUNNING HERO ANIMATION");
            let tma = gsap
                .timeline({
                    scrollTrigger: {
                        trigger: heroContentContainer,
                        start: "bottom bottom",
                        toggleActions: "play none play reverse",
                    },
                    onComplete: () => {
                        if (sessionInit === null) {
                            bodyEl.classList.remove("overflow-hidden");
                        }
                    }
                })
                .to(heroContentContainer, {
                    opacity: 1,
                    delay: seconds,
                });

            if (heroContentContainer.querySelector(".word")) {
                tma.from(
                    heroContentContainer.querySelectorAll(".word"),
                    {
                        opacity: 0,
                        y: "100%",
                        duration: 0.5,
                        ease: "power3.out",
                        stagger: 0.1,
                    }, "<");
            }

            if (heroContentContainer.querySelector(".fwd-button")) {
                tma.from(
                    heroContentContainer.querySelector(".fwd-button"),
                    {
                        opacity: 0,
                        x: "-20%",
                        duration: 0.6,
                        ease: "power3.out",
                        delay: 0.5,
                    }, "<");
            }

            if (heroContentContainer.querySelector(".fwd-webflow-specialists-wrapper")) {
                tma.from(heroContentContainer.querySelector(".fwd-webflow-specialists-wrapper",), {
                    opacity: 0,
                    duration: 1,
                    ease: "power3.out",
                    delay: 0.5,
                }, "<");
            }

        }
    }

    //-----------------------------------------------
    // Cursor Interaction

    const cursor = document.querySelector(".fwd-cursor");

    // Remove Arrow icon for now
    if (cursor) {
        cursor.querySelector("img").remove();
    }

    let mouseTranslateX = 30;
    let mouseTranslateY = 20;

    // Cursor size increase on hover
    let ball = cursor;
    let cursorDefaultText = "Enter";

    mouseFollowerInit();

    // Text change for swiper interaction
    let swiperHoverText = "Swipe";

    function mouseFollowerInit() {

        window.addEventListener("mousemove", (e) => {
            gsap.to(cursor, {
                duration: 0.8,
                x: e.clientX - mouseTranslateX,
                y: e.clientY - mouseTranslateY,
                delay: 0.01,
                ease: Power4.easeOut,
                //opacity: 1
            });
        });

        cursorHoverListener();
    }

    // Listens on the document (capture phase, as mouseenter doesn't bubble), so it also
    // covers areas added after page load, e.g. projects brought in by Load more
    function cursorHoverListener() {
        const isHoverArea = (el) => el instanceof Element && el.matches(".fwd-hover-area");

        // on entering hover area
        document.addEventListener("mouseenter", (e) => {
            const area = e.target;
            if (!isHoverArea(area)) return;

            ball.classList.add("hovering");

            if (area.classList.contains("swiper-slide")) {
                cursor.querySelector(".fwd-cursor-text").innerHTML = swiperHoverText;
            }

            if (area.parentNode.getAttribute("locked") == "1") {
                area.classList.add("locked");
                cursor
                    .querySelector(".fwd-cursor-text")
                    .classList.add("smaller-text");
                cursor.querySelector(".fwd-cursor-text").innerHTML =
                    "Password Protected";
            }
        }, true);

        // on leaving hover area
        document.addEventListener("mouseleave", (e) => {
            const area = e.target;
            if (!isHoverArea(area)) return;

            ball.classList.remove("hovering");
            area.classList.remove("locked");
            cursor
                .querySelector(".fwd-cursor-text")
                .classList.remove("smaller-text");
            cursor.querySelector(".fwd-cursor-text").innerHTML = cursorDefaultText;
        }, true);
    }

    //--hover area

    // Update footer date
    const spanInstances = document.querySelectorAll(".fwd-current-year");

    spanInstances.forEach((span) => {
        span.innerHTML = new Date().getFullYear();
    });


    // Remove preloader
    if (document.querySelector(".hide-page")) {
        window.setTimeout(function () {
            document.querySelector(".hide-page").classList.add("show-page");

            window.setTimeout(() => {
                document.querySelector(".hide-page").classList.remove("show-page");
                document.querySelector(".hide-page").classList.remove("hide-page");
            }, 500);

            // reset scroll position on load, after allowing page overflow
            // but *only* if URL has no anchor mention
            if (!goingToAnchor) {
                document.querySelector("html").scroll(0, 0);
                window.scroll(0, 0);
            }
        }, 150);
    }


    // PRELOADER
    // reset scroll position on load, after allowing page overflow
    // but *only* if URL has no anchor mention
    if (!goingToAnchor) {
        lenis.scrollTo(0, 0);
    }

    if (preloaderEL) {
        bodyEl.classList.add("overflow-hidden");
        gsap.to('.preloader', {
            opacity: 0,
            delay: .3,
            duration: .5,
            ease: "power2.out",
            onComplete: () => {
                bodyEl.classList.remove("overflow-hidden");
            }
        });
    }


    // console.clear();
    // setTimeout(() => {
    //     const policyAcceptBtn = document.querySelector(".cky-btn.cky-btn-accept");
    //     alert("policyAcceptBtn", policyAcceptBtn);
    //
    //     if (policyAcceptBtn) {
    //         policyAcceptBtn.addEventListener("click", function () {
    //             alert("btn clicked, policy accepted");
    //         });
    //     }
    // }, 4000);


    // Homepage Text Reveal with scroll
    const homepageTextRevealSection = document.querySelector(".section_layout484");
    if (homepageTextRevealSection) {
        // Function to check if the viewport width is 767px or less
        function isMobile() {
            return window.innerWidth <= 767;
        }

        // Split text into individual words
        const layoutText = new SplitType(".layout484_text", { types: "words" });
        const layoutTL = gsap.timeline();

        // Define different start and end values for mobile devices
        let startValue = isMobile() ? "top 60%" : "top 60%";
        let endValue = isMobile() ? "bottom 75%" : "bottom 75%";

        layoutTL.from(layoutText.words, {
            // Initial opacity for each word

            opacity: 0.15,
            // color: 'var(--neutral--200)',
            // Stagger animation of each word
            stagger: 0.5,
            scrollTrigger: {
                trigger: ".section_layout484",
                // markers: true,
                // Trigger animation when .section_layout484 reaches certain part of the viewport
                start: startValue,
                // End animation when .section_layout484 reaches certain part of the viewport
                end: endValue,
                // Smooth transition based on scroll position
                scrub: 1
            },
            duration: .5
        });
    }


    // Homepage Text Reveal Underline Effect
    const featUnderline = document.querySelectorAll('.featured_underline_wrapper');
    if (featUnderline.length > 0) {
        featUnderline.forEach(underline => {
            gsap.from(underline, {
                scrollTrigger: {
                    trigger: underline,
                    start: 'top 60%',
                    end: 'bottom 20%',
                    onEnter: () => {
                        underline.classList.add('active');
                    },
                    onLeaveBack: () => {
                        underline.classList.remove('active');
                    }
                },
            });
        });
    }


    // Homepage Text Bloom Float Effect
    const bloomELs = document.querySelectorAll('.lg-heading-section .gradient_bloom');
    if (bloomELs.length > 0) {
        bloomELs.forEach(bloom => {

        });
    }


    // GRADIENT BLOOM EFFECT - Seen in Homepage
    const bloomList = document.querySelectorAll('.gradient_bloom');
    const bloomLeftList = document.querySelectorAll('.gradient_bloom.left');
    const bloomCenterList = document.querySelectorAll('.gradient_bloom.center');
    const bloomRightList = document.querySelectorAll('.gradient_bloom.right');

    if (bloomList.length > 0) {
        const tl = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } });

        if (bloomLeftList.length > 0) {
            tl
                .to(bloomLeftList, { x: '50%', y: '-30%', duration: 1.8 }, 0)
                .to(bloomLeftList, { x: '50%', y: '20%', duration: 1.8 }, 1.8)
                .to(bloomLeftList, { x: '50%', y: '50%', duration: 1.8 }, 3.6)
                .to(bloomLeftList, { x: '0%', y: '30%', duration: 1.8 }, 5.4)
                .to(bloomLeftList, { x: '-40%', y: '-10%', duration: 1.8 }, 7.2)
                .to(bloomLeftList, { x: '0%', y: '0%', duration: 1.8 }, 9);
        }

        if (bloomCenterList.length > 0) {
            tl
                .to(bloomCenterList, { x: '-50%', y: '-25%', duration: 2.2 }, 0)
                .to(bloomCenterList, { x: '-20%', y: '40%', duration: 2.2 }, 2.2)
                .to(bloomCenterList, { x: '50%', y: '50%', duration: 2.2 }, 4.4)
                .to(bloomCenterList, { x: '50%', y: '15%', duration: 2.2 }, 6.6)
                .to(bloomCenterList, { x: '30%', y: '-30%', duration: 2.2 }, 8.8)
                .to(bloomCenterList, { x: '0%', y: '0%', duration: 2.2 }, 11);
        }

        if (bloomRightList.length > 0) {
            tl
                .to(bloomRightList, { x: '-60%', y: '30%', duration: 2.6 }, 0)
                .to(bloomRightList, { x: '-30%', y: '50%', duration: 2.6 }, 2.6)
                .to(bloomRightList, { x: '40%', y: '50%', duration: 2.6 }, 5.2)
                .to(bloomRightList, { x: '50%', y: '-15%', duration: 2.6 }, 7.8)
                .to(bloomRightList, { x: '20%', y: '-45%', duration: 2.6 }, 10.4)
                .to(bloomLeftList, { x: '0%', y: '0%', duration: 2.6 }, 13);
        }
    }


    // ABOUT PAGE - Hero Pin Effect
    const aboutHeroPinText = document.querySelector('.to-pin-title');
    const aboutHeroPinTextReference = document.querySelector('.pin-title-reference');
    if (aboutHeroPinText && aboutHeroPinTextReference && window.innerWidth > 767) {
        // Pin the title from the very first scroll pixel and release it once
        // its top lines up with the top of the reference element
        const getPinDistance = () =>
            Math.max(
                0,
                aboutHeroPinTextReference.getBoundingClientRect().top -
                aboutHeroPinText.getBoundingClientRect().top
            );

        ScrollTrigger.create({
            trigger: aboutHeroPinText,
            pin: aboutHeroPinText,
            start: 0,
            end: () => `+=${getPinDistance()}`,
            pinSpacing: false,
            invalidateOnRefresh: true,
        });
    }

    // ABOUT PAGE - Card Effect
    const root = document.querySelector('.mwg003');
    if (root) {

        const pinHeight = root.querySelector('.mwg003-pin-height');
        const circles = root.querySelectorAll('.mwg003-circle');

        // // wait for GSAP to be loaded
        // (function waitForGSAP() {
        //     if (window.gsap && window.ScrollTrigger) {
        //         initEffect();
        //     } else {
        //         setTimeout(waitForGSAP, 50);
        //     }
        // })();

        setTimeout(initEffect, 500);

        function initEffect() {
            // scope our effect to its parent section

            gsap.fromTo(
                root.querySelector('.mwg003-circles'),
                {
                    y: '5%',
                },
                {
                    y: '-5%',
                    ease: 'none',
                    scrollTrigger: {
                        trigger: pinHeight,
                        start: 'top top',
                        end: 'bottom bottom',
                        pin: root.querySelector('.mwg003-container'),
                        // pinSpacing: false,
                        scrub: true,
                    },
                },
            );

            let angle = 3,
                halfRange = ((circles.length - 1) * angle) / 2,
                rot = -halfRange;

            const distPerCard = (pinHeight.clientHeight - window.innerHeight) / circles.length;

            circles.forEach((circle, index) => {
                gsap.to(circle, {
                    rotation: rot,
                    ease: 'power1.out',
                    scrollTrigger: {
                        trigger: pinHeight,
                        start: 'top top-=' + distPerCard * index,
                        end: '+=' + distPerCard,
                        scrub: true,
                    },
                });
                gsap.to(circle.querySelector('.fwd-component-card'), {
                    rotation: rot,
                    y: '-50%',
                    ease: 'power1.out',
                    scrollTrigger: {
                        trigger: pinHeight,
                        start: 'top top-=' + distPerCard * index,
                        end: '+=' + distPerCard,
                        scrub: true,
                    },
                });

                rot += angle;
            });
        }
    }
}
