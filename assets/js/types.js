(function() {
  "use strict";

  const i18n = window.MBTICompassI18n;
  const groupOrder = ["Analysts", "Diplomats", "Sentinels", "Explorers"];
  const renderedCards = [];
  let activeGroup = "all";

  function text(value) {
    return i18n.localize(value);
  }

  function list(value) {
    return Array.isArray(value) ? value : (value?.[i18n.getCurrentLanguage()] || value?.th || []);
  }

  function normalizeText(value) {
    return String(value || "").trim().toLocaleLowerCase();
  }

  function allLocalizedValues(value) {
    if (Array.isArray(value)) return value;
    if (value && typeof value === "object") {
      return Object.values(value).flatMap((entry) => Array.isArray(entry) ? entry : [entry]);
    }
    return [value];
  }

  function getSearchText(type) {
    const fields = [type.code, type.group];
    ["title", "tagline", "overview", "communication", "studyWork", "strengths", "challenges"].forEach((key) => {
      fields.push(...allLocalizedValues(type[key]));
    });
    return normalizeText(fields.join(" "));
  }

  function updateCard(card) {
    const title = text(card.type.title);
    card.title.textContent = title;
    card.tagline.textContent = text(card.type.tagline);
    card.image.alt = i18n.t("types.card.imageAlt", { code: card.type.code, title });
    card.link.setAttribute("aria-label", i18n.t("types.card.exploreAria", { code: card.type.code, title }));
    card.linkLabel.textContent = i18n.t("types.card.explore");
  }

  function createTypeCard(type) {
    const article = document.createElement("article");
    article.className = "type-explorer-card h-100";
    article.dataset.typeCode = type.code;
    article.dataset.typeGroup = type.group;
    article.dataset.searchText = getSearchText(type);

    const figure = document.createElement("figure");
    figure.className = "type-card-image";
    const image = document.createElement("img");
    image.src = type.image;
    image.loading = "lazy";
    image.decoding = "async";
    figure.append(image);

    const header = document.createElement("div");
    header.className = "type-card-header";
    const code = document.createElement("span");
    code.className = "type-card-code";
    code.textContent = type.code;
    const group = document.createElement("span");
    group.className = "type-card-group";
    group.textContent = type.group;
    header.append(code, group);

    const title = document.createElement("h3");
    const tagline = document.createElement("p");
    const link = document.createElement("a");
    link.className = "type-card-link stretched-link";
    link.href = `type-detail.html?type=${encodeURIComponent(type.code)}`;
    const linkLabel = document.createElement("span");
    const arrow = document.createElement("i");
    arrow.className = "bi bi-arrow-right";
    arrow.setAttribute("aria-hidden", "true");
    link.append(linkLabel, " ", arrow);

    article.append(figure, header, title, tagline, link);
    const card = { element: article, type, title, tagline, image, link, linkLabel };
    renderedCards.push(card);
    updateCard(card);
    return article;
  }

  groupOrder.forEach((groupName) => {
    const container = document.querySelector(`[data-type-grid="${groupName}"]`);
    if (!container) return;
    Object.values(mbtiTypes).filter((type) => type.group === groupName).forEach((type) => container.append(createTypeCard(type)));
  });

  const searchInput = document.querySelector("#type-search");
  const filterButtons = Array.from(document.querySelectorAll(".type-filter-btn[data-group]"));
  const resultCount = document.querySelector("#type-result-count");
  const emptyState = document.querySelector("#type-empty-state");
  const clearFiltersButton = document.querySelector("[data-clear-type-filters]");

  function updateFilterButtons() {
    filterButtons.forEach((button) => {
      const isActive = button.dataset.group === activeGroup;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function updateGroupSections() {
    groupOrder.forEach((groupName) => {
      const section = document.querySelector(`#${groupName.toLowerCase()}`);
      const grid = document.querySelector(`[data-type-grid="${groupName}"]`);
      if (section && grid) section.hidden = !Array.from(grid.children).some((card) => !card.hidden);
    });
  }

  function updateResultCount(count) {
    if (!resultCount) return;
    resultCount.textContent = i18n.t(count === 1 ? "types.result.one" : "types.result.many", { count });
  }

  function applyFilters() {
    const query = normalizeText(searchInput?.value);
    let visibleCount = 0;
    renderedCards.forEach(({ element, type }) => {
      const visible = (activeGroup === "all" || type.group === activeGroup) && (!query || element.dataset.searchText.includes(query));
      element.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    updateGroupSections();
    updateResultCount(visibleCount);
    if (emptyState) emptyState.hidden = visibleCount !== 0;
  }

  searchInput?.addEventListener("input", applyFilters);
  filterButtons.forEach((button) => button.addEventListener("click", () => {
    activeGroup = button.dataset.group || "all";
    updateFilterButtons();
    applyFilters();
  }));
  clearFiltersButton?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    activeGroup = "all";
    updateFilterButtons();
    applyFilters();
  });

  window.addEventListener("languagechange", () => {
    renderedCards.forEach(updateCard);
    applyFilters();
  });

  updateFilterButtons();
  applyFilters();
})();
