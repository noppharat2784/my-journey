(function() {
  "use strict";

  const i18n = window.MBTICompassI18n;
  const engine = window.MBTITypingEngine;
  const contextApi = window.MBTICompassJourneyContext;
  const journeyNavigation = window.MBTICompassJourneyNavigation;
  const telemetry = window.MBTICompassTelemetry;
  const heroRoot = document.querySelector("[data-journey-hero]");
  const contentRoot = document.querySelector("[data-journey-root]");
  if (!i18n || !engine || !contextApi || !journeyNavigation || !heroRoot || !contentRoot || typeof typingQuestions === "undefined" || typeof mbtiTypes === "undefined") return;

  const MODES = Object.freeze({ GENERIC: "generic", PREFERENCE: "preference-exploration", PERSONALIZED: "personalized" });
  const viewedDimensions = new Set();
  const context = contextApi.load();
  const hasCurrentQuestionBank = contextApi.hasCurrentAssessmentEvidence(context);
  const hasReviewedBestFit = contextApi.hasReviewedBestFit(context);
  const isDirectSelection = context?.bestFitReview?.source === "direct-selection";
  const assessment = hasCurrentQuestionBank ? engine.buildAssessment(typingQuestions, context.responses) : null;
  const selectedType = context?.bestFitReview.status === "selected" && mbtiTypes[context.bestFitReview.selectedType] ? context.bestFitReview.selectedType : null;
  const mode = selectedType ? MODES.PERSONALIZED : (assessment ? MODES.PREFERENCE : MODES.GENERIC);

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

  function buildLink(href, className, labelKey) {
    const link = element("a", className, t(labelKey));
    link.href = href;
    return link;
  }

  function renderHero() {
    const panel = element("div", "journey-hero-panel");
    panel.append(element("span", "section-kicker", t("journey.hero.kicker")));
    if (mode === MODES.PERSONALIZED) {
      panel.append(
        element("h1", "", t("journey.hero.personalized.title")),
        element("p", "journey-hero-copy", t("journey.hero.personalized.description", { type: selectedType }))
      );
    } else if (mode === MODES.PREFERENCE) {
      panel.append(
        element("h1", "", t("journey.hero.preference.title")),
        element("p", "journey-hero-copy", t("journey.hero.preference.description"))
      );
    } else {
      panel.append(
        element("h1", "", t("journey.hero.generic.title")),
        element("p", "journey-hero-copy", t("journey.hero.generic.description"))
      );
    }
    heroRoot.replaceChildren(panel);
  }

  function buildStepper() {
    const section = element("section", "journey-section journey-stepper-section");
    section.setAttribute("aria-labelledby", "journey-steps-title");
    const heading = element("h2", "", t("journey.steps.title"));
    heading.id = "journey-steps-title";
    const list = journeyNavigation.buildStepper({
      currentStage: "preferences",
      hasCurrentAssessmentEvidence: hasCurrentQuestionBank,
      hasReviewedBestFit,
      reviewStatus: context?.bestFitReview.status,
      selectedType
    });
    section.append(heading, list);
    return section;
  }

  function buildBestFitSummary() {
    if (!selectedType) return null;
    const section = element("section", "journey-section journey-best-fit-summary");
    section.setAttribute("aria-labelledby", "journey-best-fit-summary-title");
    section.append(
      element("span", "section-kicker", t("journey.bestFit.kicker")),
      element("h2", "", t("journey.bestFit.title", { type: selectedType }))
    );
    section.querySelector("h2").id = "journey-best-fit-summary-title";
    const change = element("a", "journey-change-type", t("journey.bestFit.change"));
    change.href = "typing.html?mode=choose-type";
    section.append(change);
    return section;
  }

  function buildDirectEvidenceNotice() {
    const section = element("section", "journey-section journey-empty-state journey-direct-evidence");
    section.setAttribute("aria-labelledby", "journey-direct-evidence-title");
    const heading = element("h2", "", t("journey.directEvidence.title"));
    heading.id = "journey-direct-evidence-title";
    section.append(heading, element("p", "", t("journey.directEvidence.description", { type: selectedType })));
    const actions = element("div", "journey-actions");
    const discovery = buildLink("typing.html", "btn-primary-brand", "journey.directEvidence.discovery");
    const profile = element("a", "btn-secondary-brand", t("journey.directEvidence.profile", { type: selectedType }));
    profile.href = `type-detail.html?type=${encodeURIComponent(selectedType)}`;
    actions.append(discovery, profile);
    section.append(actions);
    return section;
  }

  function buildLegacyEvidenceNotice() {
    const section = element("section", "journey-section question-bank-update");
    section.setAttribute("aria-labelledby", "journey-bank-update-title");
    const heading = element("h2", "", t("typing.bankUpdate.title"));
    heading.id = "journey-bank-update-title";
    section.append(heading);
    if (selectedType) {
      section.append(element("p", "", t("typing.bankUpdate.description")), element("strong", "journey-reviewed-type", selectedType));
    }
    const retake = element("a", "btn-primary-brand", t("typing.bankUpdate.retake"));
    retake.href = "typing.html";
    section.append(retake);
    return section;
  }

  function stateKey(result) {
    return result.developmentState.toLowerCase();
  }

  function currentPatternLabel(result) {
    const key = `journey.state.${stateKey(result)}.label`;
    return t(key, { letter: result.preferredLetter || "" });
  }

  function channelState(channel) {
    if (channel.internallyMixed) return t("journey.channels.both");
    if (channel.meaningful && channel.direction) return t("journey.channels.leaning", { letter: channel.direction });
    return t("journey.channels.limited");
  }

  function selectedLetterFor(dimension) {
    if (!selectedType) return null;
    const index = engine.DIMENSION_ORDER.indexOf(dimension);
    return index >= 0 ? selectedType[index] : null;
  }

  function hasDirectionalDivergence(dimension, result) {
    const selectedLetter = selectedLetterFor(dimension);
    return Boolean(selectedLetter && result.preferredLetter && selectedLetter !== result.preferredLetter && [engine.CHANNEL_STATES.CLEAR, engine.CHANNEL_STATES.LEANING].includes(result.developmentState));
  }

  function buildReviewedBestFit(dimension, result) {
    if (!selectedType) return null;
    const selectedLetter = selectedLetterFor(dimension);
    const panel = element("aside", "journey-reviewed-context");
    panel.append(
      element("span", "journey-content-label", t("journey.review.label")),
      element("h4", "", t("journey.review.uses", { type: selectedType, letter: selectedLetter }))
    );

    let titleKey = "journey.review.aligned.title";
    let textKey = "journey.review.aligned.description";
    let variables = { type: selectedType, selectedLetter };
    if (result.developmentState === engine.CHANNEL_STATES.LEANING && hasDirectionalDivergence(dimension, result)) {
      titleKey = "journey.review.divergence.leaning.title";
      textKey = "journey.review.divergence.leaning.description";
      variables = { selectedLetter, assessmentLetter: result.preferredLetter };
    } else if (result.developmentState === engine.CHANNEL_STATES.CLEAR && hasDirectionalDivergence(dimension, result)) {
      titleKey = "journey.review.divergence.clear.title";
      textKey = "journey.review.divergence.clear.description";
      variables = { selectedLetter, assessmentLetter: result.preferredLetter };
    } else if (result.developmentState === engine.CHANNEL_STATES.MIXED) {
      titleKey = "journey.review.mixed.title";
      textKey = "journey.review.mixed.description";
      variables = { selectedLetter };
    } else if (result.developmentState === engine.CHANNEL_STATES.LOW_EVIDENCE) {
      titleKey = "journey.review.low.title";
      textKey = "journey.review.low.description";
      variables = { selectedLetter };
    }
    const note = element("div", `journey-review-note${hasDirectionalDivergence(dimension, result) ? " journey-review-divergence" : ""}`);
    note.append(element("strong", "", t(titleKey)), element("p", "", t(textKey, variables)));
    panel.append(note);
    return panel;
  }

  function buildDimensionCard(dimension) {
    const result = assessment.results[dimension];
    const key = dimension.toLowerCase();
    const details = element("details", "journey-dimension-card");
    details.id = key;
    details.dataset.dimension = dimension;
    details.dataset.developmentState = result.developmentState;
    details.dataset.bestFitDivergence = String(hasDirectionalDivergence(dimension, result));
    const summary = element("summary", "journey-dimension-summary");
    const identity = element("h3", "journey-dimension-identity");
    identity.append(
      element("strong", "journey-dimension-code", formatDimension(dimension)),
      element("span", "", t(`journey.dimension.${key}.name`))
    );
    const current = element("span", "journey-current-pattern");
    current.append(element("small", "", t("journey.preferences.currentPattern")), element("strong", "", currentPatternLabel(result)));
    identity.append(current);
    summary.append(identity);

    const body = element("div", "journey-dimension-body");
    const explores = element("section", "journey-content-block");
    explores.append(element("h4", "", t("journey.preferences.explores")), element("p", "", t(`journey.dimension.${key}.explores`)));

    const evidence = element("section", "journey-content-block");
    evidence.append(element("h4", "", t("journey.preferences.evidencePattern")));
    const channelList = element("ul", "journey-channel-list");
    const config = engine.getChannelDimensionConfig(dimension);
    config.channels.forEach((channelName) => {
      const channel = result.channels[channelName];
      const item = element("li", "journey-channel-item");
      const channelCopy = element("div", "journey-channel-copy");
      channelCopy.append(
        element("strong", "", t(`journey.dimension.${key}.channel.${channelName}.label`)),
        element("p", "", t(`journey.dimension.${key}.channel.${channelName}.description`))
      );
      item.append(channelCopy, element("span", "journey-channel-state", channelState(channel)));
      channelList.append(item);
    });
    evidence.append(channelList);

    const understanding = element("section", "journey-content-block journey-understanding");
    understanding.append(
      element("h4", "", t("journey.preferences.understanding")),
      element("p", "", t(`journey.state.${stateKey(result)}.description`, { letter: result.preferredLetter || "" }))
    );

    body.append(explores, evidence, understanding);
    const reviewed = buildReviewedBestFit(dimension, result);
    if (reviewed) body.append(reviewed);

    const reflection = element("section", "journey-content-block journey-reflection");
    reflection.append(element("h4", "", t("journey.preferences.reflect")), element("p", "", t(`journey.dimension.${key}.reflection`)));
    const notMean = element("section", "journey-content-block journey-not-mean");
    notMean.append(element("h4", "", t("journey.preferences.doesNotMean")), element("p", "", t(`journey.dimension.${key}.doesNotMean`)));
    body.append(reflection, notMean);
    details.append(summary, body);
    details.addEventListener("toggle", () => {
      if (!details.open || viewedDimensions.has(dimension)) return;
      viewedDimensions.add(dimension);
      telemetry?.track("preference_dimension_viewed", "journey", {
        dimension,
        developmentState: result.developmentState,
        hasBestFitDivergence: hasDirectionalDivergence(dimension, result)
      });
    });
    return details;
  }

  function buildPreferences() {
    const section = element("section", "journey-section journey-preferences");
    section.id = "preferences";
    section.setAttribute("aria-labelledby", "journey-preferences-title");
    const heading = element("h2", "", t("journey.preferences.title"));
    heading.id = "journey-preferences-title";
    const intro = element("div", "journey-preferences-intro");
    intro.append(element("p", "", t("journey.preferences.intro")), element("p", "journey-evidence-separation", t("journey.preferences.separation")));
    const cards = element("div", "journey-dimension-list");
    engine.DIMENSION_ORDER.forEach((dimension) => cards.append(buildDimensionCard(dimension)));
    section.append(heading, intro, cards);
    return section;
  }

  function buildNextStep() {
    const section = element("section", "journey-section journey-next-step");
    section.append(element("span", "section-kicker", t("journey.next.kicker")));
    const isPersonalized = mode === MODES.PERSONALIZED;
    section.append(
      element("h2", "", t(isPersonalized ? "journey.next.personalized.title" : "journey.next.generic.title", { type: selectedType || "" })),
      element("p", "", t(isPersonalized ? "journey.next.personalized.description" : "journey.next.generic.description", { type: selectedType || "" }))
    );
    const action = element("a", "btn-secondary-brand", t(isPersonalized ? "journey.next.personalized.action" : "journey.next.generic.action", { type: selectedType || "" }));
    action.href = "dynamics.html";
    section.append(action);
    return section;
  }

  function buildGeneric() {
    const section = element("section", "journey-section journey-empty-state");
    section.append(element("h2", "", t("journey.empty.title")), element("p", "", t("journey.empty.description")));
    const actions = element("div", "journey-actions");
    actions.append(
      buildLink("typing.html", "btn-primary-brand", "journey.empty.start"),
      buildLink("types.html", "btn-secondary-brand", "journey.empty.explore")
    );
    section.append(actions);
    return section;
  }

  function render() {
    document.body.dataset.journeyMode = mode;
    renderHero();
    if (context && !hasCurrentQuestionBank) {
      const children = [buildStepper()];
      const bestFitSummary = buildBestFitSummary();
      if (bestFitSummary) children.push(bestFitSummary);
      children.push(isDirectSelection ? buildDirectEvidenceNotice() : buildLegacyEvidenceNotice());
      if (selectedType) children.push(buildNextStep());
      contentRoot.replaceChildren(...children);
    } else if (mode === MODES.GENERIC) contentRoot.replaceChildren(buildGeneric());
    else {
      const children = [buildStepper()];
      const bestFitSummary = buildBestFitSummary();
      if (bestFitSummary) children.push(bestFitSummary);
      children.push(buildPreferences(), buildNextStep());
      contentRoot.replaceChildren(...children);
    }
    if (window.location.hash === "#preferences") {
      window.requestAnimationFrame(() => document.getElementById("preferences")?.scrollIntoView({ block: "start" }));
    }
  }

  render();
  telemetry?.track("journey_opened", "journey", { mode });
  window.addEventListener("languagechange", render);

  window.MBTICompassJourney = Object.freeze({
    getState: () => Object.freeze({
      mode,
      hasContext: Boolean(context),
      hasCurrentQuestionBank,
      hasReviewedBestFit,
      isDirectSelection,
      selectedType,
      assessment
    })
  });
})();
