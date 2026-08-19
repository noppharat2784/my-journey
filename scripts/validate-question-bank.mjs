import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED_VERSION = "typing-question-bank-v2.1";
const EXPECTED_COUNTS = Object.freeze({ total: 32, initial: 16, adaptive: 16, perDimension: 8, maxActivePath: 24 });
const EXPECTED_FINGERPRINTS = Object.freeze({
  EI: Object.freeze({ CLEAR: 30, LEANING: 318, MIXED: 176, LOW_EVIDENCE: 101 }),
  SN: Object.freeze({ CLEAR: 22, LEANING: 326, MIXED: 176, LOW_EVIDENCE: 101 }),
  TF: Object.freeze({ CLEAR: 30, LEANING: 318, MIXED: 176, LOW_EVIDENCE: 101 }),
  JP: Object.freeze({ CLEAR: 30, LEANING: 318, MIXED: 176, LOW_EVIDENCE: 101 })
});
const CANONICAL_ITEMS = Object.freeze([
  ["EI-O1", "EI", "orientation", "initial", "orientation", "E", "I"],
  ["SN-A1", "SN", "anchor", "initial", "anchor", "S", "N"],
  ["TF-A1", "TF", "anchor", "initial", "anchor", "T", "F"],
  ["JP-C1", "JP", "closure", "initial", "closure", "J", "P"],
  ["EI-P1", "EI", "processing", "initial", "processing", "E", "I"],
  ["SN-S1", "SN", "structure", "initial", "structure", "N", "S"],
  ["TF-C1", "TF", "coherence", "initial", "coherence", "F", "T"],
  ["JP-S1", "JP", "structure", "initial", "structure", "P", "J"],
  ["EI-G1", "EI", "engagement", "initial", "engagement", "I", "E"],
  ["SN-X1", "SN", "extension", "initial", "extension", "S", "N"],
  ["TF-X1", "TF", "tradeoff", "initial", "tradeoff", "T", "F"],
  ["JP-O1", "JP", "options", "initial", "options", "J", "P"],
  ["EI-R1", "EI", "recentering", "initial", "recentering", "I", "E"],
  ["SN-G1", "SN", "grounding", "initial", "grounding", "N", "S"],
  ["TF-K1", "TF", "context", "initial", "context", "F", "T"],
  ["JP-R1", "JP", "reorientation", "initial", "reorientation", "P", "J"],
  ["EI-O2", "EI", "orientation", "adaptive", "orientation", "I", "E"],
  ["EI-P2", "EI", "processing", "adaptive", "processing", "I", "E"],
  ["EI-G2", "EI", "engagement", "adaptive", "engagement", "E", "I"],
  ["EI-R2", "EI", "recentering", "adaptive", "recentering", "E", "I"],
  ["SN-A2", "SN", "anchor", "adaptive", "anchor", "N", "S"],
  ["SN-S2", "SN", "structure", "adaptive", "structure", "S", "N"],
  ["SN-X2", "SN", "extension", "adaptive", "extension", "N", "S"],
  ["SN-G2", "SN", "grounding", "adaptive", "grounding", "S", "N"],
  ["TF-A2", "TF", "anchor", "adaptive", "anchor", "F", "T"],
  ["TF-C2", "TF", "coherence", "adaptive", "coherence", "T", "F"],
  ["TF-X2", "TF", "tradeoff", "adaptive", "tradeoff", "F", "T"],
  ["TF-K2", "TF", "context", "adaptive", "context", "T", "F"],
  ["JP-C2", "JP", "closure", "adaptive", "closure", "P", "J"],
  ["JP-S2", "JP", "structure", "adaptive", "structure", "J", "P"],
  ["JP-O2", "JP", "options", "adaptive", "options", "P", "J"],
  ["JP-R2", "JP", "reorientation", "adaptive", "reorientation", "J", "P"]
]);
const SEMANTIC_FIELDS = Object.freeze(["id", "dimension", "channel", "stage", "context", "preferenceA", "preferenceB"]);
const RESPONSE_VALUES = Object.freeze([-2, -1, 0, 1, 2]);

async function loadProductionRuntime() {
  const context = vm.createContext({ window: {} });
  const questionSource = await readFile(resolve(projectRoot, "assets/js/typing-questions.js"), "utf8");
  const engineSource = await readFile(resolve(projectRoot, "assets/js/typing-engine.js"), "utf8");
  vm.runInContext(questionSource, context, { filename: "assets/js/typing-questions.js" });
  vm.runInContext(engineSource, context, { filename: "assets/js/typing-engine.js" });
  return { bank: context.window.MBTICompassQuestionBank, engine: context.window.MBTITypingEngine };
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateLocalizedBlock(item, field, failures) {
  const block = item?.[field];
  if (!block || typeof block !== "object" || Array.isArray(block)) {
    failures.push(`${item?.id || "unknown item"}: ${field} must be a bilingual object`);
    return;
  }
  const keys = Object.keys(block).sort();
  if (keys.join(",") !== "en,th") failures.push(`${item.id}: ${field} must contain matching th/en entries`);
  for (const language of ["th", "en"]) {
    if (!isNonEmptyString(block[language])) failures.push(`${item.id}: ${field}.${language} must be non-empty text`);
  }
}

function* responsePatterns(ids, index = 0, responses = {}) {
  if (index === ids.length) {
    yield { ...responses };
    return;
  }
  for (const value of RESPONSE_VALUES) {
    responses[ids[index]] = value;
    yield* responsePatterns(ids, index + 1, responses);
  }
}

function sameFingerprint(actual, expected) {
  return Object.keys(expected).every((state) => actual[state] === expected[state]);
}

function fingerprintLabel(fingerprint) {
  return ["CLEAR", "LEANING", "MIXED", "LOW_EVIDENCE"].map((state) => fingerprint[state]).join(" / ");
}

function validateEngineInvariants(questions, engine, failures) {
  if (!engine || typeof engine.calculateDimensionResult !== "function" || typeof engine.selectChannelAdaptiveQuestionIds !== "function" || typeof engine.getActiveQuestionIds !== "function") {
    failures.push("typing-engine.js does not expose the APIs required by the validator");
    return;
  }

  const maxPathResponses = {};
  for (const dimension of engine.DIMENSION_ORDER) {
    const initialItems = questions.filter((item) => item.dimension === dimension && item.stage === "initial");
    if (initialItems.length !== 4) {
      failures.push(`${dimension}: fingerprints require exactly 4 initial questions; found ${initialItems.length}`);
      continue;
    }

    const ids = initialItems.map((item) => item.id);
    const fingerprint = { CLEAR: 0, LEANING: 0, MIXED: 0, LOW_EVIDENCE: 0 };
    let largestAdaptiveSet = [];
    let largestAdaptiveResponses = null;

    try {
      for (const responses of responsePatterns(ids)) {
        const result = engine.calculateDimensionResult(dimension, questions, responses, ids);
        if (!Object.prototype.hasOwnProperty.call(fingerprint, result.developmentState)) {
          failures.push(`${dimension}: unexpected development state ${String(result.developmentState)}`);
          break;
        }
        fingerprint[result.developmentState] += 1;
        const adaptiveIds = engine.selectChannelAdaptiveQuestionIds(dimension, questions, responses);
        if (adaptiveIds.length > largestAdaptiveSet.length) {
          largestAdaptiveSet = [...adaptiveIds];
          largestAdaptiveResponses = responses;
        }
      }
    } catch (error) {
      failures.push(`${dimension}: engine fingerprint calculation failed (${error.message})`);
      continue;
    }

    const expected = EXPECTED_FINGERPRINTS[dimension];
    if (!sameFingerprint(fingerprint, expected)) {
      failures.push(`${dimension}: fingerprint ${fingerprintLabel(fingerprint)}; expected ${fingerprintLabel(expected)}`);
    }
    if (largestAdaptiveSet.length !== 2 || !largestAdaptiveResponses) {
      failures.push(`${dimension}: maximum adaptive selection is ${largestAdaptiveSet.length}; expected 2`);
    } else {
      Object.assign(maxPathResponses, largestAdaptiveResponses);
    }
  }

  try {
    const activeIds = engine.getActiveQuestionIds(questions, maxPathResponses);
    if (activeIds.length !== EXPECTED_COUNTS.maxActivePath) {
      failures.push(`maximum active path is ${activeIds.length}; expected ${EXPECTED_COUNTS.maxActivePath}`);
    }
    if (new Set(activeIds).size !== activeIds.length) failures.push("maximum active path contains duplicate question IDs");
  } catch (error) {
    failures.push(`maximum active path calculation failed (${error.message})`);
  }
}

function validateQuestionBank(bank, engine, { engineChecks = true } = {}) {
  const failures = [];
  if (!bank || typeof bank !== "object") return ["window.MBTICompassQuestionBank was not created"];
  if (!isNonEmptyString(bank.version)) failures.push("question bank version is missing");
  else if (bank.version !== EXPECTED_VERSION) failures.push(`question bank version is ${bank.version}; expected ${EXPECTED_VERSION}`);
  if (!Array.isArray(bank.questions)) return [...failures, "question bank questions must be an array"];

  const questions = bank.questions;
  if (questions.length !== EXPECTED_COUNTS.total) failures.push(`question count is ${questions.length}; expected ${EXPECTED_COUNTS.total}`);

  const ids = questions.map((item) => item?.id);
  const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  if (duplicateIds.length) failures.push(`duplicate question IDs: ${duplicateIds.join(", ")}`);

  const validDimensions = new Set(["EI", "SN", "TF", "JP"]);
  const validStages = new Set(["initial", "adaptive"]);
  questions.forEach((item, index) => {
    const label = isNonEmptyString(item?.id) ? item.id : `item ${index + 1}`;
    for (const field of SEMANTIC_FIELDS) {
      if (!isNonEmptyString(item?.[field])) failures.push(`${label}: missing required field ${field}`);
    }
    if (!validDimensions.has(item?.dimension)) failures.push(`${label}: invalid dimension ${String(item?.dimension)}`);
    if (!validStages.has(item?.stage)) failures.push(`${label}: invalid stage ${String(item?.stage)}`);

    const letters = engine?.DIMENSION_LETTERS?.[item?.dimension];
    if (letters && (item.preferenceA === item.preferenceB || !letters.includes(item.preferenceA) || !letters.includes(item.preferenceB))) {
      failures.push(`${label}: A/B mappings must be the two distinct ${item.dimension} letters`);
    }
    const channels = engine?.CHANNEL_DIMENSION_CONFIG?.[item?.dimension]?.channels;
    if (channels && !channels.includes(item.channel)) failures.push(`${label}: invalid ${item.dimension} channel ${item.channel}`);
    if (Object.prototype.hasOwnProperty.call(item, "weight") && (!Number.isFinite(Number(item.weight)) || Number(item.weight) <= 0)) {
      failures.push(`${label}: weight must be a positive number when present`);
    }
    for (const field of ["prompt", "optionA", "optionB"]) validateLocalizedBlock(item, field, failures);

    const expected = CANONICAL_ITEMS[index];
    if (!expected) {
      failures.push(`${label}: no canonical item exists at position ${index + 1}`);
      return;
    }
    SEMANTIC_FIELDS.forEach((field, fieldIndex) => {
      if (item?.[field] !== expected[fieldIndex]) failures.push(`${label}: ${field} is ${String(item?.[field])}; expected ${expected[fieldIndex]} at position ${index + 1}`);
    });
  });

  if (CANONICAL_ITEMS.length !== questions.length) failures.push(`canonical order contains ${CANONICAL_ITEMS.length} items; bank contains ${questions.length}`);
  for (const stage of validStages) {
    const count = questions.filter((item) => item.stage === stage).length;
    if (count !== EXPECTED_COUNTS[stage]) failures.push(`${stage} question count is ${count}; expected ${EXPECTED_COUNTS[stage]}`);
  }
  for (const dimension of validDimensions) {
    const dimensionItems = questions.filter((item) => item.dimension === dimension);
    if (dimensionItems.length !== EXPECTED_COUNTS.perDimension) failures.push(`${dimension} question count is ${dimensionItems.length}; expected ${EXPECTED_COUNTS.perDimension}`);
    const configChannels = engine?.CHANNEL_DIMENSION_CONFIG?.[dimension]?.channels || [];
    for (const channel of configChannels) {
      for (const stage of validStages) {
        const count = dimensionItems.filter((item) => item.channel === channel && item.stage === stage).length;
        if (count !== 1) failures.push(`${dimension}/${channel}: ${stage} item count is ${count}; expected 1`);
      }
    }
  }

  if (engineChecks) validateEngineInvariants(questions, engine, failures);
  return failures;
}

function printFailures(failures) {
  console.error(`[question-bank] FAIL (${failures.length} invariant${failures.length === 1 ? "" : "s"})`);
  failures.slice(0, 20).forEach((failure) => console.error(`- ${failure}`));
  if (failures.length > 20) console.error(`- ...and ${failures.length - 20} more`);
}

const { bank, engine } = await loadProductionRuntime();
const failures = validateQuestionBank(bank, engine);
if (failures.length) {
  printFailures(failures);
  process.exitCode = 1;
} else if (process.argv.includes("--self-test")) {
  const mutatedBank = JSON.parse(JSON.stringify(bank));
  [mutatedBank.questions[0].preferenceA, mutatedBank.questions[0].preferenceB] = [mutatedBank.questions[0].preferenceB, mutatedBank.questions[0].preferenceA];
  const mutationFailures = validateQuestionBank(mutatedBank, engine, { engineChecks: false });
  if (!mutationFailures.some((failure) => failure.includes("preferenceA") || failure.includes("preferenceB"))) {
    console.error("[question-bank] FAIL: self-test mutation was not rejected");
    process.exitCode = 1;
  } else {
    console.log("[question-bank] Self-test passed: an in-memory A/B mapping swap was rejected.");
  }
} else {
  console.log(`[question-bank] PASS ${bank.version}`);
  console.log("32 questions · 16 initial · 16 adaptive · 8 per dimension · max active path 24");
  console.log("Fingerprints: EI 30/318/176/101 · SN 22/326/176/101 · TF 30/318/176/101 · JP 30/318/176/101");
}
