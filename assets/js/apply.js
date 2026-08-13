(function() {
  "use strict";

  const i18n = window.MBTICompassI18n;
  const engine = window.MBTITypingEngine;
  const contextApi = window.MBTICompassJourneyContext;
  const journeyNavigation = window.MBTICompassJourneyNavigation;
  const dynamicsData = window.MBTICompassTypeDynamicsData;
  const appliedData = window.MBTICompassAppliedContentData;
  const telemetry = window.MBTICompassTelemetry;
  if (!engine) return;

  const DIRECTIONAL_STATES = Object.freeze([engine.CHANNEL_STATES.CLEAR, engine.CHANNEL_STATES.LEANING]);

  function selectAppliedContent(result) {
    if (!result) return Object.freeze({ kind: "neutral", state: "GENERIC", letter: null });
    if (DIRECTIONAL_STATES.includes(result.developmentState) && result.preferredLetter) {
      return Object.freeze({ kind: "directional", state: result.developmentState, letter: result.preferredLetter });
    }
    return Object.freeze({ kind: "neutral", state: result.developmentState, letter: null });
  }

  window.MBTICompassAppliedContentSelection = Object.freeze({ select: selectAppliedContent });

  const heroRoot = document.querySelector("[data-apply-hero]");
  const contentRoot = document.querySelector("[data-apply-root]");
  if (!i18n || !engine || !contextApi || !journeyNavigation || !appliedData || !heroRoot || !contentRoot || typeof typingQuestions === "undefined" || typeof mbtiTypes === "undefined") return;

  const MODES = Object.freeze({
    GENERIC: "generic",
    PREFERENCE: "preference-exploration",
    PERSONALIZED: "personalized"
  });
  const openedLenses = new Set();
  const viewedDomains = new Set();
  const viewedLenses = new Set();
  let domainObserver = null;

  const journeyContext = contextApi.load();
  const hasCurrentQuestionBank = contextApi.hasCurrentAssessmentEvidence(journeyContext);
  const hasReviewedBestFit = contextApi.hasReviewedBestFit(journeyContext);
  const isDirectSelection = journeyContext?.bestFitReview?.source === "direct-selection";
  let assessment = null;
  if (hasCurrentQuestionBank) {
    try {
      assessment = engine.buildAssessment(typingQuestions, journeyContext.responses);
    } catch (error) {
      assessment = null;
    }
  }
  const reviewedType = journeyContext?.bestFitReview.status === "selected" && mbtiTypes[journeyContext.bestFitReview.selectedType]
    ? journeyContext.bestFitReview.selectedType
    : null;
  const mode = reviewedType ? MODES.PERSONALIZED : (assessment ? MODES.PREFERENCE : MODES.GENERIC);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function t(key, variables) {
    return i18n.t(key, variables);
  }

  function formatDimension(dimension) {
    return dimension.split("").join(" ↔ ");
  }

  function selectedLetterFor(dimension) {
    if (!reviewedType) return null;
    const index = engine.DIMENSION_ORDER.indexOf(dimension);
    return index >= 0 ? reviewedType[index] : null;
  }

  function hasDivergence(dimension, result) {
    const selectedLetter = selectedLetterFor(dimension);
    return Boolean(selectedLetter && DIRECTIONAL_STATES.includes(result.developmentState) && result.preferredLetter && selectedLetter !== result.preferredLetter);
  }

  function selectionFor(dimension) {
    return selectAppliedContent(assessment?.results?.[dimension] || null);
  }

  function renderHero() {
    const panel = element("div", "apply-hero-panel");
    panel.append(element("span", "section-kicker", t("applied.hero.kicker")));
    let titleKey = "applied.hero.generic.title";
    let descriptionKey = "applied.hero.generic.description";
    if (mode === MODES.PERSONALIZED) {
      titleKey = "applied.hero.personalized.title";
      descriptionKey = isDirectSelection && !assessment
        ? "applied.hero.direct.description"
        : "applied.hero.personalized.description";
    } else if (mode === MODES.PREFERENCE) {
      titleKey = "applied.hero.preference.title";
      descriptionKey = "applied.hero.preference.description";
    }
    const heading = element("h1", "", t(titleKey));
    heading.id = "apply-page-title";
    panel.append(heading, element("p", "apply-hero-copy", t(descriptionKey, { type: reviewedType || "" })));
    heroRoot.replaceChildren(panel);
  }

  function buildStepper() {
    const section = element("section", "apply-section apply-stepper-section");
    section.setAttribute("aria-labelledby", "apply-steps-title");
    const heading = element("h2", "", t("applied.steps.title"));
    heading.id = "apply-steps-title";
    const list = journeyNavigation.buildStepper({
      currentStage: "apply",
      hasCurrentAssessmentEvidence: hasCurrentQuestionBank,
      hasReviewedBestFit,
      reviewStatus: journeyContext?.bestFitReview.status,
      selectedType: reviewedType,
      className: "journey-stepper apply-stepper"
    });
    section.append(heading, list);
    return section;
  }

  function patternLabel(result) {
    return t(`applied.state.${result.developmentState.toLowerCase()}.label`, { letter: result.preferredLetter || "" });
  }

  function buildDivergenceNote() {
    if (!reviewedType || !assessment) return null;
    const differences = engine.DIMENSION_ORDER.filter((dimension) => hasDivergence(dimension, assessment.results[dimension]));
    if (!differences.length) return null;
    const aside = element("aside", "apply-divergence-note");
    aside.setAttribute("aria-labelledby", "apply-divergence-title");
    const heading = element("h3", "", t("applied.divergence.title"));
    heading.id = "apply-divergence-title";
    const list = element("ul", "apply-divergence-list");
    differences.forEach((dimension) => {
      const result = assessment.results[dimension];
      list.append(element("li", "", t("applied.divergence.item", {
        assessmentLetter: result.preferredLetter,
        dimension: formatDimension(dimension),
        selectedLetter: selectedLetterFor(dimension)
      })));
    });
    aside.append(heading, list, element("p", "", t("applied.divergence.description")));
    return aside;
  }

  function typeProcessLabel(roleData) {
    if (Array.isArray(roleData.possibleCodes)) {
      return `${t(`dynamics.processLetter.${roleData.process.toLowerCase()}`)} (${roleData.possibleCodes.join(" or ")})`;
    }
    return roleData.code;
  }

  function buildTypeContext() {
    if (!reviewedType || !dynamicsData?.types?.[reviewedType]) return null;
    const panel = element("aside", "apply-type-context");
    panel.setAttribute("aria-labelledby", "apply-type-context-title");
    panel.append(element("span", "apply-context-kicker", t("applied.typeContext.kicker")));
    const heading = element("h3", "", reviewedType);
    heading.id = "apply-type-context-title";
    const pattern = dynamicsData.types[reviewedType];
    const list = element("ol", "apply-type-processes");
    ["dominant", "auxiliary", "tertiary", "inferior"].forEach((role) => {
      const item = element("li", "");
      item.append(element("small", "", t(`dynamics.role.${role}.short`)), element("strong", "", typeProcessLabel(pattern[role])));
      list.append(item);
    });
    panel.append(heading, list, element("p", "", t("applied.typeContext.description")));
    return panel;
  }

  function buildContext() {
    const section = element("section", "apply-section apply-context-section");
    section.setAttribute("aria-labelledby", "apply-context-title");
    const heading = element("h2", "", t("applied.context.title"));
    heading.id = "apply-context-title";
    section.append(heading);
    if (!assessment) {
      const empty = element("div", "apply-context-empty");
      if (isDirectSelection) {
        empty.append(
          element("p", "", t("applied.context.direct", { type: reviewedType })),
          Object.assign(element("a", "btn-primary-brand", t("applied.context.directAction")), { href: "typing.html" })
        );
      } else if (journeyContext && !hasCurrentQuestionBank) {
        empty.classList.add("question-bank-update");
        empty.append(element("h3", "", t("typing.bankUpdate.title")));
        if (reviewedType) empty.append(element("p", "", t("typing.bankUpdate.description")));
        empty.append(Object.assign(element("a", "btn-primary-brand", t("typing.bankUpdate.retake")), { href: "typing.html" }));
      } else {
        empty.append(
          element("p", "", t("applied.context.generic")),
          Object.assign(element("a", "btn-primary-brand", t("applied.context.start")), { href: "typing.html" })
        );
      }
      section.append(empty);
      if (reviewedType) {
        const bestFit = element("aside", "apply-best-fit-context");
        bestFit.append(
          element("span", "apply-context-kicker", t("applied.context.bestFit")),
          element("strong", "apply-best-fit-code", reviewedType),
          element("p", "", t("applied.context.bestFitDescription"))
        );
        section.append(bestFit);
        const typeContext = buildTypeContext();
        if (typeContext) section.append(typeContext);
      }
      return section;
    }

    const intro = element("p", "apply-section-intro", t(mode === MODES.PERSONALIZED ? "applied.context.personalized" : "applied.context.preference"));
    const grid = element("div", "apply-context-grid");
    engine.DIMENSION_ORDER.forEach((dimension) => {
      const result = assessment.results[dimension];
      const card = element("article", "apply-context-card");
      card.dataset.dimension = dimension;
      card.dataset.developmentState = result.developmentState;
      card.append(
        element("span", "apply-context-dimension", formatDimension(dimension)),
        element("strong", "", patternLabel(result))
      );
      grid.append(card);
    });
    section.append(intro, grid);

    if (reviewedType) {
      const bestFit = element("aside", "apply-best-fit-context");
      bestFit.append(
        element("span", "apply-context-kicker", t("applied.context.bestFit")),
        element("strong", "apply-best-fit-code", reviewedType),
        element("p", "", t("applied.context.bestFitDescription"))
      );
      section.append(bestFit);
      const divergence = buildDivergenceNote();
      if (divergence) section.append(divergence);
      const typeContext = buildTypeContext();
      if (typeContext) section.append(typeContext);
    }
    return section;
  }

  function buildDisclaimer() {
    const aside = element("aside", "apply-disclaimer");
    aside.setAttribute("aria-labelledby", "apply-disclaimer-title");
    const icon = element("i", "bi bi-info-circle", "");
    icon.setAttribute("aria-hidden", "true");
    const copy = element("div", "");
    const heading = element("h2", "", t("applied.disclaimer.title"));
    heading.id = "apply-disclaimer-title";
    copy.append(heading, element("p", "", t("applied.disclaimer.description")));
    aside.append(icon, copy);
    return aside;
  }

  function trackDomain(domain) {
    if (viewedDomains.has(domain)) return;
    viewedDomains.add(domain);
    telemetry?.track("applied_domain_viewed", "apply", { domain });
  }

  function buildDomainNavigation() {
    const nav = element("nav", "apply-domain-navigation");
    nav.setAttribute("aria-labelledby", "apply-navigation-title");
    const heading = element("h2", "", t("applied.navigation.title"));
    heading.id = "apply-navigation-title";
    const grid = element("div", "apply-navigation-grid");
    appliedData.domainOrder.forEach((domain) => {
      const link = element("a", "apply-navigation-card");
      link.href = `#${domain}`;
      const icon = element("i", `bi ${appliedData.domains[domain].icon}`, "");
      icon.setAttribute("aria-hidden", "true");
      link.append(
        icon,
        element("span", "apply-navigation-kicker", t(`applied.navigation.${domain}.kicker`)),
        element("strong", "", t(`applied.domain.${domain}.title`))
      );
      link.addEventListener("click", () => trackDomain(domain));
      grid.append(link);
    });
    nav.append(heading, grid);
    return nav;
  }

  function appendContentBlock(parent, headingKey, contentKey, className) {
    const block = element("section", `applied-point ${className}`);
    block.append(element("h4", "", t(headingKey)), element("p", "", t(contentKey)));
    parent.append(block);
  }

  function buildLens(domain, dimension) {
    const definition = appliedData.domains[domain].dimensions[dimension];
    const selection = selectionFor(dimension);
    const key = `${domain}:${dimension}`;
    const card = element("article", "applied-lens-card");
    card.dataset.domain = domain;
    card.dataset.dimension = dimension;
    card.dataset.developmentState = selection.state;
    card.dataset.contentSelection = selection.letter || "neutral";

    const header = element("header", "applied-lens-header");
    const identity = element("div", "");
    identity.append(
      element("span", "applied-lens-dimension", formatDimension(dimension)),
      element("h3", "", t(`applied.${domain}.${dimension.toLowerCase()}.lens`))
    );
    const pattern = element("span", "applied-current-pattern", assessment
      ? patternLabel(assessment.results[dimension])
      : t("applied.state.generic.label"));
    header.append(identity, pattern);

    const framing = element("p", "applied-state-framing", t(`applied.state.${selection.state.toLowerCase()}.framing`, { letter: selection.letter || "" }));
    const details = element("details", "applied-lens-details");
    details.open = openedLenses.has(key);
    const summary = element("summary", "applied-lens-summary");
    summary.append(element("span", "", t("applied.labels.explore")), element("span", "applied-summary-affordance", t("applied.labels.expand")));
    const body = element("div", "applied-lens-body");
    const prefix = definition.translationPrefix;
    if (selection.kind === "directional") {
      const directionPrefix = `${prefix}.${selection.letter.toLowerCase()}`;
      appendContentBlock(body, "applied.labels.notice", `${directionPrefix}.notice`, "applied-notice");
      if (domain !== "growth") {
        appendContentBlock(body, "applied.labels.strength", `${directionPrefix}.strength`, "applied-strength");
        appendContentBlock(body, "applied.labels.friction", `${directionPrefix}.friction`, "applied-friction");
      }
      appendContentBlock(body, "applied.labels.reflect", `${directionPrefix}.reflect`, "applied-reflect");
      appendContentBlock(body, "applied.labels.try", `${directionPrefix}.try`, "applied-try");
    } else {
      appendContentBlock(body, "applied.labels.explore", `${prefix}.neutral.explore`, "applied-explore");
      appendContentBlock(body, "applied.labels.reflect", `${prefix}.neutral.reflect`, "applied-reflect");
      appendContentBlock(body, "applied.labels.try", `${prefix}.neutral.try`, "applied-try");
    }
    details.append(summary, body);
    details.addEventListener("toggle", () => {
      if (details.open) openedLenses.add(key);
      else openedLenses.delete(key);
      if (!details.open || !assessment || viewedLenses.has(key)) return;
      viewedLenses.add(key);
      telemetry?.track("applied_lens_viewed", "apply", {
        domain,
        dimension,
        developmentState: assessment.results[dimension].developmentState
      });
    });
    card.append(header, framing, details);
    return card;
  }

  function buildContextMatters(domain) {
    const aside = element("aside", "apply-context-matters");
    aside.append(
      element("h3", "", t("applied.contextMatters.title")),
      element("p", "", t("applied.contextMatters.description"))
    );
    if (domain === "work") {
      const guard = element("div", "apply-career-guard");
      guard.append(element("h3", "", t("applied.careerGuard.title")), element("p", "", t("applied.careerGuard.description")));
      const explorer = element("article", "apply-career-future apply-career-explorer");
      explorer.append(
        element("span", "apply-navigation-kicker", t("applied.careerExplorer.title")),
        element("h3", "", t("applied.careerExplorer.title")),
        element("p", "", t("applied.careerExplorer.description"))
      );
      const link = element("a", "btn-secondary-brand", t("applied.careerExplorer.action"));
      link.href = "careers.html";
      explorer.append(link);
      aside.append(guard, explorer);
    }
    return aside;
  }

  function buildDomain(domain) {
    const section = element("section", "apply-section applied-domain");
    section.id = domain;
    section.dataset.appliedDomain = domain;
    const titleId = `apply-${domain}-title`;
    section.setAttribute("aria-labelledby", titleId);
    const headingWrap = element("header", "applied-domain-header");
    const icon = element("i", `bi ${appliedData.domains[domain].icon}`, "");
    icon.setAttribute("aria-hidden", "true");
    const heading = element("h2", "", t(`applied.domain.${domain}.title`));
    heading.id = titleId;
    headingWrap.append(icon, heading);
    const grid = element("div", "applied-lens-grid");
    appliedData.dimensionOrder.forEach((dimension) => grid.append(buildLens(domain, dimension)));
    section.append(headingWrap, grid, buildContextMatters(domain));
    return section;
  }

  function buildNextStep() {
    const section = element("section", "apply-section apply-next-step");
    section.setAttribute("aria-labelledby", "apply-next-title");
    section.append(element("span", "section-kicker", t("applied.next.kicker")));
    const heading = element("h2", "", t("applied.next.title"));
    heading.id = "apply-next-title";
    const actions = element("div", "apply-actions");
    [
      ["reflect.html", "applied.next.reflect", "btn-primary-brand"],
      ["compare.html", "applied.next.compare", "btn-secondary-brand"],
      ["journey.html", "applied.next.preferences", "btn-secondary-brand"],
      ["typing.html", "applied.next.bestFit", "btn-secondary-brand"]
    ].forEach(([href, key, className]) => {
      const link = element("a", className, t(key));
      link.href = href;
      actions.append(link);
    });
    section.append(heading, element("p", "", t("applied.next.description")), actions);
    return section;
  }

  function buildMethodology() {
    const aside = element("aside", "apply-methodology");
    aside.setAttribute("aria-labelledby", "apply-methodology-title");
    const heading = element("h2", "", t("applied.method.title"));
    heading.id = "apply-methodology-title";
    const link = element("a", "btn-secondary-brand", t("applied.method.sources"));
    link.href = "about.html#sources";
    aside.append(heading, element("p", "", t("applied.method.description")), link);
    return aside;
  }

  function observeDomains() {
    domainObserver?.disconnect();
    if (!("IntersectionObserver" in window)) return;
    domainObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) trackDomain(entry.target.dataset.appliedDomain);
      });
    }, { threshold: [0.25] });
    contentRoot.querySelectorAll("[data-applied-domain]").forEach((section) => domainObserver.observe(section));
  }

  function render() {
    document.body.dataset.applyMode = mode;
    document.body.dataset.reviewedType = reviewedType || "";
    renderHero();
    const children = [buildStepper(), buildContext(), buildDisclaimer(), buildDomainNavigation()];
    appliedData.domainOrder.forEach((domain) => children.push(buildDomain(domain)));
    children.push(buildNextStep(), buildMethodology());
    contentRoot.replaceChildren(...children);
    observeDomains();
    const hashDomain = window.location.hash.slice(1);
    if (appliedData.domainOrder.includes(hashDomain)) trackDomain(hashDomain);
    document.title = t("meta.apply.title");
  }

  render();
  telemetry?.track("applied_opened", "apply", { mode });
  window.addEventListener("languagechange", render);

  window.MBTICompassApply = Object.freeze({
    getState: () => Object.freeze({
      mode,
      hasAssessment: Boolean(assessment),
      hasCurrentQuestionBank,
      hasReviewedBestFit,
      isDirectSelection,
      reviewedType,
      assessment,
      selections: Object.freeze(Object.fromEntries(engine.DIMENSION_ORDER.map((dimension) => [dimension, selectionFor(dimension)])))
    })
  });
})();
