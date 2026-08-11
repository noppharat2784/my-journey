(function() {
  "use strict";

  const data = window.MBTICompassCareerData;
  const i18n = window.MBTICompassI18n;
  const telemetry = window.MBTICompassTelemetry;
  const root = document.querySelector("[data-careers-root]");
  if (!data || !i18n || !root) return;

  const t = i18n.t;
  const localize = i18n.localize;
  let query = "";
  let selectedFamily = "all";
  let searchTracked = false;

  function element(tag, className, textContent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (textContent !== undefined) node.textContent = textContent;
    return node;
  }

  function normalize(value) {
    return String(value || "").trim().toLocaleLowerCase().replace(/\s+/g, " ");
  }

  function familyLabel(family) {
    return localize(data.families[family]);
  }

  function occupationAccessibleName(record) {
    return i18n.getCurrentLanguage() === "th"
      ? `${record.title.en} — ${record.title.th}`
      : record.title.en;
  }

  function occupationHeading(tag, record) {
    const heading = element(tag, "career-occupation-title");
    const english = element("span", "career-occupation-title-primary", record.title.en);
    english.lang = "en";
    heading.append(english);
    if (i18n.getCurrentLanguage() === "th") {
      const thai = element("span", "career-occupation-title-secondary", record.title.th);
      thai.lang = "th";
      heading.append(thai);
    }
    return heading;
  }

  function searchIndex(record) {
    return normalize([
      record.title.th,
      record.title.en,
      record.source.onetCanonicalTitle,
      ...record.alternateTitles.th,
      ...record.alternateTitles.en,
      data.families[record.family].th,
      data.families[record.family].en,
      ...record.searchKeywords.th,
      ...record.searchKeywords.en
    ].join(" "));
  }

  function visibleCareers() {
    const normalizedQuery = normalize(query);
    return Object.values(data.careers).filter((record) => {
      const familyMatches = selectedFamily === "all" || record.family === selectedFamily;
      const queryMatches = !normalizedQuery || searchIndex(record).includes(normalizedQuery);
      return familyMatches && queryMatches;
    });
  }

  function buildHero() {
    const section = element("section", "careers-hero section");
    section.setAttribute("aria-labelledby", "careers-page-title");
    const container = element("div", "container careers-hero-inner");
    const copy = element("div", "careers-hero-copy");
    copy.append(element("span", "section-kicker", t("careers.hero.kicker")));
    const heading = element("h1", "", t("careers.hero.title"));
    heading.id = "careers-page-title";
    copy.append(heading, element("p", "careers-hero-description", t("careers.hero.description")));
    const actions = element("div", "careers-hero-actions");
    const primary = element("a", "btn-primary-brand", t("careers.hero.primary"));
    primary.href = "#career-directory";
    const secondary = element("a", "btn-secondary-brand", t("careers.hero.secondary"));
    secondary.href = "#career-method";
    actions.append(primary, secondary);
    copy.append(actions);
    const principle = element("aside", "careers-principle");
    principle.append(element("span", "careers-principle-icon bi bi-briefcase", ""), element("strong", "", t("careers.hero.principleTitle")), element("p", "", t("careers.hero.principle")));
    container.append(copy, principle);
    section.append(container);
    return section;
  }

  function buildGuard() {
    const section = element("section", "careers-section section light-background");
    section.setAttribute("aria-labelledby", "careers-guard-title");
    const container = element("div", "container");
    const card = element("aside", "career-guard-card");
    card.append(element("span", "section-kicker", t("careers.guard.kicker")));
    const heading = element("h2", "", t("careers.guard.title"));
    heading.id = "careers-guard-title";
    card.append(heading, element("p", "", t("careers.guard.description")));
    container.append(card);
    section.append(container);
    return section;
  }

  function buildCareerInterestsEntry() {
    const section = element("section", "careers-section career-interests-entry section");
    section.setAttribute("aria-labelledby", "career-interests-entry-title");
    const container = element("div", "container");
    const card = element("div", "career-interests-entry-card");
    const copy = element("div", "career-interests-entry-copy");
    copy.append(element("span", "section-kicker", t("careers.interests.kicker")));
    const heading = element("h2", "", t("careers.interests.title"));
    heading.id = "career-interests-entry-title";
    copy.append(heading, element("p", "", t("careers.interests.description")));
    const link = element("a", "btn-primary-brand", t("careers.interests.button"));
    link.href = "career-interests.html";
    card.append(copy, link);
    container.append(card);
    section.append(container);
    return section;
  }

  function buildCareerCard(record) {
    const card = element("article", "career-card");
    card.append(element("span", "career-family-label", familyLabel(record.family)));
    const heading = occupationHeading("h3", record);
    card.append(heading, element("p", "career-card-summary", localize(record.summary)));
    const activityTitle = element("h4", "", t("careers.card.activities"));
    const list = element("ul", "career-card-activities");
    record.activities.slice(0, 3).forEach((activity) => list.append(element("li", "", localize(activity))));
    const link = element("a", "career-card-link", t("careers.card.explore"));
    link.href = `career-detail.html?id=${encodeURIComponent(record.id)}`;
    link.setAttribute("aria-label", `${t("careers.card.explore")}: ${occupationAccessibleName(record)}`);
    link.append(element("i", "bi bi-arrow-right", ""));
    card.append(activityTitle, list, link);
    return card;
  }

  function buildDirectory() {
    const section = element("section", "careers-section careers-directory section");
    section.id = "career-directory";
    section.setAttribute("aria-labelledby", "career-directory-title");
    const container = element("div", "container");
    const headingWrap = element("div", "section-heading text-start");
    headingWrap.append(element("span", "section-kicker", t("careers.directory.kicker")));
    const heading = element("h2", "", t("careers.directory.title"));
    heading.id = "career-directory-title";
    headingWrap.append(heading, element("p", "", t("careers.directory.description")));

    const controls = element("div", "career-controls");
    const searchGroup = element("div", "career-search-group");
    const label = element("label", "", t("careers.search.label"));
    label.htmlFor = "career-search";
    const input = element("input", "career-search-input");
    input.type = "search";
    input.id = "career-search";
    input.value = query;
    input.placeholder = t("careers.search.placeholder");
    input.addEventListener("input", () => {
      query = input.value;
      if (!searchTracked && normalize(query)) {
        searchTracked = true;
        telemetry?.track("career_search_used", "careers", {});
      }
      render();
      requestAnimationFrame(() => {
        const replacement = document.getElementById("career-search");
        if (replacement) {
          replacement.focus({ preventScroll: true });
          replacement.setSelectionRange(query.length, query.length);
        }
      });
    });
    searchGroup.append(label, input);

    const filterGroup = element("div", "career-family-filter");
    filterGroup.setAttribute("role", "group");
    filterGroup.setAttribute("aria-label", t("careers.family.label"));
    [["all", t("careers.family.all")], ...data.familyOrder.map((family) => [family, familyLabel(family)])].forEach(([family, labelText]) => {
      const button = element("button", "career-family-button", labelText);
      button.type = "button";
      button.setAttribute("aria-pressed", String(selectedFamily === family));
      if (selectedFamily === family) button.classList.add("active");
      button.addEventListener("click", () => {
        selectedFamily = family;
        telemetry?.track("career_filter_used", "careers", { family });
        render();
        document.getElementById("career-directory")?.scrollIntoView({ block: "start" });
      });
      filterGroup.append(button);
    });
    controls.append(searchGroup, filterGroup);

    const results = visibleCareers();
    const resultBar = element("div", "career-result-bar");
    const resultSummary = element("p", "career-result-summary", results.length === 30 && !normalize(query) && selectedFamily === "all"
      ? t("careers.results.all", { count: 30 })
      : t("careers.results.filtered", { count: results.length }));
    resultSummary.setAttribute("aria-live", "polite");
    const clear = element("button", "career-clear-button", t("careers.results.clear"));
    clear.type = "button";
    clear.disabled = !normalize(query) && selectedFamily === "all";
    clear.addEventListener("click", () => {
      query = "";
      selectedFamily = "all";
      render();
      document.getElementById("career-search")?.focus({ preventScroll: true });
    });
    resultBar.append(resultSummary, clear);

    const resultsRoot = element("div", "career-results");
    if (!results.length) {
      const empty = element("div", "career-empty-state");
      empty.append(element("i", "bi bi-search", ""), element("h3", "", t("careers.empty.title")), element("p", "", t("careers.empty.description")));
      resultsRoot.append(empty);
    } else {
      const language = i18n.getCurrentLanguage();
      const collator = new Intl.Collator(language === "th" ? "th" : "en", { sensitivity: "base" });
      data.familyOrder.forEach((family) => {
        const familyCareers = results.filter((record) => record.family === family)
          .sort((a, b) => collator.compare(language === "th" ? a.title.th : a.title.en, language === "th" ? b.title.th : b.title.en));
        if (!familyCareers.length) return;
        const group = element("section", "career-family-group");
        const groupHeading = element("h3", "career-family-heading", familyLabel(family));
        groupHeading.id = `career-family-${family}`;
        group.setAttribute("aria-labelledby", groupHeading.id);
        const grid = element("div", "career-card-grid");
        familyCareers.forEach((record) => grid.append(buildCareerCard(record)));
        group.append(groupHeading, grid);
        resultsRoot.append(group);
      });
    }
    container.append(headingWrap, controls, resultBar, resultsRoot);
    section.append(container);
    return section;
  }

  function externalLink(href, label, accessibleLabel) {
    const link = element("a", "btn-secondary-brand", label);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", accessibleLabel);
    return link;
  }

  function buildMethod() {
    const section = element("section", "careers-section career-method section light-background");
    section.id = "career-method";
    section.setAttribute("aria-labelledby", "career-method-title");
    const container = element("div", "container");
    const heading = element("h2", "", t("careers.method.title"));
    heading.id = "career-method-title";
    const grid = element("div", "career-method-grid");
    [
      ["bi bi-database-check", "careers.method.sourcesTitle", "careers.method.sources"],
      ["bi bi-folder2-open", "careers.method.scopeTitle", "careers.method.scope"],
      ["bi bi-graph-down", "careers.method.marketTitle", "careers.method.market"],
      ["bi bi-diagram-3", "careers.method.taxonomyTitle", "careers.method.taxonomy"]
    ].forEach(([icon, titleKey, copyKey]) => {
      const card = element("article", "career-method-card");
      card.append(element("i", icon, ""), element("h3", "", t(titleKey)), element("p", "", t(copyKey)));
      grid.append(card);
    });
    const sourceActions = element("div", "career-source-actions");
    sourceActions.append(
      externalLink("https://www.onetcenter.org/database.html", t("career.common.viewOnetCatalog"), t("career.common.viewOnetCatalogAccessible")),
      externalLink("https://www.onetcenter.org/license_db.html", t("career.common.viewOnetLicense"), t("career.common.viewOnetLicenseAccessible")),
      externalLink("https://www.bls.gov/ooh/", t("career.common.viewBlsCatalog"), t("career.common.viewBlsCatalogAccessible"))
    );
    container.append(
      element("span", "section-kicker", t("careers.method.kicker")),
      heading,
      element("p", "career-method-intro", t("careers.method.description")),
      element("p", "career-method-trademark", t("careers.method.trademark")),
      grid,
      sourceActions
    );
    section.append(container);
    return section;
  }

  function render() {
    root.replaceChildren(buildHero(), buildGuard(), buildCareerInterestsEntry(), buildDirectory(), buildMethod());
  }

  telemetry?.track("career_explorer_opened", "careers", {});
  render();
  window.addEventListener("languagechange", render);

  window.MBTICompassCareers = Object.freeze({
    normalizeSearch: normalize,
    getState: () => Object.freeze({ query, selectedFamily, visibleCareerIds: Object.freeze(visibleCareers().map((record) => record.id)) })
  });
})();
