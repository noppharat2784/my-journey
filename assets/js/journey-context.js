(function() {
  "use strict";

  const STORAGE_KEY = "mbtiCompassJourneyContextV1";
  const SCHEMA_VERSION = 1;
  const RESPONSE_VALUES = Object.freeze([-2, -1, 0, 1, 2]);
  const STATUSES = Object.freeze(["not-reviewed", "selected", "deferred"]);
  const ORIGINS = Object.freeze(["single", "working", "alternative", "pair", "set"]);

  function hasExactKeys(value, keys) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const actual = Object.keys(value).sort();
    const expected = [...keys].sort();
    return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
  }

  function getQuestionIds() {
    if (typeof typingQuestions === "undefined" || !Array.isArray(typingQuestions)) return null;
    return new Set(typingQuestions.map((question) => question.id));
  }

  function isValidType(code) {
    return typeof code === "string" && typeof mbtiTypes !== "undefined" && Boolean(mbtiTypes[code]);
  }

  function validateResponses(responses) {
    const questionIds = getQuestionIds();
    if (!questionIds || !responses || typeof responses !== "object" || Array.isArray(responses)) return null;
    const validated = {};
    for (const [questionId, value] of Object.entries(responses)) {
      if (!questionIds.has(questionId) || !RESPONSE_VALUES.includes(value)) return null;
      validated[questionId] = value;
    }
    const initialIds = typingQuestions.filter((question) => question.stage === "initial").map((question) => question.id);
    if (!initialIds.every((questionId) => Object.prototype.hasOwnProperty.call(validated, questionId))) return null;
    if (window.MBTITypingEngine) {
      const activeIds = window.MBTITypingEngine.getActiveQuestionIds(typingQuestions, validated);
      if (!activeIds.every((questionId) => Object.prototype.hasOwnProperty.call(validated, questionId))) return null;
    }
    return validated;
  }

  function validateBestFitReview(review) {
    if (!hasExactKeys(review, ["status", "selectedType", "source", "candidateOrigin"]) || !STATUSES.includes(review.status)) return null;
    const selectedType = review.selectedType ?? null;
    const source = review.source ?? null;
    const candidateOrigin = review.candidateOrigin ?? null;

    if (review.status === "selected") {
      if (!isValidType(selectedType) || source !== "user-selection" || !ORIGINS.includes(candidateOrigin)) return null;
    } else if (selectedType !== null || source !== null || candidateOrigin !== null) {
      return null;
    }

    return { status: review.status, selectedType, source, candidateOrigin };
  }

  function validateContext(value) {
    if (!hasExactKeys(value, ["schemaVersion", "savedAt", "responses", "bestFitReview"]) || value.schemaVersion !== SCHEMA_VERSION) return null;
    if (typeof value.savedAt !== "string" || Number.isNaN(Date.parse(value.savedAt))) return null;
    const responses = validateResponses(value.responses);
    const bestFitReview = validateBestFitReview(value.bestFitReview);
    if (!responses || !bestFitReview) return null;
    return Object.freeze({
      schemaVersion: SCHEMA_VERSION,
      savedAt: value.savedAt,
      responses: Object.freeze(responses),
      bestFitReview: Object.freeze(bestFitReview)
    });
  }

  function removeStoredContext() {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // Journey remains available in Generic mode when storage is unavailable.
    }
  }

  function save(responses, bestFitReview) {
    const context = validateContext({
      schemaVersion: SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      responses,
      bestFitReview
    });
    if (!context) {
      removeStoredContext();
      return false;
    }
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
      return true;
    } catch (error) {
      return false;
    }
  }

  function load() {
    try {
      const serialized = window.sessionStorage.getItem(STORAGE_KEY);
      if (!serialized) return null;
      const context = validateContext(JSON.parse(serialized));
      if (!context) removeStoredContext();
      return context;
    } catch (error) {
      removeStoredContext();
      return null;
    }
  }

  function clear() {
    removeStoredContext();
  }

  window.MBTICompassJourneyContext = Object.freeze({
    storageKey: STORAGE_KEY,
    save,
    load,
    clear
  });
})();
