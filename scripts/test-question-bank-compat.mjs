import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CURRENT_VERSION = "typing-question-bank-v2.1";
const OLD_VERSION = "typing-question-bank-v2";
const DRAFT_KEY = "mbtiCompassTypingDraftV1";
const CONTEXT_KEY = "mbtiCompassJourneyContextV1";
const SAVED_AT = "2026-08-19T00:00:00.000Z";
const scriptPaths = Object.freeze([
  "assets/js/typing-questions.js",
  "assets/js/typing-engine.js",
  "assets/js/mbti-data.js",
  "assets/js/typing-draft.js",
  "assets/js/journey-context.js"
]);
const sources = Object.fromEntries(await Promise.all(scriptPaths.map(async (path) => [path, await readFile(resolve(projectRoot, path), "utf8")])));

function createSessionStorage(initialValues = {}) {
  const values = new Map(Object.entries(initialValues));
  const removedKeys = [];
  return {
    removedKeys,
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      removedKeys.push(key);
      values.delete(key);
    },
    raw(key) {
      return values.has(key) ? values.get(key) : null;
    }
  };
}

function createRuntime(initialStorage = {}) {
  const sessionStorage = createSessionStorage(initialStorage);
  const context = vm.createContext({ window: { sessionStorage } });
  for (const path of scriptPaths) vm.runInContext(sources[path], context, { filename: path });
  return {
    sessionStorage,
    bank: context.window.MBTICompassQuestionBank,
    engine: context.window.MBTITypingEngine,
    draftApi: context.window.MBTICompassTypingDraft,
    contextApi: context.window.MBTICompassJourneyContext
  };
}

function buildFixtures() {
  const runtime = createRuntime();
  assert.equal(runtime.bank.version, CURRENT_VERSION, "test expectations must match the current production bank version");
  assert.equal(runtime.draftApi.storageKey, DRAFT_KEY, "typing draft storage key must remain stable");
  assert.equal(runtime.contextApi.storageKey, CONTEXT_KEY, "Journey context storage key must remain stable");
  const questions = runtime.bank.questions;
  const initialQuestions = questions.filter((question) => question.stage === "initial");
  const completeResponses = Object.fromEntries(initialQuestions.map((question) => {
    const firstLetter = runtime.engine.DIMENSION_LETTERS[question.dimension][0];
    return [question.id, question.preferenceA === firstLetter ? 2 : -2];
  }));
  assert.equal(runtime.engine.getActiveQuestionIds(questions, completeResponses).length, initialQuestions.length, "fixture responses must complete a clear 16-question path");

  const partialResponses = { [initialQuestions[0].id]: completeResponses[initialQuestions[0].id] };
  return {
    completeResponses,
    partialDraft: {
      schemaVersion: 1,
      questionBankVersion: CURRENT_VERSION,
      savedAt: SAVED_AT,
      responses: partialResponses,
      currentQuestionId: initialQuestions[1].id,
      phase: "initial-exploration"
    },
    selectedReview: {
      status: "selected",
      selectedType: "ENTP",
      source: "user-selection",
      candidateOrigin: "single"
    }
  };
}

const fixtures = buildFixtures();

function completedContext(questionBankVersion, includeVersion = true) {
  const value = {
    schemaVersion: 1,
    savedAt: SAVED_AT,
    responses: fixtures.completeResponses,
    bestFitReview: fixtures.selectedReview
  };
  if (includeVersion) value.questionBankVersion = questionBankVersion;
  return value;
}

function serialized(value) {
  return JSON.stringify(value);
}

function testRejectedDraft(draft, label) {
  const contextRaw = serialized(completedContext(CURRENT_VERSION));
  const runtime = createRuntime({ [DRAFT_KEY]: serialized(draft), [CONTEXT_KEY]: contextRaw });

  assert.equal(runtime.draftApi.load(), null, `${label} must not resume`);
  assert.equal(runtime.sessionStorage.raw(DRAFT_KEY), null, `${label} must be cleared`);
  assert.deepEqual(runtime.sessionStorage.removedKeys, [DRAFT_KEY], `${label} must clear only the draft key`);
  assert.equal(runtime.sessionStorage.raw(CONTEXT_KEY), contextRaw, `${label} must preserve completed Journey context`);

  const context = runtime.contextApi.load();
  assert.equal(context.bestFitReview.selectedType, "ENTP", `${label} must preserve Reviewed Best Fit`);
  assert.equal(runtime.contextApi.hasReviewedBestFit(context), true, `${label} must preserve whole-type personalization`);
}

const tests = [
  ["missing-version partial draft is rejected without touching completed context", () => {
    const { questionBankVersion, ...missingVersionDraft } = fixtures.partialDraft;
    testRejectedDraft(missingVersionDraft, "missing-version draft");
  }],
  ["old-version partial draft is rejected without touching completed context", () => {
    testRejectedDraft({ ...fixtures.partialDraft, questionBankVersion: OLD_VERSION }, "old-version draft");
  }],
  ["current v2.1 partial draft remains resumable", () => {
    const draftRaw = serialized(fixtures.partialDraft);
    const runtime = createRuntime({ [DRAFT_KEY]: draftRaw });
    const draft = runtime.draftApi.load();

    assert.ok(draft, "current draft must load");
    assert.equal(draft.questionBankVersion, CURRENT_VERSION);
    assert.deepEqual({ ...draft.responses }, fixtures.partialDraft.responses, "current responses must be preserved");
    assert.equal(runtime.sessionStorage.raw(DRAFT_KEY), draftRaw, "valid current draft must not be cleared or rewritten");
    assert.deepEqual(runtime.sessionStorage.removedKeys, []);
  }],
  ["legacy and old completed contexts preserve Best Fit but gate response evidence", () => {
    for (const fixture of [
      { label: "missing-version context", value: completedContext(null, false), expectedVersion: null },
      { label: "old-version context", value: completedContext(OLD_VERSION), expectedVersion: OLD_VERSION }
    ]) {
      const contextRaw = serialized(fixture.value);
      const runtime = createRuntime({ [CONTEXT_KEY]: contextRaw });
      const context = runtime.contextApi.load();

      assert.ok(context, `${fixture.label} must remain loadable`);
      assert.equal(context.questionBankVersion, fixture.expectedVersion);
      assert.equal(context.bestFitReview.selectedType, "ENTP");
      assert.equal(runtime.contextApi.hasReviewedBestFit(context), true, `${fixture.label} must preserve whole-type personalization`);
      assert.equal(runtime.contextApi.hasCurrentAssessmentEvidence(context), false, `${fixture.label} must not expose old responses as current evidence`);
      assert.equal(context.isQuestionBankCurrent, false);
      assert.equal(runtime.sessionStorage.raw(CONTEXT_KEY), contextRaw, `${fixture.label} must not be destructively migrated`);
      assert.deepEqual(runtime.sessionStorage.removedKeys, []);
    }
  }],
  ["structurally incompatible old context preserves Best Fit and quarantines stale responses", () => {
    const value = completedContext(OLD_VERSION);
    value.responses = { REMOVED_QUESTION: 2 };
    const contextRaw = serialized(value);
    const runtime = createRuntime({ [CONTEXT_KEY]: contextRaw });
    const context = runtime.contextApi.load();

    assert.ok(context, "structurally incompatible old context must remain loadable");
    assert.equal(context.bestFitReview.selectedType, "ENTP");
    assert.equal(context.bestFitReview.source, "user-selection");
    assert.equal(context.bestFitReview.candidateOrigin, "single");
    assert.equal(runtime.contextApi.hasReviewedBestFit(context), true, "legacy Reviewed Best Fit must remain available");
    assert.equal(runtime.contextApi.hasCurrentAssessmentEvidence(context), false, "stale responses must not become current evidence");
    assert.equal(context.isQuestionBankCurrent, false);
    assert.deepEqual({ ...context.responses }, {}, "stale responses must be quarantined from the runtime compatibility view");
    assert.equal(runtime.sessionStorage.raw(CONTEXT_KEY), contextRaw, "legacy storage must not be deleted or rewritten");
    assert.deepEqual(runtime.sessionStorage.removedKeys, []);
  }],
  ["structurally invalid current context remains untrusted", () => {
    const value = completedContext(CURRENT_VERSION);
    value.responses = { REMOVED_QUESTION: 2 };
    const runtime = createRuntime({ [CONTEXT_KEY]: serialized(value) });

    assert.equal(runtime.contextApi.load(), null, "malformed current context must not load");
    assert.equal(runtime.sessionStorage.raw(CONTEXT_KEY), null, "malformed current context must be cleared");
    assert.deepEqual(runtime.sessionStorage.removedKeys, [CONTEXT_KEY]);
  }],
  ["current v2.1 completed context exposes current assessment evidence", () => {
    const contextRaw = serialized(completedContext(CURRENT_VERSION));
    const runtime = createRuntime({ [CONTEXT_KEY]: contextRaw });
    const context = runtime.contextApi.load();

    assert.ok(context, "current context must load");
    assert.equal(context.questionBankVersion, CURRENT_VERSION);
    assert.equal(context.isQuestionBankCurrent, true);
    assert.equal(runtime.contextApi.hasCurrentAssessmentEvidence(context), true);
    assert.equal(runtime.contextApi.hasReviewedBestFit(context), true);
    assert.equal(context.bestFitReview.selectedType, "ENTP");
    assert.deepEqual({ ...context.responses }, fixtures.completeResponses, "current response-level evidence must remain available");
    assert.equal(runtime.sessionStorage.raw(CONTEXT_KEY), contextRaw);
    assert.deepEqual(runtime.sessionStorage.removedKeys, []);
  }]
];

let passed = 0;
for (const [name, run] of tests) {
  try {
    run();
    passed += 1;
    console.log(`✓ ${name}`);
  } catch (error) {
    console.error(`✗ ${name}`);
    console.error(`  ${error.message}`);
    process.exitCode = 1;
  }
}

if (!process.exitCode) console.log(`[question-bank-compat] PASS ${passed}/${tests.length} cases`);
