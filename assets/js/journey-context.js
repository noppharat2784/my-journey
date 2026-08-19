(function() {
  "use strict";

  const STORAGE_KEY = "mbtiCompassJourneyContextV1";
  const SCHEMA_VERSION = 1;
  const QUESTION_BANK_VERSION = window.MBTICompassQuestionBank?.version;
  const RESPONSE_VALUES = Object.freeze([-2, -1, 0, 1, 2]);
  const STATUSES = Object.freeze(["not-reviewed", "selected", "deferred"]);
  const ORIGINS = Object.freeze(["single", "working", "alternative", "pair", "set"]);
  const SOURCES = Object.freeze({ REVIEW: "user-selection", DIRECT: "direct-selection" });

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

  function validateResponses(responses, allowEmpty = false) {
    const questionIds = getQuestionIds();
    if (!questionIds || !responses || typeof responses !== "object" || Array.isArray(responses)) return null;
    const validated = {};
    for (const [questionId, value] of Object.entries(responses)) {
      if (!questionIds.has(questionId) || !RESPONSE_VALUES.includes(value)) return null;
      validated[questionId] = value;
    }
    if (allowEmpty && Object.keys(validated).length === 0) return validated;
    const initialIds = typingQuestions.filter((question) => question.stage === "initial").map((question) => question.id);
    if (!initialIds.every((questionId) => Object.prototype.hasOwnProperty.call(validated, questionId))) return null;
    if (window.MBTITypingEngine) {
      const activeIds = window.MBTITypingEngine.getActiveQuestionIds(typingQuestions, validated);
      if (!activeIds.every((questionId) => Object.prototype.hasOwnProperty.call(validated, questionId))) return null;
    }
    return validated;
  }

  function quarantineHistoricalResponses(responses) {
    if (!responses || typeof responses !== "object" || Array.isArray(responses)) return null;
    return {};
  }

  function validateBestFitReview(review) {
    if (!hasExactKeys(review, ["status", "selectedType", "source", "candidateOrigin"]) || !STATUSES.includes(review.status)) return null;
    const selectedType = review.selectedType ?? null;
    const source = review.source ?? null;
    const candidateOrigin = review.candidateOrigin ?? null;

    if (review.status === "selected") {
      const isReviewedCandidate = source === SOURCES.REVIEW && ORIGINS.includes(candidateOrigin);
      const isDirectSelection = source === SOURCES.DIRECT && candidateOrigin === null;
      if (!isValidType(selectedType) || (!isReviewedCandidate && !isDirectSelection)) return null;
    } else if (selectedType !== null || source !== null || candidateOrigin !== null) {
      return null;
    }

    return { status: review.status, selectedType, source, candidateOrigin };
  }

  function validateContext(value) {
    const currentKeys = ["schemaVersion", "questionBankVersion", "savedAt", "responses", "bestFitReview"];
    const legacyKeys = ["schemaVersion", "savedAt", "responses", "bestFitReview"];
    const hasCurrentShape = hasExactKeys(value, currentKeys);
    const hasLegacyShape = hasExactKeys(value, legacyKeys);
    if ((!hasCurrentShape && !hasLegacyShape) || value.schemaVersion !== SCHEMA_VERSION) return null;
    if (typeof value.savedAt !== "string" || Number.isNaN(Date.parse(value.savedAt))) return null;
    const bestFitReview = validateBestFitReview(value.bestFitReview);
    if (!bestFitReview) return null;
    const directSelection = bestFitReview.source === SOURCES.DIRECT;
    const isCurrentQuestionBank = Boolean(QUESTION_BANK_VERSION && hasCurrentShape && value.questionBankVersion === QUESTION_BANK_VERSION);
    const responses = isCurrentQuestionBank
      ? validateResponses(value.responses, directSelection)
      : quarantineHistoricalResponses(value.responses);
    if (!responses) return null;
    const hasEvidence = Object.keys(responses).length > 0;
    return Object.freeze({
      schemaVersion: SCHEMA_VERSION,
      questionBankVersion: hasCurrentShape ? value.questionBankVersion : null,
      isQuestionBankCurrent: Boolean(hasEvidence && isCurrentQuestionBank),
      hasCurrentAssessmentEvidence: Boolean(hasEvidence && isCurrentQuestionBank),
      hasReviewedBestFit: bestFitReview.status === "selected",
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
      questionBankVersion: QUESTION_BANK_VERSION,
      savedAt: new Date().toISOString(),
      responses,
      bestFitReview
    });
    if (!context) {
      removeStoredContext();
      return false;
    }
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        schemaVersion: context.schemaVersion,
        questionBankVersion: context.questionBankVersion,
        savedAt: context.savedAt,
        responses: context.responses,
        bestFitReview: context.bestFitReview
      }));
      return true;
    } catch (error) {
      return false;
    }
  }

  function persistContext(context) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        schemaVersion: context.schemaVersion,
        questionBankVersion: context.questionBankVersion,
        savedAt: context.savedAt,
        responses: context.responses,
        bestFitReview: context.bestFitReview
      }));
      return true;
    } catch (error) {
      return false;
    }
  }

  function hasReviewedBestFit(context) {
    return Boolean(context?.bestFitReview?.status === "selected" && isValidType(context.bestFitReview.selectedType));
  }

  function hasCurrentAssessmentEvidence(context) {
    return Boolean(context?.hasCurrentAssessmentEvidence || context?.isQuestionBankCurrent);
  }

  function selectTypeDirectly(typeCode) {
    const code = typeof typeCode === "string" ? typeCode.toUpperCase() : "";
    if (!isValidType(code)) return false;
    const existing = load();
    if (existing?.bestFitReview?.status === "selected" && existing.bestFitReview.selectedType === code) return true;
    const context = validateContext({
      schemaVersion: SCHEMA_VERSION,
      questionBankVersion: existing?.questionBankVersion ?? null,
      savedAt: new Date().toISOString(),
      responses: existing ? { ...existing.responses } : {},
      bestFitReview: {
        status: "selected",
        selectedType: code,
        source: SOURCES.DIRECT,
        candidateOrigin: null
      }
    });
    return Boolean(context && persistContext(context));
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
    questionBankVersion: QUESTION_BANK_VERSION,
    sources: SOURCES,
    save,
    load,
    clear,
    hasReviewedBestFit,
    hasCurrentAssessmentEvidence,
    selectTypeDirectly
  });
})();
