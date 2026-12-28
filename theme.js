(function () {
    "use strict";

    var THEME_KEY = "churchTheme";
    var DESIGN_KEY = "churchDesign";
    var VALID_THEMES = ["original", "blue", "olive", "purple"];
    var VALID_DESIGNS = ["classic", "liturgical", "split", "cathedral", "mobile"];

    function isSplitPage() {
        return document.documentElement.classList.contains("split-home");
    }

    function isCathedralPage() {
        return document.documentElement.classList.contains("cathedral-home");
    }

    function isMobileAppPage() {
        return document.documentElement.classList.contains("mobile-app-home");
    }

    function isAnyDesignPage() {
        return isMainIndexPage() || isSplitPage() || isMobileAppPage() || isCathedralPage();
    }

    function isMainIndexPage() {
        var path = window.location.pathname.toLowerCase();
        return path.endsWith("/") || path.endsWith("/index.html") || path === "index.html";
    }

    function readSaved(key, valid, fallback) {
        try {
            var value = window.localStorage.getItem(key);
            return valid.indexOf(value) !== -1 ? value : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function saveValue(key, value, defaultValue) {
        try {
            if (value === defaultValue) {
                window.localStorage.removeItem(key);
            } else {
                window.localStorage.setItem(key, value);
            }
        } catch (e) {
            // Storage unavailable; selection still applies for this session.
        }
    }

    function applyTheme(theme) {
        var safeTheme = VALID_THEMES.indexOf(theme) !== -1 ? theme : "original";
        if (safeTheme === "original") {
            document.documentElement.removeAttribute("data-theme");
        } else {
            document.documentElement.setAttribute("data-theme", safeTheme);
        }
        syncGroupState(".theme-option[data-theme-value]", "data-theme-value", safeTheme);
    }

    function applyDesign(design) {
        if (isSplitPage()) {
            document.documentElement.removeAttribute("data-mobile-view");
            document.documentElement.setAttribute("data-design", "split");
            syncGroupState(".theme-option[data-design-value]", "data-design-value", "split");
            return;
        }

        if (isCathedralPage()) {
            document.documentElement.removeAttribute("data-mobile-view");
            document.documentElement.setAttribute("data-design", "cathedral");
            syncGroupState(".theme-option[data-design-value]", "data-design-value", "cathedral");
            return;
        }

        if (isMobileAppPage()) {
            document.documentElement.removeAttribute("data-mobile-view");
            document.documentElement.setAttribute("data-design", "mobile");
            syncGroupState(".theme-option[data-design-value]", "data-design-value", "mobile");
            return;
        }

        if (design === "mobile") {
            document.documentElement.setAttribute("data-design", "mobile");
            document.documentElement.setAttribute("data-mobile-view", "true");
            syncGroupState(".theme-option[data-design-value]", "data-design-value", "mobile");
            return;
        }

        var safeDesign = VALID_DESIGNS.indexOf(design) !== -1 ? design : "classic";
        document.documentElement.removeAttribute("data-mobile-view");
        if (safeDesign === "classic") {
            document.documentElement.removeAttribute("data-design");
        } else {
            document.documentElement.setAttribute("data-design", safeDesign);
        }
        syncGroupState(".theme-option[data-design-value]", "data-design-value", safeDesign);
    }

    function applySavedDesign() {
        var savedDesign = readSaved(DESIGN_KEY, VALID_DESIGNS, "classic");
        try {
            if (window.localStorage.getItem("churchMobileView") === "true") {
                savedDesign = "mobile";
                window.localStorage.setItem(DESIGN_KEY, "mobile");
                window.localStorage.removeItem("churchMobileView");
            }
        } catch (e) {
            // Keep the normal saved design when storage is unavailable.
        }
        applyDesign(savedDesign);
    }

    function syncGroupState(selector, attr, activeValue) {
        var options = document.querySelectorAll(selector);
        for (var i = 0; i < options.length; i++) {
            var isSelected = options[i].getAttribute(attr) === activeValue;
            options[i].classList.toggle("is-active", isSelected);
            options[i].setAttribute("aria-checked", isSelected ? "true" : "false");
        }
        if (typeof window.updateLiturgicalSeason === "function") {
            window.updateLiturgicalSeason();
        }
    }

    // Apply saved preferences immediately before first paint to prevent flash.
    applyTheme(readSaved(THEME_KEY, VALID_THEMES, "original"));
    applySavedDesign();

    function initThemeMenu() {
        var toggle = document.getElementById("themeToggle");
        var menu = document.getElementById("themeMenu");

        applyTheme(readSaved(THEME_KEY, VALID_THEMES, "original"));
        applySavedDesign();

        window.addEventListener("storage", function (event) {
            if (event.key === THEME_KEY || event.key === null) {
                applyTheme(readSaved(THEME_KEY, VALID_THEMES, "original"));
            }
            if (event.key === DESIGN_KEY || event.key === null) {
                applySavedDesign();
            }
        });

        if (!toggle || !menu) {
            return;
        }

        var options = Array.prototype.slice.call(menu.querySelectorAll(".theme-option"));

        function isOpen() {
            return !menu.hasAttribute("hidden");
        }

        function setOpen(open, returnFocus) {
            if (open) {
                menu.removeAttribute("hidden");
                toggle.setAttribute("aria-expanded", "true");
            } else {
                menu.setAttribute("hidden", "");
                toggle.setAttribute("aria-expanded", "false");
                if (returnFocus) {
                    toggle.focus();
                }
            }
        }

        toggle.addEventListener("click", function (event) {
            event.stopPropagation();
            setOpen(!isOpen(), false);
        });

        toggle.addEventListener("keydown", function (event) {
            if (event.key === "ArrowDown" && !isOpen()) {
                event.preventDefault();
                setOpen(true, false);
                if (options.length > 0) {
                    options[0].focus();
                }
            }
        });

        options.forEach(function (option, index) {
            option.addEventListener("click", function (event) {
                event.stopPropagation();
                var selectedTheme = option.getAttribute("data-theme-value");
                var selectedDesign = option.getAttribute("data-design-value");

                if (selectedTheme) {
                    saveValue(THEME_KEY, selectedTheme, "original");
                    applyTheme(selectedTheme);
                }
                if (selectedDesign) {
                    saveValue(DESIGN_KEY, selectedDesign, "classic");
                    try {
                        window.localStorage.removeItem("churchMobileView");
                    } catch (e) {
                        // Storage unavailable; the current design still applies.
                    }
                    if (selectedDesign === "split" && !isSplitPage() && isAnyDesignPage()) {
                        window.location.href = "index-split.html";
                        return;
                    }
                    if (selectedDesign === "cathedral" && !isCathedralPage() && isAnyDesignPage()) {
                        window.location.href = "index-cathedral.html";
                        return;
                    }
                    if (selectedDesign === "mobile" && !isMobileAppPage() && isAnyDesignPage()) {
                        window.location.href = "index-mobile.html";
                        return;
                    }
                    if (selectedDesign !== "split" && selectedDesign !== "cathedral" && selectedDesign !== "mobile" && (isSplitPage() || isCathedralPage() || isMobileAppPage())) {
                        window.location.href = "index.html";
                        return;
                    }
                    applyDesign(selectedDesign);
                }
            });

            option.addEventListener("keydown", function (event) {
                if (event.key === "ArrowDown") {
                    event.preventDefault();
                    options[(index + 1) % options.length].focus();
                } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    options[(index - 1 + options.length) % options.length].focus();
                } else if (event.key === "Home") {
                    event.preventDefault();
                    options[0].focus();
                } else if (event.key === "End") {
                    event.preventDefault();
                    options[options.length - 1].focus();
                }
            });
        });

        document.addEventListener("click", function (event) {
            if (isOpen() && !menu.contains(event.target) && !toggle.contains(event.target)) {
                setOpen(false, false);
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && isOpen()) {
                event.preventDefault();
                setOpen(false, true);
            }
        });

    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initThemeMenu);
    } else {
        initThemeMenu();
    }
})();
