export function formInit() {
    const formEl = document.querySelector('form');
    if (formEl) {
        $("form").each(function (e) {
            $.validator.addMethod("letters", function (value, element) {
                return this.optional(element) || value == value.match(/^[a-zA-Z\s]*$/);
            });
            $.validator.addMethod("customEmail", function (value, element) {
                return (
                    this.optional(element) || /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(value)
                );
            });
            $(this).validate({
                rules: {
                    youremail: {
                        required: true,
                        email: true,
                        customEmail: true, // Add the customEmail validation
                    }
                },
                messages: {
                    youremail:
                        "Please use a valid email address (e.g., user@mail.com)"
                },
                errorPlacement: function (error, element) {
                    error.insertAfter(element); // Ensures errors appear below the correct field
                    setTimeout(() => {
                        error[0].classList.add("show");
                    }, 80);
                },
            });
        });
    }


    // JOURNEY FEATURE
    var JOURNEY_KEY = 'fwd_nav_journey';

    // ─── Journey logic ───────────────────────────────────────────

    function startJourneyTracking() {
        var currentPath = window.location.pathname;
        var journey = [];

        try {
            var stored = sessionStorage.getItem(JOURNEY_KEY);
            if (stored) journey = JSON.parse(stored);
        } catch (e) { }

        if (journey[journey.length - 1] !== currentPath) {
            journey.push(currentPath);
        }

        try {
            sessionStorage.setItem(JOURNEY_KEY, JSON.stringify(journey));
        } catch (e) { }
    }

    function clearJourneyTracking() {
        try {
            sessionStorage.removeItem(JOURNEY_KEY);
        } catch (e) { }
    }

    // ─── CookieYes: check consent on banner load ─────────────────

    document.addEventListener('cookieyes_banner_load', function (event) {
        var categories = event.detail && event.detail.categories;
        if (categories && categories.analytics) {
            startJourneyTracking();
        }
    });

    // ─── CookieYes: react to consent changes in real time ────────

    document.addEventListener('cookieyes_consent_update', function (event) {
        var data = event.detail;
        if (data && data.accepted && data.accepted.includes('analytics')) {
            startJourneyTracking();
        } else {
            clearJourneyTracking();
        }
    });

    // ─── Form fields ─────────────────────────────────────────────

    // Hidden fields are filled per form, looked up by name inside that form.
    // Pages can hold several forms (modal + section) whose inputs share the
    // same id, so a page-wide #id lookup would only fill the first one.
    //   source-page        -> current path, e.g. /website-sprint
    //   navigation-journey -> stored journey, or the current path
    //   formname           -> "modal" or "section" (where the form sits)

    function getJourney(currentPath) {
        try {
            var stored = sessionStorage.getItem(JOURNEY_KEY);
            var journey = stored ? JSON.parse(stored) : null;
            return journey && journey.length > 1 ? journey.join(' → ') : currentPath;
        } catch (e) {
            return currentPath;
        }
    }

    function fillFormFields(form) {
        var currentPath = window.location.pathname;
        var sourceField = form.querySelector('[name="source-page"]');
        var journeyField = form.querySelector('[name="navigation-journey"]');
        var formnameField = form.querySelector('[name="formname"]');

        if (sourceField) sourceField.value = currentPath;
        if (journeyField) journeyField.value = getJourney(currentPath);
        if (formnameField) {
            formnameField.value = form.closest('.modal-container') ? 'modal' : 'section';
        }
    }

    function fillAllForms() {
        document.querySelectorAll('form').forEach(fillFormFields);
    }

    fillAllForms();

    // ─── Per-page thank-you redirect ─────────────────────────────

    // Marketing LPs share one form component whose Webflow redirect is
    // /thank-you. Pages listed here send every form on the page to their
    // own thank-you page instead. Add a line per LP; the target page must
    // be published on the live domain before this reaches main.
    var THANK_YOU_PAGES = {
        '/website-sprint': '/tk-website-sprint'
    };

    var pagePath = window.location.pathname.replace(/\/+$/, '') || '/';
    var thankYouUrl = THANK_YOU_PAGES[pagePath];

    // Webflow copies data-redirect into the form's jQuery data (".w-form")
    // when it builds the form, and redirects to that copy after a
    // successful submit. Set both, so it works whether Webflow has built
    // the form yet or not.
    function setRedirect(form) {
        if (!thankYouUrl) return;
        form.setAttribute('data-redirect', thankYouUrl);
        form.setAttribute('redirect', thankYouUrl);
        var wfData = window.jQuery && jQuery.data(form, '.w-form');
        if (wfData) wfData.redirect = thankYouUrl;
    }

    document.querySelectorAll('form').forEach(setRedirect);

    // Capture phase on document: runs before Webflow and jQuery Validate
    // read the form, whatever way it is submitted (button, Enter key).
    document.addEventListener('submit', function (event) {
        if (event.target instanceof HTMLFormElement) {
            fillFormFields(event.target);
            setRedirect(event.target);
        }
    }, true);

    var modalTrigger = document.querySelector('.fwd-button-modal');
    if (modalTrigger) {
        modalTrigger.addEventListener('click', fillAllForms);
    }

    document.querySelectorAll('.fwd-landing-send-btn, .fwd-send-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var form = btn.closest('form');
            if (form) fillFormFields(form);
        });
    });

}
