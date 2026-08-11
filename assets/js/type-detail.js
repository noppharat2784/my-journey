(function() {
  "use strict";

  const i18n = window.MBTICompassI18n;
  const params = new URLSearchParams(window.location.search);
  const typeCode = (params.get("type") || "").trim().toUpperCase();
  const type = mbtiTypes[typeCode];
  const content = document.querySelector("[data-type-content]");
  const notFound = document.querySelector("[data-not-found]");
  const groupSlugs = { Analysts: "analysts", Diplomats: "diplomats", Sentinels: "sentinels", Explorers: "explorers" };

  function value(data) {
    return i18n.localize(data);
  }

  function list(data) {
    return Array.isArray(data) ? data : (data?.[i18n.getCurrentLanguage()] || data?.th || []);
  }

  function renderList(target, items, iconName = "bi-check2-circle") {
    if (!target) return;
    target.replaceChildren();
    items.forEach((item) => {
      const li = document.createElement("li");
      if (iconName) {
        const icon = document.createElement("i");
        icon.className = `bi ${iconName}`;
        icon.setAttribute("aria-hidden", "true");
        li.append(icon);
      }
      const span = document.createElement("span");
      span.textContent = item;
      li.append(span);
      target.append(li);
    });
  }

  function renderNotFound() {
    if (content) content.hidden = true;
    if (notFound) notFound.hidden = false;
    document.title = i18n.t("meta.detail.notFoundTitle");
  }

  function render() {
    if (!type) {
      renderNotFound();
      return;
    }

    const title = value(type.title);
    const root = document.querySelector("[data-type-detail]");
    if (root) root.dataset.group = groupSlugs[type.group];

    const image = document.querySelector("[data-type-image]");
    image.src = type.image;
    image.alt = i18n.t("detail.imageAlt", { code: type.code, title });
    document.querySelector("[data-type-code]").textContent = type.code;
    document.querySelector("[data-type-title]").textContent = title;
    document.querySelector("[data-type-group]").textContent = type.group;
    document.querySelector("[data-type-breadcrumb]").textContent = type.code;

    const preferences = document.querySelector("[data-type-preferences]");
    preferences.replaceChildren();
    type.letters.forEach((letter) => {
      const span = document.createElement("span");
      span.textContent = letter;
      preferences.append(span);
    });

    document.querySelector("[data-type-tagline]").textContent = value(type.tagline);
    document.querySelector("[data-type-overview]").textContent = value(type.overview);
    document.querySelector("[data-type-communication]").textContent = value(type.communication);
    document.querySelector("[data-type-study-work]").textContent = value(type.studyWork);
    document.querySelector("[data-type-relationships]").textContent = value(type.relationships);
    document.querySelector("[data-type-growth]").textContent = value(type.growth);
    renderList(document.querySelector("[data-type-traits]"), list(type.traits), "");
    renderList(document.querySelector("[data-type-strengths]"), list(type.strengths));
    renderList(document.querySelector("[data-type-challenges]"), list(type.challenges));

    const compareLink = document.querySelector("[data-compare-current]");
    if (compareLink) {
      compareLink.href = `compare.html?a=${encodeURIComponent(type.code)}`;
      compareLink.setAttribute("aria-label", i18n.t("detail.compareAria", { code: type.code }));
    }
    const dynamicsLink = document.querySelector("[data-dynamics-current]");
    if (dynamicsLink) {
      dynamicsLink.href = `dynamics.html?type=${encodeURIComponent(type.code)}`;
      dynamicsLink.setAttribute("aria-label", i18n.t("detail.dynamicsAria", { code: type.code }));
      const label = dynamicsLink.querySelector("[data-i18n='detail.dynamicsThis']");
      if (label) label.textContent = i18n.t("detail.dynamicsThis", { code: type.code });
    }
    document.title = `${type.code} — ${title} | My Journey`;
  }

  window.addEventListener("languagechange", render);
  render();
})();
