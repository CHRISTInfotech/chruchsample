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
            main: "#7A1F2B",
            dark: "#2B2B2B",
            tint: "#EFE0E2",
            soft: "#F6F2F2",
            accent: "#E28C96"
        },
        {
            id: "lent",
            name: "Lent",
            /* EDIT HERE: placeholder dates — update every year */
            start: "02-18",
            end: "03-28",
            main: "#4B2E83",
            dark: "#2D1A52",
            tint: "#DDD5EB",
            soft: "#EDE9F3",
            accent: "#B49CE0"
        },
        {
            id: "easter",
            name: "Easter",
            /* EDIT HERE: placeholder dates — update every year */
            start: "04-05",
            end: "05-23",
            main: "#8A6D1D",
            dark: "#47360D",
            tint: "#F7F1DC",
            soft: "#FBF8F1",
            accent: "#D4AF37"
        },
        {
            id: "pentecost",
            name: "Pentecost",
            /* EDIT HERE: placeholder dates — update every year */
            start: "05-24",
            end: "05-30",
            main: "#B3261E",
            dark: "#5E130F",
            tint: "#F6DDD9",
            soft: "#FBF4EA",
            accent: "#F0A88A"
        },
        {
            id: "st-mary",
            name: "Feasts of St. Mary",
            /* EDIT HERE: placeholder dates — update every year */
            start: "08-01",
            end: "08-15",
            main: "#1F4E85",
            dark: "#112D4F",
            tint: "#DCE8F6",
            soft: "#F7FAFE",
            accent: "#88B4E6"
        },
        {
            id: "christmas-epiphany",
            name: "Christmas and Epiphany",
            /* EDIT HERE: placeholder dates — wraps across New Year */
            start: "12-25",
            end: "01-06",
            main: "#8A6D1D",
            dark: "#3F310C",
            tint: "#F7F2E1",
            soft: "#FCFBF7",
            accent: "#C9A227"
        },
        {
            id: "ordinary-time",
            name: "Ordinary Time",
            /* EDIT HERE: default fallback season when no other range matches */
            start: "01-07",
            end: "12-24",
            main: "#1F4D3A",
            dark: "#112B20",
            tint: "#DCE8E1",
            soft: "#F6F3EA",
            accent: "#C5A24B"
        }
    ];
    /* ===================== END OF EDITABLE SEASON DATES ==================== */

    var SEASON_VARS = ["--main", "--dark", "--tint", "--soft", "--accent"];
    var bannerDismissed = false;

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
    }

    // Apply immediately in <head> before first paint to prevent flash.
    window.updateLiturgicalSeason = updateLiturgicalSeason;
    window.LITURGICAL_SEASONS = LITURGICAL_SEASONS;
    updateLiturgicalSeason();

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", updateLiturgicalSeason);
    }
})();
