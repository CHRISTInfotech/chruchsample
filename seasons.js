(function () {
    "use strict";

    /* =========================================================================
       EDIT HERE — ANNUAL LITURGICAL SEASON DATES
       -------------------------------------------------------------------------
       Update the start and end dates below each year to match the church's
       own calendar (format: "MM-DD", e.g., "12-25" for 25 December).
       Easter is NOT calculated automatically.
       Dates are checked from top to bottom, so specific feasts / short seasons
       placed higher override broader seasons such as Ordinary Time.
       Ranges that cross New Year (e.g., "12-25" to "01-06") work automatically.
       ========================================================================= */
    var LITURGICAL_SEASONS = [
        {
            id: "holy-week",
            name: "Holy Week",
            /* EDIT HERE: placeholder dates — update every year */
            start: "03-29",
            end: "04-04",
            main: "#6E2438",
            dark: "#26181D",
            tint: "#EEDEE2",
            soft: "#F7F2F4",
            accent: "#E098AB"
        },
        {
            id: "lent",
            name: "Lent",
            /* EDIT HERE: placeholder dates — update every year */
            start: "02-18",
            end: "03-28",
            main: "#402C7A",
            dark: "#211545",
            tint: "#E0DAF2",
            soft: "#F2F0FA",
            accent: "#BFAFE8"
        },
        {
            id: "easter",
            name: "Easter",
            /* EDIT HERE: placeholder dates — update every year */
            start: "04-05",
            end: "05-23",
            main: "#8F2E68",
            dark: "#4A1434",
            tint: "#F3DEEA",
            soft: "#FCF5F9",
            accent: "#EBA8CF"
        },
        {
            id: "pentecost",
            name: "Pentecost",
            /* EDIT HERE: placeholder dates — update every year */
            start: "05-24",
            end: "05-30",
            main: "#A3323E",
            dark: "#4E141A",
            tint: "#F6DFE2",
            soft: "#FCF4F5",
            accent: "#F2A7B0"
        },
        {
            id: "st-mary",
            name: "Feasts of St. Mary",
            /* EDIT HERE: placeholder dates — update every year */
            start: "08-01",
            end: "08-15",
            main: "#364B96",
            dark: "#1B2854",
            tint: "#E0E5F7",
            soft: "#F4F6FC",
            accent: "#AAB8F0"
        },
        {
            id: "christmas-epiphany",
            name: "Christmas and Epiphany",
            /* EDIT HERE: placeholder dates — wraps across New Year */
            start: "12-25",
            end: "01-06",
            main: "#522B78",
            dark: "#2C1545",
            tint: "#E9DFF5",
            soft: "#F6F2FB",
            accent: "#D1B4F0"
        },
        {
            id: "ordinary-time",
            name: "Ordinary Time",
            /* EDIT HERE: default fallback season when no other range matches */
            start: "01-07",
            end: "12-24",
            main: "#2D5E59",
            dark: "#173633",
            tint: "#DCEAE8",
            soft: "#F3F8F7",
            accent: "#9ED1CC"
        }
    ];
    /* ===================== END OF EDITABLE SEASON DATES ==================== */

    var SEASON_VARS = ["--main", "--dark", "--tint", "--soft", "--accent"];
    var bannerDismissed = false;
    var nyCountdownTimer = null;
    var nyVerseIndex = 0;

    /* EDIT HERE: Target New Year date & verse blessings for the Liturgical design */
    var NEW_YEAR_TARGET = new Date("2027-01-01T00:00:00");
    var NEW_YEAR_VERSES = [
        { text: "The Lord bless you and keep you; the Lord make his face shine upon you and be gracious to you.", ref: "Numbers 6:24\u201325" },
        { text: "For I know the plans I have for you, declares the Lord, plans for peace and not for evil, to give you a future and a hope.", ref: "Jeremiah 29:11" },
        { text: "The Lord is my shepherd; I shall not want.", ref: "Psalm 23:1" },
        { text: "Those who hope in the Lord will renew their strength; they will soar on wings like eagles.", ref: "Isaiah 40:31" },
        { text: "Trust in the Lord with all your heart and lean not on your own understanding.", ref: "Proverbs 3:5\u20136" },
        { text: "I can do all things through Christ who strengthens me.", ref: "Philippians 4:13" }
    ];

    function formatMMDD(date) {
        var m = String(date.getMonth() + 1).padStart(2, "0");
        var d = String(date.getDate()).padStart(2, "0");
        return m + "-" + d;
    }

    function isDateInRange(mmdd, start, end) {
        if (start <= end) {
            return mmdd >= start && mmdd <= end;
        }
        // Handles wrap-around ranges like Christmas (12-25 to 01-06)
        return mmdd >= start || mmdd <= end;
    }

    function getPreviewSeasonId() {
        try {
            var params = new URLSearchParams(window.location.search);
            return params.get("season");
        } catch (e) {
            return null;
        }
    }

    function pickCurrentSeason() {
        var previewId = getPreviewSeasonId();
        if (previewId) {
            for (var p = 0; p < LITURGICAL_SEASONS.length; p++) {
                if (LITURGICAL_SEASONS[p].id === previewId) {
                    return LITURGICAL_SEASONS[p];
                }
            }
        }

        var today = formatMMDD(new Date());
        for (var i = 0; i < LITURGICAL_SEASONS.length; i++) {
            var s = LITURGICAL_SEASONS[i];
            if (isDateInRange(today, s.start, s.end)) {
                return s;
            }
        }

        return LITURGICAL_SEASONS[LITURGICAL_SEASONS.length - 1];
    }

    function clearSeasonVars() {
        var root = document.documentElement;
        root.removeAttribute("data-liturgical-season");
        for (var i = 0; i < SEASON_VARS.length; i++) {
            root.style.removeProperty(SEASON_VARS[i]);
        }
    }

    function removeBanner() {
        var existing = document.getElementById("liturgicalSeasonBanner");
        if (existing && existing.parentNode) {
            existing.parentNode.removeChild(existing);
        }
        var heroRibbon = document.getElementById("liturgicalHeroRibbon");
        if (heroRibbon && heroRibbon.parentNode) {
            heroRibbon.parentNode.removeChild(heroRibbon);
        }
        var nlCard = document.getElementById("liturgicalNewsletterCard");
        if (nlCard && nlCard.parentNode) {
            nlCard.parentNode.removeChild(nlCard);
        }
        var nyHub = document.getElementById("liturgicalNewYearHub");
        if (nyHub && nyHub.parentNode) {
            nyHub.parentNode.removeChild(nyHub);
        }
        var starLayer = document.getElementById("litStarlightLayer");
        if (starLayer && starLayer.parentNode) {
            starLayer.parentNode.removeChild(starLayer);
        }
        if (nyCountdownTimer) {
            clearInterval(nyCountdownTimer);
            nyCountdownTimer = null;
        }
    }

    function renderStarlightLayer() {
        var carousel = document.getElementById("churchCarousel");
        if (!carousel || document.getElementById("litStarlightLayer")) {
            return;
        }
        var layer = document.createElement("div");
        layer.id = "litStarlightLayer";
        layer.className = "lit-starlight-layer";
        layer.setAttribute("aria-hidden", "true");
        carousel.appendChild(layer);
    }

    function updateCountdownDisplay() {
        var box = document.getElementById("litNyCountdown");
        var doneMsg = document.getElementById("litNyDoneMsg");
        if (!box) {
            return;
        }
        var now = new Date();
        var diff = NEW_YEAR_TARGET.getTime() - now.getTime();
        if (diff <= 0) {
            box.hidden = true;
            if (doneMsg) {
                doneMsg.hidden = false;
            }
            if (nyCountdownTimer) {
                clearInterval(nyCountdownTimer);
                nyCountdownTimer = null;
            }
            return;
        }
        var days = Math.floor(diff / 86400000);
        var hrs = Math.floor((diff % 86400000) / 3600000);
        var mins = Math.floor((diff % 3600000) / 60000);
        var secs = Math.floor((diff % 60000) / 1000);
        var setText = function (id, val) {
            var el = document.getElementById(id);
            if (el) {
                el.textContent = String(val).padStart(2, "0");
            }
        };
        setText("litCdDays", days);
        setText("litCdHours", hrs);
        setText("litCdMins", mins);
        setText("litCdSecs", secs);
    }

    function renderNewYearHub() {
        var qa = document.querySelector(".quick-access-section");
        if (!qa || !qa.parentNode || document.getElementById("liturgicalNewYearHub")) {
            return;
        }

        var sec = document.createElement("section");
        sec.id = "liturgicalNewYearHub";
        sec.className = "lit-ny-section";
        sec.innerHTML =
            '<div class="container">' +
                '<div class="lit-ny-grid">' +
                    '<!-- Left: Live New Year 2027 Countdown Feature -->' +
                    '<div class="lit-ny-hero-card">' +
                        '<span class="lit-ny-badge">\u2726 New Year 2027</span>' +
                        '<h2 class="lit-ny-title">Stepping into 2027 in Faith &amp; Hope</h2>' +
                        '<p class="lit-ny-desc">' +
                            'May the peace of Christ\u2019s birth guide every prayer, gathering and ' +
                            'family blessing throughout the coming year.' +
                        '</p>' +
                        '<div class="lit-ny-countdown" id="litNyCountdown" aria-label="Countdown to New Year 2027">' +
                            '<div class="lit-cd-unit"><span id="litCdDays">00</span><small>Days</small></div>' +
                            '<div class="lit-cd-unit"><span id="litCdHours">00</span><small>Hours</small></div>' +
                            '<div class="lit-cd-unit"><span id="litCdMins">00</span><small>Min</small></div>' +
                            '<div class="lit-cd-unit"><span id="litCdSecs">00</span><small>Sec</small></div>' +
                        '</div>' +
                        '<p class="lit-ny-done" id="litNyDoneMsg" hidden>\u2726 Happy New Year 2027! Wishing Every Parish Family Grace &amp; Peace.</p>' +
                    '</div>' +

                    '<!-- Right: 3 Creative Seasonal Highlights -->' +
                    '<div class="lit-ny-side">' +
                        '<div class="lit-ny-mini-card">' +
                            '<span class="lit-ny-mini-kicker">2026 Gratitude</span>' +
                            '<h4>A Year of Grace Together</h4>' +
                            '<p>Giving thanks for every prayer answered, feast celebrated, and moment of fellowship shared as one parish family.</p>' +
                        '</div>' +

                        '<!-- EDIT HERE: Sample Christmas & New Year service highlights -->' +
                        '<div class="lit-ny-mini-card">' +
                            '<span class="lit-ny-mini-kicker">Christmas &amp; New Year Worship</span>' +
                            '<div class="lit-ny-times">' +
                                '<span><strong>Dec 24:</strong> 4 PM &bull; 6 PM &bull; 8 PM</span>' +
                                '<span><strong>Dec 25:</strong> 12 AM &bull; 9 AM</span>' +
                                '<span><strong>Dec 31:</strong> 6 PM Vigil</span>' +
                                '<span><strong>Jan 01:</strong> 9 AM &bull; 6 PM</span>' +
                            '</div>' +
                        '</div>' +

                        '<div class="lit-ny-mini-card lit-ny-verse-card">' +
                            '<span class="lit-ny-mini-kicker">2027 New Year Blessing</span>' +
                            '<blockquote class="lit-ny-verse" id="litNyVerseText"></blockquote>' +
                            '<div class="lit-ny-verse-foot">' +
                                '<cite id="litNyVerseRef"></cite>' +
                                '<button type="button" class="lit-ny-verse-btn" id="litNyVerseBtn">New Year Verse \u2726</button>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';

        qa.parentNode.insertBefore(sec, qa.nextSibling);

        var showVerse = function (idx) {
            var v = NEW_YEAR_VERSES[idx % NEW_YEAR_VERSES.length];
            var txtEl = document.getElementById("litNyVerseText");
            var refEl = document.getElementById("litNyVerseRef");
            if (txtEl && refEl) {
                txtEl.textContent = "\u201C" + v.text + "\u201D";
                refEl.textContent = "\u2014 " + v.ref;
            }
        };
        showVerse(nyVerseIndex);

        var btn = document.getElementById("litNyVerseBtn");
        if (btn) {
            btn.addEventListener("click", function () {
                nyVerseIndex = (nyVerseIndex + 1) % NEW_YEAR_VERSES.length;
                showVerse(nyVerseIndex);
            });
        }

        updateCountdownDisplay();
        if (nyCountdownTimer) {
            clearInterval(nyCountdownTimer);
        }
        nyCountdownTimer = setInterval(updateCountdownDisplay, 1000);
    }

    function renderNewsletterCard() {
        var formCard = document.querySelector("#contact .contact-form-card");
        if (!formCard || !formCard.parentNode) {
            return;
        }
        if (document.getElementById("liturgicalNewsletterCard")) {
            return;
        }

        var card = document.createElement("div");
        card.id = "liturgicalNewsletterCard";
        card.className = "liturgical-newsletter-card";
        card.innerHTML =
            '<span class="lnl-label">STAY CONNECTED</span>' +
            '<h3 class="lnl-title">Newsletter Sign Up</h3>' +
            '<p class="lnl-subtitle">' +
                'Sign up for our weekly email to receive parish news, service updates, ' +
                'upcoming events and church notices straight to your inbox.' +
            '</p>' +
            '<form class="lnl-form" id="liturgicalNewsletterForm">' +
                '<div class="row g-3">' +
                    '<div class="col-md-6">' +
                        '<label class="form-label" for="lnlFirstName">First Name</label>' +
                        '<input type="text" id="lnlFirstName" class="form-control" placeholder="Enter your first name" required>' +
                    '</div>' +
                    '<div class="col-md-6">' +
                        '<label class="form-label" for="lnlLastName">Last Name</label>' +
                        '<input type="text" id="lnlLastName" class="form-control" placeholder="Enter your last name" required>' +
                    '</div>' +
                    '<div class="col-md-6">' +
                        '<label class="form-label" for="lnlEmail">Email Address</label>' +
                        '<input type="email" id="lnlEmail" class="form-control" placeholder="Enter your email address" required>' +
                    '</div>' +
                    '<div class="col-md-6">' +
                        '<label class="form-label" for="lnlPhone">Phone Number</label>' +
                        '<input type="tel" id="lnlPhone" class="form-control" placeholder="Optional phone number">' +
                    '</div>' +
                '</div>' +
                '<div class="lnl-actions">' +
                    '<button type="submit" class="btn btn-primary lnl-submit">Sign Me Up!</button>' +
                    '<span class="lnl-privacy">We share only parish news &amp; worship updates.</span>' +
                '</div>' +
                '<p class="lnl-status" id="lnlStatus" role="status" aria-live="polite" hidden></p>' +
            '</form>';

        formCard.parentNode.appendChild(card);

        var form = document.getElementById("liturgicalNewsletterForm");
        var status = document.getElementById("lnlStatus");
        if (form && status) {
            form.addEventListener("submit", function (e) {
                e.preventDefault();
                var firstName = (document.getElementById("lnlFirstName").value || "").trim();
                status.textContent = firstName
                    ? "Thank you, " + firstName + "! You are registered for parish newsletter updates (preview form)."
                    : "Thank you for signing up for parish newsletter updates (preview form).";
                status.hidden = false;
                form.reset();
            });
        }
    }

    function renderHeroRibbon(season) {
        var carousel = document.getElementById("churchCarousel");
        if (!carousel) {
            return;
        }
        var ribbon = document.getElementById("liturgicalHeroRibbon");
        if (!ribbon) {
            ribbon = document.createElement("div");
            ribbon.id = "liturgicalHeroRibbon";
            ribbon.className = "liturgical-hero-ribbon";
            ribbon.setAttribute("role", "region");
            ribbon.setAttribute("aria-label", "Current liturgical season and worship info");
            ribbon.innerHTML =
                '<span class="lhr-season"><span class="lhr-dot" aria-hidden="true"></span><span id="lhrSeasonName"></span></span>' +
                '<span class="lhr-sep" aria-hidden="true">✦</span>' +
                '<span class="lhr-info">Sunday Worship Service at 8:00 AM</span>' +
                '<span class="lhr-sep lhr-sep-hide" aria-hidden="true">✦</span>' +
                '<span class="lhr-info lhr-welcome">Everyone is Welcome</span>';
            carousel.appendChild(ribbon);
        }
        var nameEl = document.getElementById("lhrSeasonName");
        if (nameEl) {
            nameEl.textContent = "Season: " + season.name;
        }
    }

    function renderBanner(season) {
        if (bannerDismissed || !document.body) {
            return;
        }

        var banner = document.getElementById("liturgicalSeasonBanner");
        if (!banner) {
            banner = document.createElement("div");
            banner.id = "liturgicalSeasonBanner";
            banner.className = "liturgical-season-banner";
            banner.setAttribute("role", "status");
            banner.setAttribute("aria-live", "polite");

            var dot = document.createElement("span");
            dot.className = "liturgical-season-dot";
            dot.setAttribute("aria-hidden", "true");

            var text = document.createElement("span");
            text.className = "liturgical-season-text";
            text.id = "liturgicalSeasonText";

            var closeBtn = document.createElement("button");
            closeBtn.type = "button";
            closeBtn.className = "liturgical-season-close";
            closeBtn.setAttribute("aria-label", "Hide season banner");
            closeBtn.textContent = "×";
            closeBtn.addEventListener("click", function () {
                bannerDismissed = true;
                removeBanner();
            });

            banner.appendChild(dot);
            banner.appendChild(text);
            banner.appendChild(closeBtn);
            document.body.appendChild(banner);
        }

        var label = document.getElementById("liturgicalSeasonText");
        if (label) {
            label.textContent = "Season: " + season.name;
        }
    }

    function updateLiturgicalSeason() {
        var root = document.documentElement;
        var isLiturgical = root.getAttribute("data-design") === "liturgical";

        if (!isLiturgical) {
            clearSeasonVars();
            removeBanner();
            return;
        }

        var season = pickCurrentSeason();
        root.setAttribute("data-liturgical-season", season.id);
        root.style.setProperty("--main", season.main);
        root.style.setProperty("--dark", season.dark);
        root.style.setProperty("--tint", season.tint);
        root.style.setProperty("--soft", season.soft);
        root.style.setProperty("--accent", season.accent);

        renderBanner(season);
        renderHeroRibbon(season);
        renderStarlightLayer();
        renderNewYearHub();
        renderNewsletterCard();
    }

    // Apply immediately in <head> before first paint to prevent flash.
    window.updateLiturgicalSeason = updateLiturgicalSeason;
    window.LITURGICAL_SEASONS = LITURGICAL_SEASONS;
    updateLiturgicalSeason();

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", updateLiturgicalSeason);
    }
})();
