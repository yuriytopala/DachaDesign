/* DachaDesign — unify the visual site header without replacing the live language controls. */
(function () {
  "use strict";
  const labels = {
    uk: { projects: "Усі проєкти", gazebos: "Альтанки", bbq: "Мангальні зони", contact: "Контакти", menu: "Меню сайту" },
    en: { projects: "All projects", gazebos: "Gazebos", bbq: "BBQ areas", contact: "Contact", menu: "Site navigation" },
    ru: { projects: "Все проекты", gazebos: "Беседки", bbq: "Мангальные зоны", contact: "Контакты", menu: "Навигация по сайту" }
  };
  const normalize = value => value === "ua" ? "uk" : (labels[value] ? value : "uk");
  function currentLanguage(group) {
    const chosen = group.querySelector('button[aria-pressed="true"], button.active');
    if (chosen) return normalize(chosen.dataset.lang || chosen.dataset.carportLang);
    return normalize(document.documentElement.lang || "uk");
  }
  function prepareHeader() {
    const header = document.querySelector("body > header");
    if (!header || header.classList.contains("dd-unified-header")) return;
    let group = header.querySelector(".language-switcher, .language-switch, .carport-languages, .dd-language-switch, .langs");
    if (!group) {
      // Order-status and payment test screens already read the chosen language
      // from localStorage on page load. Offer the same controls and reload safely.
      group = document.createElement("div");
      group.className = "dd-fallback-languages";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", "Language / Мова");
      ["uk", "en", "ru"].forEach(lang => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.lang = lang;
        button.textContent = lang.toUpperCase();
        group.append(button);
      });
      group.addEventListener("click", event => {
        const button = event.target.closest("button[data-lang]");
        if (!button) return;
        try { localStorage.setItem("dachadesign-language", button.dataset.lang); } catch (_) {}
        window.location.reload();
      });
    }
    const originalNav = header.querySelector("nav");
    const originalToggle = header.querySelector(".menu-toggle, .mobile-menu-toggle");
    const nav = originalNav || document.createElement("nav");
    const toggle = originalToggle || document.createElement("button");
    const originalLanguage = currentLanguage(group);
    const navId = nav.id || "dd-global-navigation";
    nav.id = navId;
    nav.classList.remove("is-open");
    nav.classList.add("dd-global-nav");
    const routes = [
      ["projects", "index.html#projects"],
      ["gazebos", "gazebos.html"],
      ["bbq", "bbq.html"],
      ["contact", "index.html#contacts"]
    ];
    nav.replaceChildren(...routes.map(([key, href]) => {
      const a = document.createElement("a");
      a.href = href;
      a.dataset.ddNav = key;
      return a;
    }));
    const brand = document.createElement("a");
    brand.href = "index.html";
    brand.className = "logo dd-site-logo";
    brand.setAttribute("aria-label", "DachaDesign — головна сторінка");
    brand.innerHTML = '<img src="images/dachadesign-brand-icon.webp" alt="" width="53" height="53" decoding="async">' +
      '<span class="dd-logo-text"><span class="dd-logo-name">Dacha<span>Design</span></span>' +
      '<small class="dd-logo-tagline">by Designer Yuriy Topala</small></span>';
    group.classList.add("dd-global-languages");
    group.querySelectorAll("button").forEach(btn => {
      const lang = normalize(btn.dataset.lang || btn.dataset.carportLang || "");
      if (btn.dataset.lang || btn.dataset.carportLang) {
        btn.textContent = lang.toUpperCase();
        btn.setAttribute("aria-label", { uk:"Українська", en:"English", ru:"Русский" }[lang]);
      }
    });
    toggle.classList.add("dd-global-toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-controls", navId);
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "☰";
    const inner = document.createElement("div");
    inner.className = "dd-header-inner";
    inner.append(brand, nav, group, toggle);
    header.replaceChildren(inner);
    header.classList.add("dd-unified-header");
    function render(lang) {
      const language = normalize(lang);
      nav.querySelectorAll("[data-dd-nav]").forEach(a => {
        a.textContent = labels[language][a.dataset.ddNav];
      });
      nav.setAttribute("aria-label", labels[language].menu);
      group.querySelectorAll("button").forEach(b => {
        const value = normalize(b.dataset.lang || b.dataset.carportLang);
        if (b.dataset.lang || b.dataset.carportLang) {
          b.classList.toggle("dd-language-current", value === language);
          b.setAttribute("aria-pressed", String(value === language));
        }
      });
    }
    render(originalLanguage);
    // Also respond if a legacy deferred translation script sets the language later.
    new MutationObserver(() => render(document.documentElement.lang || "uk"))
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    // Keep every pre-existing page-specific language-switch handler attached to its original buttons.
    group.addEventListener("click", event => {
      const b = event.target.closest("button");
      if (b && group.contains(b)) {
        const lang = b.dataset.lang || b.dataset.carportLang;
        if (lang) queueMicrotask(() => render(lang));
      }
    });
    function closeMenu() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "☰";
    }
    nav.addEventListener("click", event => { if (event.target.closest("a")) closeMenu(); });
    if (!originalToggle) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.textContent = open ? "×" : "☰";
      });
    }
    window.addEventListener("resize", () => { if (window.innerWidth > 1180) closeMenu(); }, { passive: true });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", prepareHeader, { once: true });
  } else {
    prepareHeader();
  }
})();
