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
            dark: "#2A1C1F",
            tint: "#F0DFE2",
            soft: "#F8F3F4",
            accent: "#E89CA6"
        },
        {
            id: "lent",
            name: "Lent",
            /* EDIT HERE: placeholder dates — update every year */
            start: "02-18",
            end: "03-28",
            main: "#4B2E83",
            dark: "#2B184F",
            tint: "#E3DAF0",
            soft: "#F3EFF8",
            accent: "#C4B0EB"
        },
        {
            id: "easter",
            name: "Easter",
            /* EDIT HERE: placeholder dates — update every year */
            start: "04-05",
            end: "05-23",
            main: "#0F6B7A",
            dark: "#0A3B44",
            tint: "#D7EFF2",
            soft: "#F2FAFB",
            accent: "#8FD8E2"
        },
        {
            id: "pentecost",
            name: "Pentecost",
            /* EDIT HERE: placeholder dates — update every year */
            start: "05-24",
            end: "05-30",
            main: "#A62639",
            dark: "#54111B",
            tint: "#F6DCE0",
            soft: "#FCF4F5",
            accent: "#F2A7B3"
        },
        {
            id: "st-mary",
            name: "Feasts of St. Mary",
            /* EDIT HERE: placeholder dates — update every year */
            start: "08-01",
            end: "08-15",
            main: "#2B50A8",
            dark: "#172B5E",
            tint: "#DFE7FA",
            soft: "#F5F8FE",
            accent: "#A5BDF5"
        },
        {
            id: "christmas-epiphany",
            name: "Christmas and Epiphany",
            /* EDIT HERE: placeholder dates — wraps across New Year */
            start: "12-25",
            end: "01-06",
            main: "#1E4A7A",
            dark: "#0F2742",
            tint: "#DFEAF5",
            soft: "#F4F8FC",
            accent: "#A9CBE8"
        },
        {
            id: "ordinary-time",
            name: "Ordinary Time",
            /* EDIT HERE: default fallback season when no other range matches */
            start: "01-07",
            end: "12-24",
            main: "#1B5E5A",
            dark: "#0F3533",
            tint: "#D9ECEA",
            soft: "#F2F8F7",
            accent: "#9AD0CA"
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
