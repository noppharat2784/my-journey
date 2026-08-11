(function() {
  "use strict";

  const SESSION_KEY = "mbtiCompassSessionId";
  const ENDPOINT = "/api/analytics/event";
  const EVENT_NAMES = Object.freeze([
    "discovery_started",
    "initial_scan_completed",
    "adaptive_started",
    "discovery_completed",
    "best_fit_selected",
    "best_fit_deferred",
    "best_fit_changed",
    "best_fit_invalidated",
    "journey_opened",
    "preference_dimension_viewed",
    "type_dynamics_opened",
    "process_detail_viewed",
    "applied_opened",
    "applied_domain_viewed",
    "applied_lens_viewed",
    "reflection_opened",
    "reflection_area_viewed",
    "reflection_action_clicked",
    "career_explorer_opened",
    "career_search_used",
    "career_filter_used",
    "career_detail_opened",
    "career_interests_opened",
    "career_interests_started",
    "career_interests_completed",
    "career_interests_restarted"
  ]);
  const DIMENSIONS = Object.freeze(["EI", "SN", "TF", "JP"]);
  const STATES = Object.freeze(["CLEAR", "LEANING", "MIXED", "LOW_EVIDENCE"]);
  const RESULT_MODES = Object.freeze(["SINGLE", "PRIMARY_WITH_ALTERNATIVES", "PAIR", "SET", "PATTERN_ONLY"]);
  const ORIGINS = Object.freeze(["single", "working", "alternative", "pair", "set"]);
  const JOURNEY_MODES = Object.freeze(["generic", "preference-exploration", "personalized"]);
  const DYNAMICS_MODES = Object.freeze(["generic", "reference", "personalized"]);
  const APPLY_MODES = Object.freeze(["generic", "preference-exploration", "personalized"]);
  const APPLY_DOMAINS = Object.freeze(["communication", "learning", "work", "growth"]);
  const REFLECTION_REASONS = Object.freeze(["divergence", "mixed", "low-evidence", "leaning"]);
  const REFLECTION_ACTIONS = Object.freeze([
    "compare-types", "review-preferences", "revisit-best-fit", "review-dynamics",
    "review-apply", "start-discovery", "explore-types", "explore-careers"
  ]);
  const CAREER_FAMILIES = Object.freeze([
    "all", "technology", "engineering", "science", "health", "business", "finance",
    "education", "creative", "media", "law-public", "social", "operations"
  ]);
  const PROCESS_FAMILIES = Object.freeze(["sensing", "intuition", "thinking", "feeling"]);
  const PROCESS_ORIENTATIONS = Object.freeze(["extraverted", "introverted"]);
  const PROCESS_CONTEXTS = Object.freeze(["library", "type-pattern"]);
  const CHANNELS = Object.freeze([
    "EI:orientation", "EI:processing", "EI:engagement", "EI:recentering",
    "SN:anchor", "SN:structure", "SN:extension", "SN:grounding",
    "TF:anchor", "TF:coherence", "TF:tradeoff", "TF:context",
    "JP:closure", "JP:structure", "JP:options", "JP:reorientation"
  ]);
  let cachedSessionId = null;

  function enabled() {
    return document.documentElement.dataset.telemetryEnabled === "true";
  }

  function isUuid(value) {
    return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  function getSessionId() {
    if (cachedSessionId) return cachedSessionId;
    try {
      const stored = window.sessionStorage.getItem(SESSION_KEY);
      if (isUuid(stored)) {
        cachedSessionId = stored;
        return cachedSessionId;
      }
      if (typeof window.crypto?.randomUUID !== "function") return null;
      cachedSessionId = window.crypto.randomUUID();
      window.sessionStorage.setItem(SESSION_KEY, cachedSessionId);
      return cachedSessionId;
    } catch (error) {
      return null;
    }
  }

  function hasExactKeys(value, keys) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const actual = Object.keys(value).sort();
    return actual.length === keys.length && actual.every((key, index) => key === [...keys].sort()[index]);
  }

  function validDimensionList(value) {
    return Array.isArray(value) && value.every((dimension) => DIMENSIONS.includes(dimension));
  }

  function validStateProperties(value) {
    return STATES.includes(value.eiState) && STATES.includes(value.snState) && STATES.includes(value.tfState) && STATES.includes(value.jpState);
  }

  function sanitizeProperties(eventName, properties) {
    const value = properties || {};
    if (eventName === "discovery_started" || eventName === "best_fit_changed") return hasExactKeys(value, []) ? {} : null;
    if (eventName === "initial_scan_completed") {
      const keys = ["eiState", "snState", "tfState", "jpState", "adaptiveDimensions"];
      return hasExactKeys(value, keys) && validStateProperties(value) && validDimensionList(value.adaptiveDimensions) ? { ...value, adaptiveDimensions: [...value.adaptiveDimensions] } : null;
    }
    if (eventName === "adaptive_started") {
      const keys = ["dimensions", "questionCount", "channels"];
      const valid = hasExactKeys(value, keys) && validDimensionList(value.dimensions) && Number.isInteger(value.questionCount) && value.questionCount >= 1 && value.questionCount <= 8 && Array.isArray(value.channels) && value.channels.every((channel) => CHANNELS.includes(channel));
      return valid ? { dimensions: [...value.dimensions], questionCount: value.questionCount, channels: [...value.channels] } : null;
    }
    if (eventName === "discovery_completed") {
      const keys = ["resultMode", "eiState", "snState", "tfState", "jpState", "adaptiveQuestionCount", "candidateCount"];
      const valid = hasExactKeys(value, keys) && RESULT_MODES.includes(value.resultMode) && validStateProperties(value) && Number.isInteger(value.adaptiveQuestionCount) && value.adaptiveQuestionCount >= 0 && value.adaptiveQuestionCount <= 8 && Number.isInteger(value.candidateCount) && value.candidateCount >= 0 && value.candidateCount <= 4;
      return valid ? { ...value } : null;
    }
    if (eventName === "best_fit_selected") {
      const keys = ["resultMode", "candidateOrigin", "reviewDimension"];
      const valid = hasExactKeys(value, keys) && RESULT_MODES.includes(value.resultMode) && ORIGINS.includes(value.candidateOrigin) && (value.reviewDimension === null || DIMENSIONS.includes(value.reviewDimension));
      return valid ? { ...value } : null;
    }
    if (eventName === "best_fit_deferred") {
      const keys = ["resultMode", "unresolvedDimensions"];
      return hasExactKeys(value, keys) && RESULT_MODES.includes(value.resultMode) && validDimensionList(value.unresolvedDimensions) ? { resultMode: value.resultMode, unresolvedDimensions: [...value.unresolvedDimensions] } : null;
    }
    if (eventName === "best_fit_invalidated") return hasExactKeys(value, ["reason"]) && value.reason === "response_changed" ? { reason: value.reason } : null;
    if (eventName === "journey_opened") return hasExactKeys(value, ["mode"]) && JOURNEY_MODES.includes(value.mode) ? { mode: value.mode } : null;
    if (eventName === "preference_dimension_viewed") {
      const keys = ["dimension", "developmentState", "hasBestFitDivergence"];
      const valid = hasExactKeys(value, keys) && DIMENSIONS.includes(value.dimension) && STATES.includes(value.developmentState) && typeof value.hasBestFitDivergence === "boolean";
      return valid ? { ...value } : null;
    }
    if (eventName === "type_dynamics_opened") {
      return hasExactKeys(value, ["mode"]) && DYNAMICS_MODES.includes(value.mode) ? { mode: value.mode } : null;
    }
    if (eventName === "process_detail_viewed") {
      const keys = ["processFamily", "orientation", "context"];
      const valid = hasExactKeys(value, keys) && PROCESS_FAMILIES.includes(value.processFamily) && PROCESS_ORIENTATIONS.includes(value.orientation) && PROCESS_CONTEXTS.includes(value.context);
      return valid ? { ...value } : null;
    }
    if (eventName === "applied_opened") {
      return hasExactKeys(value, ["mode"]) && APPLY_MODES.includes(value.mode) ? { mode: value.mode } : null;
    }
    if (eventName === "applied_domain_viewed") {
      return hasExactKeys(value, ["domain"]) && APPLY_DOMAINS.includes(value.domain) ? { domain: value.domain } : null;
    }
    if (eventName === "applied_lens_viewed") {
      const keys = ["domain", "dimension", "developmentState"];
      const valid = hasExactKeys(value, keys) && APPLY_DOMAINS.includes(value.domain) && DIMENSIONS.includes(value.dimension) && STATES.includes(value.developmentState);
      return valid ? { ...value } : null;
    }
    if (eventName === "reflection_opened") {
      return hasExactKeys(value, ["mode"]) && JOURNEY_MODES.includes(value.mode) ? { mode: value.mode } : null;
    }
    if (eventName === "reflection_area_viewed") {
      const keys = ["dimension", "reason"];
      const valid = hasExactKeys(value, keys) && DIMENSIONS.includes(value.dimension) && REFLECTION_REASONS.includes(value.reason);
      return valid ? { ...value } : null;
    }
    if (eventName === "reflection_action_clicked") {
      return hasExactKeys(value, ["action"]) && REFLECTION_ACTIONS.includes(value.action) ? { action: value.action } : null;
    }
    if (eventName === "career_explorer_opened" || eventName === "career_search_used") {
      return hasExactKeys(value, []) ? {} : null;
    }
    if (eventName === "career_filter_used" || eventName === "career_detail_opened") {
      return hasExactKeys(value, ["family"]) && CAREER_FAMILIES.includes(value.family) && (eventName === "career_filter_used" || value.family !== "all") ? { family: value.family } : null;
    }
    if (["career_interests_opened", "career_interests_started", "career_interests_completed", "career_interests_restarted"].includes(eventName)) {
      return hasExactKeys(value, []) ? {} : null;
    }
    return null;
  }

  function expectedPage(eventName) {
    if (["journey_opened", "preference_dimension_viewed"].includes(eventName)) return "journey";
    if (["type_dynamics_opened", "process_detail_viewed"].includes(eventName)) return "dynamics";
    if (["applied_opened", "applied_domain_viewed", "applied_lens_viewed"].includes(eventName)) return "apply";
    if (["reflection_opened", "reflection_area_viewed", "reflection_action_clicked"].includes(eventName)) return "reflect";
    if (["career_explorer_opened", "career_search_used", "career_filter_used"].includes(eventName)) return "careers";
    if (eventName === "career_detail_opened") return "career-detail";
    if (["career_interests_opened", "career_interests_started", "career_interests_completed", "career_interests_restarted"].includes(eventName)) return "career-interests";
    return "typing";
  }

  function track(eventName, page, properties = {}) {
    try {
      if (!enabled() || !EVENT_NAMES.includes(eventName) || !["typing", "journey", "dynamics", "apply", "reflect", "careers", "career-detail", "career-interests"].includes(page) || page !== expectedPage(eventName)) return false;
      const sanitized = sanitizeProperties(eventName, properties);
      const sessionId = getSessionId();
      if (!sanitized || !sessionId || typeof window.crypto?.randomUUID !== "function" || typeof window.fetch !== "function") return false;
      const language = window.MBTICompassI18n?.getCurrentLanguage?.();
      if (!['th', 'en'].includes(language)) return false;
      const payload = {
        schemaVersion: 1,
        eventId: window.crypto.randomUUID(),
        sessionId,
        eventName,
        page,
        language,
        properties: sanitized
      };
      void window.fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(() => {});
      return true;
    } catch (error) {
      return false;
    }
  }

  window.MBTICompassTelemetry = Object.freeze({
    eventNames: EVENT_NAMES,
    track,
    getSessionId,
    isEnabled: enabled
  });
})();
