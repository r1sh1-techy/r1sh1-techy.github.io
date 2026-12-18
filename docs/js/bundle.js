// Light/Dark/Auto theme toggle with persistence
(function () {
  var STORAGE_KEY = "beacon-theme";
  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: dark)");
  var modes = ["auto", "light", "dark"];
  var labels = document.body.dataset;
  var names = {
    auto: labels.themeAuto || "Auto",
    light: labels.themeLight || "Light",
    dark: labels.themeDark || "Dark",
  };

  function storedMode() {
    var value = null;
    try { value = localStorage.getItem(STORAGE_KEY); } catch {}
    return value === "light" || value === "dark" ? value : "auto";
  }

  var mode = storedMode();

  function updateButton() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var next = modes[(modes.indexOf(mode) + 1) % modes.length];
    var label = (labels.toggleTheme || "Theme") + ": " + names[mode] + " → " + names[next];
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  }

  function apply(nextMode) {
    mode = nextMode;
    var isDark = mode === "dark" || (mode === "auto" && media.matches);
    root.dataset.theme = mode;
    root.classList.toggle("dark", isDark);
    updateButton();
    document.dispatchEvent(
      new CustomEvent("beacon:themechange", { detail: { mode: mode, isDark: isDark } })
    );
  }

  var btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.addEventListener("click", function () {
      var next = modes[(modes.indexOf(mode) + 1) % modes.length];
      try {
        if (next === "auto") localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, next);
      } catch {}
      apply(next);
    });
  }

  media.addEventListener("change", function () {
    if (mode === "auto") apply("auto");
  });

  apply(mode);
})();

;
// Add a "Copy" button to every code block in post content
(function () {
  var labels = document.body.dataset;
  var copyLabel = labels.copy || "Copy";
  var copiedLabel = labels.copied || "Copied!";
  var failedLabel = labels.copyFailed || "Copy failed";
  var status = document.getElementById("copy-status");

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      /* nothing left to try */
    }
    document.body.removeChild(ta);
    return copied;
  }

  var blocks = document.querySelectorAll(".post-content pre");
  blocks.forEach(function (pre) {
    var wrapper = document.createElement("div");
    wrapper.className = "code-block-wrapper";
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    var btn = document.createElement("button");
    btn.className = "copy-code";
    btn.type = "button";
    btn.textContent = copyLabel;
    wrapper.appendChild(btn);

    btn.addEventListener("click", function () {
      var code = pre.querySelector("code");
      var text = code ? code.innerText : pre.innerText;
      var done = function () {
        btn.textContent = copiedLabel;
        if (status) status.textContent = copiedLabel;
        setTimeout(function () { btn.textContent = copyLabel; }, 1500);
      };
      var failed = function () {
        btn.textContent = failedLabel;
        if (status) status.textContent = failedLabel;
        setTimeout(function () { btn.textContent = copyLabel; }, 1500);
      };
      // navigator.clipboard is undefined on non-secure origins (plain http)
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          fallbackCopy(text) ? done() : failed();
        });
      } else {
        fallbackCopy(text) ? done() : failed();
      }
    });
  });
})();

;
// Off-canvas sidebar drawer for mobile and optional desktop single pages
(function () {
  var body = document.body;
  var toggle = document.getElementById("sidebar-toggle");
  var closeBtn = document.querySelector(".sidebar-close");
  var overlay = document.querySelector(".sidebar-overlay");
  var sidebar = document.getElementById("sidebar");
  var mobile = window.matchMedia("(max-width: 1099px)");
  var desktopDrawer = body.classList.contains("sidebar-drawer-enabled");
  var mobileDrawer = body.classList.contains("sidebar-mobile-enabled");
  var hideTimer = 0;
  var openFrame = 0;
  var backgroundState = [];
  if (!toggle) return;

  function drawerActive() {
    if (!desktopDrawer) return mobile.matches;
    return !mobile.matches || mobileDrawer;
  }

  function sidebarIsStatic() {
    return !desktopDrawer && !mobile.matches;
  }

  function background(disabled) {
    if (disabled) {
      if (backgroundState.length) return;
      backgroundState = [document.querySelector(".header"), document.querySelector(".main"), document.querySelector(".footer")]
        .filter(Boolean)
        .map(function (el) {
          var state = { el: el, inert: el.inert, ariaHidden: el.getAttribute("aria-hidden") };
          el.inert = true;
          el.setAttribute("aria-hidden", "true");
          return state;
        });
      return;
    }
    backgroundState.forEach(function (state) {
      state.el.inert = state.inert;
      if (state.ariaHidden === null) state.el.removeAttribute("aria-hidden");
      else state.el.setAttribute("aria-hidden", state.ariaHidden);
    });
    backgroundState = [];
  }

  function focusable() {
    return sidebar ? Array.prototype.slice.call(sidebar.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return el.offsetParent !== null; }) : [];
  }

  function open() {
    if (!drawerActive()) return;
    window.clearTimeout(hideTimer);
    window.cancelAnimationFrame(openFrame);
    if (overlay) overlay.removeAttribute("hidden");
    openFrame = requestAnimationFrame(function () {
      body.classList.add("sidebar-open");
      openFrame = 0;
      if (closeBtn) closeBtn.focus();
    });
    toggle.setAttribute("aria-expanded", "true");
    if (sidebar) {
      sidebar.inert = false;
      sidebar.setAttribute("aria-hidden", "false");
    }
    background(true);
  }

  function close(restoreFocus) {
    window.cancelAnimationFrame(openFrame);
    openFrame = 0;
    body.classList.remove("sidebar-open");
    toggle.setAttribute("aria-expanded", "false");
    background(false);
    if (sidebar && !sidebarIsStatic()) {
      sidebar.inert = true;
      sidebar.setAttribute("aria-hidden", "true");
    }
    if (overlay) {
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(function () {
        if (!body.classList.contains("sidebar-open")) overlay.setAttribute("hidden", "");
      }, 300);
    }
    if (restoreFocus !== false && drawerActive()) toggle.focus();
  }

  function syncViewport() {
    if (drawerActive()) {
      if (!body.classList.contains("sidebar-open") && sidebar) {
        sidebar.inert = true;
        sidebar.setAttribute("aria-hidden", "true");
      }
    } else {
      close(false);
      if (sidebar && sidebarIsStatic()) {
        sidebar.inert = false;
        sidebar.removeAttribute("aria-hidden");
      } else if (sidebar) {
        sidebar.inert = true;
        sidebar.setAttribute("aria-hidden", "true");
      }
      if (overlay) overlay.setAttribute("hidden", "");
    }
  }

  toggle.addEventListener("click", function () {
    body.classList.contains("sidebar-open") ? close(true) : open();
  });
  if (closeBtn) closeBtn.addEventListener("click", function () { close(true); });
  if (overlay) overlay.addEventListener("click", function () { close(true); });
  if (sidebar) {
    sidebar.addEventListener("click", function (e) {
      if (drawerActive() && e.target.closest("a")) close(false);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (!body.classList.contains("sidebar-open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") {
      var items = focusable();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  mobile.addEventListener("change", syncViewport);
  syncViewport();
})();

;
// Compact global navigation disclosure for narrow screens.
(function () {
  var toggle = document.getElementById("nav-toggle");
  var menu = document.getElementById("nav-menu");
  var mobile = window.matchMedia("(max-width: 640px)");
  if (!toggle || !menu) return;

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function close(restoreFocus) {
    document.body.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", document.body.dataset.openMenu || "Open menu");
    if (mobile.matches) {
      menu.hidden = true;
      menu.inert = true;
      menu.setAttribute("aria-hidden", "true");
    }
    if (restoreFocus) toggle.focus();
  }

  function open() {
    menu.hidden = false;
    menu.inert = false;
    menu.setAttribute("aria-hidden", "false");
    document.body.classList.add("nav-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", document.body.dataset.closeMenu || "Close menu");
  }

  function syncViewport() {
    if (mobile.matches) {
      close(false);
    } else {
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      menu.hidden = false;
      menu.inert = false;
      menu.removeAttribute("aria-hidden");
    }
  }

  toggle.addEventListener("click", function () {
    isOpen() ? close(true) : open();
  });
  menu.addEventListener("click", function (event) {
    if (mobile.matches && event.target.closest("a")) close(false);
  });
  document.addEventListener("click", function (event) {
    if (mobile.matches && isOpen() && !event.target.closest(".nav")) close(false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && mobile.matches && isOpen()) {
      event.preventDefault();
      close(true);
    }
  });
  mobile.addEventListener("change", syncViewport);
  syncViewport();
})();

;
// Reveal the "jump to top" button after scrolling, and scroll up on click.
(function () {
  var btn = document.querySelector(".back-to-top");
  if (!btn) return;

  var threshold = 400; // px scrolled before the button appears

  function update() {
    var scrolled = window.pageYOffset || document.documentElement.scrollTop;
    if (scrolled > threshold) {
      btn.hidden = false;
      btn.classList.add("is-visible");
    } else {
      btn.classList.remove("is-visible");
      btn.hidden = true;
    }
  }

  btn.addEventListener("click", function () {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  window.addEventListener("scroll", update, { passive: true });
  update();
})();

;
// Image preview (lightbox): click a content image to open it full-screen.
// Progressive enhancement — images remain plain links to themselves if JS is off.
// Close with the button, a backdrop click, or Escape. Left/Right walk a post's
// images. Respects prefers-reduced-motion (skips the zoom animation).
(function () {
  "use strict";

  // Content images and gallery thumbnails share one lightbox sequence.
  // (A gallery shortcode lives inside .post-content, so the comma selector
  // could match it twice — querySelectorAll returns each element once.)
  var images = Array.prototype.slice.call(
    document.querySelectorAll(".post-content img.zoomable, .gallery img.zoomable")
  );
  if (!images.length) return;

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Labels come from i18n via body data attributes, English as fallback.
  var d = document.body.dataset;
  var L = {
    dialog: d.imagePreview || "Image preview",
    open: d.openPreview || "Open image preview",
    close: d.closePreview || "Close",
    prev: d.prevImage || "Previous image",
    next: d.nextImage || "Next image",
  };

  var overlay, stageEl, imgEl, capEl, exifEl, lastFocused, current = -1;
  var imageRequest = 0;
  var backgroundState = [];

  function build() {
    overlay = document.createElement("div");
    overlay.className = "lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", L.dialog);
    overlay.setAttribute("aria-hidden", "true");
    if (reduceMotion) overlay.classList.add("no-motion");

    overlay.innerHTML =
      '<button class="lightbox__close" type="button" aria-label="' + L.close + '">&times;</button>' +
      '<button class="lightbox__nav lightbox__prev" type="button" aria-label="' + L.prev + '">&#8249;</button>' +
      '<button class="lightbox__nav lightbox__next" type="button" aria-label="' + L.next + '">&#8250;</button>' +
      '<figure class="lightbox__stage">' +
      '<img class="lightbox__img" alt="" />' +
      '<figcaption class="lightbox__caption"></figcaption>' +
      '<div class="lightbox__exif" hidden></div>' +
      "</figure>";

    stageEl = overlay.querySelector(".lightbox__stage");
    imgEl = overlay.querySelector(".lightbox__img");
    capEl = overlay.querySelector(".lightbox__caption");
    exifEl = overlay.querySelector(".lightbox__exif");

    overlay.addEventListener("click", function (e) {
      if (
        e.target === overlay ||
        e.target.classList.contains("lightbox__stage") ||
        e.target.classList.contains("lightbox__img") ||
        e.target.classList.contains("lightbox__close")
      ) {
        close();
      }
    });
    overlay.querySelector(".lightbox__prev").addEventListener("click", function () {
      show(current - 1);
    });
    overlay.querySelector(".lightbox__next").addEventListener("click", function () {
      show(current + 1);
    });

    document.body.appendChild(overlay);
  }

  function show(index) {
    current = (index + images.length) % images.length;
    var src = images[current];
    // Gallery thumbnails carry the size-capped original in data-full.
    var fullSrc = src.getAttribute("data-full") || src.currentSrc || src.src;
    var expectedSrc = new URL(fullSrc, document.baseURI).href;
    var request = ++imageRequest;

    // A reused <img> keeps painting its previous bitmap until the replacement
    // is ready. Hide it first, then reveal only the matching decoded request;
    // the request guard also prevents rapid navigation from revealing a stale
    // load that completed out of order.
    imgEl.classList.add("is-loading");
    stageEl.setAttribute("aria-busy", "true");
    imgEl.onload = function () { revealImage(request, expectedSrc); };
    imgEl.onerror = function () { settleImage(request); };
    imgEl.src = fullSrc;
    if (imgEl.complete && imgEl.naturalWidth > 0) {
      revealImage(request, expectedSrc);
    }
    var caption =
      src.getAttribute("data-caption") ||
      (src.closest("a") && src.closest("a").getAttribute("data-caption")) ||
      src.getAttribute("title") ||
      src.getAttribute("alt") ||
      "";
    imgEl.alt = caption;
    capEl.textContent = caption;
    capEl.style.display = caption ? "" : "none";
    // EXIF details (camera / lens / settings / date) live on the wrapping link.
    fillExif(src.closest("a"));
    // Hide nav arrows when there's only one image.
    var single = images.length < 2;
    overlay.querySelector(".lightbox__prev").hidden = single;
    overlay.querySelector(".lightbox__next").hidden = single;
  }

  function revealImage(request, expectedSrc) {
    var decoded = imgEl.decode ? imgEl.decode() : Promise.resolve();
    decoded.catch(function () {
      // A decode can be superseded by another navigation; the request and URL
      // checks below decide whether this image is still current.
    }).then(function () {
      if (request !== imageRequest) return;
      if ((imgEl.currentSrc || imgEl.src) !== expectedSrc) return;
      settleImage(request);
    });
  }

  function settleImage(request) {
    if (request !== imageRequest) return;
    imgEl.classList.remove("is-loading");
    stageEl.setAttribute("aria-busy", "false");
  }

  function resetImage() {
    imageRequest += 1;
    imgEl.onload = null;
    imgEl.onerror = null;
    imgEl.classList.add("is-loading");
    imgEl.removeAttribute("src");
    imgEl.alt = "";
    stageEl.setAttribute("aria-busy", "false");
  }

  // Populate the EXIF panel from a gallery item's data-* attributes. Values are
  // set with textContent (never innerHTML) so metadata can't inject markup.
  function fillExif(link) {
    exifEl.textContent = "";
    if (!link) {
      exifEl.hidden = true;
      return;
    }
    var rows = [
      ["camera", link.getAttribute("data-camera")],
      ["lens", link.getAttribute("data-lens")],
      ["settings", link.getAttribute("data-settings")],
      ["date", link.getAttribute("data-shot")],
    ];
    rows.forEach(function (r) {
      if (!r[1]) return;
      var span = document.createElement("span");
      span.className = "lightbox__exif-" + r[0];
      span.textContent = r[1];
      exifEl.appendChild(span);
    });
    exifEl.hidden = !exifEl.hasChildNodes();
  }

  function open(index) {
    if (!overlay) build();
    lastFocused = document.activeElement;
    show(index);
    backgroundState = Array.prototype.slice.call(document.body.children)
      .filter(function (el) { return el !== overlay; })
      .map(function (el) {
        var state = { el: el, inert: el.inert, ariaHidden: el.getAttribute("aria-hidden") };
        el.inert = true;
        el.setAttribute("aria-hidden", "true");
        return state;
      });
    overlay.setAttribute("aria-hidden", "false");
    overlay.classList.add("is-open");
    document.documentElement.classList.add("lightbox-open");
    document.addEventListener("keydown", onKey);
    overlay.querySelector(".lightbox__close").focus();
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    resetImage();
    document.documentElement.classList.remove("lightbox-open");
    document.removeEventListener("keydown", onKey);
    backgroundState.forEach(function (state) {
      state.el.inert = state.inert;
      if (state.ariaHidden === null) state.el.removeAttribute("aria-hidden");
      else state.el.setAttribute("aria-hidden", state.ariaHidden);
    });
    backgroundState = [];
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function onKey(e) {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
    else if (e.key === "Tab") {
      var controls = Array.prototype.slice.call(overlay.querySelectorAll("button:not([hidden])"));
      if (!controls.length) return;
      var first = controls[0];
      var last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  images.forEach(function (img, i) {
    // Gallery thumbnails are wrapped in a link (no-JS fallback: open the full
    // image). The link is already keyboard-focusable and Enter fires a click,
    // so it becomes the single control. Bare content images have no wrapper,
    // so the image itself is promoted to a button.
    var link = img.closest("a");
    var trigger = link || img;

    if (!link) {
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", L.open);
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(i);
        }
      });
    }

    trigger.addEventListener("click", function (e) {
      e.preventDefault(); // cancel link navigation when JS is on
      open(i);
    });
  });
})();

;
// Comments: load the configured provider only when the section nears the
// viewport, and keep it in sync with the light/dark toggle.
(function () {
  var box = document.getElementById("comments-body");
  if (!box) return;

  var provider = box.dataset.provider;
  var lang = box.dataset.lang || "en";
  var loaded = false;

  // Hugo's language codes are lowercase ("zh-cn", "zh-tw"); every provider wants
  // its own spelling. Giscus in particular builds its iframe as
  // giscus.app/<lang>/widget — an unknown code 404s, and a 404 page can't be
  // framed, so the reader just sees "giscus.app refused to connect".
  function pickLocale(supported, fallback) {
    var want = lang.toLowerCase();
    for (var i = 0; i < supported.length; i++) {
      if (supported[i].toLowerCase() === want) return supported[i];
    }
    var base = want.split("-")[0]; // zh-hk -> zh
    for (var j = 0; j < supported.length; j++) {
      if (supported[j].toLowerCase().split("-")[0] === base) return supported[j];
    }
    return fallback;
  }

  function giscusLang() {
    return pickLocale(
      ["ar", "ca", "de", "en", "eo", "es", "fa", "fr", "he", "id", "it", "ja",
       "ko", "nl", "pl", "pt", "ro", "ru", "th", "tr", "uk", "vi", "zh-CN", "zh-TW"],
      "en"
    );
  }

  function walineLang() {
    return pickLocale(["en-US", "zh-CN", "zh-TW", "ja-JP", "ru-RU", "vi-VN", "pt-BR"], "en-US");
  }

  function disqusLang() {
    // Disqus spells the regional variant with an underscore (zh_TW), which would
    // never match Hugo's "zh-tw" — normalise after picking.
    return pickLocale(["en", "ja", "zh", "zh-TW", "ko", "de", "es", "fr", "ru"], "en")
      .replace("-", "_");
  }

  // Waline is pinned like the Iconify CDN in js.html: exact version + SRI.
  var WALINE_VERSION = "3.15.2";
  var WALINE_JS_SRI = "sha384-ZIbPm4Z6QeaKyakU4Tq51uowGULfM+zut6BAbSnYF+9aFF9sK4Ih3fQwBXysozKp";
  var WALINE_CSS_SRI = "sha384-e4zDqZc21VhRGqcpuOkmAlBH2NcoP6kHXnCG6ZBrrd5asTIvP5T9osVX/v1Fx4UM";

  function isDark() {
    return document.documentElement.classList.contains("dark");
  }

  function script(src, attrs) {
    var s = document.createElement("script");
    s.src = src;
    s.async = true;
    // crossOrigin forces a CORS fetch, which only Waline's SRI check needs;
    // Disqus/giscus/utterances don't send CORS headers and the request
    // outright fails if it's set on their scripts.
    if (attrs && attrs.integrity) s.crossOrigin = "anonymous";
    Object.keys(attrs || {}).forEach(function (k) {
      s.setAttribute(k, attrs[k]);
    });
    return s;
  }

  var loaders = {
    disqus: function () {
      var shortname = box.dataset.shortname;
      var url = box.dataset.pageUrl;
      var id = box.dataset.pageId;

      // Disqus reads this global when embed.js runs and again on every reset().
      window.disqus_config = function () {
        this.page.url = url;
        this.page.identifier = id;
        this.language = disqusLang();
      };

      var thread = document.createElement("div");
      thread.id = "disqus_thread";
      box.appendChild(thread);
      document.head.appendChild(script("https://" + shortname + ".disqus.com/embed.js"));
    },

    giscus: function () {
      box.appendChild(
        script("https://giscus.app/client.js", {
          "data-repo": box.dataset.repo,
          "data-repo-id": box.dataset.repoId,
          "data-category": box.dataset.category,
          "data-category-id": box.dataset.categoryId,
          "data-mapping": box.dataset.mapping,
          "data-reactions-enabled": box.dataset.reactionsEnabled,
          "data-input-position": box.dataset.inputPosition,
          "data-theme": isDark() ? "dark" : "light",
          "data-lang": giscusLang(),
        })
      );
    },

    utterances: function () {
      var attrs = {
        repo: box.dataset.repo,
        "issue-term": box.dataset.issueTerm,
        theme: isDark() ? "github-dark" : "github-light",
      };
      if (box.dataset.label) attrs.label = box.dataset.label;
      box.appendChild(script("https://utteranc.es/client.js", attrs));
    },

    waline: function () {
      var base = "https://unpkg.com/@waline/client@" + WALINE_VERSION + "/dist/";

      var css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = base + "waline.css";
      css.integrity = WALINE_CSS_SRI;
      css.crossOrigin = "anonymous";
      document.head.appendChild(css);

      var js = script(base + "waline.umd.js", { integrity: WALINE_JS_SRI });
      js.onload = function () {
        if (!window.Waline) return;
        window.Waline.init({
          el: "#comments-body",
          serverURL: box.dataset.serverUrl,
          lang: walineLang(),
          dark: "html.dark", // Waline re-themes itself when the class flips
        });
      };
      document.head.appendChild(js);
    },
  };

  var load = loaders[provider];
  if (!load) return;

  var observer = new IntersectionObserver(
    function (entries) {
      if (!entries[0].isIntersecting || loaded) return;
      loaded = true;
      observer.disconnect();
      load();
    },
    { rootMargin: "200px" }
  );
  observer.observe(box);

  // Follow the theme toggle. Only giscus and utterances need telling; Waline
  // watches the class itself, and Disqus infers its colors from the page
  // background, so the thread has to be re-rendered.
  document.addEventListener("beacon:themechange", function (e) {
    if (!loaded) return;
    var dark = e.detail.isDark;

    if (provider === "giscus") {
      var giscusFrame = document.querySelector("iframe.giscus-frame");
      if (giscusFrame) {
        giscusFrame.contentWindow.postMessage(
          { giscus: { setConfig: { theme: dark ? "dark" : "light" } } },
          "https://giscus.app"
        );
      }
    } else if (provider === "utterances") {
      var utterancesFrame = document.querySelector("iframe.utterances-frame");
      if (utterancesFrame) {
        utterancesFrame.contentWindow.postMessage(
          { type: "set-theme", theme: dark ? "github-dark" : "github-light" },
          "https://utteranc.es"
        );
      }
    } else if (provider === "disqus" && window.DISQUS) {
      window.DISQUS.reset({ reload: true, config: window.disqus_config });
    }
  });
})();

;
// Copy Sponsor addresses only after the browser confirms success.
(function () {
  var copiedLabel = (document.body.dataset && document.body.dataset.copied) || "Copied!";
  var failedLabel = (document.body.dataset && document.body.dataset.copyFailed) || "Copy failed";
  var status = document.getElementById("copy-status");

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var copied = false;
    try { copied = document.execCommand("copy"); } catch { /* nothing left to try */ }
    document.body.removeChild(ta);
    return copied;
  }

  document.addEventListener("click", function (e) {
    var addr = e.target.closest(".sponsor-address");
    if (addr) {
      var text = addr.dataset.copy || addr.textContent;
      var done = function () {
        addr.dataset.copied = copiedLabel;
        addr.classList.add("copied");
        if (status) status.textContent = copiedLabel;
        setTimeout(function () { addr.classList.remove("copied"); }, 2000);
      };
      var failed = function () {
        addr.dataset.copied = failedLabel;
        addr.classList.add("copied");
        if (status) status.textContent = failedLabel;
        setTimeout(function () { addr.classList.remove("copied"); }, 2000);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          fallbackCopy(text) ? done() : failed();
        });
      } else {
        fallbackCopy(text) ? done() : failed();
      }
    }
  });
})();

;
(function () {
  "use strict";

  document.querySelectorAll(".post-content .spoiler").forEach(function (spoiler) {
    if (!spoiler.hasAttribute("tabindex")) spoiler.tabIndex = 0;
    if (!spoiler.hasAttribute("role")) spoiler.setAttribute("role", "button");
    spoiler.setAttribute("aria-expanded", "false");

    function toggle() {
      var revealed = spoiler.classList.toggle("is-revealed");
      spoiler.setAttribute("aria-expanded", String(revealed));
    }

    spoiler.addEventListener("click", toggle);
    spoiler.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggle();
    });
  });
})();
