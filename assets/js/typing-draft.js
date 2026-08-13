(function() {
  "use strict";

  const STORAGE_KEY = "mbtiCompassTypingDraftV1";
  const SCHEMA_VERSION = 1;
  const QUESTION_BANK_VERSION = window.MBTICompassQuestionBank?.version;
  const RESPONSE_VALUES = Object.freeze([-2, -1, 0, 1, 2]);
  const PHASES = Object.freeze(["initial-exploration", "retake"]);

  function hasExactKeys(value, keys) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const actual = Object.keys(value).sort();
    const expected = [...keys].sort();
    return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
  }

  function validateDraft(value) {
    if (!hasExactKeys(value, ["schemaVersion", "questionBankVersion", "savedAt", "responses", "currentQuestionId", "phase"])) return null;
    if (value.schemaVersion !== SCHEMA_VERSION || typeof value.savedAt !== "string" || Number.isNaN(Date.parse(value.savedAt))) return null;
    if (!QUESTION_BANK_VERSION || value.questionBankVersion !== QUESTION_BANK_VERSION) return null;
    if (!PHASES.includes(value.phase) || typeof value.currentQuestionId !== "string") return null;
    if (!value.responses || typeof value.responses !== "object" || Array.isArray(value.responses)) return null;
    if (typeof typingQuestions === "undefined" || !Array.isArray(typingQuestions) || !window.MBTITypingEngine) return null;

    const questionIds = new Set(typingQuestions.map((question) => question.id));
    if (!questionIds.has(value.currentQuestionId)) return null;

    const responses = {};
    for (const [questionId, response] of Object.entries(value.responses)) {
      if (!questionIds.has(questionId) || !RESPONSE_VALUES.includes(response)) return null;
      responses[questionId] = response;
    }

    const activeIds = window.MBTITypingEngine.getActiveQuestionIds(typingQuestions, responses);
    const activeSet = new Set(activeIds);
    if (!activeSet.has(value.currentQuestionId)) return null;
    if (Object.keys(responses).some((questionId) => !activeSet.has(questionId))) return null;

    const answeredCount = activeIds.findIndex((questionId) => !Object.prototype.hasOwnProperty.call(responses, questionId));
    const prefixLength = answeredCount < 0 ? activeIds.length : answeredCount;
    if (Object.keys(responses).length !== prefixLength) return null;
    const assessmentComplete = activeIds.every((questionId) => Object.prototype.hasOwnProperty.call(responses, questionId));
    if (assessmentComplete && value.phase !== "retake") return null;
    if (activeIds.indexOf(value.currentQuestionId) > prefixLength) return null;

    return Object.freeze({
      schemaVersion: SCHEMA_VERSION,
      questionBankVersion: QUESTION_BANK_VERSION,
      savedAt: value.savedAt,
      responses: Object.freeze(responses),
      currentQuestionId: value.currentQuestionId,
      phase: value.phase
    });
  }

  function removeStoredDraft() {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // Guided Discovery remains usable in memory when storage is unavailable.
    }
  }

  function save(responses, currentQuestionId, phase) {
    const draft = validateDraft({
      schemaVersion: SCHEMA_VERSION,
      questionBankVersion: QUESTION_BANK_VERSION,
      savedAt: new Date().toISOString(),
      responses,
      currentQuestionId,
      phase
    });
    if (!draft) return false;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      return true;
    } catch (error) {
      return false;
    }
  }

  function load() {
    try {
      const serialized = window.sessionStorage.getItem(STORAGE_KEY);
      if (!serialized) return null;
      const draft = validateDraft(JSON.parse(serialized));
      if (!draft) removeStoredDraft();
      return draft;
    } catch (error) {
      removeStoredDraft();
      return null;
    }
  }

  window.MBTICompassTypingDraft = Object.freeze({
    storageKey: STORAGE_KEY,
    schemaVersion: SCHEMA_VERSION,
    questionBankVersion: QUESTION_BANK_VERSION,
    save,
    load,
    clear: removeStoredDraft
  });
})();
