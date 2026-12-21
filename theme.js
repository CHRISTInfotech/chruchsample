(function () {
    "use strict";

    var STORAGE_KEY = "churchTheme";
    var VALID_THEMES = ["original", "blue", "olive", "purple"];

    function readSavedTheme() {
        try {
            var value = window.localStorage.getItem(STORAGE_KEY);
            return VALID_THEMES.indexOf(value) !== -1 ? value : "original";
        } catch (e) {
            return "original";
        }
    }

    function saveTheme(theme) {
        try {
            if (theme === "original") {
                window.localStorage.removeItem(STORAGE_KEY);
            } else {
                window.localStorage.setItem(STORAGE_KEY, theme);
            }
        } catch (e) {
            // Storage unavailable; theme still applies for this view.
        }
    }

    function applyTheme(theme) {
        var safeTheme = VALID_THEMES.indexOf(theme) !== -1 ? theme : "original";
        if (safeTheme === "original") {
            document.documentElement.removeAttribute("data-theme");
        } else {
            document.documentElement.setAttribute("data-theme", safeTheme);
        }
        syncMenuState(safeTheme);
    }

    function syncMenuState(theme) {
        var options = document.querySelectorAll(".theme-option");
        for (var i = 0; i < options.length; i++) {
            var isSelected = options[i].getAttribute("data-theme-value") === theme;
            options[i].classList.toggle("is-active", isSelected);
            options[i].setAttribute("aria-checked", isSelected ? "true" : "false");
        }
    }

    // Apply immediately so the saved shade is visible before first paint.
    applyTheme(readSavedTheme());

    function initThemeMenu() {
        var toggle = document.getElementById("themeToggle");
        var menu = document.getElementById("themeMenu");
        var currentTheme = readSavedTheme();

        applyTheme(currentTheme);

        window.addEventListener("storage", function (event) {
            if (event.key === STORAGE_KEY) {
                applyTheme(readSavedTheme());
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
            option.addEventListener("click", function () {
                var selected = option.getAttribute("data-theme-value");
                saveTheme(selected);
                applyTheme(selected);
                setOpen(false, true);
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
