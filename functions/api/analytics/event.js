const MAX_BODY_BYTES = 8 * 1024;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EVENT_NAMES = new Set([
  "discovery_started", "initial_scan_completed", "adaptive_started", "discovery_completed",
  "best_fit_selected", "best_fit_deferred", "best_fit_changed", "best_fit_invalidated",
  "journey_opened", "preference_dimension_viewed", "type_dynamics_opened", "process_detail_viewed",
  "applied_opened", "applied_domain_viewed", "applied_lens_viewed",
  "reflection_opened", "reflection_area_viewed", "reflection_action_clicked",
  "career_explorer_opened", "career_search_used", "career_filter_used", "career_detail_opened",
  "career_interests_opened", "career_interests_started", "career_interests_completed", "career_interests_restarted"
]);
const DIMENSIONS = new Set(["EI", "SN", "TF", "JP"]);
const STATES = new Set(["CLEAR", "LEANING", "MIXED", "LOW_EVIDENCE"]);
const RESULT_MODES = new Set(["SINGLE", "PRIMARY_WITH_ALTERNATIVES", "PAIR", "SET", "PATTERN_ONLY"]);
const ORIGINS = new Set(["single", "working", "alternative", "pair", "set"]);
const JOURNEY_MODES = new Set(["generic", "preference-exploration", "personalized"]);
const DYNAMICS_MODES = new Set(["generic", "reference", "personalized"]);
const APPLY_MODES = new Set(["generic", "preference-exploration", "personalized"]);
const APPLY_DOMAINS = new Set(["communication", "learning", "work", "growth"]);
const REFLECTION_REASONS = new Set(["divergence", "mixed", "low-evidence", "leaning"]);
const REFLECTION_ACTIONS = new Set([
  "compare-types", "review-preferences", "revisit-best-fit", "review-dynamics",
  "review-apply", "start-discovery", "explore-types", "explore-careers"
]);
const CAREER_FAMILIES = new Set([
  "all", "technology", "engineering", "science", "health", "business", "finance",
  "education", "creative", "media", "law-public", "social", "operations"
]);
const PROCESS_FAMILIES = new Set(["sensing", "intuition", "thinking", "feeling"]);
const PROCESS_ORIENTATIONS = new Set(["extraverted", "introverted"]);
const PROCESS_CONTEXTS = new Set(["library", "type-pattern"]);
const CHANNELS = new Set([
  "EI:orientation", "EI:processing", "EI:engagement", "EI:recentering",
  "SN:anchor", "SN:structure", "SN:extension", "SN:grounding",
  "TF:anchor", "TF:coherence", "TF:tradeoff", "TF:context",
  "JP:closure", "JP:structure", "JP:options", "JP:reorientation"
]);

function response(status) {
  return new Response(null, { status });
}

function exactObject(value, keys) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
}

function dimensionList(value) {
  return Array.isArray(value) && value.length <= 4 && new Set(value).size === value.length && value.every((item) => DIMENSIONS.has(item));
}

function stateFields(value) {
  return STATES.has(value.eiState) && STATES.has(value.snState) && STATES.has(value.tfState) && STATES.has(value.jpState);
}

function validProperties(eventName, value) {
  if (eventName === "discovery_started" || eventName === "best_fit_changed") return exactObject(value, []);
  if (eventName === "initial_scan_completed") {
    return exactObject(value, ["eiState", "snState", "tfState", "jpState", "adaptiveDimensions"]) && stateFields(value) && dimensionList(value.adaptiveDimensions);
  }
  if (eventName === "adaptive_started") {
    return exactObject(value, ["dimensions", "questionCount", "channels"]) && dimensionList(value.dimensions) &&
      Number.isInteger(value.questionCount) && value.questionCount >= 1 && value.questionCount <= 8 &&
      Array.isArray(value.channels) && value.channels.length === value.questionCount && value.channels.every((channel) => CHANNELS.has(channel));
  }
  if (eventName === "discovery_completed") {
    return exactObject(value, ["resultMode", "eiState", "snState", "tfState", "jpState", "adaptiveQuestionCount", "candidateCount"]) &&
      RESULT_MODES.has(value.resultMode) && stateFields(value) && Number.isInteger(value.adaptiveQuestionCount) &&
      value.adaptiveQuestionCount >= 0 && value.adaptiveQuestionCount <= 8 && Number.isInteger(value.candidateCount) && value.candidateCount >= 0 && value.candidateCount <= 4;
  }
  if (eventName === "best_fit_selected") {
    return exactObject(value, ["resultMode", "candidateOrigin", "reviewDimension"]) && RESULT_MODES.has(value.resultMode) &&
      ORIGINS.has(value.candidateOrigin) && (value.reviewDimension === null || DIMENSIONS.has(value.reviewDimension));
  }
  if (eventName === "best_fit_deferred") {
    return exactObject(value, ["resultMode", "unresolvedDimensions"]) && RESULT_MODES.has(value.resultMode) && dimensionList(value.unresolvedDimensions);
  }
  if (eventName === "best_fit_invalidated") return exactObject(value, ["reason"]) && value.reason === "response_changed";
  if (eventName === "journey_opened") return exactObject(value, ["mode"]) && JOURNEY_MODES.has(value.mode);
  if (eventName === "preference_dimension_viewed") {
    return exactObject(value, ["dimension", "developmentState", "hasBestFitDivergence"]) && DIMENSIONS.has(value.dimension) &&
      STATES.has(value.developmentState) && typeof value.hasBestFitDivergence === "boolean";
  }
  if (eventName === "type_dynamics_opened") return exactObject(value, ["mode"]) && DYNAMICS_MODES.has(value.mode);
  if (eventName === "process_detail_viewed") {
    return exactObject(value, ["processFamily", "orientation", "context"]) && PROCESS_FAMILIES.has(value.processFamily) &&
      PROCESS_ORIENTATIONS.has(value.orientation) && PROCESS_CONTEXTS.has(value.context);
  }
  if (eventName === "applied_opened") return exactObject(value, ["mode"]) && APPLY_MODES.has(value.mode);
  if (eventName === "applied_domain_viewed") return exactObject(value, ["domain"]) && APPLY_DOMAINS.has(value.domain);
  if (eventName === "applied_lens_viewed") {
    return exactObject(value, ["domain", "dimension", "developmentState"]) && APPLY_DOMAINS.has(value.domain) &&
      DIMENSIONS.has(value.dimension) && STATES.has(value.developmentState);
  }
  if (eventName === "reflection_opened") return exactObject(value, ["mode"]) && JOURNEY_MODES.has(value.mode);
  if (eventName === "reflection_area_viewed") {
    return exactObject(value, ["dimension", "reason"]) && DIMENSIONS.has(value.dimension) && REFLECTION_REASONS.has(value.reason);
  }
  if (eventName === "reflection_action_clicked") {
    return exactObject(value, ["action"]) && REFLECTION_ACTIONS.has(value.action);
  }
  if (eventName === "career_explorer_opened" || eventName === "career_search_used") return exactObject(value, []);
  if (eventName === "career_filter_used") return exactObject(value, ["family"]) && CAREER_FAMILIES.has(value.family);
  if (eventName === "career_detail_opened") return exactObject(value, ["family"]) && CAREER_FAMILIES.has(value.family) && value.family !== "all";
  if (["career_interests_opened", "career_interests_started", "career_interests_completed", "career_interests_restarted"].includes(eventName)) return exactObject(value, []);
  return false;
}

function validPayload(value) {
  if (!exactObject(value, ["schemaVersion", "eventId", "sessionId", "eventName", "page", "language", "properties"])) return false;
  if (value.schemaVersion !== 1 || !UUID_PATTERN.test(value.eventId) || !UUID_PATTERN.test(value.sessionId)) return false;
  if (!EVENT_NAMES.has(value.eventName) || !["typing", "journey", "dynamics", "apply", "reflect", "careers", "career-detail", "career-interests"].includes(value.page) || !["th", "en"].includes(value.language)) return false;
  const expectedPage = value.eventName === "journey_opened" || value.eventName === "preference_dimension_viewed"
    ? "journey"
    : (value.eventName === "type_dynamics_opened" || value.eventName === "process_detail_viewed"
      ? "dynamics"
      : (["applied_opened", "applied_domain_viewed", "applied_lens_viewed"].includes(value.eventName)
        ? "apply"
        : (["reflection_opened", "reflection_area_viewed", "reflection_action_clicked"].includes(value.eventName)
          ? "reflect"
          : (["career_explorer_opened", "career_search_used", "career_filter_used"].includes(value.eventName)
            ? "careers"
            : (value.eventName === "career_detail_opened"
              ? "career-detail"
              : (["career_interests_opened", "career_interests_started", "career_interests_completed", "career_interests_restarted"].includes(value.eventName) ? "career-interests" : "typing"))))));
  if (value.page !== expectedPage) return false;
  return validProperties(value.eventName, value.properties);
}

export async function onRequest(context) {
  if (context.request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  const declaredLength = Number(context.request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) return response(413);

  let raw;
  try {
    raw = await context.request.text();
  } catch (error) {
    return response(400);
  }
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return response(413);

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch (error) {
    return response(400);
  }
  if (!validPayload(payload)) return response(400);
  if (String(context.env?.ANALYTICS_ENABLED).toLowerCase() !== "true") return response(204);
  if (!context.env?.DB || typeof context.env.DB.prepare !== "function") return response(503);

  try {
    await context.env.DB.prepare(`
      INSERT OR IGNORE INTO analytics_events
      (event_id, schema_version, session_id, event_name, page, language, properties_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      payload.eventId,
      payload.schemaVersion,
      payload.sessionId,
      payload.eventName,
      payload.page,
      payload.language,
      JSON.stringify(payload.properties),
      new Date().toISOString()
    ).run();
    return response(204);
  } catch (error) {
    return response(500);
  }
}
