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

    var modalTrigger = document.querySelector('.fwd-button-modal');
    var sourceField = document.querySelector('#source-page');
    var journeyField = document.querySelector('#navigation-journey');

    function setFormFields() {
        var currentPath = window.location.pathname;

        if (sourceField) {
            sourceField.value = currentPath;
        }

        if (journeyField) {
            try {
                var stored = sessionStorage.getItem(JOURNEY_KEY);
                var journey = stored ? JSON.parse(stored) : null;
                journeyField.value = journey && journey.length > 1
                    ? journey.join(' → ')
                    : currentPath;
            } catch (e) {
                journeyField.value = currentPath;
            }
        }
    }

    if (modalTrigger) {
        modalTrigger.addEventListener('click', setFormFields);
    }

    var submitBtn = document.querySelectorAll('.fwd-landing-send-btn, .fwd-send-btn');
    if (submitBtn.length > 0) {
        submitBtn.forEach(btn => {
            btn.addEventListener('click', setFormFields);
        });
    }

}
