(function() {
  "use strict";

  const data = window.MBTICompassCareerInterestData;
  const engine = window.MBTICompassCareerInterestEngine;
  const context = window.MBTICompassCareerInterestContext;
  const i18n = window.MBTICompassI18n;
  const telemetry = window.MBTICompassTelemetry;
  const root = document.querySelector("[data-career-interests-root]");

  let mode = "INTRO";
  let currentIndex = 0;
  let responses = {};

  function element(tag, className, textContent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (textContent !== undefined) node.textContent = textContent;
    return node;
  }

  function t(key, variables) {
    return i18n.t(key, variables);
  }

  function localize(value) {
    return i18n.localize(value);
  }

  function button(className, label, handler) {
    const control = element("button", className, label);
    control.type = "button";
    control.addEventListener("click", handler);
    return control;
  }

  function focusMainHeading() {
    requestAnimationFrame(() => document.querySelector("[data-career-interest-focus]")?.focus({ preventScroll: true }));
  }

  function answeredCount() {
    return data.questions.filter((question) => Number.isInteger(responses[question.id])).length;
  }

  function firstUnansweredIndex() {
    const index = data.questions.findIndex((question) => !Number.isInteger(responses[question.id]));
    return index < 0 ? 0 : index;
  }

  function restart() {
    if (!window.confirm(t("careerInterests.restart.confirm"))) return;
    context.clear();
    responses = {};
    currentIndex = 0;
    mode = "INTRO";
    telemetry?.track("career_interests_restarted", "career-interests", {});
    render();
    focusMainHeading();
  }

  function startFresh() {
    mode = "EXPLORATION";
    currentIndex = 0;
    telemetry?.track("career_interests_started", "career-interests", {});
    render();
    focusMainHeading();
  }

  function resume() {
    mode = "EXPLORATION";
    currentIndex = firstUnansweredIndex();
    render();
    focusMainHeading();
  }

  function buildHero() {
    const section = element("section", "career-interest-hero section");
    const container = element("div", "container career-interest-hero-grid");
    const copy = element("div", "career-interest-hero-copy");
    copy.append(element("span", "section-kicker", t("careerInterests.hero.kicker")));
    const heading = element("h1", "", t("careerInterests.hero.title"));
    heading.tabIndex = -1;
    heading.dataset.careerInterestFocus = "";
    copy.append(heading, element("p", "career-interest-hero-description", t("careerInterests.hero.description")));
    const badges = element("div", "career-interest-badges");
    ["badgeActivities", "badgeAreas", "badgePrototype"].forEach((key) => badges.append(element("span", "career-interest-badge", t(`careerInterests.hero.${key}`))));
    copy.append(badges);

    const principle = element("aside", "career-interest-principle");
    principle.append(element("span", "career-interest-principle-icon bi bi-hand-index-thumb", ""), element("h2", "", t("careerInterests.intro.title")));
    [1, 2, 3].forEach((number) => principle.append(element("p", "", t(`careerInterests.intro.instruction${number}`))));
    container.append(copy, principle);
    section.append(container);
    return section;
  }

  function buildIntro() {
    const fragment = document.createDocumentFragment();
    fragment.append(buildHero());
    const section = element("section", "career-interest-start section light-background");
    const container = element("div", "container");
    const count = answeredCount();
    if (count > 0 && count < data.meta.itemCount) {
      const panel = element("section", "career-interest-resume-card");
      panel.setAttribute("aria-labelledby", "career-interest-resume-title");
      const heading = element("h2", "", t("careerInterests.resume.title"));
      heading.id = "career-interest-resume-title";
      panel.append(heading, element("p", "", t("careerInterests.resume.description", { count })));
      const actions = element("div", "career-interest-actions");
      actions.append(button("btn-primary-brand", t("careerInterests.resume.continue"), resume), button("btn-secondary-brand", t("careerInterests.resume.startOver"), restart));
      panel.append(actions);
      container.append(panel);
    } else {
      const startCard = element("div", "career-interest-start-card");
      startCard.append(element("p", "", t("careerInterests.intro.instruction3")), button("btn-primary-brand", t("careerInterests.intro.start"), startFresh));
      container.append(startCard);
    }
    section.append(container);
    fragment.append(section, buildMethodSection());
    return fragment;
  }

  function saveSelectedResponse(questionId, value) {
    const wasComplete = engine.evaluate(responses).resultReady;
    const saved = context.saveResponse(questionId, value);
    if (!saved) return false;
    responses = { ...saved.responses };
    const isComplete = engine.evaluate(responses).resultReady;
    if (!wasComplete && isComplete && mode === "EXPLORATION") {
      telemetry?.track("career_interests_completed", "career-interests", {});
    }
    return true;
  }

  function buildQuestion() {
    const question = data.questions[currentIndex];
    const section = element("section", "career-interest-question-section section");
    const container = element("div", "container career-interest-question-container");
    const progressPosition = element(
      "p",
      "career-interest-progress-position",
      t(mode === "REVIEW" ? "careerInterests.progress.reviewing" : "careerInterests.progress.activity", {
        current: currentIndex + 1,
        total: data.meta.itemCount
      })
    );
    const progressCopy = element(
      "p",
      "career-interest-progress-label",
      t(mode === "REVIEW" ? "careerInterests.progress.reviewPosition" : "careerInterests.progress.answered", {
        current: currentIndex + 1,
        answered: answeredCount(),
        total: data.meta.itemCount
      })
    );
    const progress = element("progress", "career-interest-progress");
    progress.max = data.meta.itemCount;
    progress.value = mode === "REVIEW" ? currentIndex + 1 : answeredCount();
    progress.setAttribute("aria-label", progressCopy.textContent);

    const card = element("div", "career-interest-question-card");
    card.append(element("span", "section-kicker", t("careerInterests.question.kicker")));
    const heading = element("h1", "career-interest-question-heading", localize(question.prompt));
    heading.tabIndex = -1;
    heading.dataset.careerInterestFocus = "";
    card.append(heading);

    const fieldset = element("fieldset", "career-interest-fieldset");
    const legend = element("legend", "career-interest-legend", t("careerInterests.question.prompt"));
    fieldset.append(legend);
    const options = element("div", "career-interest-options");
    const selectedValue = responses[question.id];
    data.responseScale.forEach((scale) => {
      const label = element("label", "career-interest-option");
      const input = element("input", "career-interest-radio");
      input.type = "radio";
      input.name = "career-interest-response";
      input.value = String(scale.value);
      input.checked = selectedValue === scale.value;
      const labelText = element("span", "career-interest-option-label", localize(scale.label));
      input.addEventListener("change", () => {
        if (!input.checked || !saveSelectedResponse(question.id, scale.value)) return;
        continueButton.disabled = false;
        if (mode === "EXPLORATION") {
          progress.value = answeredCount();
          progressCopy.textContent = t("careerInterests.progress.answered", {
            answered: answeredCount(),
            total: data.meta.itemCount
          });
          progress.setAttribute("aria-label", progressCopy.textContent);
        }
      });
      label.append(input, labelText);
      options.append(label);
    });
    fieldset.append(options);

    const actions = element("div", "career-interest-question-actions");
    if (currentIndex > 0) {
      actions.append(button("btn-secondary-brand", t("careerInterests.question.back"), () => {
        currentIndex -= 1;
        render();
        focusMainHeading();
      }));
    }
    const finalLabel = mode === "REVIEW" ? t("careerInterests.question.return") : t("careerInterests.question.complete");
    const continueButton = button("btn-primary-brand", currentIndex === data.meta.itemCount - 1 ? finalLabel : t("careerInterests.question.continue"), () => {
      if (!Number.isInteger(responses[question.id])) return;
      if (currentIndex < data.meta.itemCount - 1) {
        currentIndex += 1;
        render();
        focusMainHeading();
        return;
      }
      const result = engine.evaluate(responses);
      if (!result.resultReady) return;
      mode = "RESULT";
      render();
      focusMainHeading();
    });
    continueButton.disabled = !Number.isInteger(selectedValue);
    actions.append(continueButton);
    card.append(fieldset, actions);
    container.append(progressPosition, progressCopy, progress, card);
    section.append(container);
    return section;
  }

  function domainNames(domains) {
    return domains.map((domain) => `${domain} — ${localize(data.domains[domain].name)}`).join(" · ");
  }

  function buildSummary(result) {
    const card = element("section", "career-interest-summary");
    card.setAttribute("aria-labelledby", "career-interest-summary-title");
    let titleKey;
    let copyKey;
    if (result.allNeutral) {
      titleKey = "careerInterests.result.allNeutralTitle";
      copyKey = "careerInterests.result.allNeutral";
    } else if (result.allDomainTotalsEqual && result.maxTotal > 15) {
      titleKey = "careerInterests.result.allEqualTitle";
      copyKey = "careerInterests.result.allEqual";
    } else if (result.maxTotal <= 15) {
      titleKey = "careerInterests.result.noPositiveTitle";
      copyKey = "careerInterests.result.noPositive";
    } else {
      titleKey = result.topDomains.length === 1 ? "careerInterests.result.topOne" : "careerInterests.result.topTie";
    }
    const heading = element("h2", "", t(titleKey));
    heading.id = "career-interest-summary-title";
    card.append(heading);
    if (copyKey) {
      card.append(element("p", "", t(copyKey)));
      if (result.allDomainTotalsEqual && !result.allNeutral && result.maxTotal <= 15) {
        const equalNote = element("aside", "career-interest-broad-note");
        equalNote.append(element("h3", "", t("careerInterests.result.allEqualTitle")), element("p", "", t("careerInterests.result.allEqual")));
        card.append(equalNote);
      }
    } else {
      card.append(element("p", "career-interest-top-domains", domainNames(result.topDomains)));
      const other = result.positiveDomains.filter((domain) => !result.topDomains.includes(domain));
      if (other.length) card.append(element("p", "", t("careerInterests.result.otherPositive", { domains: domainNames(other) })));
      card.append(element("p", "career-interest-small-difference", t("careerInterests.result.smallDifference")));
    }
    if (result.positiveDomains.length >= 4) {
      const broad = element("aside", "career-interest-broad-note");
      broad.append(element("h3", "", t("careerInterests.result.broadTitle")), element("p", "", t("careerInterests.result.broad")));
      card.append(broad);
    }
    return card;
  }

  function mixRow(kind, count) {
    const row = element("li", `career-interest-mix-row career-interest-mix-${kind}`);
    const textWrap = element("div", "career-interest-mix-copy");
    textWrap.append(element("span", "", t(`careerInterests.mix.${kind}`)), element("strong", "", String(count)));
    const units = element("span", "career-interest-mix-units");
    units.setAttribute("aria-hidden", "true");
    for (let index = 0; index < 5; index += 1) units.append(element("span", index < count ? "filled" : ""));
    row.append(textWrap, units);
    return row;
  }

  function buildDomainCard(domain, result) {
    const record = data.domains[domain];
    const domainResult = result.domains[domain];
    const card = element("article", `career-interest-domain-card career-interest-domain-${domain.toLowerCase()}`);
    card.append(element("span", "career-interest-domain-code", domain));
    const heading = element("h3", "", localize(record.name));
    card.append(heading, element("p", "career-interest-domain-description", localize(record.description)), element("p", "career-interest-midpoint", t(`careerInterests.midpoint.${domainResult.midpointRelation}`)));
    card.append(element("h4", "", t("careerInterests.mix.title")));
    const mix = element("ul", "career-interest-mix-list");
    mix.append(mixRow("positive", domainResult.responseMix.positive), mixRow("neutral", domainResult.responseMix.neutral), mixRow("negative", domainResult.responseMix.negative));
    card.append(mix);

    const details = element("details", "career-interest-review-details");
    details.append(element("summary", "", t("careerInterests.domain.review")));
    const list = element("ol", "career-interest-review-list");
    data.questions.filter((question) => question.domain === domain).forEach((question) => {
      const item = element("li", "");
      const response = data.responseScale.find((scale) => scale.value === responses[question.id]);
      item.append(element("span", "career-interest-review-prompt", localize(question.prompt)), element("strong", "career-interest-review-response", localize(response.label)));
      list.append(item);
    });
    details.append(list);
    card.append(details);
    return card;
  }

  function buildGuardSection() {
    const section = element("section", "career-interest-section section light-background");
    const container = element("div", "container");
    const heading = element("h2", "", t("careerInterests.guard.sectionTitle"));
    const grid = element("div", "career-interest-guard-grid");
    ["ability", "identity", "mbti", "career"].forEach((key) => {
      const card = element("article", "career-interest-guard-card");
      card.append(element("h3", "", t(`careerInterests.guard.${key}Title`)), element("p", "", t(`careerInterests.guard.${key}`)));
      grid.append(card);
    });
    container.append(heading, grid);
    section.append(container);
    return section;
  }

  function buildReflectionAndActions() {
    const section = element("section", "career-interest-section section");
    const container = element("div", "container career-interest-reflection-layout");
    const reflection = element("section", "career-interest-reflection-card");
    reflection.append(element("h2", "", t("careerInterests.reflection.title")));
    const list = element("ol", "career-interest-reflection-list");
    for (let number = 1; number <= 4; number += 1) list.append(element("li", "", t(`careerInterests.reflection.${number}`)));
    reflection.append(list);

    const actionsCard = element("aside", "career-interest-result-actions");
    const actions = element("div", "career-interest-actions");
    actions.append(
      button("btn-primary-brand", t("careerInterests.actions.review"), () => {
        mode = "REVIEW";
        currentIndex = 0;
        render();
        focusMainHeading();
      })
    );
    const explore = element("a", "btn-secondary-brand", t("careerInterests.actions.explore"));
    explore.href = "careers.html";
    actions.append(explore, button("career-interest-text-button", t("careerInterests.actions.retake"), restart));
    actionsCard.append(actions);

    const bridge = element("div", "career-interest-values-bridge");
    bridge.append(element("span", "section-kicker", t("careerInterests.valuesBridge.label")), element("h2", "", t("careerInterests.valuesBridge.title")), element("p", "", t("careerInterests.valuesBridge.description")));
    actionsCard.append(bridge);
    container.append(reflection, actionsCard);
    section.append(container);
    return section;
  }

  function buildMethodSection() {
    const section = element("section", "career-interest-section career-interest-method section light-background");
    section.id = "career-interest-method";
    const container = element("div", "container");
    container.append(element("span", "section-kicker", t("careerInterests.method.kicker")));
    const heading = element("h2", "", t("careerInterests.method.title"));
    const grid = element("div", "career-interest-method-grid");
    ["prototype", "scoring", "norms", "privacy"].forEach((key) => {
      const card = element("article", "career-interest-method-card");
      card.append(element("h3", "", t(`careerInterests.method.${key}Title`)), element("p", "", t(`careerInterests.method.${key}`)));
      grid.append(card);
    });
    const official = element("aside", "career-interest-official-card");
    official.append(element("h3", "", t("careerInterests.method.officialTitle")), element("p", "", t("careerInterests.method.official")));
    const link = element("a", "btn-secondary-brand", t("careerInterests.method.officialLink"));
    link.href = "https://www.onetcenter.org/IP.html";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    official.append(link);
    container.append(heading, grid, official);
    section.append(container);
    return section;
  }

  function buildResult() {
    const result = engine.evaluate(responses);
    if (!result.resultReady) return buildError();
    const fragment = document.createDocumentFragment();
    const hero = element("section", "career-interest-result-hero section");
    const heroContainer = element("div", "container");
    heroContainer.append(element("span", "section-kicker", t("careerInterests.result.kicker")));
    const heading = element("h1", "", t("careerInterests.result.title"));
    heading.tabIndex = -1;
    heading.dataset.careerInterestFocus = "";
    heroContainer.append(heading, element("p", "", t("careerInterests.result.disclaimer")), buildSummary(result));
    hero.append(heroContainer);

    const areas = element("section", "career-interest-section section");
    const areasContainer = element("div", "container");
    areasContainer.append(element("h2", "", t("careerInterests.result.areasTitle")), element("p", "career-interest-section-intro", t("careerInterests.result.areasIntro")));
    const grid = element("div", "career-interest-domain-grid");
    data.domainOrder.forEach((domain) => grid.append(buildDomainCard(domain, result)));
    areasContainer.append(grid);
    areas.append(areasContainer);
    fragment.append(hero, areas, buildGuardSection(), buildReflectionAndActions(), buildMethodSection());
    return fragment;
  }

  function buildError() {
    const section = element("section", "career-interest-error section");
    const container = element("div", "container career-interest-error-card");
    const heading = element("h1", "", t("careerInterests.error.title"));
    heading.tabIndex = -1;
    heading.dataset.careerInterestFocus = "";
    const actions = element("div", "career-interest-actions");
    actions.append(button("btn-primary-brand", t("careerInterests.error.reload"), () => window.location.reload()));
    const back = element("a", "btn-secondary-brand", t("careerInterests.error.return"));
    back.href = "careers.html";
    actions.append(back);
    container.append(heading, element("p", "", t("careerInterests.error.description")), actions);
    section.append(container);
    return section;
  }

  function render() {
    if (!root || !data || !engine || !context || !i18n) return;
    if (mode === "EXPLORATION" || mode === "REVIEW") root.replaceChildren(buildQuestion());
    else if (mode === "RESULT") root.replaceChildren(buildResult());
    else root.replaceChildren(buildIntro());
  }

  function initialize() {
    if (!root || !data || !engine || !context || !i18n || data.questions.length !== 30) {
      if (root && i18n) root.replaceChildren(buildError());
      return;
    }
    const saved = context.load();
    responses = { ...(saved?.responses || {}) };
    mode = engine.evaluate(responses).resultReady ? "RESULT" : "INTRO";
    telemetry?.track("career_interests_opened", "career-interests", {});
    render();
    window.addEventListener("languagechange", render);
    window.MBTICompassCareerInterests = Object.freeze({
      getState: () => Object.freeze({
        mode,
        currentIndex,
        responses: Object.freeze({ ...responses }),
        result: engine.evaluate(responses)
      })
    });
  }

  initialize();
})();
