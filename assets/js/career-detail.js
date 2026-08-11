(function() {
  "use strict";

  const data = window.MBTICompassCareerData;
  const i18n = window.MBTICompassI18n;
  const telemetry = window.MBTICompassTelemetry;
  const root = document.querySelector("[data-career-detail-root]");
  if (!data || !i18n || !root) return;

  const t = i18n.t;
  const localize = i18n.localize;
  const requestedId = new URLSearchParams(window.location.search).get("id") || "";
  const record = Object.prototype.hasOwnProperty.call(data.careers, requestedId) ? data.careers[requestedId] : null;

  function element(tag, className, textContent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (textContent !== undefined) node.textContent = textContent;
    return node;
  }

  function familyLabel(career) {
    return localize(data.families[career.family]);
  }

  function occupationAccessibleName(career) {
    return i18n.getCurrentLanguage() === "th"
      ? `${career.title.en} — ${career.title.th}`
      : career.title.en;
  }

  function occupationHeading(tag, career) {
    const heading = element(tag, "career-occupation-title");
    const english = element("span", "career-occupation-title-primary", career.title.en);
    english.lang = "en";
    heading.append(english);
    if (i18n.getCurrentLanguage() === "th") {
      const thai = element("span", "career-occupation-title-secondary", career.title.th);
      thai.lang = "th";
      heading.append(thai);
    }
    return heading;
  }

  function sectionBlock(id, title, intro) {
    const section = element("section", "career-detail-section");
    section.id = id;
    const heading = element("h2", "", title);
    heading.id = `${id}-title`;
    section.setAttribute("aria-labelledby", heading.id);
    section.append(heading);
    if (intro) section.append(element("p", "career-section-intro", intro));
    return section;
  }

  function buildBreadcrumb(career) {
    const nav = element("nav", "career-breadcrumb");
    nav.setAttribute("aria-label", t("careerDetail.breadcrumb.label"));
    const link = element("a", "", t("careerDetail.breadcrumb.home"));
    link.href = "careers.html";
    nav.append(link, element("span", "", "/"), element("span", "", occupationAccessibleName(career)));
    return nav;
  }

  function buildHero(career) {
    const hero = element("section", "career-detail-hero section");
    hero.setAttribute("aria-labelledby", "career-detail-title");
    const container = element("div", "container");
    container.append(buildBreadcrumb(career), element("span", "section-kicker", t("careerDetail.hero.kicker")), element("span", "career-family-label", familyLabel(career)));
    const heading = occupationHeading("h1", career);
    heading.id = "career-detail-title";
    const reference = element("p", "career-occupation-reference", t("careerDetail.hero.reference", { code: career.source.onetSocCode }));
    container.append(heading, element("p", "career-detail-summary", localize(career.summary)), reference);
    if (career.source.profileCoverage === "partial") {
      const note = element("aside", "career-partial-note");
      note.append(element("i", "bi bi-info-circle", ""), element("p", "", t("careerDetail.partial.description")));
      container.append(note);
    }
    hero.append(container);
    return hero;
  }

  function buildInvolves(career) {
    const section = sectionBlock("career-involves", t("careerDetail.involves.title"));
    section.append(element("p", "career-detail-lead", localize(career.summary)));
    return section;
  }

  function buildActivities(career) {
    const section = sectionBlock("career-activities", t("careerDetail.activities.title"), t("careerDetail.activities.intro"));
    const list = element("ul", "career-activity-list");
    career.activities.forEach((item) => list.append(element("li", "", localize(item))));
    section.append(list);
    return section;
  }

  function buildSkillKnowledge(career) {
    const wrapper = element("div", "career-detail-paired-sections");
    const skills = sectionBlock("career-skills", t("careerDetail.skills.title"), t("careerDetail.skills.guard"));
    const skillGrid = element("div", "career-chip-grid");
    career.skills.forEach((item) => skillGrid.append(element("div", "career-skill-chip", localize(item))));
    skills.append(skillGrid);
    const knowledge = sectionBlock("career-knowledge", t("careerDetail.knowledge.title"), t("careerDetail.knowledge.intro"));
    const knowledgeGrid = element("div", "career-chip-grid");
    career.knowledge.forEach((item) => knowledgeGrid.append(element("div", "career-knowledge-chip", localize(item))));
    knowledge.append(knowledgeGrid);
    wrapper.append(skills, knowledge);
    return wrapper;
  }

  function buildContext(career) {
    const section = sectionBlock("career-context", t("careerDetail.context.title"));
    section.append(element("p", "", localize(career.workContext)));
    return section;
  }

  function buildPreparation(career) {
    const section = sectionBlock("career-preparation", t("careerDetail.preparation.title"));
    const reference = element("div", "career-reference-context");
    const isUs = career.preparation.sourceScope === "US-reference";
    reference.append(
      element("span", "career-reference-kicker", t("careerDetail.preparation.referenceKicker")),
      element("strong", "", isUs ? t("careerDetail.preparation.usLabel") : t("careerDetail.preparation.onetLabel")),
      element("p", "", isUs ? t("careerDetail.preparation.usNotice") : t("careerDetail.preparation.onetNotice"))
    );
    section.append(reference, element("p", "career-preparation-copy", localize(career.preparation.summary)));
    if (career.preparation.localRequirementsNotice) {
      const notice = element("aside", "career-local-requirements");
      notice.append(element("i", "bi bi-geo-alt", ""), element("div", "", ""));
      notice.lastElementChild.append(element("h3", "", t("careerDetail.preparation.localTitle")), element("p", "", t("careerDetail.preparation.localNotice")));
      section.append(notice);
    }
    return section;
  }

  function buildBeyond(career) {
    if (!career.beyondTitle) return null;
    const section = sectionBlock("career-beyond", t("careerDetail.beyond.title"));
    section.append(element("p", "", localize(career.beyondTitle)));
    return section;
  }

  function buildConsiderations(career) {
    const section = sectionBlock("career-considerations", t("careerDetail.considerations.title"), t("careerDetail.considerations.intro"));
    const list = element("ul", "career-consideration-list");
    localize(career.considerations).forEach((item) => list.append(element("li", "", item)));
    section.append(list);
    return section;
  }

  function buildRelated(career) {
    const section = sectionBlock("career-related", t("careerDetail.related.title"), t("careerDetail.related.intro"));
    const grid = element("div", "career-related-grid");
    career.relatedCareers.forEach((id) => {
      const related = data.careers[id];
      if (!related) return;
      const card = element("article", "career-related-card");
      card.append(element("span", "career-family-label", familyLabel(related)));
      const heading = occupationHeading("h3", related);
      const link = element("a", "career-card-link", t("careerDetail.related.explore"));
      link.href = `career-detail.html?id=${encodeURIComponent(related.id)}`;
      link.setAttribute("aria-label", `${t("careerDetail.related.explore")}: ${occupationAccessibleName(related)}`);
      link.append(element("i", "bi bi-arrow-right", ""));
      card.append(heading, element("p", "", localize(related.summary)), link);
      grid.append(card);
    });
    section.append(grid);
    return section;
  }

  function externalLink(href, textContent, accessibleLabel) {
    const link = element("a", "btn-secondary-brand", textContent);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", accessibleLabel);
    return link;
  }

  function buildGuard() {
    const aside = element("aside", "career-detail-guard");
    aside.append(element("span", "section-kicker", t("careerDetail.guard.kicker")), element("h2", "", t("careerDetail.guard.title")), element("p", "", t("careerDetail.guard.description")));
    return aside;
  }

  function buildMethod(career) {
    const section = sectionBlock("career-method", t("careerDetail.method.title"), t("careerDetail.method.description"));
    const meta = element("dl", "career-source-meta");
    [[t("careerDetail.method.dataset"), data.meta.version], [t("careerDetail.method.reviewed"), data.meta.reviewedAt], [t("careerDetail.method.onet"), `${data.sources.onet.name} ${data.sources.onet.version} · ${data.sources.onet.license}`]].forEach(([term, description]) => {
      meta.append(element("dt", "", term), element("dd", "", description));
    });
    const actions = element("div", "career-source-actions");
    actions.append(externalLink(
      `https://www.onetonline.org/link/details/${encodeURIComponent(career.source.onetSocCode)}`,
      t("career.common.viewOnet"),
      t("career.common.viewOnetAccessible", { career: occupationAccessibleName(career) })
    ));
    if (career.source.blsPath) {
      actions.append(externalLink(
        `https://www.bls.gov/ooh/${career.source.blsPath}.htm`,
        t("career.common.viewBls"),
        t("career.common.viewBlsAccessible", { career: occupationAccessibleName(career) })
      ));
    }
    section.append(meta, element("p", "career-market-note", t("careerDetail.method.market")), actions);
    return section;
  }

  function renderNotFound() {
    document.title = t("meta.careerDetail.notFoundTitle");
    const section = element("section", "career-not-found section");
    const container = element("div", "container career-not-found-card");
    const heading = element("h1", "", t("careerDetail.notFound.title"));
    heading.id = "career-detail-title";
    const link = element("a", "btn-primary-brand", t("careerDetail.notFound.action"));
    link.href = "careers.html";
    container.append(element("i", "bi bi-compass", ""), heading, element("p", "", t("careerDetail.notFound.description")), link);
    section.append(container);
    root.replaceChildren(section);
  }

  function render() {
    if (!record) {
      renderNotFound();
      return;
    }
    document.title = t("meta.careerDetail.dynamicTitle", { career: occupationAccessibleName(record) });
    const content = element("div", "career-detail-content section light-background");
    const container = element("div", "container career-detail-layout");
    [buildInvolves(record), buildActivities(record), buildSkillKnowledge(record), buildContext(record), buildPreparation(record), buildBeyond(record), buildConsiderations(record), buildRelated(record), buildGuard(), buildMethod(record)].filter(Boolean).forEach((section) => container.append(section));
    content.append(container);
    root.replaceChildren(buildHero(record), content);
  }

  if (record) telemetry?.track("career_detail_opened", "career-detail", { family: record.family });
  render();
  window.addEventListener("languagechange", render);

  window.MBTICompassCareerDetail = Object.freeze({
    getState: () => Object.freeze({ requestedId, found: Boolean(record), family: record ? record.family : null })
  });
})();
