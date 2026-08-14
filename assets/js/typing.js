(function() {
  "use strict";

  const i18n = window.MBTICompassI18n;
  const engine = window.MBTITypingEngine;
  const typingDraft = window.MBTICompassTypingDraft;
  const journeyContext = window.MBTICompassJourneyContext;
  const journeyNavigation = window.MBTICompassJourneyNavigation;
  const telemetry = window.MBTICompassTelemetry;
  const root = document.querySelector("[data-typing-root]");
  if (!root || !i18n || !engine || !journeyNavigation || !Array.isArray(typingQuestions)) return;

  const questionMap = engine.getQuestionMap(typingQuestions);
  const initialIds = engine.getInitialQuestionIds(typingQuestions);
  const firstChannelInitialIds = Object.freeze(Object.fromEntries(
    Object.keys(engine.CHANNEL_DIMENSION_CONFIG).map((dimension) => [dimension, typingQuestions.find((question) => question.dimension === dimension && question.stage === "initial")?.id])
  ));
  const responseScale = Object.freeze([
    Object.freeze({ value: 2, key: "typing.scale.strongA", side: "a" }),
    Object.freeze({ value: 1, key: "typing.scale.slightA", side: "a" }),
    Object.freeze({ value: 0, key: "typing.scale.equal", side: "neutral" }),
    Object.freeze({ value: -1, key: "typing.scale.slightB", side: "b" }),
    Object.freeze({ value: -2, key: "typing.scale.strongB", side: "b" })
  ]);
  const BEST_FIT_STATUSES = Object.freeze({ NOT_REVIEWED: "not-reviewed", SELECTED: "selected", DEFERRED: "deferred" });
  const BEST_FIT_SOURCE = "user-selection";
  const DIRECT_SELECTION_SOURCE = "direct-selection";
  const TYPE_GROUP_ORDER = Object.freeze(["Analysts", "Diplomats", "Sentinels", "Explorers"]);
  const DRAFT_PHASES = Object.freeze({ INITIAL: "initial-exploration", RETAKE: "retake" });
  const MAX_ACTIVE_PATH = 24;

  function createInitialBestFitReview() {
    return { status: BEST_FIT_STATUSES.NOT_REVIEWED, selectedType: null, source: null, candidateOrigin: null };
  }

  const state = {
    view: "intro",
    currentQuestionId: null,
    responses: Object.create(null),
    bestFitReview: createInitialBestFitReview(),
    reviewInvalidated: false,
    directSelectionType: null
  };
  let completedContext = null;
  let pendingDraft = null;
  let activeDraftPhase = null;
  let restartReturnState = null;
  let directSelectionReturnState = null;
  const telemetryState = {
    discoveryStarted: false,
    initialCompleted: false,
    adaptiveStarted: false,
    completionSignature: null
  };

  function saveJourneyContext() {
    if (state.view !== "result") return false;
    const saved = Boolean(journeyContext?.save(state.responses, state.bestFitReview));
    if (saved) completedContext = journeyContext.load();
    return saved;
  }

  function saveTypingDraft(questionId = state.currentQuestionId) {
    if (state.view !== "question" || !questionId || !activeDraftPhase) return false;
    const saved = Boolean(typingDraft?.save(state.responses, questionId, activeDraftPhase));
    if (saved) pendingDraft = typingDraft.load();
    return saved;
  }

  function clearTypingDraft() {
    typingDraft?.clear();
    pendingDraft = null;
    activeDraftPhase = null;
  }

  function resetTelemetryState() {
    telemetryState.discoveryStarted = false;
    telemetryState.initialCompleted = false;
    telemetryState.adaptiveStarted = false;
    telemetryState.completionSignature = null;
  }

  function track(eventName, properties = {}) {
    telemetry?.track(eventName, "typing", properties);
  }

  function assessmentStates(assessment) {
    return {
      eiState: assessment.results.EI.developmentState,
      snState: assessment.results.SN.developmentState,
      tfState: assessment.results.TF.developmentState,
      jpState: assessment.results.JP.developmentState
    };
  }

  function trackAssessmentTransitions() {
    const initialComplete = initialIds.every((id) => Object.prototype.hasOwnProperty.call(state.responses, id));
    if (!initialComplete) return;
    const assessment = engine.buildAssessment(typingQuestions, state.responses);
    const adaptiveIds = activeIds().filter((id) => questionMap.get(id)?.stage !== "initial");
    if (!telemetryState.initialCompleted) {
      telemetryState.initialCompleted = true;
      track("initial_scan_completed", {
        ...assessmentStates(assessment),
        adaptiveDimensions: [...new Set(adaptiveIds.map((id) => questionMap.get(id).dimension))]
      });
    }
    if (adaptiveIds.length && !telemetryState.adaptiveStarted) {
      telemetryState.adaptiveStarted = true;
      track("adaptive_started", {
        dimensions: [...new Set(adaptiveIds.map((id) => questionMap.get(id).dimension))],
        questionCount: adaptiveIds.length,
        channels: adaptiveIds.map((id) => {
          const question = questionMap.get(id);
          return `${question.dimension}:${question.channel}`;
        })
      });
    }
  }

  function finalizeCompletedAssessment() {
    if (state.view !== "result") return;
    const assessment = engine.buildAssessment(typingQuestions, state.responses);
    if (saveJourneyContext()) clearTypingDraft();
    const completionSignature = JSON.stringify({ responses: state.responses, resultMode: assessment.resultMode });
    if (telemetryState.completionSignature === completionSignature) return;
    telemetryState.completionSignature = completionSignature;
    track("discovery_completed", {
      resultMode: assessment.resultMode,
      ...assessmentStates(assessment),
      adaptiveQuestionCount: Object.keys(state.responses).filter((id) => questionMap.get(id)?.stage !== "initial").length,
      candidateCount: assessment.candidates.length
    });
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function local(value) {
    return i18n.localize(value);
  }

  function activeIds() {
    return engine.getActiveQuestionIds(typingQuestions, state.responses);
  }

  function pruneResponsesToActivePrefix() {
    let sequence = activeIds();
    const activeSet = new Set(sequence);
    Object.keys(state.responses).forEach((id) => {
      const question = questionMap.get(id);
      if (question && question.stage !== "initial" && !activeSet.has(id)) delete state.responses[id];
    });
    sequence = activeIds();
    const firstGap = sequence.findIndex((id) => !Object.prototype.hasOwnProperty.call(state.responses, id));
    if (firstGap >= 0) {
      sequence.slice(firstGap + 1).forEach((id) => {
        if (questionMap.get(id)?.stage !== "initial") delete state.responses[id];
      });
      sequence = activeIds();
    }
    return sequence;
  }

  function buildInfoNote(textKey, className = "typing-info-note") {
    const note = element("p", className);
    const icon = element("i", "bi bi-info-circle");
    icon.setAttribute("aria-hidden", "true");
    const text = element("span", "", i18n.t(textKey));
    note.append(icon, text);
    return note;
  }

  function beginNewExploration() {
    if (!telemetryState.discoveryStarted) {
      telemetryState.discoveryStarted = true;
      track("discovery_started");
    }
    state.responses = Object.create(null);
    state.bestFitReview = createInitialBestFitReview();
    state.reviewInvalidated = false;
    state.view = "question";
    state.currentQuestionId = initialIds[0];
    activeDraftPhase = completedContext ? DRAFT_PHASES.RETAKE : DRAFT_PHASES.INITIAL;
    saveTypingDraft();
    render();
  }

  function applyDraft(draft) {
    state.responses = Object.assign(Object.create(null), draft.responses);
    state.currentQuestionId = draft.currentQuestionId;
    state.view = "question";
    const resumesCompletedEdit = Boolean(completedContext?.isQuestionBankCurrent)
      && Object.keys(completedContext.responses).length === Object.keys(draft.responses).length
      && Object.entries(completedContext.responses).every(([questionId, response]) => draft.responses[questionId] === response);
    state.bestFitReview = resumesCompletedEdit
      ? { ...completedContext.bestFitReview }
      : createInitialBestFitReview();
    state.reviewInvalidated = false;
    activeDraftPhase = draft.phase;
    pendingDraft = draft;
    telemetryState.discoveryStarted = true;
    trackAssessmentTransitions();
    render();
  }

  function continueDraft() {
    if (!pendingDraft) return;
    applyDraft(pendingDraft);
  }

  function openTypeChooser(returnView = state.view) {
    directSelectionReturnState = {
      view: returnView,
      currentQuestionId: state.currentQuestionId
    };
    state.view = "choose-type";
    state.directSelectionType = null;
    render();
  }

  function returnFromTypeChooser() {
    state.view = directSelectionReturnState?.view || "intro";
    state.currentQuestionId = directSelectionReturnState?.currentQuestionId || null;
    state.directSelectionType = null;
    directSelectionReturnState = null;
    render();
  }

  function openDiscoveryChoice() {
    if (pendingDraft) {
      state.view = "resume";
      state.currentQuestionId = null;
      render();
      return;
    }
    beginNewExploration();
  }

  function requestRestart(returnView = state.view) {
    restartReturnState = {
      view: returnView,
      currentQuestionId: state.currentQuestionId
    };
    state.view = "restart-confirm";
    render();
  }

  function cancelRestart() {
    if (!restartReturnState) return;
    state.view = restartReturnState.view;
    state.currentQuestionId = restartReturnState.currentQuestionId;
    restartReturnState = null;
    render();
  }

  function confirmRestart() {
    clearTypingDraft();
    restartReturnState = null;
    resetTelemetryState();
    beginNewExploration();
  }

  function renderResume() {
    const panel = element("article", "typing-resume-card");
    const icon = element("span", "typing-intro-icon");
    icon.innerHTML = '<i class="bi bi-arrow-repeat" aria-hidden="true"></i>';
    const kicker = element("span", "section-kicker", i18n.t("typing.resume.kicker"));
    const title = element("h2", "", i18n.t("typing.resume.title"));
    const answeredCount = Object.keys(pendingDraft?.responses || {}).length;
    const text = element("p", "typing-intro-copy", i18n.t("typing.resume.description", { answeredCount }));
    const actions = element("div", "typing-resume-actions");
    const resume = element("button", "btn-primary-brand", i18n.t("typing.resume.continue"));
    resume.type = "button";
    resume.addEventListener("click", continueDraft);
    const chooseType = element("button", "btn-secondary-brand", i18n.t("typing.resume.chooseType"));
    chooseType.type = "button";
    chooseType.addEventListener("click", () => openTypeChooser("resume"));
    const startOver = element("button", "typing-resume-start-over", i18n.t("typing.resume.startOver"));
    startOver.type = "button";
    startOver.addEventListener("click", () => requestRestart("resume"));
    actions.append(resume, chooseType);
    panel.append(icon, kicker, title, text, actions, startOver);
    root.replaceChildren(panel);
  }

  function renderRestartConfirmation() {
    const panel = element("article", "typing-restart-confirmation");
    panel.setAttribute("role", "alertdialog");
    panel.setAttribute("aria-labelledby", "typing-restart-title");
    panel.setAttribute("aria-describedby", "typing-restart-description");
    const icon = element("span", "typing-intro-icon");
    icon.innerHTML = '<i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i>';
    const title = element("h2", "", i18n.t("typing.restartConfirm.title"));
    title.id = "typing-restart-title";
    const description = element("p", "typing-intro-copy", i18n.t("typing.restartConfirm.description"));
    description.id = "typing-restart-description";
    const actions = element("div", "typing-resume-actions");
    const cancel = element("button", "btn-secondary-brand", i18n.t("typing.restartConfirm.cancel"));
    cancel.type = "button";
    cancel.addEventListener("click", cancelRestart);
    const confirm = element("button", "btn-primary-brand typing-destructive-action", i18n.t("typing.restartConfirm.confirm"));
    confirm.type = "button";
    confirm.addEventListener("click", confirmRestart);
    actions.append(cancel, confirm);
    panel.append(icon, title, description, actions);
    root.replaceChildren(panel);
  }

  function renderIntro() {
    const panel = element("article", "typing-intro-card");
    const icon = element("span", "typing-intro-icon");
    icon.innerHTML = '<i class="bi bi-signpost-split" aria-hidden="true"></i>';
    const kicker = element("span", "section-kicker", i18n.t("typing.intro.kicker"));
    const title = element("h2", "", i18n.t("typing.intro.title"));
    const text = element("p", "typing-intro-copy", i18n.t("typing.intro.text"));
    const adaptiveNote = element("p", "typing-intro-adaptive", i18n.t("typing.intro.adaptiveNote"));
    const note = buildInfoNote("typing.intro.bankNote");
    const start = element("button", "btn-primary-brand typing-start", i18n.t("typing.intro.start"));
    start.type = "button";
    const arrow = element("i", "bi bi-arrow-right");
    arrow.setAttribute("aria-hidden", "true");
    start.append(" ", arrow);
    start.addEventListener("click", beginNewExploration);
    panel.append(icon, kicker, title, text, adaptiveNote, note, start);

    const direct = element("section", "typing-direct-entry");
    direct.append(
      element("h3", "", i18n.t("typing.direct.entry.title")),
      element("p", "", i18n.t("typing.direct.entry.description"))
    );
    const choose = element("button", "btn-secondary-brand", i18n.t("typing.direct.entry.action"));
    choose.type = "button";
    choose.addEventListener("click", () => openTypeChooser("intro"));
    direct.append(choose);
    root.replaceChildren(panel, direct);
  }

  function getGroupedTypes() {
    return TYPE_GROUP_ORDER.map((group) => ({
      group,
      types: Object.values(mbtiTypes).filter((type) => type.group === group)
    }));
  }

  function renderTypeChooser() {
    const panel = element("article", "typing-type-chooser");
    panel.append(
      element("span", "section-kicker", i18n.t("typing.direct.kicker")),
      element("h2", "", i18n.t("typing.direct.title")),
      element("p", "typing-intro-copy", i18n.t("typing.direct.description"))
    );
    const groups = element("div", "typing-type-groups");
    getGroupedTypes().forEach(({ group, types }) => {
      const section = element("section", `typing-type-group group-${group.toLowerCase()}`);
      section.append(element("h3", "", group));
      const grid = element("div", "typing-type-grid");
      types.forEach((type) => {
        const button = element("button", "typing-type-option");
        button.type = "button";
        button.setAttribute("aria-label", i18n.t("typing.direct.selectLabel", { type: type.code, title: local(type.title) }));
        const image = element("img", "typing-type-option-image");
        image.src = type.image;
        image.alt = "";
        image.loading = "lazy";
        button.append(
          image,
          element("strong", "typing-type-option-code", type.code),
          element("span", "typing-type-option-title", local(type.title))
        );
        button.addEventListener("click", () => {
          state.directSelectionType = type.code;
          state.view = "confirm-type";
          render();
        });
        grid.append(button);
      });
      section.append(grid);
      groups.append(section);
    });
    const cancel = element("button", "typing-back", i18n.t("typing.direct.back"));
    cancel.type = "button";
    cancel.addEventListener("click", returnFromTypeChooser);
    panel.append(groups, cancel);
    root.replaceChildren(panel);
  }

  function renderTypeConfirmation() {
    const code = state.directSelectionType;
    const type = mbtiTypes[code];
    if (!type) {
      state.view = "choose-type";
      render();
      return;
    }
    const panel = element("article", "typing-direct-confirmation");
    panel.append(
      element("span", "section-kicker", i18n.t("typing.direct.confirm.kicker")),
      element("h2", "", i18n.t("typing.direct.confirm.title", { type: code })),
      element("p", "typing-intro-copy", i18n.t("typing.direct.confirm.description", { type: code }))
    );
    const identity = element("div", "typing-direct-identity");
    const image = element("img", "typing-direct-identity-image");
    image.src = type.image;
    image.alt = i18n.t("typing.direct.imageAlt", { type: code, title: local(type.title) });
    identity.append(image, element("strong", "typing-best-fit-code", code), element("span", "", local(type.title)));
    const actions = element("div", "typing-result-actions");
    const confirm = element("button", "btn-primary-brand", i18n.t("typing.direct.confirm.action", { type: code }));
    confirm.type = "button";
    confirm.addEventListener("click", () => {
      if (!journeyContext?.selectTypeDirectly(code)) return;
      completedContext = journeyContext.load();
      state.bestFitReview = { ...completedContext.bestFitReview };
      directSelectionReturnState = null;
      state.view = "direct-success";
      render();
    });
    const chooseAgain = element("button", "btn-secondary-brand", i18n.t("typing.direct.confirm.change"));
    chooseAgain.type = "button";
    chooseAgain.addEventListener("click", () => {
      state.view = "choose-type";
      render();
    });
    const cancel = element("button", "typing-back", i18n.t("typing.direct.confirm.cancel"));
    cancel.type = "button";
    cancel.addEventListener("click", returnFromTypeChooser);
    actions.append(confirm, chooseAgain, cancel);
    panel.append(identity, actions);
    root.replaceChildren(panel);
  }

  function renderDirectSuccess() {
    const code = state.bestFitReview.selectedType;
    if (!mbtiTypes[code]) {
      state.view = "intro";
      render();
      return;
    }
    const result = element("article", "typing-direct-success");
    const retakeNotice = buildRetakeDraftNotice();
    if (retakeNotice) result.append(retakeNotice);
    const panel = element("section", "typing-direct-success-panel");
    panel.append(
      element("span", "section-kicker", i18n.t("typing.direct.success.kicker")),
      element("h2", "", i18n.t("typing.direct.success.title", { type: code })),
      element("strong", "typing-best-fit-code", code),
      element("p", "typing-intro-copy", i18n.t("typing.direct.success.description", { type: code }))
    );
    const actions = element("div", "typing-result-actions");
    const journey = element("a", "btn-primary-brand", i18n.t("typing.direct.success.journey"));
    journey.href = "journey.html";
    const profile = element("a", "btn-secondary-brand", i18n.t("typing.direct.success.profile", { type: code }));
    profile.href = `type-detail.html?type=${encodeURIComponent(code)}`;
    const discover = element("button", "btn-secondary-brand", i18n.t("typing.direct.success.discovery"));
    discover.type = "button";
    discover.addEventListener("click", openDiscoveryChoice);
    const change = element("button", "typing-back", i18n.t("typing.direct.success.change"));
    change.type = "button";
    change.addEventListener("click", () => openTypeChooser("direct-success"));
    actions.append(journey, profile, discover, change);
    panel.append(actions);
    result.append(panel);
    root.replaceChildren(result);
  }

  function renderLegacyContext() {
    const result = element("article", "typing-result typing-legacy-context");
    result.dataset.questionBankCurrent = "false";
    const retakeNotice = buildRetakeDraftNotice();
    if (retakeNotice) result.append(retakeNotice);

    const panel = element("section", "question-bank-update");
    panel.setAttribute("aria-labelledby", "typing-bank-update-title");
    const title = element("h2", "", i18n.t("typing.bankUpdate.title"));
    title.id = "typing-bank-update-title";
    panel.append(title);

    if (state.bestFitReview.status === BEST_FIT_STATUSES.SELECTED && state.bestFitReview.selectedType) {
      panel.append(element("p", "", i18n.t("typing.bankUpdate.description")), element("strong", "typing-best-fit-code", state.bestFitReview.selectedType));
    }

    const actions = element("div", "typing-result-actions");
    const retake = element("button", "btn-primary-brand", i18n.t("typing.bankUpdate.retake"));
    retake.type = "button";
    retake.addEventListener("click", beginNewExploration);
    actions.append(retake);
    if (state.bestFitReview.selectedType) {
      const explore = element("a", "btn-secondary-brand", i18n.t("typing.bankUpdate.exploreType", { type: state.bestFitReview.selectedType }));
      explore.href = `type-detail.html?type=${encodeURIComponent(state.bestFitReview.selectedType)}`;
      const journey = element("a", "btn-secondary-brand", i18n.t("typing.bankUpdate.journey"));
      journey.href = "journey.html";
      actions.append(explore, journey);
    }
    panel.append(actions);
    result.append(panel);
    root.replaceChildren(result);
  }

  function buildProgress(question, sequence, complete = false) {
    const answeredActiveQuestions = sequence.filter((id) => Object.prototype.hasOwnProperty.call(state.responses, id)).length;
    const percentage = complete ? 100 : Math.min(99, Math.round(answeredActiveQuestions / MAX_ACTIVE_PATH * 100));
    const position = question ? Math.max(1, sequence.indexOf(question.id) + 1) : null;
    const progress = element("div", "typing-progress");
    const labels = element("div", "typing-progress-labels");
    labels.append(
      element("strong", "", question ? i18n.t("typing.question.number", { number: position }) : i18n.t("typing.progress.complete")),
      element("span", "", `${i18n.t("typing.progress.label")} ${percentage}%`)
    );
    const meter = element("progress", "typing-progress-meter");
    meter.max = 100;
    meter.value = percentage;
    meter.setAttribute("aria-label", `${i18n.t("typing.progress.label")} ${percentage}%`);
    progress.append(labels, meter);
    return progress;
  }

  function answerCurrent(value) {
    const hadPreviousResponse = Object.prototype.hasOwnProperty.call(state.responses, state.currentQuestionId);
    const responseChanged = hadPreviousResponse && state.responses[state.currentQuestionId] !== value;
    if (responseChanged && state.bestFitReview.status !== BEST_FIT_STATUSES.NOT_REVIEWED) {
      state.bestFitReview = createInitialBestFitReview();
      state.reviewInvalidated = true;
      track("best_fit_invalidated", { reason: "response_changed" });
    }
    state.responses[state.currentQuestionId] = value;
    const sequence = pruneResponsesToActivePrefix();
    const index = sequence.indexOf(state.currentQuestionId);
    if (index >= 0 && index < sequence.length - 1) {
      state.currentQuestionId = sequence[index + 1];
      state.view = "question";
    } else if (index < 0) {
      const replacementQuestionId = sequence.find((id) => !Object.prototype.hasOwnProperty.call(state.responses, id));
      if (replacementQuestionId) {
        state.currentQuestionId = replacementQuestionId;
        state.view = "question";
      } else {
        state.view = "result";
      }
    } else {
      state.view = "result";
    }
    trackAssessmentTransitions();
    finalizeCompletedAssessment();
    if (state.view === "question") saveTypingDraft();
    render();
  }

  function goBack() {
    const sequence = activeIds();
    if (state.view === "result") {
      state.view = "question";
      state.currentQuestionId = sequence[sequence.length - 1] || initialIds[0];
      activeDraftPhase = completedContext ? DRAFT_PHASES.RETAKE : DRAFT_PHASES.INITIAL;
      saveTypingDraft();
      render();
      return;
    }
    const index = sequence.indexOf(state.currentQuestionId);
    if (index <= 0) {
      const firstQuestionId = state.currentQuestionId || initialIds[0];
      state.view = "resume";
      state.currentQuestionId = null;
      if (activeDraftPhase) {
        typingDraft?.save(state.responses, firstQuestionId, activeDraftPhase);
        pendingDraft = typingDraft?.load() || pendingDraft;
      }
    } else {
      state.currentQuestionId = sequence[index - 1];
      saveTypingDraft();
    }
    render();
  }

  function renderQuestion() {
    const sequence = activeIds();
    if (!state.currentQuestionId || !questionMap.has(state.currentQuestionId)) state.currentQuestionId = sequence[0];
    const question = questionMap.get(state.currentQuestionId);
    const card = element("article", "typing-card");
    card.dataset.questionId = question.id;
    card.dataset.questionStage = question.stage;
    card.setAttribute("aria-label", i18n.t("typing.question.aria"));

    card.append(buildProgress(question, sequence));
    const phase = element("p", "typing-phase", question.stage === "initial"
      ? i18n.t("typing.phase.initial")
      : i18n.t("typing.phase.adaptive", { dimension: question.dimension.split("").join(" ↔ ") }));
    const questionBlock = element("div", "typing-question");
    questionBlock.append(element("span", "typing-question-label", i18n.t("typing.question.context")), element("h2", "", local(question.prompt)));
    const dimensionInstruction = question.id === firstChannelInitialIds[question.dimension]
      ? buildInfoNote(`typing.${question.dimension.toLowerCase()}.instruction`, "typing-dimension-instruction")
      : null;

    const options = element("div", "typing-options");
    [["a", "typing.option.a", question.optionA], ["b", "typing.option.b", question.optionB]].forEach(([side, labelKey, copy]) => {
      const option = element("section", `typing-option typing-option-${side}`);
      const label = element("strong", "typing-option-label", i18n.t(labelKey));
      label.insertAdjacentText("afterbegin", `${side.toUpperCase()} · `);
      option.append(label, element("p", "", local(copy)));
      options.append(option);
    });

    const scaleFieldset = element("fieldset", "typing-scale-fieldset");
    const legend = element("legend", "typing-scale-label", i18n.t("typing.scale.label"));
    const scale = element("div", "typing-scale");
    const selectedValue = Object.prototype.hasOwnProperty.call(state.responses, question.id) ? state.responses[question.id] : null;
    responseScale.forEach((response) => {
      const button = element("button", `typing-scale-option typing-scale-${response.side}`);
      button.type = "button";
      button.dataset.value = String(response.value);
      const selected = selectedValue === response.value;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      button.append(element("span", "typing-scale-marker", selected ? "✓" : ""), element("span", "typing-scale-copy", i18n.t(response.key)));
      if (selected) button.append(element("small", "typing-selected-copy", i18n.t("typing.scale.selected")));
      button.addEventListener("click", () => answerCurrent(response.value));
      scale.append(button);
    });
    scaleFieldset.append(legend, scale);

    const actions = element("div", "typing-question-actions");
    const back = element("button", "typing-back", i18n.t("typing.back"));
    back.type = "button";
    const backIcon = element("i", "bi bi-arrow-left");
    backIcon.setAttribute("aria-hidden", "true");
    back.prepend(backIcon, " ");
    back.addEventListener("click", goBack);
    const restart = element("button", "typing-restart", i18n.t("typing.resume.startOver"));
    restart.type = "button";
    restart.addEventListener("click", () => requestRestart("question"));
    actions.append(back, restart);
    const chooseTypeInstead = element("button", "typing-assessment-escape", i18n.t("typing.question.chooseTypeInstead"));
    chooseTypeInstead.type = "button";
    chooseTypeInstead.addEventListener("click", () => {
      saveTypingDraft();
      openTypeChooser("question");
    });
    card.append(phase, questionBlock, options, scaleFieldset);
    if (dimensionInstruction) card.append(dimensionInstruction);
    card.append(actions, chooseTypeInstead);
    root.replaceChildren(card);
  }

  function confidenceText(result) {
    if (engine.isChannelAwareDimension(result.dimension)) {
      const prefix = `typing.${result.dimension.toLowerCase()}.state`;
      if (result.developmentState === engine.CHANNEL_STATES.CLEAR) return i18n.t(`${prefix}.clear`, { letter: result.preferredLetter });
      if (result.developmentState === engine.CHANNEL_STATES.LEANING) return i18n.t(`${prefix}.leaning`, { letter: result.preferredLetter });
      if (result.developmentState === engine.CHANNEL_STATES.MIXED) return i18n.t(`${prefix}.mixed`);
      return i18n.t(`${prefix}.low`);
    }
    const [a, b] = engine.DIMENSION_LETTERS[result.dimension];
    if (!result.preferredLetter) return i18n.t("typing.confidence.close", { a, b });
    if (result.confidenceState === "clear") return i18n.t("typing.confidence.clear", { letter: result.preferredLetter });
    if (result.confidenceState === "moderate") return i18n.t("typing.confidence.moderate", { letter: result.preferredLetter });
    return i18n.t("typing.confidence.slight", { letter: result.preferredLetter });
  }

  function directionClass(result) {
    if (engine.isChannelAwareDimension(result.dimension) && [engine.CHANNEL_STATES.MIXED, engine.CHANNEL_STATES.LOW_EVIDENCE].includes(result.developmentState)) return "preference-center";
    if (!result.preferredLetter) return "preference-center";
    const [first] = engine.DIMENSION_LETTERS[result.dimension];
    return result.preferredLetter === first ? "preference-first" : "preference-second";
  }

  function buildChannelPatternDetails(dimension, result) {
    const translationPrefix = `typing.${dimension.toLowerCase()}`;
    const config = engine.getChannelDimensionConfig(dimension);
    const details = element("details", "channel-pattern-detail");
    details.append(element("summary", "", i18n.t(`${translationPrefix}.pattern.title`)));
    const intro = element("p", "channel-state-explanation", i18n.t(`${translationPrefix}.description.${result.developmentState.toLowerCase()}`, { letter: result.preferredLetter || "" }));
    const list = element("ul", "channel-evidence-list");
    config.channels.forEach((channelName) => {
      const channel = result.channels[channelName];
      let stateKey = "low";
      let stateParams = {};
      if (channel.internallyMixed) stateKey = "mixed";
      else if (channel.meaningful && channel.direction) {
        stateKey = "leaning";
        stateParams = { letter: channel.direction };
      }
      const item = element("li", `channel-evidence channel-evidence-${stateKey}`);
      item.append(element("span", "channel-evidence-name", i18n.t(`${translationPrefix}.channel.${channelName}`)), element("strong", "channel-evidence-state", i18n.t(`typing.channelState.${stateKey}`, stateParams)));
      list.append(item);
    });
    details.append(intro, list);
    return details;
  }

  function buildPreferenceResults(assessment) {
    const section = element("section", "typing-result-section preference-results");
    section.id = "preference-results";
    section.append(element("h2", "", i18n.t("typing.result.preferenceTitle")));
    const grid = element("div", "preference-result-grid");
    engine.DIMENSION_ORDER.forEach((dimension) => {
      const result = assessment.results[dimension];
      const [first, second] = engine.DIMENSION_LETTERS[dimension];
      const item = element("article", `preference-result ${directionClass(result)} confidence-${result.confidenceState}`);
      const heading = element("div", "preference-result-heading");
      heading.append(element("h3", "", i18n.t(`typing.dimension.${dimension}`)), element("strong", "", confidenceText(result)));
      const visual = element("div", "preference-result-visual");
      visual.append(element("span", "preference-letter-start", first), element("span", "preference-line"), element("span", "preference-marker", "◆"), element("span", "preference-letter-end", second));
      item.append(heading, visual);
      if (engine.isChannelAwareDimension(dimension)) {
        item.append(buildChannelPatternDetails(dimension, result));
      } else if (result.confidenceState === "uncertain") {
        const details = element("details", "preference-uncertain-note");
        details.append(element("summary", "", i18n.t("typing.uncertain.why")), element("p", "", i18n.t("typing.uncertain.explanation")));
        item.append(details);
      }
      grid.append(item);
    });
    section.append(grid);
    return section;
  }

  function buildCandidateCard(code, options = {}) {
    const type = mbtiTypes[code];
    const card = element("article", "candidate-type");
    const heading = element("div", "candidate-type-heading");
    if (options.labelKey) heading.append(element("small", "candidate-type-role", i18n.t(options.labelKey)));
    heading.append(element("strong", "", code), element("span", "", type ? local(type.title) : ""));
    if (options.descriptionKey) heading.append(element("small", "candidate-type-reason", i18n.t(options.descriptionKey, options.descriptionParams)));
    if (options.reviewDimension) {
      const metadata = element("div", "best-fit-candidate-meta");
      metadata.append(
        element("span", "best-fit-badge", i18n.t("typing.bestFit.shared", { letters: sharedPreferences(options.compareWith, code).join(" · ") || "—" })),
        element("span", "best-fit-badge best-fit-badge-review", i18n.t("typing.bestFit.reviewDimension", { dimension: formatDimension(options.reviewDimension) }))
      );
      heading.append(metadata);
    }
    const actions = element("div", "best-fit-candidate-actions");
    const link = element("a", "candidate-type-link", i18n.t("typing.bestFit.explore", { type: code }));
    link.href = `type-detail.html?type=${encodeURIComponent(code)}`;
    const icon = element("i", "bi bi-arrow-right");
    icon.setAttribute("aria-hidden", "true");
    link.append(" ", icon);
    actions.append(link);
    if (options.origin) {
      const chooseKey = options.chooseKey || "typing.bestFit.choose";
      const choose = element("button", "best-fit-choice", i18n.t(chooseKey, { type: code }));
      choose.type = "button";
      choose.addEventListener("click", () => selectBestFit(code, options.origin, options.assessment));
      actions.append(choose);
    }
    card.append(heading, actions);
    return card;
  }

  function formatDimension(dimension) {
    return dimension ? dimension.split("").join(" ↔ ") : "";
  }

  function sharedPreferences(firstCode, secondCode) {
    if (!firstCode || !secondCode) return [];
    return engine.DIMENSION_ORDER.reduce((letters, dimension, index) => {
      if (firstCode[index] === secondCode[index]) letters.push(firstCode[index]);
      return letters;
    }, []);
  }

  function selectBestFit(code, origin, assessment) {
    if (!assessment.candidates.includes(code)) return;
    state.bestFitReview = {
      status: BEST_FIT_STATUSES.SELECTED,
      selectedType: code,
      source: BEST_FIT_SOURCE,
      candidateOrigin: origin
    };
    state.reviewInvalidated = false;
    const alternative = origin === "alternative" ? assessment.alternativeDetails.find((item) => item.code === code) : null;
    track("best_fit_selected", {
      resultMode: assessment.resultMode,
      candidateOrigin: origin,
      reviewDimension: alternative?.dimension || null
    });
    saveJourneyContext();
    render();
  }

  function deferBestFit(assessment) {
    state.bestFitReview = {
      status: BEST_FIT_STATUSES.DEFERRED,
      selectedType: null,
      source: null,
      candidateOrigin: null
    };
    state.reviewInvalidated = false;
    track("best_fit_deferred", {
      resultMode: assessment.resultMode,
      unresolvedDimensions: [...assessment.uncertainDimensions]
    });
    saveJourneyContext();
    render();
  }

  function changeBestFit() {
    state.bestFitReview = createInitialBestFitReview();
    state.reviewInvalidated = false;
    track("best_fit_changed");
    saveJourneyContext();
    render();
  }

  function buildReviewActions(assessment, labelKey = "typing.bestFit.notSure") {
    const actions = element("div", "typing-result-actions");
    const defer = element("button", "btn-secondary-brand", i18n.t(labelKey));
    defer.type = "button";
    defer.addEventListener("click", () => deferBestFit(assessment));
    actions.append(defer);
    return actions;
  }

  function buildReviewNotice() {
    if (!state.reviewInvalidated) return null;
    const notice = element("aside", "best-fit-notice");
    notice.setAttribute("role", "status");
    const icon = element("i", "bi bi-arrow-repeat");
    icon.setAttribute("aria-hidden", "true");
    const copy = element("div");
    copy.append(element("strong", "", i18n.t("typing.bestFit.invalidated.title")), element("p", "", i18n.t("typing.bestFit.invalidated.text")));
    notice.append(icon, copy);
    return notice;
  }

  function buildDeferredReview(section) {
    const panel = element("div", "best-fit-state best-fit-deferred");
    panel.append(element("h3", "", i18n.t("typing.bestFit.deferred.title")), element("p", "", i18n.t("typing.bestFit.deferred.description")));
    const actions = element("div", "typing-result-actions");
    const resume = element("button", "btn-primary-brand", i18n.t("typing.bestFit.continueReview"));
    resume.type = "button";
    resume.addEventListener("click", changeBestFit);
    const explore = element("a", "btn-secondary-brand", i18n.t("typing.bestFit.pattern.explore"));
    explore.href = "types.html";
    actions.append(resume, explore);
    panel.append(actions);
    section.append(panel);
  }

  function buildSelectedReview(section) {
    const code = state.bestFitReview.selectedType;
    const type = mbtiTypes[code];
    const panel = element("div", "best-fit-state best-fit-selected");
    const identity = element("div", "best-fit-selected-identity");
    identity.append(element("strong", "best-fit-selected-code", code), element("span", "", type ? local(type.title) : ""));
    panel.append(element("h3", "", i18n.t("typing.bestFit.selected.title")), identity, element("p", "", i18n.t("typing.bestFit.selected.description", { type: code })));
    const nextStep = element("section", "best-fit-next-step");
    nextStep.append(
      element("span", "section-kicker", i18n.t("typing.bestFit.selected.nextKicker")),
      element("h4", "", i18n.t("typing.bestFit.selected.nextTitle")),
      element("p", "", i18n.t("typing.bestFit.selected.nextDescription"))
    );
    const actions = element("div", "typing-result-actions best-fit-next-actions");
    const journey = element("a", "btn-primary-brand", i18n.t("typing.bestFit.selected.journey"));
    journey.href = "journey.html#preferences";
    journey.addEventListener("click", saveJourneyContext);
    const explore = element("a", "btn-secondary-brand", i18n.t("typing.bestFit.selected.explore", { type: code }));
    explore.href = `type-detail.html?type=${encodeURIComponent(code)}`;
    actions.append(journey, explore);
    nextStep.append(actions);
    const change = element("button", "best-fit-change", i18n.t("typing.bestFit.selected.change"));
    change.type = "button";
    change.addEventListener("click", changeBestFit);
    panel.append(nextStep, change);
    section.append(panel);
  }

  function buildSingleReview(section, assessment) {
    section.append(element("h3", "best-fit-mode-title", i18n.t("typing.bestFit.suggested")), element("p", "best-fit-mode-copy", i18n.t("typing.bestFit.single.description")));
    const candidates = element("div", "candidate-types candidate-types-single");
    candidates.append(buildCandidateCard(assessment.primaryCandidate, {
      assessment,
      origin: "single",
      chooseKey: "typing.bestFit.single.choose"
    }));
    section.append(candidates, element("p", "best-fit-question", i18n.t("typing.bestFit.single.question")), buildReviewActions(assessment));
  }

  function buildPrimaryReview(section, assessment) {
    const candidates = element("div", "candidate-types");
    candidates.append(buildCandidateCard(assessment.primaryCandidate, {
      assessment,
      origin: "working",
      labelKey: "typing.bestFit.working",
      descriptionKey: "typing.bestFit.workingDescription",
      chooseKey: "typing.bestFit.feelsCloser"
    }));
    assessment.alternativeDetails.forEach((alternative) => candidates.append(buildCandidateCard(alternative.code, {
      assessment,
      origin: "alternative",
      labelKey: "typing.bestFit.alternative",
      descriptionKey: "typing.bestFit.alternativeDescription",
      reviewDimension: alternative.dimension,
      compareWith: assessment.primaryCandidate,
      chooseKey: "typing.bestFit.feelsCloser"
    })));
    if (assessment.alternativeDetails.length > 1) section.append(buildInfoNote("typing.bestFit.multipleAlternativesNote", "best-fit-generation-note"));
    section.append(candidates, element("p", "best-fit-question", i18n.t("typing.bestFit.selectionQuestion")), buildReviewActions(assessment, "typing.bestFit.continueReview"));
  }

  function buildPairReview(section, assessment) {
    const dimension = assessment.uncertainDimensions[0];
    const developmentState = assessment.results[dimension].developmentState;
    section.append(element("h3", "best-fit-mode-title", i18n.t("typing.bestFit.pair.title")));
    const summary = element("div", "best-fit-preference-summary");
    summary.append(
      element("span", "best-fit-badge", i18n.t("typing.bestFit.pair.shared", { letters: sharedPreferences(assessment.candidates[0], assessment.candidates[1]).join(" · ") })),
      element("span", "best-fit-badge best-fit-badge-review", i18n.t("typing.bestFit.pair.open", { dimension: formatDimension(dimension) }))
    );
    const reasonKey = developmentState === engine.CHANNEL_STATES.MIXED ? "typing.bestFit.pair.mixed" : "typing.bestFit.pair.low";
    const reason = element("p", "best-fit-mode-copy", i18n.t(reasonKey, { dimension: formatDimension(dimension) }));
    const candidates = element("div", "candidate-types");
    assessment.candidates.forEach((code) => candidates.append(buildCandidateCard(code, { assessment, origin: "pair" })));
    section.append(summary, reason, candidates, buildReviewActions(assessment));
  }

  function candidateForMatrixCell(assessment, rowDimension, rowLetter, columnDimension, columnLetter) {
    const rowIndex = engine.DIMENSION_ORDER.indexOf(rowDimension);
    const columnIndex = engine.DIMENSION_ORDER.indexOf(columnDimension);
    return assessment.candidates.find((code) => code[rowIndex] === rowLetter && code[columnIndex] === columnLetter);
  }

  function buildSetMatrix(assessment) {
    const [rowDimension, columnDimension] = assessment.uncertainDimensions;
    const tableWrap = element("div", "best-fit-set-matrix-wrap");
    const table = element("table", "best-fit-set-matrix");
    const caption = element("caption", "visually-hidden", i18n.t("typing.bestFit.set.matrixCaption", { first: formatDimension(rowDimension), second: formatDimension(columnDimension) }));
    const head = element("thead");
    const headRow = element("tr");
    headRow.append(element("th", "best-fit-matrix-corner", `${formatDimension(rowDimension)} / ${formatDimension(columnDimension)}`));
    engine.DIMENSION_LETTERS[columnDimension].forEach((letter) => {
      const heading = element("th", "", letter);
      heading.scope = "col";
      headRow.append(heading);
    });
    head.append(headRow);
    const body = element("tbody");
    engine.DIMENSION_LETTERS[rowDimension].forEach((rowLetter) => {
      const row = element("tr");
      const rowHeading = element("th", "", rowLetter);
      rowHeading.scope = "row";
      row.append(rowHeading);
      engine.DIMENSION_LETTERS[columnDimension].forEach((columnLetter) => {
        const cell = element("td");
        const code = candidateForMatrixCell(assessment, rowDimension, rowLetter, columnDimension, columnLetter);
        if (code) {
          const type = mbtiTypes[code];
          cell.append(element("strong", "best-fit-matrix-code", code), element("span", "best-fit-matrix-title", type ? local(type.title) : ""));
          const actions = element("div", "best-fit-matrix-actions");
          const explore = element("a", "candidate-type-link", i18n.t("typing.bestFit.explore", { type: code }));
          explore.href = `type-detail.html?type=${encodeURIComponent(code)}`;
          const choose = element("button", "best-fit-choice", i18n.t("typing.bestFit.choose", { type: code }));
          choose.type = "button";
          choose.addEventListener("click", () => selectBestFit(code, "set", assessment));
          actions.append(explore, choose);
          cell.append(actions);
        }
        row.append(cell);
      });
      body.append(row);
    });
    table.append(caption, head, body);
    tableWrap.append(table);
    return tableWrap;
  }

  function buildSetReview(section, assessment) {
    section.append(
      element("h3", "best-fit-mode-title", i18n.t("typing.bestFit.set.title")),
      element("p", "best-fit-mode-copy", i18n.t("typing.bestFit.set.description")),
      element("p", "best-fit-open-dimensions", i18n.t("typing.bestFit.set.open", { dimensions: assessment.uncertainDimensions.map(formatDimension).join(" · ") })),
      buildSetMatrix(assessment),
      buildReviewActions(assessment)
    );
  }

  function buildPatternReview(section) {
    const panel = element("div", "typing-pattern-only");
    panel.append(element("h3", "", i18n.t("typing.bestFit.pattern.title")), element("p", "", i18n.t("typing.bestFit.pattern.description")));
    const actions = element("div", "typing-result-actions");
    const preferences = element("a", "btn-primary-brand", i18n.t("typing.bestFit.pattern.review"));
    preferences.href = "#preference-results";
    const explore = element("a", "btn-secondary-brand", i18n.t("typing.bestFit.pattern.explore"));
    explore.href = "types.html";
    actions.append(preferences, explore);
    panel.append(actions);
    section.append(panel);
  }

  function buildBestFitReview(assessment) {
    const section = element("section", "typing-result-section typing-review best-fit-review");
    section.id = "best-fit-review";
    section.append(element("span", "section-kicker", i18n.t("typing.bestFit.kicker")), element("h2", "", i18n.t("typing.bestFit.title")));
    if (assessment.resultMode !== engine.RESULT_MODES.PATTERN_ONLY) section.append(element("p", "best-fit-intro", i18n.t("typing.bestFit.intro")));
    const notice = buildReviewNotice();
    if (notice) section.append(notice);
    if (state.bestFitReview.status === BEST_FIT_STATUSES.SELECTED) buildSelectedReview(section);
    else if (state.bestFitReview.status === BEST_FIT_STATUSES.DEFERRED) buildDeferredReview(section);
    else if (assessment.resultMode === engine.RESULT_MODES.SINGLE) buildSingleReview(section, assessment);
    else if (assessment.resultMode === engine.RESULT_MODES.PRIMARY_WITH_ALTERNATIVES) buildPrimaryReview(section, assessment);
    else if (assessment.resultMode === engine.RESULT_MODES.PAIR) buildPairReview(section, assessment);
    else if (assessment.resultMode === engine.RESULT_MODES.SET) buildSetReview(section, assessment);
    else buildPatternReview(section);
    return section;
  }

  function buildRetakeDraftNotice() {
    if (!pendingDraft || pendingDraft.phase !== DRAFT_PHASES.RETAKE) return null;
    const notice = element("aside", "typing-retake-notice");
    notice.setAttribute("aria-labelledby", "typing-retake-title");
    const copy = element("div");
    const title = element("h2", "", i18n.t("typing.retake.title"));
    title.id = "typing-retake-title";
    copy.append(title, element("p", "", i18n.t("typing.retake.description", { count: Object.keys(pendingDraft.responses).length })));
    const actions = element("div", "typing-resume-actions");
    const resume = element("button", "btn-primary-brand", i18n.t("typing.resume.continue"));
    resume.type = "button";
    resume.addEventListener("click", continueDraft);
    const restartDraft = element("button", "btn-secondary-brand", i18n.t("typing.resume.startOver"));
    restartDraft.type = "button";
    restartDraft.addEventListener("click", () => requestRestart(state.view));
    actions.append(resume, restartDraft);
    notice.append(copy, actions);
    return notice;
  }

  function buildJourney() {
    const section = element("section", "typing-result-section type-journey");
    section.id = "type-journey";
    section.append(element("span", "section-kicker", i18n.t("typing.journey.kicker")), element("h2", "", i18n.t("typing.journey.title")));
    const list = journeyNavigation.buildStepper({
      currentStage: "review",
      hasAssessment: true,
      reviewStatus: state.bestFitReview.status,
      selectedType: state.bestFitReview.selectedType,
      className: "journey-stepper typing-journey-stepper"
    });
    section.append(list);
    return section;
  }

  function renderResult() {
    const assessment = engine.buildAssessment(typingQuestions, state.responses);
    const result = element("article", "typing-result");
    result.dataset.candidateTypes = assessment.candidates.join(",");
    result.dataset.uncertainDimensions = assessment.uncertainDimensions.join(",");
    result.dataset.resultMode = assessment.resultMode;
    result.dataset.eiState = assessment.results.EI.developmentState;
    result.dataset.snState = assessment.results.SN.developmentState;
    result.dataset.tfState = assessment.results.TF.developmentState;
    result.dataset.jpState = assessment.results.JP.developmentState;
    result.dataset.bestFitStatus = state.bestFitReview.status;
    result.dataset.selectedType = state.bestFitReview.selectedType || "";
    result.dataset.bestFitSource = state.bestFitReview.source || "";
    result.dataset.candidateOrigin = state.bestFitReview.candidateOrigin || "";
    result.dataset.reviewInvalidated = String(state.reviewInvalidated);
    result.setAttribute("aria-label", i18n.t("typing.result.aria"));
    const hasPrimaryCandidate = Boolean(assessment.primaryCandidate);
    const isPatternOnly = assessment.resultMode === engine.RESULT_MODES.PATTERN_ONLY;
    const hero = element("header", `typing-result-hero ${hasPrimaryCandidate ? "primary-result" : "uncertain-result"}`);
    const kickerKey = hasPrimaryCandidate ? "typing.result.clearKicker" : "typing.result.uncertainKicker";
    const titleKey = isPatternOnly ? "typing.result.patternTitle" : (hasPrimaryCandidate ? "typing.result.clearTitle" : "typing.result.uncertainTitle");
    const textKey = isPatternOnly ? "typing.result.patternText" : (assessment.resultMode === engine.RESULT_MODES.PRIMARY_WITH_ALTERNATIVES ? "typing.result.primaryText" : (hasPrimaryCandidate ? "typing.result.clearText" : "typing.result.uncertainText"));
    const bestFit = assessment.primaryCandidate;
    hero.append(buildProgress(null, activeIds(), true));
    hero.append(element("span", "section-kicker", i18n.t(kickerKey)), element("h2", "", i18n.t(titleKey)));
    if (hasPrimaryCandidate) hero.append(element("strong", "typing-best-fit-code", bestFit));
    hero.append(element("p", "", i18n.t(textKey, { type: bestFit })));
    if (assessment.uncertainDimensions.length) {
      const uncertainty = element("div", "typing-uncertainty-summary");
      uncertainty.append(element("strong", "", i18n.t("typing.result.uncertaintyTitle")), element("span", "", assessment.uncertainDimensions.map((dimension) => dimension.split("").join(" ↔ ")).join(" · ")));
      hero.append(uncertainty);
    }
    const retakeNotice = buildRetakeDraftNotice();
    if (retakeNotice) result.append(retakeNotice);
    result.append(hero, buildPreferenceResults(assessment), buildBestFitReview(assessment), buildJourney());

    const method = element("aside", "typing-method-note");
    const methodIcon = element("i", "bi bi-shield-check");
    methodIcon.setAttribute("aria-hidden", "true");
    const methodCopy = element("div", "");
    methodCopy.append(element("h2", "", i18n.t("typing.method.title")), element("p", "", i18n.t("typing.method.text")));
    method.append(methodIcon, methodCopy);
    result.append(method);

    const footerActions = element("div", "typing-final-actions");
    const back = element("button", "typing-back", i18n.t("typing.back"));
    back.type = "button";
    back.addEventListener("click", goBack);
    const startOver = element("button", "typing-restart", i18n.t("typing.retake.startNew"));
    startOver.type = "button";
    startOver.addEventListener("click", beginNewExploration);
    footerActions.append(back, startOver);
    result.append(footerActions);
    root.replaceChildren(result);
    if (window.location.hash === "#best-fit-review") {
      window.requestAnimationFrame(() => document.getElementById("best-fit-review")?.scrollIntoView({ block: "start" }));
    }
  }

  function render() {
    root.dataset.typingView = state.view;
    if (state.view === "intro") renderIntro();
    else if (state.view === "resume") renderResume();
    else if (state.view === "restart-confirm") renderRestartConfirmation();
    else if (state.view === "choose-type") renderTypeChooser();
    else if (state.view === "confirm-type") renderTypeConfirmation();
    else if (state.view === "direct-success") renderDirectSuccess();
    else if (state.view === "question") renderQuestion();
    else if (state.view === "legacy-context") renderLegacyContext();
    else renderResult();
  }

  function initializeState() {
    completedContext = journeyContext?.load() || null;
    pendingDraft = typingDraft?.load() || null;

    if (new URLSearchParams(window.location.search).get("mode") === "choose-type") {
      state.view = "choose-type";
      state.bestFitReview = completedContext ? { ...completedContext.bestFitReview } : createInitialBestFitReview();
      return;
    }

    if (pendingDraft) {
      state.view = "resume";
      state.currentQuestionId = null;
      state.responses = Object.create(null);
      state.bestFitReview = completedContext ? { ...completedContext.bestFitReview } : createInitialBestFitReview();
      return;
    }

    if (completedContext?.bestFitReview?.source === DIRECT_SELECTION_SOURCE) {
      state.view = "direct-success";
      state.responses = completedContext.isQuestionBankCurrent
        ? Object.assign(Object.create(null), completedContext.responses)
        : Object.create(null);
      state.bestFitReview = { ...completedContext.bestFitReview };
      if (pendingDraft?.phase !== DRAFT_PHASES.RETAKE) clearTypingDraft();
      return;
    }

    if (completedContext?.isQuestionBankCurrent) {
      state.view = "result";
      state.currentQuestionId = null;
      state.responses = Object.assign(Object.create(null), completedContext.responses);
      state.bestFitReview = { ...completedContext.bestFitReview };
      if (pendingDraft?.phase !== DRAFT_PHASES.RETAKE) clearTypingDraft();
      return;
    }

    if (completedContext) {
      state.view = "legacy-context";
      state.currentQuestionId = null;
      state.responses = Object.create(null);
      state.bestFitReview = { ...completedContext.bestFitReview };
      if (pendingDraft?.phase !== DRAFT_PHASES.RETAKE) clearTypingDraft();
      return;
    }

    state.view = "intro";
  }

  window.addEventListener("languagechange", render);
  window.MBTITypingSession = Object.freeze({
    getState: () => Object.freeze({
      view: state.view,
      currentQuestionId: state.currentQuestionId,
      responses: Object.freeze({ ...state.responses }),
      bestFitReview: Object.freeze({ ...state.bestFitReview }),
      reviewInvalidated: state.reviewInvalidated,
      directSelectionType: state.directSelectionType,
      draftPhase: activeDraftPhase,
      hasPendingDraft: Boolean(pendingDraft),
      hasCompletedContext: Boolean(completedContext),
      completedQuestionBankVersion: completedContext?.questionBankVersion || null,
      isCompletedQuestionBankCurrent: Boolean(completedContext?.isQuestionBankCurrent)
    })
  });
  initializeState();
  render();
})();
