(function () {
    "use strict";

    /* =========================================================================
       EDIT HERE — NEW YEAR 2027 GREETING EXPIRY & BLESSING VERSES
       The greeting automatically hides after EXPIRY_DATE (YYYY-MM-DD).
       Add ?ny2027=1 to any URL to preview the greeting anytime.
       ========================================================================= */
    var EXPIRY_DATE = "2027-01-15";
    var PARISH_NAME = "St. Thomas Orthodox Syrian Church, Khadki";
    var SESSION_KEY = "stThomasNY2027Seen";

    var VERSES = [
        {
            text: "The Lord bless you and keep you; the Lord make his face shine upon you and be gracious to you.",
            ref: "Numbers 6:24\u201325"
        },
        {
            text: "For I know the plans I have for you, declares the Lord, plans for peace and not for evil, to give you a future and a hope.",
            ref: "Jeremiah 29:11"
        },
        {
            text: "The steadfast love of the Lord never ceases; his mercies never come to an end; they are new every morning.",
            ref: "Lamentations 3:22\u201323"
        },
        {
            text: "The Lord is my shepherd; there is nothing I shall want.",
            ref: "Psalm 23:1"
        },
        {
            text: "Those who hope in the Lord will renew their strength; they will soar on wings like eagles.",
            ref: "Isaiah 40:31"
        },
        {
            text: "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
            ref: "Proverbs 3:5\u20136"
        }
    ];

    function shouldShowGreeting() {
        try {
            if (new URLSearchParams(window.location.search).get("ny2027") === "1") {
                return true;
            }
        } catch (e) {
            // Ignore URL parsing issues
        }
        var today = new Date().toISOString().slice(0, 10);
        return today <= EXPIRY_DATE;
    }

    if (!shouldShowGreeting()) {
        return;
    }

    var verseIdx = Math.floor(Math.random() * VERSES.length);
    var backdrop = null;
    var openedEnvelope = false;

    function currentShareMessage() {
        var v = VERSES[verseIdx];
        return (
            "\u271D Blessed New Year 2027! \u2726\n\n" +
            "\u201C" + v.text + "\u201D\n" +
            "\u2014 " + v.ref + "\n\n" +
            "With prayers for peace, grace and joy for every family.\n" +
            PARISH_NAME
        );
    }

    function updateVerseUI() {
        var v = VERSES[verseIdx];
        var txt = document.getElementById("ny27VerseText");
        var ref = document.getElementById("ny27VerseRef");
        var wa = document.getElementById("ny27WhatsAppBtn");
        var note = document.getElementById("ny27CopyNote");
        if (txt) txt.textContent = "\u201C" + v.text + "\u201D";
        if (ref) ref.textContent = "\u2014 " + v.ref;
        if (wa) wa.href = "https://wa.me/?text=" + encodeURIComponent(currentShareMessage());
        if (note) note.hidden = true;
    }

    function openModal() {
        if (!backdrop) return;
        backdrop.hidden = false;
        // Force reflow so fade-in transitions smoothly
        void backdrop.offsetWidth;
        backdrop.classList.add("is-open");
        document.body.style.overflow = "hidden";
        try {
            window.sessionStorage.setItem(SESSION_KEY, "1");
        } catch (e) {
            // Storage unavailable
        }
        var closeBtn = document.getElementById("ny27CloseBtn");
        if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
        if (!backdrop) return;
        backdrop.classList.remove("is-open");
        document.body.style.overflow = "";
        setTimeout(function () {
            if (!backdrop.classList.contains("is-open")) {
                backdrop.hidden = true;
            }
        }, 280);
    }

    function revealEnvelope() {
        var env = document.getElementById("ny27EnvelopeBtn");
        var rev = document.getElementById("ny27Reveal");
        if (!env || !rev) return;
        openedEnvelope = true;
        env.hidden = true;
        rev.hidden = false;
        updateVerseUI();
    }

    function buildUI() {
        if (document.getElementById("ny27Backdrop")) return;

        // Floating corner button to open/re-open anytime
        var fab = document.createElement("button");
        fab.type = "button";
        fab.id = "ny27Fab";
        fab.className = "ny27-fab";
        fab.setAttribute("aria-label", "Open New Year 2027 Blessing card");
        fab.innerHTML = '<span class="ny27-fab-star" aria-hidden="true">\u2726</span><span>2027 Blessing</span>';
        fab.addEventListener("click", openModal);
        document.body.appendChild(fab);

        // Modal dialog
        backdrop = document.createElement("div");
        backdrop.id = "ny27Backdrop";
        backdrop.className = "ny27-backdrop";
        backdrop.setAttribute("role", "dialog");
        backdrop.setAttribute("aria-modal", "true");
        backdrop.setAttribute("aria-labelledby", "ny27Title");
        backdrop.hidden = true;

        backdrop.innerHTML =
            '<div class="ny27-dialog">' +
                '<button type="button" id="ny27CloseBtn" class="ny27-close" aria-label="Close New Year greeting">\u00D7</button>' +
                '<span class="ny27-kicker">\u2726 Epiphany &amp; New Year 2027 \u2726</span>' +
                '<h2 id="ny27Title" class="ny27-heading">Blessed New Year 2027</h2>' +
                '<p class="ny27-sub">' +
                    'Wishing every family of St. Thomas Orthodox Syrian Church a year ' +
                    'filled with peace, good health and God\u2019s abundant grace.' +
                '</p>' +

                '<button type="button" id="ny27EnvelopeBtn" class="ny27-envelope-btn">' +
                    '<span class="ny27-seal" aria-hidden="true">' +
                        '<span class="ny27-seal-cross">\u271D</span>' +
                        '<span class="ny27-seal-year">2027</span>' +
                    '</span>' +
                    '<span class="ny27-env-cta">Your New Year Scripture Blessing</span>' +
                    '<span class="ny27-env-hint">Tap to open envelope \u2726</span>' +
                '</button>' +

                '<div id="ny27Reveal" class="ny27-reveal" hidden>' +
                    '<div class="ny27-verse-card">' +
                        '<div class="ny27-verse-cross" aria-hidden="true">\u271D</div>' +
                        '<p id="ny27VerseText" class="ny27-verse-text"></p>' +
                        '<cite id="ny27VerseRef" class="ny27-verse-ref"></cite>' +
                    '</div>' +

                    '<div class="ny27-actions">' +
                        '<button type="button" id="ny27NextBtn" class="ny27-btn ny27-btn--outline">Another Verse \u2726</button>' +
                        '<button type="button" id="ny27CopyBtn" class="ny27-btn ny27-btn--primary">Copy Blessing</button>' +
                        '<a id="ny27WhatsAppBtn" class="ny27-btn ny27-btn--whatsapp" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>' +
                    '</div>' +
                    '<p id="ny27CopyNote" class="ny27-copy-note" role="status" aria-live="polite" hidden>Blessing copied \u2713</p>' +
                '</div>' +

                '<p class="ny27-footer-note">With prayers &bull; St. Thomas Orthodox Syrian Church, Khadki</p>' +
            '</div>';

        document.body.appendChild(backdrop);

        document.getElementById("ny27CloseBtn").addEventListener("click", closeModal);
        document.getElementById("ny27EnvelopeBtn").addEventListener("click", revealEnvelope);

        document.getElementById("ny27NextBtn").addEventListener("click", function () {
            verseIdx = (verseIdx + 1) % VERSES.length;
            updateVerseUI();
        });

        document.getElementById("ny27CopyBtn").addEventListener("click", function () {
            var msg = currentShareMessage();
            var note = document.getElementById("ny27CopyNote");
            var showDone = function () {
                if (note) {
                    note.textContent = "Blessing copied \u2713 — ready to paste & share.";
                    note.hidden = false;
                }
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(msg).then(showDone).catch(function () {
                    fallbackCopy(msg, showDone);
                });
            } else {
                fallbackCopy(msg, showDone);
            }
        });

        backdrop.addEventListener("click", function (e) {
            if (e.target === backdrop) closeModal();
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && backdrop && backdrop.classList.contains("is-open")) {
                closeModal();
            }
        });

        // Auto-open once per browser session (or whenever ?ny2027=1 is present)
        var forcePreview = false;
        try {
            forcePreview = new URLSearchParams(window.location.search).get("ny2027") === "1";
        } catch (e) {}

        var seen = false;
        try {
            seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
        } catch (e) {}

        if (forcePreview || !seen) {
            setTimeout(openModal, 550);
        }
    }

    function fallbackCopy(text, done) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand("copy");
            done();
        } catch (e) {}
        document.body.removeChild(ta);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", buildUI);
    } else {
        buildUI();
    }
})();
