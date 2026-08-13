(function() {
  "use strict";

  const i18n = window.MBTICompassI18n;
  const engine = window.MBTITypingEngine;
  const contextApi = window.MBTICompassJourneyContext;
  const journeyNavigation = window.MBTICompassJourneyNavigation;
  const telemetry = window.MBTICompassTelemetry;
  if (!engine) return;

  const MODES = Object.freeze({
    GENERIC: "generic",
    PREFERENCE: "preference-exploration",
    PERSONALIZED: "personalized"
  });
  const REASON_ORDER = Object.freeze({ divergence: 0, mixed: 1, "low-evidence": 2, leaning: 3, "currently-consistent": 4 });
  const GROUP_ORDER = Object.freeze(["Analysts", "Diplomats", "Sentinels", "Explorers"]);
  const DIRECTIONAL_STATES = Object.freeze([engine.CHANNEL_STATES.CLEAR, engine.CHANNEL_STATES.LEANING]);

  function selectedLetterFor(typeCode, dimension) {
    if (!typeCode) return null;
    const index = engine.DIMENSION_ORDER.indexOf(dimension);
    return index < 0 ? null : typeCode[index];
  }

  function classifyOpenArea(dimension, result, reviewedType) {
    if (!result) return null;
    const selectedLetter = selectedLetterFor(reviewedType, dimension);
    let reason = "currently-consistent";
    if (selectedLetter && DIRECTIONAL_STATES.includes(result.developmentState) && result.preferredLetter && selectedLetter !== result.preferredLetter) {
      reason = "divergence";
    } else if (result.developmentState === engine.CHANNEL_STATES.MIXED) {
      reason = "mixed";
    } else if (result.developmentState === engine.CHANNEL_STATES.LOW_EVIDENCE) {
      reason = "low-evidence";
    } else if (result.developmentState === engine.CHANNEL_STATES.LEANING) {
      reason = "leaning";
    }
    return Object.freeze({
      dimension,
      reason,
      isOpen: reason !== "currently-consistent",
      developmentState: result.developmentState,
      assessmentLetter: result.preferredLetter || null,
      selectedLetter
    });
  }

  window.MBTICompassReflectClassifier = Object.freeze({ classify: classifyOpenArea });

  const heroRoot = document.querySelector("[data-reflect-hero]");
  const contentRoot = document.querySelector("[data-reflect-root]");
  if (!i18n || !contextApi || !journeyNavigation || !heroRoot || !contentRoot || typeof typingQuestions === "undefined" || typeof mbtiTypes === "undefined") return;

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
  const bestFitStatus = journeyContext ? journeyContext.bestFitReview.status : null;
  const viewedAreas = new Set();
  let areaObserver = null;
  let compareChoice = "";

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

  function trackAction(action) {
    telemetry?.track("reflection_action_clicked", "reflect", { action });
  }

  function actionLink(href, labelKey, action, className = "btn-secondary-brand", variables) {
    const link = element("a", className, t(labelKey, variables));
    link.href = href;
    link.addEventListener("click", () => trackAction(action));
    return link;
  }

  function classifications() {
    if (!assessment) return [];
    return engine.DIMENSION_ORDER.map((dimension) => classifyOpenArea(dimension, assessment.results[dimension], reviewedType));
  }

  function renderHero() {
    const panel = element("div", "reflect-hero-panel");
    panel.append(element("span", "section-kicker", t("reflect.hero.kicker")));
    let titleKey = "reflect.hero.generic.title";
    let descriptionKey = "reflect.hero.generic.description";
    if (mode === MODES.PERSONALIZED) {
      titleKey = "reflect.hero.personalized.title";
      descriptionKey = isDirectSelection && !assessment
        ? "reflect.hero.direct.description"
        : "reflect.hero.personalized.description";
    } else if (mode === MODES.PREFERENCE) {
      titleKey = "reflect.hero.preference.title";
      descriptionKey = "reflect.hero.preference.description";
    }
    const heading = element("h1", "", t(titleKey));
    heading.id = "reflect-page-title";
    panel.append(heading, element("p", "reflect-hero-copy", t(descriptionKey, { type: reviewedType || "" })));
    heroRoot.replaceChildren(panel);
  }

  function buildStepper() {
    const section = element("section", "reflect-section reflect-stepper-section");
    section.setAttribute("aria-labelledby", "reflect-steps-title");
    const heading = element("h2", "", t("reflect.steps.title"));
    heading.id = "reflect-steps-title";
    const list = journeyNavigation.buildStepper({
      currentStage: "compare",
      hasCurrentAssessmentEvidence: hasCurrentQuestionBank,
      hasReviewedBestFit,
      reviewStatus: bestFitStatus,
      selectedType: reviewedType,
      className: "journey-stepper reflect-stepper"
    });
    section.append(heading, list);
    return section;
  }

  function contextStateLabel(result) {
    return t(`reflect.context.state.${result.developmentState.toLowerCase()}`, { letter: result.preferredLetter || "" });
  }

  function buildContext() {
    const section = element("section", "reflect-section reflect-context-section");
    section.setAttribute("aria-labelledby", "reflect-context-title");
    const heading = element("h2", "", t("reflect.context.title"));
    heading.id = "reflect-context-title";
    section.append(heading);
    if (!assessment) {
      if (journeyContext && !hasCurrentQuestionBank) {
        const notice = element("div", "reflect-section-intro question-bank-update");
        if (isDirectSelection) {
          notice.append(
            element("h3", "", t("reflect.context.directTitle")),
            element("p", "", t("reflect.context.direct", { type: reviewedType })),
            Object.assign(element("a", "btn-primary-brand", t("reflect.context.directAction")), { href: "typing.html" })
          );
        } else {
          notice.append(element("h3", "", t("typing.bankUpdate.title")));
          if (reviewedType) notice.append(element("p", "", t("typing.bankUpdate.description")));
          notice.append(Object.assign(element("a", "btn-primary-brand", t("typing.bankUpdate.retake")), { href: "typing.html" }));
        }
        section.append(notice);
        if (reviewedType) {
          const bestFit = element("aside", "reflect-best-fit-context");
          bestFit.setAttribute("aria-labelledby", "reflect-best-fit-title");
          bestFit.append(element("span", "reflect-context-kicker", t("reflect.context.bestFitKicker")));
          const bestFitHeading = element("h3", "", reviewedType);
          bestFitHeading.id = "reflect-best-fit-title";
          bestFit.append(bestFitHeading, element("p", "", t("reflect.context.bestFitDescription")));
          section.append(bestFit);
        }
      } else {
        section.append(element("p", "reflect-section-intro", t("reflect.context.generic")));
      }
      return section;
    }
    section.append(element("p", "reflect-section-intro", t("reflect.context.description")));
    const grid = element("div", "reflect-context-grid");
    engine.DIMENSION_ORDER.forEach((dimension) => {
      const result = assessment.results[dimension];
      const card = element("article", "reflect-context-card");
      card.dataset.dimension = dimension;
      card.dataset.developmentState = result.developmentState;
      card.append(element("span", "reflect-context-dimension", formatDimension(dimension)), element("strong", "", contextStateLabel(result)));
      grid.append(card);
    });
    section.append(grid);
    if (reviewedType) {
      const bestFit = element("aside", "reflect-best-fit-context");
      bestFit.setAttribute("aria-labelledby", "reflect-best-fit-title");
      bestFit.append(element("span", "reflect-context-kicker", t("reflect.context.bestFitKicker")));
      const bestFitHeading = element("h3", "", reviewedType);
      bestFitHeading.id = "reflect-best-fit-title";
      bestFit.append(bestFitHeading, element("p", "", t("reflect.context.bestFitDescription")));
      section.append(bestFit);
    }
    return section;
  }

  function reviewEvidenceLink(dimension) {
    return actionLink(`journey.html#${dimension.toLowerCase()}`, "reflect.actions.reviewEvidence", "review-preferences", "btn-secondary-brand", { dimension: formatDimension(dimension) });
  }

  function buildOpenAreaCard(item) {
    const card = element("article", `reflect-open-card reflect-open-${item.reason}`);
    card.dataset.reflectionArea = item.dimension;
    card.dataset.reason = item.reason;
    const headingId = `reflect-open-${item.dimension.toLowerCase()}-title`;
    card.setAttribute("aria-labelledby", headingId);
    const header = element("header", "reflect-open-header");
    header.append(
      element("span", "reflect-open-dimension", formatDimension(item.dimension)),
      element("span", "reflect-reason-label", t(`reflect.reason.${item.reason}.status`))
    );
    const heading = element("h3", "", t(`reflect.reason.${item.reason}.title`));
    heading.id = headingId;
    card.append(header, heading);

    if (item.reason === "divergence") {
      const comparison = element("dl", "reflect-evidence-comparison");
      const evidence = element("div", "");
      evidence.append(element("dt", "", t("reflect.open.preferenceEvidence")), element("dd", "", contextStateLabel(assessment.results[item.dimension])));
      const bestFit = element("div", "");
      bestFit.append(element("dt", "", t("reflect.open.reviewedBestFit")), element("dd", "", t("reflect.open.bestFitUses", { type: reviewedType, letter: item.selectedLetter })));
      comparison.append(evidence, bestFit);
      card.append(comparison, element("p", "", t("reflect.reason.divergence.description", {
        assessmentLetter: item.assessmentLetter,
        selectedLetter: item.selectedLetter
      })));
    } else {
      card.append(element("p", "", t(`reflect.reason.${item.reason}.description`, {
        dimension: formatDimension(item.dimension),
        letter: item.assessmentLetter || ""
      })));
    }

    if (["mixed", "leaning"].includes(item.reason)) {
      const prompt = element("div", "reflect-open-prompt");
      prompt.append(
        element("strong", "reflect-open-prompt-label", t("reflect.open.reflectLabel")),
        element("p", "", t(`reflect.reason.${item.reason}.reflect`))
      );
      card.append(prompt);
    } else if (item.reason === "low-evidence") {
      card.append(element("p", "reflect-open-callout", t("reflect.reason.low-evidence.callout")));
    }

    const actions = element("div", "reflect-card-actions");
    actions.append(reviewEvidenceLink(item.dimension));
    if (item.reason === "divergence") {
      actions.append(actionLink("typing.html", "reflect.actions.revisitBestFit", "revisit-best-fit"));
    }
    card.append(actions);
    return card;
  }

  function buildOpenAreas() {
    const section = element("section", "reflect-section reflect-open-section");
    section.id = "open-areas";
    section.setAttribute("aria-labelledby", "reflect-open-title");
    const heading = element("h2", "", t("reflect.open.title"));
    heading.id = "reflect-open-title";
    section.append(heading);
    if (!assessment) {
      section.append(
        element("p", "reflect-section-intro", t("reflect.open.generic")),
        actionLink("typing.html", "reflect.actions.startDiscovery", "start-discovery", "btn-primary-brand")
      );
      return section;
    }
    section.append(element("p", "reflect-section-intro", t("reflect.open.intro")));
    const openAreas = classifications().filter((item) => item.isOpen).sort((a, b) => REASON_ORDER[a.reason] - REASON_ORDER[b.reason]);
    if (!openAreas.length) {
      section.append(element("p", "reflect-no-open", t("reflect.open.none")));
      return section;
    }
    const grid = element("div", "reflect-open-grid");
    openAreas.forEach((item) => grid.append(buildOpenAreaCard(item)));
    section.append(grid);
    return section;
  }

  function buildConsistentPatterns() {
    if (!assessment) return null;
    const section = element("section", "reflect-section reflect-consistent-section");
    section.setAttribute("aria-labelledby", "reflect-consistent-title");
    const heading = element("h2", "", t("reflect.consistent.title"));
    heading.id = "reflect-consistent-title";
    section.append(heading);
    const consistent = classifications().filter((item) => !item.isOpen);
    if (!consistent.length) {
      section.append(element("p", "reflect-section-intro", t("reflect.consistent.none")));
      return section;
    }
    const grid = element("div", "reflect-consistent-grid");
    consistent.forEach((item) => {
      const card = element("article", "reflect-consistent-card");
      card.append(
        element("h3", "", formatDimension(item.dimension)),
        element("p", "", t("reflect.consistent.description", { letter: item.assessmentLetter }))
      );
      grid.append(card);
    });
    section.append(grid);
    return section;
  }

  function populateCompareSelect(select) {
    const placeholder = element("option", "", t("reflect.compare.placeholder"));
    placeholder.value = "";
    select.append(placeholder);
    GROUP_ORDER.forEach((group) => {
      const options = Object.values(mbtiTypes).filter((type) => type.group === group && type.code !== reviewedType);
      if (!options.length) return;
      const optgroup = element("optgroup", "");
      optgroup.label = t(`dynamics.explore.group.${group.toLowerCase()}`);
      options.forEach((type) => {
        const option = element("option", "", `${type.code} — ${i18n.localize(type.title)}`);
        option.value = type.code;
        optgroup.append(option);
      });
      select.append(optgroup);
    });
    if (mbtiTypes[compareChoice] && compareChoice !== reviewedType) select.value = compareChoice;
    else compareChoice = "";
  }

  function buildCompare() {
    const section = element("section", "reflect-section reflect-compare-section");
    section.id = "compare";
    section.setAttribute("aria-labelledby", "reflect-compare-title");
    const heading = element("h2", "", t("reflect.compare.title"));
    heading.id = "reflect-compare-title";
    section.append(heading, element("p", "reflect-section-intro", t("reflect.compare.intro")));
    if (!reviewedType) {
      const panel = element("div", "reflect-compare-generic");
      panel.append(
        element("p", "", t("reflect.compare.generic")),
        actionLink("compare.html", "reflect.actions.openCompare", "compare-types", "btn-primary-brand")
      );
      section.append(panel);
      return section;
    }

    const panel = element("div", "reflect-compare-personalized");
    const identity = element("div", "reflect-compare-identity");
    identity.append(element("span", "reflect-context-kicker", t("reflect.compare.reviewedType")), element("strong", "", reviewedType));
    const controls = element("div", "reflect-compare-controls");
    const label = element("label", "", t("reflect.compare.label"));
    label.htmlFor = "reflect-compare-type";
    const select = element("select", "");
    select.id = "reflect-compare-type";
    populateCompareSelect(select);
    const button = element("button", "btn-primary-brand", compareChoice
      ? t("reflect.compare.button", { type: compareChoice })
      : t("reflect.compare.buttonEmpty"));
    button.type = "button";
    button.disabled = !compareChoice;
    select.addEventListener("change", () => {
      compareChoice = mbtiTypes[select.value] && select.value !== reviewedType ? select.value : "";
      button.disabled = !compareChoice;
      button.textContent = compareChoice ? t("reflect.compare.button", { type: compareChoice }) : t("reflect.compare.buttonEmpty");
    });
    button.addEventListener("click", () => {
      if (!compareChoice || compareChoice === reviewedType || !mbtiTypes[compareChoice]) return;
      trackAction("compare-types");
      window.location.href = `compare.html?a=${encodeURIComponent(reviewedType)}&b=${encodeURIComponent(compareChoice)}`;
    });
    controls.append(label, select, button);
    panel.append(identity, controls, element("p", "reflect-compare-isolation", t("reflect.compare.isolation")));
    section.append(panel);
    return section;
  }

  function buildRevisit() {
    const section = element("section", "reflect-section reflect-revisit-section");
    section.id = "revisit";
    section.setAttribute("aria-labelledby", "reflect-revisit-title");
    let kickerKey = "reflect.notReviewed.kicker";
    let titleKey = "reflect.notReviewed.title";
    let descriptionKey = "reflect.notReviewed.description";
    if (mode === MODES.PERSONALIZED) {
      kickerKey = "reflect.revisit.kicker";
      titleKey = "reflect.revisit.title";
      descriptionKey = "reflect.revisit.description";
    } else if (bestFitStatus === "deferred") {
      kickerKey = "reflect.deferred.kicker";
      titleKey = "reflect.deferred.title";
      descriptionKey = "reflect.deferred.description";
    } else if (!assessment) {
      kickerKey = "reflect.genericReview.kicker";
      titleKey = "reflect.genericReview.title";
      descriptionKey = "reflect.genericReview.description";
    }
    section.append(element("span", "section-kicker", t(kickerKey)));
    const heading = element("h2", "", t(titleKey));
    heading.id = "reflect-revisit-title";
    section.append(heading, element("p", "", t(descriptionKey)));
    const actions = element("div", "reflect-actions");
    if (mode === MODES.PERSONALIZED) {
      actions.append(actionLink("typing.html", "reflect.actions.revisitBestFit", "revisit-best-fit", "btn-primary-brand"));
    } else if (assessment) {
      actions.append(
        actionLink("typing.html", "reflect.actions.reviewCandidates", "revisit-best-fit", "btn-primary-brand"),
        actionLink("journey.html", "reflect.actions.reviewPreferences", "review-preferences")
      );
    } else {
      actions.append(actionLink("typing.html", "reflect.actions.startDiscovery", "start-discovery", "btn-primary-brand"));
    }
    section.append(actions);
    return section;
  }

  function buildReflectionQuestions() {
    const section = element("section", "reflect-section reflect-questions-section");
    section.id = "reflection";
    section.setAttribute("aria-labelledby", "reflect-questions-title");
    const heading = element("h2", "", t("reflect.questions.title"));
    heading.id = "reflect-questions-title";
    const grid = element("div", "reflect-questions-grid");
    for (let index = 1; index <= 5; index += 1) {
      const card = element("article", "reflect-question-card");
      card.append(element("span", "reflect-question-number", String(index).padStart(2, "0")), element("h3", "", t(`reflect.questions.${index}`)));
      grid.append(card);
    }
    section.append(heading, grid);
    return section;
  }

  function buildBiasGuards() {
    const wrapper = element("div", "reflect-guards");
    [
      ["identity", "bi-person-check"],
      ["confirmation", "bi-search"]
    ].forEach(([key, iconName]) => {
      const aside = element("aside", `reflect-guard reflect-${key}-guard`);
      aside.setAttribute("aria-labelledby", `reflect-${key}-title`);
      const icon = element("i", `bi ${iconName}`, "");
      icon.setAttribute("aria-hidden", "true");
      const copy = element("div", "");
      const heading = element("h2", "", t(`reflect.${key}Guard.title`));
      heading.id = `reflect-${key}-title`;
      copy.append(heading, element("p", "", t(`reflect.${key}Guard.description`)));
      aside.append(icon, copy);
      wrapper.append(aside);
    });
    return wrapper;
  }

  function buildKeepExploring() {
    const section = element("section", "reflect-section reflect-keep-section");
    section.setAttribute("aria-labelledby", "reflect-keep-title");
    section.append(element("span", "section-kicker", t("reflect.keepExploring.kicker")));
    const heading = element("h2", "", t("reflect.keepExploring.title"));
    heading.id = "reflect-keep-title";
    const actions = element("div", "reflect-actions");
    if (mode === MODES.PERSONALIZED) {
      actions.append(
        actionLink("journey.html", "reflect.actions.reviewPreferences", "review-preferences", "btn-primary-brand"),
        actionLink("dynamics.html", "reflect.actions.reviewDynamics", "review-dynamics", "btn-secondary-brand", { type: reviewedType }),
        actionLink("apply.html", "reflect.actions.reviewApply", "review-apply"),
        actionLink("compare.html", "reflect.actions.continueComparing", "compare-types"),
        actionLink("careers.html", "reflect.actions.exploreCareers", "explore-careers"),
        actionLink("types.html", "reflect.actions.exploreTypes", "explore-types")
      );
    } else if (assessment) {
      actions.append(
        actionLink("journey.html", "reflect.actions.reviewPreferences", "review-preferences", "btn-primary-brand"),
        actionLink("compare.html", "reflect.actions.openCompare", "compare-types"),
        actionLink("typing.html", "reflect.actions.reviewCandidates", "revisit-best-fit"),
        actionLink("apply.html", "reflect.actions.reviewApply", "review-apply"),
        actionLink("careers.html", "reflect.actions.exploreCareers", "explore-careers"),
        actionLink("types.html", "reflect.actions.exploreTypes", "explore-types")
      );
    } else {
      actions.append(
        actionLink("typing.html", "reflect.actions.startDiscovery", "start-discovery", "btn-primary-brand"),
        actionLink("index.html#mbti-basics", "reflect.actions.explorePreferences", "review-preferences"),
        actionLink("compare.html", "reflect.actions.compareTypes", "compare-types"),
        actionLink("careers.html", "reflect.actions.exploreCareers", "explore-careers"),
        actionLink("types.html", "reflect.actions.exploreTypes", "explore-types")
      );
    }
    section.append(heading, element("p", "", t("reflect.keepExploring.description")), actions);
    return section;
  }

  function buildMethod() {
    const aside = element("aside", "reflect-method");
    aside.setAttribute("aria-labelledby", "reflect-method-title");
    const heading = element("h2", "", t("reflect.method.title"));
    heading.id = "reflect-method-title";
    const sources = element("a", "btn-secondary-brand", t("reflect.actions.sources"));
    sources.href = "about.html#sources";
    aside.append(heading, element("p", "", t("reflect.method.description")), sources);
    return aside;
  }

  function trackArea(dimension, reason) {
    if (!assessment || reason === "currently-consistent") return;
    const key = `${dimension}:${reason}`;
    if (viewedAreas.has(key)) return;
    viewedAreas.add(key);
    telemetry?.track("reflection_area_viewed", "reflect", { dimension, reason });
  }

  function observeAreas() {
    areaObserver?.disconnect();
    if (!("IntersectionObserver" in window)) return;
    areaObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          trackArea(entry.target.dataset.reflectionArea, entry.target.dataset.reason);
        }
      });
    }, { threshold: [0.25] });
    contentRoot.querySelectorAll("[data-reflection-area]").forEach((card) => areaObserver.observe(card));
  }

  function render() {
    document.body.dataset.reflectMode = mode;
    document.body.dataset.reviewedType = reviewedType || "";
    renderHero();
    const children = [buildStepper(), buildContext(), buildOpenAreas()];
    const consistent = buildConsistentPatterns();
    if (consistent) children.push(consistent);
    children.push(buildCompare(), buildRevisit(), buildReflectionQuestions(), buildBiasGuards(), buildKeepExploring(), buildMethod());
    contentRoot.replaceChildren(...children);
    observeAreas();
    document.title = t("meta.reflect.title");
  }

  render();
  telemetry?.track("reflection_opened", "reflect", { mode });
  window.addEventListener("languagechange", render);

  window.MBTICompassReflect = Object.freeze({
    getState: () => Object.freeze({
      mode,
      hasAssessment: Boolean(assessment),
      hasCurrentQuestionBank,
      hasReviewedBestFit,
      isDirectSelection,
      reviewedType,
      bestFitStatus,
      assessment,
      areas: Object.freeze(classifications())
    })
  });
})();
