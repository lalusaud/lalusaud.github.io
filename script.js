/*
 * Portfolio interactions — vanilla JavaScript, no dependencies.
 *
 * Responsibilities
 *  1. Fill the page with profile details from data.js
 *  2. Light / dark theme with localStorage persistence
 *  3. Mobile menu, sticky-header state, scroll progress and active nav link
 *  4. Render projects and filterable AI model tests from data.js
 *  5. Copy prompts, copy the email address, screenshot lightbox, mailto form
 */
(function () {
  "use strict";

  var data = window.PORTFOLIO;
  if (!data) {
    console.error("data.js did not load. Make sure it is included before script.js.");
    return;
  }

  var profile = data.profile || {};
  var projects = Array.isArray(data.projects) ? data.projects : [];
  var tests = Array.isArray(data.tests) ? data.tests : [];

  var THEME_KEY = "portfolio-theme";
  var PROJECT_THEMES = ["ember", "cobalt", "moss", "plum"];
  var root = document.documentElement;
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                      */
  /* ------------------------------------------------------------------ */

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  // Escape text before it goes into a template literal / innerHTML.
  function escapeHTML(value) {
    return String(value === undefined || value === null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  // Only allow web-safe links from data.js. Relative paths are OK too.
  function safeUrl(value) {
    var raw = String(value || "").trim();
    if (!raw) return "";
    try {
      var parsed = new URL(raw, window.location.href);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? raw : "";
    } catch (error) {
      return "";
    }
  }

  function getInitials(name) {
    var words = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return "LS";
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
  }

  // Bullet-separated roles may wrap between roles, never in the middle of one.
  function formatRoleForDisplay(value) {
    var text = String(value || "").trim();
    if (text.indexOf("•") === -1) return text;
    return text.split("•").map(function (part) {
      return part.trim().replace(/\s+/g, "\u00a0");
    }).join("\u00a0• ");
  }

  function padNumber(number) {
    return String(number).padStart(2, "0");
  }

  function liveMessage(message) {
    var region = $("#live-region");
    if (!region) return;
    region.textContent = "";
    // A tiny delay lets screen readers re-announce repeated messages.
    window.setTimeout(function () { region.textContent = message; }, 30);
  }

  /* ------------------------------------------------------------------ */
  /* 1. Profile                                                         */
  /* ------------------------------------------------------------------ */

  function initProfile() {
    if (!profile.initials) profile.initials = getInitials(profile.name);

    $$("[data-profile]").forEach(function (element) {
      var key = element.getAttribute("data-profile");
      if (profile[key] !== undefined && profile[key] !== null) {
        element.textContent = key === "title" ? formatRoleForDisplay(profile[key]) : profile[key];
      }
    });

    var photo = $("[data-profile-photo]");
    if (photo) {
      if (profile.photo) photo.setAttribute("src", profile.photo);
      photo.setAttribute("alt", "Portrait of " + (profile.name || "the site owner"));
    }

    $$("[data-profile-link]").forEach(function (link) {
      var key = link.getAttribute("data-profile-link");
      var raw = String(profile[key] || "").trim();
      var href = key === "email" && raw ? "mailto:" + raw : safeUrl(raw);

      if (!href) {
        // Hide the whole social list item when a link is left blank.
        var wrapper = link.closest("[data-social]");
        (wrapper || link).hidden = true;
        return;
      }
      link.setAttribute("href", href);
    });

    var brand = $(".brand");
    if (brand && profile.name) brand.setAttribute("aria-label", profile.name + " — back to top");

    var currentlyList = $("#currently-list");
    if (currentlyList && Array.isArray(profile.currently)) {
      currentlyList.innerHTML = profile.currently
        .filter(function (item) { return String(item).trim(); })
        .map(function (item) { return "<li>" + escapeHTML(item) + "</li>"; })
        .join("");
      var nowSection = currentlyList.closest(".terminal-section");
      if (nowSection) nowSection.hidden = currentlyList.children.length === 0;
    }

    // Keep the document metadata in sync with the profile too.
    if (profile.name) {
      var fullTitle = profile.title ? profile.name + " — " + profile.title : profile.name;
      document.title = fullTitle;
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", fullTitle);
      var author = document.querySelector('meta[name="author"]');
      if (author) author.setAttribute("content", profile.name);
    }
    if (profile.bio) {
      var description = document.querySelector('meta[name="description"]');
      var ogDescription = document.querySelector('meta[property="og:description"]');
      // Line breaks are readable in the hero, but meta descriptions need one line.
      // Join lines with an em dash, or a plain space when the previous line ends a sentence.
      var bioDescription = String(profile.bio).split(/\s*\n+\s*/).reduce(function (text, line) {
        if (!text) return line;
        return text + (/[.!?]$/.test(text) ? " " : " — ") + line;
      }, "").replace(/\s+/g, " ").trim();
      if (description) description.setAttribute("content", bioDescription);
      if (ogDescription) ogDescription.setAttribute("content", bioDescription);
    }

    var form = $("#contact-form");
    if (form && profile.email) form.setAttribute("action", "mailto:" + profile.email);
  }

  /* ------------------------------------------------------------------ */
  /* 2. Theme                                                           */
  /* ------------------------------------------------------------------ */

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(theme) {
    var next = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", next);

    var toggle = $("#theme-toggle");
    if (toggle) {
      toggle.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
      toggle.setAttribute("aria-label", "Dark mode");
      toggle.setAttribute("title", next === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }

    var themeColor = $("#meta-theme-color");
    if (themeColor) themeColor.setAttribute("content", next === "dark" ? "#080b0a" : "#f3f5ef");
  }

  function initTheme() {
    var toggle = $("#theme-toggle");
    applyTheme(currentTheme());

    if (toggle) {
      toggle.addEventListener("click", function () {
        var next = currentTheme() === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          window.localStorage.setItem(THEME_KEY, next);
        } catch (error) {
          // Private browsing or disabled storage: the theme still switches for this page view.
        }
      });
    }

  }

  /* ------------------------------------------------------------------ */
  /* 3. Mobile navigation                                               */
  /* ------------------------------------------------------------------ */

  function initMenu() {
    var toggle = $("#menu-toggle");
    var nav = $("#primary-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      nav.classList.toggle("is-open", open);
    }

    function isOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }

    toggle.addEventListener("click", function () {
      setOpen(!isOpen());
    });

    // Close after choosing a destination.
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        toggle.focus({ preventScroll: true });
      }
    });

    document.addEventListener("click", function (event) {
      if (!isOpen()) return;
      if (!event.target.closest("#primary-nav") && !event.target.closest("#menu-toggle")) setOpen(false);
    });

    // If the viewport grows into the desktop layout, reset the mobile state.
    if (window.matchMedia) {
      var desktop = window.matchMedia("(min-width: 901px)");
      var closeOnDesktop = function (event) { if (event.matches) setOpen(false); };
      if (desktop.addEventListener) desktop.addEventListener("change", closeOnDesktop);
      else if (desktop.addListener) desktop.addListener(closeOnDesktop);
      if (desktop.matches) setOpen(false);
    }

    // Resize events cover older browsers and device-emulation tools where the
    // media-query "change" event may not fire.
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 901 && isOpen()) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. Sticky header: shadow, scroll progress, active link             */
  /* ------------------------------------------------------------------ */

  function initHeader() {
    var header = $("#site-header");
    if (!header) return;

    var progressBar = $("#scroll-progress-bar");
    var links = $$(".nav-link");
    var sections = links
      .map(function (link) { return document.querySelector(link.getAttribute("href")); })
      .filter(Boolean);
    var ticking = false;

    function update() {
      ticking = false;
      var scrollY = window.scrollY || root.scrollTop || 0;
      header.classList.toggle("is-scrolled", scrollY > 8);

      var maxScroll = root.scrollHeight - window.innerHeight;
      var progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      if (progressBar) progressBar.style.transform = "scaleX(" + progress.toFixed(4) + ")";

      // The "reading line" sits around the upper third of the viewport.
      var readingLine = (header.offsetHeight || 72) + Math.min(window.innerHeight * 0.34, 280);
      var activeId = sections.length ? sections[0].id : "";
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= readingLine) activeId = section.id;
      });
      if (maxScroll > 0 && scrollY >= maxScroll - 2 && sections.length) {
        activeId = sections[sections.length - 1].id;
      }

      links.forEach(function (link) {
        var active = link.getAttribute("href") === "#" + activeId;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("load", requestUpdate);
    update();
  }

  /* ------------------------------------------------------------------ */
  /* 5. Scroll-in reveal (progressive enhancement; CSS handles motion)  */
  /* ------------------------------------------------------------------ */

  function initReveal() {
    var items = $$("[data-reveal]");

    if (!("IntersectionObserver" in window) || reduceMotion.matches) {
      function showAll(rootNode) {
        $$("[data-reveal]", rootNode || document).forEach(function (item) {
          item.classList.add("is-visible");
        });
      }
      showAll(document);
      return showAll;
    }

    var observer = new IntersectionObserver(function (entries, instance) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        instance.unobserve(entry.target);
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -7% 0px" });

    function observe(rootNode) {
      $$("[data-reveal]:not(.is-visible):not(.is-observed)", rootNode || document).forEach(function (item) {
        item.classList.add("is-observed");
        observer.observe(item);
      });
    }

    observe(document);
    return observe;
  }

  /* ------------------------------------------------------------------ */
  /* 6. Projects                                                        */
  /* ------------------------------------------------------------------ */

  function projectCardTemplate(project, index) {
    var id = project.id || "project-" + (index + 1);
    var name = project.name || "Untitled project";
    var theme = PROJECT_THEMES.indexOf(project.theme) !== -1 ? project.theme : "ember";
    var tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
    var liveUrl = safeUrl(project.liveUrl);
    var sourceUrl = safeUrl(project.sourceUrl);
    var year = String(project.year || "").trim();
    var category = String(project.category || "Project").trim();
    var image = String(project.image || "").trim();
    var imageCaption = String(project.imageCaption || "").trim();

    var tagMarkup = tags.length
      ? '<ul class="tag-list" aria-label="Tech stack">' +
          tags.map(function (tag) { return '<li class="tag">' + escapeHTML(tag) + "</li>"; }).join("") +
        "</ul>"
      : "";

    var links = "";
    if (liveUrl) {
      links +=
        '<a class="project-link project-link--live" href="' + escapeHTML(liveUrl) + '" target="_blank" rel="noopener noreferrer" ' +
        'aria-label="' + escapeHTML(name) + ' live demo (opens in a new tab)">Live demo ' +
        '<svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-arrow-up-right"></use></svg></a>';
    }
    if (sourceUrl) {
      links +=
        '<a class="project-link project-link--source" href="' + escapeHTML(sourceUrl) + '" target="_blank" rel="noopener noreferrer" ' +
        'aria-label="' + escapeHTML(name) + ' source code (opens in a new tab)">Source code ' +
        '<svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-code"></use></svg></a>';
    }

    var mediaMarkup = image
      ? '<figure class="project-media">' +
          '<img src="' + escapeHTML(image) + '" alt="' + escapeHTML(project.imageAlt || name + " screenshot") + '" width="1440" height="900" loading="lazy" decoding="async">' +
          (imageCaption ? "<figcaption>" + escapeHTML(imageCaption) + "</figcaption>" : "") +
        "</figure>"
      : "";

    return (
      '<article class="project-card' + (project.featured ? " project-card--featured" : "") + '" data-project-id="' + escapeHTML(id) + '" data-theme="' + theme + '" data-reveal style="--reveal-delay:' + Math.min(index, 5) * 70 + 'ms">' +
        '<div class="window-bar project-bar" aria-hidden="true">' +
          '<span class="window-dots window-dots--mini"><i></i><i></i><i></i></span>' +
          '<span class="window-title">~/projects/' + escapeHTML(id) + "</span>" +
          '<span class="project-index">' + padNumber(index + 1) + "</span>" +
        "</div>" +
        '<div class="project-body' + (image ? " project-body--with-media" : "") + '">' +
          '<div class="project-content">' +
            '<div class="project-meta">' +
              '<span class="project-category">' + escapeHTML(category) + "</span>" +
              (year ? '<span class="project-sep" aria-hidden="true">/</span><span class="project-year">' + escapeHTML(year) + "</span>" : "") +
              (project.featured ? '<span class="featured-badge">featured</span>' : "") +
            "</div>" +
            '<h3 class="project-title">' + escapeHTML(name) + "</h3>" +
            '<p class="project-description">' + escapeHTML(project.description || "") + "</p>" +
            tagMarkup +
            (links ? '<div class="project-links">' + links + "</div>" : "") +
          "</div>" +
          mediaMarkup +
        "</div>" +
      "</article>"
    );
  }

  function initProjects(observeReveals) {
    var grid = $("#projects-grid");
    if (!grid) return;

    grid.classList.toggle("projects-grid--single", projects.length === 1);
    grid.classList.toggle("projects-grid--pair", projects.length === 2);

    if (!projects.length) {
      grid.innerHTML =
        '<div class="empty-state empty-state--inline">' +
          '<h3>No projects yet.</h3>' +
          "<p>Add your first project to the projects array in data.js and it will appear here.</p>" +
        "</div>";
      return;
    }

    grid.innerHTML = projects.map(projectCardTemplate).join("");
    if (observeReveals) observeReveals(grid);
  }

  /* ------------------------------------------------------------------ */
  /* 7. AI model tests + model/category filters                         */
  /* ------------------------------------------------------------------ */

  var filterState = { model: "all", category: "all" };

  function uniqueValues(key) {
    var seen = Object.create(null);
    return tests.reduce(function (values, test) {
      var value = String(test[key] || "").trim();
      if (value && !seen[value]) {
        seen[value] = true;
        values.push(value);
      }
      return values;
    }, []);
  }

  function testModels(test) {
    if (Array.isArray(test.models)) {
      return test.models.map(function (model) { return String(model || "").trim(); }).filter(Boolean);
    }
    // Backward-compatible fallback for single-model entries.
    var single = String(test.model || "").trim();
    return single ? [single] : [];
  }

  function testCardTemplate(test, originalIndex, visibleIndex) {
    var id = test.id || "test-" + (originalIndex + 1);
    var name = test.name || "Untitled test";
    var category = String(test.category || "Experiment").trim();
    var models = testModels(test);
    var date = String(test.date || "").trim();
    var promptText = String(test.prompt || "No prompt added.");
    var shots = Array.isArray(test.screenshots)
      ? test.screenshots.filter(function (shot) { return shot && shot.src; })
      : [];

    var modelsMarkup = models.length
      ? models.map(function (model) {
          return '<span class="model-badge"><span class="model-dot" aria-hidden="true"></span>' + escapeHTML(model) + "</span>";
        }).join("")
      : '<span class="model-badge"><span class="model-dot" aria-hidden="true"></span>Unknown model</span>';

    // Very long prompts start collapsed; the native details element handles keyboard and screen readers.
    var promptMarkup = (promptText.length > 700 || promptText.split("\n").length > 12)
      ? '<details class="prompt-details">' +
          '<summary>' +
            '<span class="prompt-toggle" aria-hidden="true"></span>' +
            '<span class="prompt-summary-text">Show full prompt</span>' +
            '<span class="prompt-summary-meta">' + promptText.length.toLocaleString("en-US") + " characters</span>" +
          "</summary>" +
          '<pre class="prompt-text"><code>' + escapeHTML(promptText) + "</code></pre>" +
        "</details>"
      : '<pre class="prompt-text"><code>' + escapeHTML(promptText) + "</code></pre>";

    var shotsMarkup = "";
    if (shots.length) {
      shotsMarkup =
        '<div class="test-shots">' +
          shots.map(function (shot, shotIndex) {
            var caption = String(shot.caption || "").trim();
            var alt = String(shot.alt || caption || name + " screenshot").trim();
            var label = "Open screenshot " + (shotIndex + 1) + " of " + shots.length + (caption ? ": " + caption : "");
            return (
              '<figure class="shot">' +
                '<button class="shot-button" type="button" data-test-id="' + escapeHTML(id) + '" data-shot-index="' + shotIndex + '" ' +
                  'aria-haspopup="dialog" aria-label="' + escapeHTML(label) + '">' +
                  '<img src="' + escapeHTML(shot.src) + '" alt="' + escapeHTML(alt) + '" loading="lazy" decoding="async" width="1280" height="800">' +
                  '<span class="shot-zoom" aria-hidden="true">' +
                    '<svg class="icon" focusable="false"><use href="#icon-expand"></use></svg><span>View</span>' +
                  "</span>" +
                "</button>" +
                (caption ? '<figcaption class="shot-caption">' + escapeHTML(caption) + "</figcaption>" : "") +
              "</figure>"
            );
          }).join("") +
        "</div>";
    }

    // Build links for tests that have them
    var buildLinksMarkup = "";
    if (test.builds && Array.isArray(test.builds) && test.builds.length) {
      buildLinksMarkup =
        '<div class="test-builds">' +
          '<span class="test-builds-label">Live builds</span>' +
          '<div class="test-builds-links">' +
            test.builds.map(function (build) {
              return '<a class="build-link" href="' + escapeHTML(build.href) + '" target="_blank" rel="noopener noreferrer">' +
                '<span class="build-model">' + escapeHTML(build.model) + '</span>' +
                '<svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-arrow-right"></use></svg>' +
              "</a>";
            }).join("") +
          "</div>" +
        "</div>";
    }

    return (
      '<article class="test-card" data-test-id="' + escapeHTML(id) + '" data-reveal style="--reveal-delay:' + Math.min(visibleIndex, 3) * 70 + 'ms">' +
        '<div class="test-head">' +
          '<span class="test-number">T—' + padNumber(originalIndex + 1) + "</span>" +
          '<span class="pill pill--category">' + escapeHTML(category) + "</span>" +
          (date ? '<span class="test-date">' + escapeHTML(date) + "</span>" : "") +
        "</div>" +
        '<h3 class="test-title">' + escapeHTML(name) + "</h3>" +
        '<p class="test-desc">' + escapeHTML(test.description || "") + "</p>" +
        '<p class="test-model">' +
          '<span class="test-model-label">' + (models.length > 1 ? "Models" : "Model") + "</span>" +
          modelsMarkup +
        "</p>" +
        buildLinksMarkup +

        '<div class="prompt-block">' +
          '<div class="io-head">' +
            '<span class="io-label"><svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-sparkle"></use></svg>Input / Prompt</span>' +
            '<button class="copy-button copy-prompt" type="button" aria-label="Copy prompt for ' + escapeHTML(name) + '">' +
              '<svg class="icon icon-copy" aria-hidden="true" focusable="false"><use href="#icon-copy"></use></svg>' +
              '<svg class="icon icon-check" aria-hidden="true" focusable="false"><use href="#icon-check"></use></svg>' +
              '<span class="copy-label">Copy</span>' +
            "</button>" +
          "</div>" +
          promptMarkup +
        "</div>" +

        '<div class="result-block">' +
          '<div class="io-head">' +
            '<span class="io-label"><svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-sparkle"></use></svg>Output / Result</span>' +
          "</div>" +
          '<p class="result-text">' + escapeHTML(test.result || "No result added yet.") + "</p>" +
        "</div>" +

        shotsMarkup +
      "</article>"
    );
  }

  function buildFilterChips(container, type, options, allLabel) {
    if (!container) return;
    container.innerHTML = options.map(function (value) {
      var isAll = value === "all";
      return (
        '<button class="filter-chip" type="button" data-filter="' + type + '" data-value="' + escapeHTML(value) + '" aria-pressed="' + isAll + '">' +
          escapeHTML(isAll ? allLabel : value) +
        "</button>"
      );
    }).join("");
  }

  function initTests(observeReveals) {
    var grid = $("#tests-grid");
    var status = $("#tests-status");
    var clearButton = $("#clear-filters");
    var filterRoot = $("#filter-bar");
    var emptyState = $("#tests-empty");
    var emptyReset = $("#empty-reset");
    if (!grid) return;

    grid.classList.toggle("tests-grid--single", tests.length === 1);

    if (!tests.length) {
      if (filterRoot) filterRoot.hidden = true;
      grid.innerHTML = "";
      if (status) status.textContent = "No experiments yet.";
      if (emptyState) {
        var emptyHeading = $("h3", emptyState);
        var emptyCopy = $("p", emptyState);
        if (emptyHeading) emptyHeading.textContent = "No AI tests yet.";
        if (emptyCopy) emptyCopy.textContent = "Add your first experiment to the tests array in data.js and it will appear here.";
        if (emptyReset) emptyReset.hidden = true;
        emptyState.hidden = false;
      }
      return;
    }

    var models = tests.reduce(function (values, test) {
      testModels(test).forEach(function (model) {
        if (values.indexOf(model) === -1) values.push(model);
      });
      return values;
    }, []);
    var categories = uniqueValues("category");

    buildFilterChips($("#model-filters"), "model", ["all"].concat(models), "All models");
    buildFilterChips($("#category-filters"), "category", ["all"].concat(categories), "All categories");

    function hasActiveFilters() {
      return filterState.model !== "all" || filterState.category !== "all";
    }

    function syncFilterButtons() {
      $$(".filter-chip", filterRoot).forEach(function (button) {
        var selected = filterState[button.getAttribute("data-filter")] === button.getAttribute("data-value");
        button.setAttribute("aria-pressed", selected ? "true" : "false");
      });
    }

    function renderTests() {
      var filtered = tests.filter(function (test) {
        var category = String(test.category || "Experiment").trim();
        var matchesModel = filterState.model === "all" || testModels(test).indexOf(filterState.model) !== -1;
        var matchesCategory = filterState.category === "all" || category === filterState.category;
        return matchesModel && matchesCategory;
      });

      grid.innerHTML = filtered.map(function (test) {
        return testCardTemplate(test, tests.indexOf(test), filtered.indexOf(test));
      }).join("");

      var showingAll = !hasActiveFilters();
      var plural = tests.length === 1 ? "experiment" : "experiments";
      if (status) {
        status.textContent = showingAll
          ? "Showing all " + tests.length + " " + plural + "."
          : "Showing " + filtered.length + " of " + tests.length + " " + plural + ".";
      }

      grid.hidden = filtered.length === 0;
      if (emptyState) emptyState.hidden = filtered.length !== 0;
      if (clearButton) clearButton.hidden = !hasActiveFilters();

      if (observeReveals && filtered.length) observeReveals(grid);
    }

    function applyFilters() {
      syncFilterButtons();
      renderTests();
    }

    function resetFilters(moveFocus) {
      filterState.model = "all";
      filterState.category = "all";
      applyFilters();
      if (moveFocus) {
        var firstChip = $('[data-filter="model"][data-value="all"]', filterRoot);
        if (firstChip) firstChip.focus();
      }
    }

    if (filterRoot) {
      filterRoot.addEventListener("click", function (event) {
        var chip = event.target.closest(".filter-chip");
        if (chip) {
          var type = chip.getAttribute("data-filter");
          var value = chip.getAttribute("data-value");
          if (filterState[type] === value) return;
          filterState[type] = value;
          applyFilters();
          return;
        }
        if (event.target === clearButton) resetFilters(true);
      });
    }

    if (emptyReset) {
      emptyReset.addEventListener("click", function () { resetFilters(true); });
    }

    // Prompt copy buttons and screenshot buttons live inside #tests-grid.
    grid.addEventListener("click", function (event) {
      var copyButton = event.target.closest(".copy-prompt");
      if (copyButton) {
        var code = $("code", copyButton.closest(".prompt-block"));
        if (code) copyFromButton(copyButton, code.textContent || "", "Prompt copied to clipboard.");
        return;
      }

      var shotButton = event.target.closest(".shot-button");
      if (shotButton) {
        openLightbox(
          shotButton.getAttribute("data-test-id"),
          Number(shotButton.getAttribute("data-shot-index")),
          shotButton
        );
      }
    });

    applyFilters();
  }

  /* ------------------------------------------------------------------ */
  /* 8. Clipboard helpers                                               */
  /* ------------------------------------------------------------------ */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "-9999px";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    helper.setSelectionRange(0, helper.value.length);
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (error) { copied = false; }
    helper.remove();
    return copied;
  }

  function copyFromButton(button, text, successMessage) {
    copyText(text).then(function (copied) {
      var label = $(".copy-label", button);
      var originalLabel = button.getAttribute("data-copy-label") || (label ? label.textContent : "Copy");
      button.setAttribute("data-copy-label", originalLabel);

      window.clearTimeout(button._copyResetTimer);
      button.classList.toggle("is-copied", copied);
      button.classList.toggle("is-copy-error", !copied);
      if (label) label.textContent = copied ? "Copied" : "Try again";

      liveMessage(copied ? successMessage : "Copy failed. Select the text and copy it manually.");

      button._copyResetTimer = window.setTimeout(function () {
        button.classList.remove("is-copied", "is-copy-error");
        if (label) label.textContent = originalLabel;
      }, 2000);
    });
  }

  function initCopyEmail() {
    var button = $("#copy-email");
    if (!button) return;
    button.addEventListener("click", function () {
      if (!profile.email) {
        liveMessage("No email address is set in data.js.");
        return;
      }
      copyFromButton(button, profile.email, "Email address copied to clipboard.");
    });
  }

  /* ------------------------------------------------------------------ */
  /* 9. Screenshot lightbox                                             */
  /* ------------------------------------------------------------------ */

  var lightboxState = { test: null, shots: [], index: 0 };
  var lastLightboxTrigger = null;

  function setLightboxContent() {
    var dialog = $("#lightbox");
    var image = $("#lightbox-image");
    var caption = $("#lightbox-caption");
    var count = $("#lightbox-count");
    var prev = $("#lightbox-prev");
    var next = $("#lightbox-next");
    if (!dialog || !image || !lightboxState.test) return;

    var shot = lightboxState.shots[lightboxState.index];
    if (!shot) return;

    image.setAttribute("src", shot.src);
    image.setAttribute("alt", shot.alt || shot.caption || lightboxState.test.name + " screenshot");
    if (caption) caption.textContent = shot.caption || shot.alt || lightboxState.test.name;
    if (count) count.textContent = (lightboxState.index + 1) + " / " + lightboxState.shots.length;
    dialog.setAttribute("aria-label", "Screenshots for " + lightboxState.test.name);

    var multiple = lightboxState.shots.length > 1;
    if (prev) prev.hidden = !multiple;
    if (next) next.hidden = !multiple;
  }

  function stepLightbox(direction) {
    if (!lightboxState.shots.length) return;
    var total = lightboxState.shots.length;
    lightboxState.index = (lightboxState.index + direction + total) % total;
    setLightboxContent();
  }

  function openLightbox(testId, shotIndex, trigger) {
    var dialog = $("#lightbox");
    if (!dialog) return;

    var test = tests.filter(function (item) { return String(item.id) === String(testId); })[0];
    if (!test) return;
    var shots = Array.isArray(test.screenshots)
      ? test.screenshots.filter(function (shot) { return shot && shot.src; })
      : [];
    if (!shots.length) return;

    lightboxState.test = test;
    lightboxState.shots = shots;
    lightboxState.index = Math.min(Math.max(shotIndex || 0, 0), shots.length - 1);
    // Pass the clicked button explicitly: Safari does not always focus buttons on click.
    lastLightboxTrigger = trigger || document.activeElement;
    setLightboxContent();

    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    var closeButton = $("#lightbox-close");
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  function initLightbox() {
    var dialog = $("#lightbox");
    if (!dialog) return;
    var closeButton = $("#lightbox-close");
    var prev = $("#lightbox-prev");
    var next = $("#lightbox-next");

    if (closeButton) {
      closeButton.addEventListener("click", function () {
        if (typeof dialog.close === "function") dialog.close();
        else { dialog.removeAttribute("open"); restoreLightboxFocus(); }
      });
    }

    if (prev) prev.addEventListener("click", function () { stepLightbox(-1); });
    if (next) next.addEventListener("click", function () { stepLightbox(1); });

    // Clicking the dimmed backdrop (the dialog element itself) closes it.
    dialog.addEventListener("click", function (event) {
      if (event.target !== dialog) return;
      if (typeof dialog.close === "function") dialog.close();
      else { dialog.removeAttribute("open"); restoreLightboxFocus(); }
    });

    dialog.addEventListener("close", restoreLightboxFocus);

    document.addEventListener("keydown", function (event) {
      if (!dialog.hasAttribute("open")) return;
      if (event.key === "ArrowLeft") { event.preventDefault(); stepLightbox(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); stepLightbox(1); }
    });
  }

  function restoreLightboxFocus() {
    if (lastLightboxTrigger && document.contains(lastLightboxTrigger)) {
      lastLightboxTrigger.focus({ preventScroll: true });
    }
    lastLightboxTrigger = null;
    lightboxState.test = null;
    lightboxState.shots = [];
    lightboxState.index = 0;
  }

  /* ------------------------------------------------------------------ */
  /* 10. Contact form (mailto compose — no backend, no tracking)        */
  /* ------------------------------------------------------------------ */

  function initContact() {
    var form = $("#contact-form");
    if (!form) return;
    var status = $("#form-status");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (typeof form.checkValidity === "function" && !form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var email = String(profile.email || "").trim();
      if (!email) {
        if (status) status.textContent = "No email address is configured yet. Add profile.email in data.js.";
        return;
      }

      var nameField = $("#contact-name");
      var emailField = $("#contact-email");
      var messageField = $("#contact-message");
      var visitorName = nameField ? nameField.value.trim() : "";
      var visitorEmail = emailField ? emailField.value.trim() : "";
      var message = messageField ? messageField.value.trim() : "";

      var subject = "Hello from " + visitorName + " — via your portfolio";
      var body = "Hi " + (profile.name || "there") + ",\n\n" + message + "\n\n— " + visitorName + "\n" + visitorEmail;
      var mailto = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

      if (status) {
        status.textContent = "Opening your email app… If nothing happens, email " + email + " directly.";
      }
      window.location.href = mailto;
    });

    // If the visitor edits after an attempted send, restore the neutral helper text.
    form.addEventListener("input", function () {
      if (status && status.textContent.indexOf("Opening your email app") === 0) {
        status.textContent = "No backend needed — your email app does the sending.";
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                               */
  /* ------------------------------------------------------------------ */

  function initYear() {
    var year = $("#current-year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  initProfile();
  initTheme();
  initMenu();

  var observeReveals = initReveal();
  initProjects(observeReveals);
  initTests(observeReveals);
  initLightbox();
  initCopyEmail();
  initContact();
  initHeader();
  initYear();
})();
