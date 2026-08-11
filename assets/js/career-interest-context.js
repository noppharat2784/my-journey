(function() {
  "use strict";

  const KEY = "mbtiCompassCareerInterestContextV1";
  const SCHEMA_VERSION = 1;
  const data = window.MBTICompassCareerInterestData;
  let memoryResponses = {};

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.getOwnPropertyNames(value).forEach((key) => deepFreeze(value[key]));
    return Object.freeze(value);
  }

  function isPlainObject(value) {
    return Boolean(value) && Object.prototype.toString.call(value) === "[object Object]";
  }

  function validResponses(responses) {
    if (!data || !isPlainObject(responses)) return false;
    const knownIds = new Set(data.questions.map((question) => question.id));
    return Object.keys(responses).every((id) => {
      const value = responses[id];
      return knownIds.has(id) && Number.isInteger(value) && value >= data.meta.responseMin && value <= data.meta.responseMax;
    });
  }

  function validIso(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return false;
    const parsed = new Date(value);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString() === value;
  }

  function validContext(value) {
    if (!isPlainObject(value)) return false;
    const keys = Object.keys(value).sort();
    const expected = ["bankVersion", "responses", "savedAt", "schemaVersion"].sort();
    return keys.length === expected.length && keys.every((key, index) => key === expected[index]) &&
      value.schemaVersion === SCHEMA_VERSION && value.bankVersion === data?.meta.version && validIso(value.savedAt) && validResponses(value.responses);
  }

  function snapshot(responses, savedAt = new Date().toISOString()) {
    return deepFreeze({
      schemaVersion: SCHEMA_VERSION,
      bankVersion: data.meta.version,
      savedAt,
      responses: { ...responses }
    });
  }

  function removeStoredContext() {
    try {
      window.sessionStorage.removeItem(KEY);
    } catch (error) {
      // Questionnaire state remains available in memory.
    }
  }

  function load() {
    if (!data) return null;
    try {
      const raw = window.sessionStorage.getItem(KEY);
      if (raw === null) return Object.keys(memoryResponses).length ? snapshot(memoryResponses) : null;
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (error) {
        removeStoredContext();
        memoryResponses = {};
        return null;
      }
      if (!validContext(parsed)) {
        removeStoredContext();
        memoryResponses = {};
        return null;
      }
      memoryResponses = { ...parsed.responses };
      return snapshot(memoryResponses, parsed.savedAt);
    } catch (error) {
      return Object.keys(memoryResponses).length ? snapshot(memoryResponses) : null;
    }
  }

  function saveResponses(responses) {
    if (!validResponses(responses)) return null;
    memoryResponses = { ...responses };
    const context = snapshot(memoryResponses);
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify(context));
    } catch (error) {
      // The in-memory copy keeps the current page usable.
    }
    return context;
  }

  function saveResponse(questionId, value) {
    if (!data?.questions.some((question) => question.id === questionId) || !Number.isInteger(value) || value < 1 || value > 5) return null;
    const current = load();
    return saveResponses({ ...(current?.responses || memoryResponses), [questionId]: value });
  }

  function clear() {
    memoryResponses = {};
    removeStoredContext();
    return true;
  }

  function isAvailable() {
    try {
      const probe = `${KEY}:probe`;
      window.sessionStorage.setItem(probe, "1");
      window.sessionStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  }

  window.MBTICompassCareerInterestContext = Object.freeze({
    key: KEY,
    load,
    saveResponses,
    saveResponse,
    clear,
    isAvailable
  });
})();
