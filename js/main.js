/* MateKIT – matekit.hu progresszív JavaScript
   Minden tartalom JavaScript nélkül is 100%-ban olvasható és indexelhető. */
(function () {
  "use strict";

  // 1. Témaváltó (világos / sötét mód)
  var themeBtn = document.querySelector("[data-theme-toggle]");
  function currentTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function updateThemeButton() {
    if (!themeBtn) return;
    var isDark = currentTheme() === "dark";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute(
      "aria-label",
      isDark ? "Váltás világos módra" : "Váltás sötét módra"
    );
    themeBtn.setAttribute(
      "title",
      isDark ? "Váltás világos módra" : "Váltás sötét módra"
    );
  }

  if (themeBtn) {
    updateThemeButton();
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("matekit-theme", next);
      } catch (_) {}
      updateThemeButton();
    });
  }

  // 2. Mobil navigáció
  var menuBtn = document.querySelector("[data-menu-toggle]");
  var nav = document.getElementById("primary-nav");

  function setMenuOpen(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Menü bezárása" : "Menü megnyitása");
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setMenuOpen(!nav.classList.contains("is-open"));
    });

    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  // 3. Modulkereső és szűrő (modulok.html)
  var searchInput = document.getElementById("module-search");
  var moduleCards = Array.prototype.slice.call(document.querySelectorAll(".module-card"));
  var typeChips = Array.prototype.slice.call(document.querySelectorAll("[data-filter-type]"));
  var catChips = Array.prototype.slice.call(document.querySelectorAll("[data-filter-category]"));
  var countEl = document.getElementById("module-count");
  var emptyEl = document.getElementById("module-empty");
  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-module-section]"));

  function normalize(str) {
    return (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  if (moduleCards.length > 0) {
    var activeType = "all";
    var activeCategory = "all";

    var indexedCards = moduleCards.map(function (card) {
      return {
        el: card,
        type: card.getAttribute("data-type") || "",
        category: card.getAttribute("data-category") || "",
        text: normalize(card.textContent)
      };
    });

    function applyFilters() {
      var query = normalize(searchInput ? searchInput.value.trim() : "");
      var visibleTotal = 0;

      indexedCards.forEach(function (item) {
        var matchType = activeType === "all" || item.type === activeType;
        var matchCat = activeCategory === "all" || item.category === activeCategory;
        var matchQuery = !query || item.text.indexOf(query) !== -1;
        var show = matchType && matchCat && matchQuery;
        item.el.hidden = !show;
        if (show) visibleTotal++;
      });

      sections.forEach(function (sec) {
        var anyVisible = sec.querySelector(".module-card:not([hidden])") !== null;
        sec.hidden = !anyVisible;
      });

      if (countEl) {
        countEl.textContent = visibleTotal + " / " + moduleCards.length + " modul megjelenítve";
      }
      if (emptyEl) {
        emptyEl.hidden = visibleTotal !== 0;
      }
    }

    typeChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeType = chip.getAttribute("data-filter-type") || "all";
        typeChips.forEach(function (c) {
          c.setAttribute("aria-pressed", String(c === chip));
        });
        applyFilters();
      });
    });

    catChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCategory = chip.getAttribute("data-filter-category") || "all";
        catChips.forEach(function (c) {
          c.setAttribute("aria-pressed", String(c === chip));
        });
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilters);
    }

    // URL query paraméter támogatás (pl. modulok.html?kategoria=geometria)
    try {
      var params = new URLSearchParams(window.location.search);
      var initialCat = params.get("kategoria");
      var initialType = params.get("tipus");
      if (initialType) {
        var matchingTypeBtn = typeChips.find(function (c) {
          return c.getAttribute("data-filter-type") === initialType;
        });
        if (matchingTypeBtn) {
          activeType = initialType;
          typeChips.forEach(function (c) {
            c.setAttribute("aria-pressed", String(c === matchingTypeBtn));
          });
        }
      }
      if (initialCat) {
        var matchingCatBtn = catChips.find(function (c) {
          return c.getAttribute("data-filter-category") === initialCat;
        });
        if (matchingCatBtn) {
          activeCategory = initialCat;
          catChips.forEach(function (c) {
            c.setAttribute("aria-pressed", String(c === matchingCatBtn));
          });
        }
      }
    } catch (_) {}

    applyFilters();
  }

  // 4. E-mail cím másolása (kapcsolat.html)
  var copyButtons = document.querySelectorAll("[data-copy-email]");
  copyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-copy-email") || "matekit.dev@gmail.com";
      var feedback = btn.parentElement ? btn.parentElement.querySelector(".copy-feedback") : null;

      function showFeedback(text) {
        if (feedback) {
          feedback.textContent = text;
          window.setTimeout(function () {
            feedback.textContent = "";
          }, 3000);
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () { showFeedback("Kimásolva!"); },
          function () { showFeedback("E-mail: " + email); }
        );
      } else {
        showFeedback("E-mail: " + email);
      }
    });
  });

  // 5. Scroll-reveal animációk (progresszív, csökkentett mozgást tiszteletben tartva)
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealEls.length > 0 && !prefersReducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("has-reveal");

    var staggerParents = [".grid-2", ".grid-3", ".grid-auto", ".faq-list"];
    revealEls.forEach(function (el) {
      var parent = el.parentElement;
      if (parent && staggerParents.some(function (sel) { return parent.matches(sel); })) {
        var siblings = Array.prototype.slice.call(parent.children).filter(function (c) {
          return c.hasAttribute("data-reveal");
        });
        var idx = siblings.indexOf(el);
        if (idx > 0) {
          el.style.setProperty("--reveal-delay", ((idx % 6) * 65) + "ms");
        }
      }
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    var viewportH = window.innerHeight || document.documentElement.clientHeight || 800;
    revealEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < viewportH * 0.96 && rect.bottom > 0) {
        el.classList.add("is-visible");
      } else {
        observer.observe(el);
      }
    });
  }

  // 6. Eszközfüggő platform-kiemelés (Android -> Google Play, egyéb -> Webalkalmazás)
  var platformCards = Array.prototype.slice.call(document.querySelectorAll("[data-platform]"));
  if (platformCards.length > 0) {
    var ua = navigator.userAgent || "";
    var isAndroid = /android/i.test(ua);
    var targetPlatform = isAndroid ? "android" : "web";

    platformCards.forEach(function (card) {
      if (card.getAttribute("data-platform") === targetPlatform) {
        card.classList.add("is-recommended-device");
        var badge = card.querySelector("[data-device-badge]");
        if (badge) {
          badge.hidden = false;
        }
        var cta = card.querySelector("[data-platform-cta]");
        if (cta) {
          cta.classList.remove("btn-secondary");
          cta.classList.add("btn-primary");
        }
      }
    });
  }
})();
