(function() {
  "use strict";

  const DIMENSION_ORDER = Object.freeze(["EI", "SN", "TF", "JP"]);
  const DIMENSION_LETTERS = Object.freeze({
    EI: Object.freeze(["E", "I"]),
    SN: Object.freeze(["S", "N"]),
    TF: Object.freeze(["T", "F"]),
    JP: Object.freeze(["J", "P"])
  });
  const CHANNEL_STATES = Object.freeze({ CLEAR: "CLEAR", LEANING: "LEANING", MIXED: "MIXED", LOW_EVIDENCE: "LOW_EVIDENCE" });
  const EI_STATES = CHANNEL_STATES;
  const RESULT_MODES = Object.freeze({
    SINGLE: "SINGLE",
    PRIMARY_WITH_ALTERNATIVES: "PRIMARY_WITH_ALTERNATIVES",
    PAIR: "PAIR",
    SET: "SET",
    PATTERN_ONLY: "PATTERN_ONLY"
  });

  /*
   * Development thresholds only.
   * Must be reviewed after pilot data.
   * Not psychometric cutoffs.
   */
  const SHARED_CHANNEL_THRESHOLDS = Object.freeze({
    meaningfulChannelIntensity: 0.5,
    meaningfulOpposingDirection: 0.5,
    mixedMinimumIntensity: 0.5,
    mixedMaximumDominance: 0.25,
    mixedMinimumSideSupport: 0.125,
    clearMinimumIntensity: 0.7,
    clearMinimumDominance: 0.75,
    leaningMinimumIntensity: 0.375,
    leaningMinimumCoverage: 3,
    channelMixedMinimumSideSupport: 0.25
  });
  const DEVELOPMENT_THRESHOLDS = Object.freeze({
    generic: Object.freeze({ clear: 2 / 3, moderate: 1 / 3 }),
    ei: Object.freeze({ ...SHARED_CHANNEL_THRESHOLDS, clearMinimumCoverage: 3 }),
    sn: Object.freeze({ ...SHARED_CHANNEL_THRESHOLDS, clearMinimumCoverage: 4 }),
    tf: Object.freeze({ ...SHARED_CHANNEL_THRESHOLDS, clearMinimumCoverage: 3 }),
    jp: Object.freeze({ ...SHARED_CHANNEL_THRESHOLDS, clearMinimumCoverage: 3 })
  });
  const CONFIDENCE_THRESHOLDS = DEVELOPMENT_THRESHOLDS.generic;
  const CHANNEL_DIMENSION_CONFIG = Object.freeze({
    EI: Object.freeze({
      dimension: "EI",
      letters: DIMENSION_LETTERS.EI,
      channels: Object.freeze(["orientation", "processing", "engagement", "recentering"]),
      adaptivePriority: Object.freeze(["processing", "orientation", "engagement", "recentering"]),
      thresholds: DEVELOPMENT_THRESHOLDS.ei
    }),
    SN: Object.freeze({
      dimension: "SN",
      letters: DIMENSION_LETTERS.SN,
      channels: Object.freeze(["anchor", "structure", "extension", "grounding"]),
      adaptivePriority: Object.freeze(["anchor", "extension", "structure", "grounding"]),
      thresholds: DEVELOPMENT_THRESHOLDS.sn
    }),
    TF: Object.freeze({
      dimension: "TF",
      letters: DIMENSION_LETTERS.TF,
      channels: Object.freeze(["anchor", "coherence", "tradeoff", "context"]),
      adaptivePriority: Object.freeze(["anchor", "tradeoff", "coherence", "context"]),
      thresholds: DEVELOPMENT_THRESHOLDS.tf
    }),
    JP: Object.freeze({
      dimension: "JP",
      letters: DIMENSION_LETTERS.JP,
      channels: Object.freeze(["closure", "structure", "options", "reorientation"]),
      adaptivePriority: Object.freeze(["closure", "options", "structure", "reorientation"]),
      thresholds: DEVELOPMENT_THRESHOLDS.jp
    })
  });
  const EI_CHANNEL_ORDER = CHANNEL_DIMENSION_CONFIG.EI.channels;
  const EI_ADAPTIVE_PRIORITY = CHANNEL_DIMENSION_CONFIG.EI.adaptivePriority;
  const DEFAULT_HARD_CAP = 32;

  function clampResponse(value) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return null;
    return Math.max(-2, Math.min(2, numeric));
  }

  function getChannelDimensionConfig(dimension) {
    return CHANNEL_DIMENSION_CONFIG[dimension] || null;
  }

  function isChannelAwareDimension(dimension) {
    return Boolean(getChannelDimensionConfig(dimension));
  }

  function getQuestionMap(questions) {
    return new Map(questions.map((question) => [question.id, question]));
  }

  function getInitialQuestionIds(questions) {
    return questions.filter((question) => question.stage === "initial").map((question) => question.id);
  }

  function getFollowUpQuestionIds(questions, dimension) {
    return questions.filter((question) => question.stage === "follow-up" && question.dimension === dimension).map((question) => question.id);
  }

  function getChannelAdaptiveQuestionIds(questions, dimension) {
    return questions.filter((question) => question.dimension === dimension && question.stage === "adaptive").map((question) => question.id);
  }

  function getEIAdaptiveQuestionIds(questions) {
    return getChannelAdaptiveQuestionIds(questions, "EI");
  }

  function normalizeQuestionResponse(question, value, positiveLetter) {
    const response = clampResponse(value);
    if (response === null || response === 0) return response;
    const supportedPreference = response > 0 ? question.preferenceA : question.preferenceB;
    const magnitude = Math.abs(response) / 2;
    return supportedPreference === positiveLetter ? magnitude : -magnitude;
  }

  function calculateLegacyDimensionResult(dimension, questions, responses, activeQuestionIds) {
    const [firstLetter, secondLetter] = DIMENSION_LETTERS[dimension];
    const activeSet = activeQuestionIds ? new Set(activeQuestionIds) : null;
    const evidence = { [firstLetter]: 0, [secondLetter]: 0 };
    let evidenceCount = 0;
    let maximumDifference = 0;

    questions.filter((question) => question.dimension === dimension && (!activeSet || activeSet.has(question.id))).forEach((question) => {
      if (!Object.prototype.hasOwnProperty.call(responses, question.id)) return;
      const response = clampResponse(responses[question.id]);
      if (response === null) return;
      const weight = Number(question.weight) || 1;
      evidenceCount += 1;
      maximumDifference += 2 * weight;
      if (response > 0) evidence[question.preferenceA] = (evidence[question.preferenceA] || 0) + (response * weight);
      if (response < 0) evidence[question.preferenceB] = (evidence[question.preferenceB] || 0) + (Math.abs(response) * weight);
    });

    const rawDifference = (evidence[firstLetter] || 0) - (evidence[secondLetter] || 0);
    const normalizedStrength = maximumDifference ? Math.abs(rawDifference) / maximumDifference : 0;
    const preferredLetter = rawDifference > 0 ? firstLetter : (rawDifference < 0 ? secondLetter : null);
    const opposingLetter = preferredLetter === firstLetter ? secondLetter : (preferredLetter === secondLetter ? firstLetter : null);
    let confidenceState = "uncertain";
    if (evidenceCount && normalizedStrength >= CONFIDENCE_THRESHOLDS.clear) confidenceState = "clear";
    else if (evidenceCount && normalizedStrength >= CONFIDENCE_THRESHOLDS.moderate) confidenceState = "moderate";

    return Object.freeze({
      dimension,
      preferredLetter,
      opposingLetter,
      rawDifference,
      normalizedStrength,
      evidenceCount,
      confidenceState,
      evidence: Object.freeze({ ...evidence })
    });
  }

  function calculateChannelEvidence(dimension, channel, questions, responses, activeQuestionIds) {
    const config = getChannelDimensionConfig(dimension);
    if (!config) throw new Error(`No channel-aware configuration for ${dimension}`);
    const [firstLetter, secondLetter] = config.letters;
    const activeSet = activeQuestionIds ? new Set(activeQuestionIds) : null;
    const items = questions.filter((question) => question.dimension === dimension && question.channel === channel && (!activeSet || activeSet.has(question.id)));
    let firstTotal = 0;
    let secondTotal = 0;
    let evidenceCount = 0;
    let nonNeutralCount = 0;

    items.forEach((question) => {
      if (!Object.prototype.hasOwnProperty.call(responses, question.id)) return;
      const normalized = normalizeQuestionResponse(question, responses[question.id], firstLetter);
      if (normalized === null) return;
      evidenceCount += 1;
      if (normalized > 0) {
        firstTotal += normalized;
        nonNeutralCount += 1;
      } else if (normalized < 0) {
        secondTotal += Math.abs(normalized);
        nonNeutralCount += 1;
      }
    });

    const firstSupport = evidenceCount ? firstTotal / evidenceCount : 0;
    const secondSupport = evidenceCount ? secondTotal / evidenceCount : 0;
    const intensity = firstSupport + secondSupport;
    const netDirection = firstSupport - secondSupport;
    const dominance = intensity ? Math.abs(netDirection) / intensity : 0;
    const direction = netDirection > 0 ? firstLetter : (netDirection < 0 ? secondLetter : null);
    const internallyMixed = firstSupport >= config.thresholds.channelMixedMinimumSideSupport && secondSupport >= config.thresholds.channelMixedMinimumSideSupport;
    const meaningful = intensity >= config.thresholds.meaningfulChannelIntensity;

    return Object.freeze({
      dimension,
      channel,
      firstLetter,
      secondLetter,
      firstSupport,
      secondSupport,
      netDirection,
      direction,
      intensity,
      dominance,
      evidenceCount,
      nonNeutralCount,
      internalConsistency: intensity ? dominance : 0,
      internallyMixed,
      meaningful
    });
  }

  function classifyChannelDevelopmentState(dimension, metrics) {
    const config = getChannelDimensionConfig(dimension);
    if (!config) throw new Error(`No channel-aware configuration for ${dimension}`);
    const thresholds = config.thresholds;
    const hasMeaningfulEvidenceBothWays = metrics.firstSupport >= thresholds.mixedMinimumSideSupport && metrics.secondSupport >= thresholds.mixedMinimumSideSupport;
    if (metrics.evidenceIntensity >= thresholds.mixedMinimumIntensity && hasMeaningfulEvidenceBothWays && metrics.dominance <= thresholds.mixedMaximumDominance) {
      return CHANNEL_STATES.MIXED;
    }
    if (metrics.direction && metrics.evidenceIntensity >= thresholds.clearMinimumIntensity && metrics.dominance >= thresholds.clearMinimumDominance && metrics.coverageCount >= thresholds.clearMinimumCoverage && metrics.opposingChannels.length === 0 && metrics.internallyMixedChannels.length === 0) {
      return CHANNEL_STATES.CLEAR;
    }
    if (metrics.direction && metrics.evidenceIntensity >= thresholds.leaningMinimumIntensity && metrics.coverageCount >= thresholds.leaningMinimumCoverage) {
      return CHANNEL_STATES.LEANING;
    }
    return CHANNEL_STATES.LOW_EVIDENCE;
  }

  function calculateChannelAwareDimensionResult(dimension, questions, responses, activeQuestionIds) {
    const config = getChannelDimensionConfig(dimension);
    if (!config) throw new Error(`No channel-aware configuration for ${dimension}`);
    const [firstLetter, secondLetter] = config.letters;
    const channels = Object.freeze(Object.fromEntries(config.channels.map((channel) => [channel, calculateChannelEvidence(dimension, channel, questions, responses, activeQuestionIds)])));
    const channelValues = config.channels.map((channel) => channels[channel]);
    const divisor = config.channels.length;
    const firstSupport = channelValues.reduce((sum, channel) => sum + channel.firstSupport, 0) / divisor;
    const secondSupport = channelValues.reduce((sum, channel) => sum + channel.secondSupport, 0) / divisor;
    const evidenceIntensity = firstSupport + secondSupport;
    const netDirection = firstSupport - secondSupport;
    const dominance = evidenceIntensity ? Math.abs(netDirection) / evidenceIntensity : 0;
    const direction = netDirection > 0 ? firstLetter : (netDirection < 0 ? secondLetter : null);
    const coverageCount = channelValues.filter((channel) => channel.meaningful).length;
    const opposingChannels = direction ? channelValues.filter((channel) => channel.direction && channel.direction !== direction && Math.abs(channel.netDirection) >= config.thresholds.meaningfulOpposingDirection).map((channel) => channel.channel) : [];
    const internallyMixedChannels = channelValues.filter((channel) => channel.internallyMixed).map((channel) => channel.channel);
    const agreeingChannels = direction ? channelValues.filter((channel) => channel.meaningful && channel.direction === direction).length : 0;
    const meaningfulDirectionalChannels = channelValues.filter((channel) => channel.meaningful && channel.direction).length;
    const channelAgreement = meaningfulDirectionalChannels ? agreeingChannels / meaningfulDirectionalChannels : 0;
    const metrics = { direction, firstSupport, secondSupport, evidenceIntensity, dominance, coverageCount, opposingChannels, internallyMixedChannels };
    const developmentState = classifyChannelDevelopmentState(dimension, metrics);
    const confidenceState = developmentState === CHANNEL_STATES.CLEAR ? "clear" : (developmentState === CHANNEL_STATES.LEANING ? "moderate" : "uncertain");

    return Object.freeze({
      dimension,
      preferredLetter: direction,
      opposingLetter: direction === firstLetter ? secondLetter : (direction === secondLetter ? firstLetter : null),
      rawDifference: netDirection,
      normalizedStrength: dominance,
      evidenceCount: channelValues.reduce((sum, channel) => sum + channel.evidenceCount, 0),
      confidenceState,
      developmentState,
      direction,
      evidenceIntensity,
      dominance,
      coverage: coverageCount / divisor,
      coverageCount,
      channelAgreement,
      opposingChannels: Object.freeze([...opposingChannels]),
      internallyMixedChannels: Object.freeze([...internallyMixedChannels]),
      channels,
      evidence: Object.freeze({ [firstLetter]: firstSupport, [secondLetter]: secondSupport }),
      firstSupport,
      secondSupport
    });
  }

  function calculateDimensionResult(dimension, questions, responses, activeQuestionIds) {
    return isChannelAwareDimension(dimension)
      ? calculateChannelAwareDimensionResult(dimension, questions, responses, activeQuestionIds)
      : calculateLegacyDimensionResult(dimension, questions, responses, activeQuestionIds);
  }

  function calculateEIChannelEvidence(channel, questions, responses, activeQuestionIds) {
    const evidence = calculateChannelEvidence("EI", channel, questions, responses, activeQuestionIds);
    return Object.freeze({ ...evidence, eSupport: evidence.firstSupport, iSupport: evidence.secondSupport });
  }

  function calculateEIDimensionResult(questions, responses, activeQuestionIds) {
    const result = calculateChannelAwareDimensionResult("EI", questions, responses, activeQuestionIds);
    return Object.freeze({ ...result, eSupport: result.firstSupport, iSupport: result.secondSupport });
  }

  function classifyEIDevelopmentState(metrics) {
    return classifyChannelDevelopmentState("EI", {
      ...metrics,
      firstSupport: metrics.firstSupport ?? metrics.eSupport,
      secondSupport: metrics.secondSupport ?? metrics.iSupport
    });
  }

  function calculateDimensionResults(questions, responses, activeQuestionIds) {
    return Object.freeze(Object.fromEntries(DIMENSION_ORDER.map((dimension) => [dimension, calculateDimensionResult(dimension, questions, responses, activeQuestionIds)])));
  }

  function initialScanComplete(questions, responses) {
    return getInitialQuestionIds(questions).every((id) => Object.prototype.hasOwnProperty.call(responses, id));
  }

  function channelInitialScanComplete(dimension, questions, responses) {
    return questions.filter((question) => question.dimension === dimension && question.stage === "initial").every((question) => Object.prototype.hasOwnProperty.call(responses, question.id));
  }

  function eiInitialScanComplete(questions, responses) {
    return channelInitialScanComplete("EI", questions, responses);
  }

  function priorityIndex(dimension, channel) {
    const priority = getChannelDimensionConfig(dimension)?.adaptivePriority || [];
    const index = priority.indexOf(channel);
    return index < 0 ? priority.length : index;
  }

  function getAdaptiveIdForChannel(questions, dimension, channel) {
    return questions.find((question) => question.dimension === dimension && question.stage === "adaptive" && question.channel === channel)?.id || null;
  }

  function selectChannelAdaptiveQuestionIds(dimension, questions, responses) {
    const config = getChannelDimensionConfig(dimension);
    if (!config || !channelInitialScanComplete(dimension, questions, responses)) return Object.freeze([]);
    const initialIds = questions.filter((question) => question.dimension === dimension && question.stage === "initial").map((question) => question.id);
    const result = calculateChannelAwareDimensionResult(dimension, questions, responses, initialIds);
    const channels = config.channels.map((channel) => result.channels[channel]);
    let selectedChannels = [];

    if (result.developmentState === CHANNEL_STATES.CLEAR) return Object.freeze([]);

    if (result.developmentState === CHANNEL_STATES.LEANING) {
      const opposing = channels.filter((channel) => result.opposingChannels.includes(channel.channel)).sort((a, b) => Math.abs(b.netDirection) - Math.abs(a.netDirection) || priorityIndex(dimension, a.channel) - priorityIndex(dimension, b.channel));
      if (opposing.length) selectedChannels = [opposing[0].channel];
      else {
        const useful = [...channels].sort((a, b) => Number(b.internallyMixed) - Number(a.internallyMixed) || a.intensity - b.intensity || priorityIndex(dimension, a.channel) - priorityIndex(dimension, b.channel));
        selectedChannels = [useful[0].channel];
      }
    } else if (result.developmentState === CHANNEL_STATES.LOW_EVIDENCE) {
      const weakest = [...channels].sort((a, b) => a.intensity - b.intensity || priorityIndex(dimension, a.channel) - priorityIndex(dimension, b.channel));
      selectedChannels = [weakest[0].channel];
    } else if (result.developmentState === CHANNEL_STATES.MIXED) {
      const chooseRepresentative = (letter) => channels.filter((channel) => channel.direction === letter).sort((a, b) => Math.abs(b.netDirection) - Math.abs(a.netDirection) || priorityIndex(dimension, a.channel) - priorityIndex(dimension, b.channel))[0];
      const firstRepresentative = chooseRepresentative(config.letters[0]);
      const secondRepresentative = chooseRepresentative(config.letters[1]);
      selectedChannels = [firstRepresentative?.channel, secondRepresentative?.channel].filter(Boolean);
      if (selectedChannels.length < 2) {
        [...channels].filter((channel) => channel.meaningful).sort((a, b) => priorityIndex(dimension, a.channel) - priorityIndex(dimension, b.channel)).forEach((channel) => {
          if (selectedChannels.length < 2 && !selectedChannels.includes(channel.channel)) selectedChannels.push(channel.channel);
        });
      }
    }

    return Object.freeze(selectedChannels.map((channel) => getAdaptiveIdForChannel(questions, dimension, channel)).filter(Boolean).slice(0, 2));
  }

  function selectEIAdaptiveQuestionIds(questions, responses) {
    return selectChannelAdaptiveQuestionIds("EI", questions, responses);
  }

  function buildAdaptiveQuestionIds(questions, responses, options = {}) {
    if (!initialScanComplete(questions, responses)) return Object.freeze([]);
    const hardCap = Number(options.hardCap) || DEFAULT_HARD_CAP;
    const initialIds = getInitialQuestionIds(questions);
    const initialResults = calculateDimensionResults(questions, responses, initialIds);
    const availableSlots = Math.max(0, hardCap - initialIds.length);
    const followUps = [];

    DIMENSION_ORDER.forEach((dimension) => {
      if (isChannelAwareDimension(dimension)) {
        selectChannelAdaptiveQuestionIds(dimension, questions, responses).forEach((id) => {
          if (followUps.length < availableSlots) followUps.push(id);
        });
        return;
      }
      if (initialResults[dimension].confidenceState !== "uncertain") return;
      getFollowUpQuestionIds(questions, dimension).forEach((id) => {
        if (followUps.length < availableSlots) followUps.push(id);
      });
    });
    return Object.freeze(followUps.slice(0, availableSlots));
  }

  function getActiveQuestionIds(questions, responses, options = {}) {
    return Object.freeze([...getInitialQuestionIds(questions), ...buildAdaptiveQuestionIds(questions, responses, options)]);
  }

  function getDimensionResolution(dimension, result) {
    if (isChannelAwareDimension(dimension)) {
      const unresolved = result.developmentState === CHANNEL_STATES.MIXED || result.developmentState === CHANNEL_STATES.LOW_EVIDENCE || !result.preferredLetter;
      return Object.freeze({ dimension, unresolved, leaning: result.developmentState === CHANNEL_STATES.LEANING, preferredLetter: result.preferredLetter, letters: unresolved ? DIMENSION_LETTERS[dimension] : [result.preferredLetter] });
    }
    const unresolved = result.confidenceState === "uncertain" || !result.preferredLetter;
    return Object.freeze({ dimension, unresolved, leaning: false, preferredLetter: result.preferredLetter, letters: unresolved ? DIMENSION_LETTERS[dimension] : [result.preferredLetter] });
  }

  function expandCandidates(resolutions) {
    let candidates = [""];
    resolutions.forEach((resolution) => {
      candidates = candidates.flatMap((prefix) => resolution.letters.map((letter) => `${prefix}${letter}`));
    });
    return candidates;
  }

  function frozenPlan(properties) {
    return Object.freeze({
      ...properties,
      candidates: Object.freeze(properties.candidates || []),
      alternatives: Object.freeze(properties.alternatives || []),
      alternativeDetails: Object.freeze(properties.alternativeDetails || []),
      unresolvedDimensions: Object.freeze(properties.unresolvedDimensions || []),
      reviewableDimensions: Object.freeze(properties.reviewableDimensions || [])
    });
  }

  function generateCandidatePlan(results) {
    const resolutions = DIMENSION_ORDER.map((dimension) => getDimensionResolution(dimension, results[dimension]));
    const unresolvedDimensions = resolutions.filter((resolution) => resolution.unresolved).map((resolution) => resolution.dimension);
    const reviewableDimensions = resolutions.filter((resolution) => resolution.leaning).map((resolution) => resolution.dimension);

    if (unresolvedDimensions.length >= 3) {
      return frozenPlan({ resultMode: RESULT_MODES.PATTERN_ONLY, candidates: [], primaryCandidate: null, alternatives: [], alternativeDetails: [], unresolvedDimensions, reviewableDimensions });
    }

    const baseCandidates = expandCandidates(resolutions);
    if (unresolvedDimensions.length === 2) {
      return frozenPlan({ resultMode: RESULT_MODES.SET, candidates: baseCandidates.slice(0, 4), primaryCandidate: null, alternatives: [], alternativeDetails: [], unresolvedDimensions, reviewableDimensions });
    }
    if (unresolvedDimensions.length === 1) {
      return frozenPlan({ resultMode: RESULT_MODES.PAIR, candidates: baseCandidates.slice(0, 2), primaryCandidate: null, alternatives: [], alternativeDetails: [], unresolvedDimensions, reviewableDimensions });
    }

    const primaryCandidate = baseCandidates[0];
    const alternativeDetails = reviewableDimensions.map((dimension) => {
      const index = DIMENSION_ORDER.indexOf(dimension);
      const current = primaryCandidate[index];
      const replacement = DIMENSION_LETTERS[dimension].find((letter) => letter !== current);
      const code = `${primaryCandidate.slice(0, index)}${replacement}${primaryCandidate.slice(index + 1)}`;
      return Object.freeze({ code, dimension });
    });
    const alternatives = alternativeDetails.map((alternative) => alternative.code);
    const resultMode = alternatives.length ? RESULT_MODES.PRIMARY_WITH_ALTERNATIVES : RESULT_MODES.SINGLE;
    return frozenPlan({ resultMode, candidates: [primaryCandidate, ...alternatives], primaryCandidate, alternatives, alternativeDetails, unresolvedDimensions: [], reviewableDimensions });
  }

  function generateCandidateTypes(results) {
    return generateCandidatePlan(results).candidates;
  }

  function buildAssessment(questions, responses, options = {}) {
    const activeQuestionIds = getActiveQuestionIds(questions, responses, options);
    const results = calculateDimensionResults(questions, responses, activeQuestionIds);
    const candidatePlan = generateCandidatePlan(results);
    return Object.freeze({
      activeQuestionIds,
      results,
      candidates: candidatePlan.candidates,
      primaryCandidate: candidatePlan.primaryCandidate,
      alternatives: candidatePlan.alternatives,
      alternativeDetails: candidatePlan.alternativeDetails,
      resultMode: candidatePlan.resultMode,
      reviewableDimensions: candidatePlan.reviewableDimensions,
      uncertainDimensions: candidatePlan.unresolvedDimensions,
      isSingleCandidate: candidatePlan.resultMode === RESULT_MODES.SINGLE
    });
  }

  window.MBTITypingEngine = Object.freeze({
    DIMENSION_ORDER,
    DIMENSION_LETTERS,
    CHANNEL_STATES,
    CHANNEL_DIMENSION_CONFIG,
    EI_CHANNEL_ORDER,
    EI_ADAPTIVE_PRIORITY,
    EI_STATES,
    RESULT_MODES,
    DEVELOPMENT_THRESHOLDS,
    CONFIDENCE_THRESHOLDS,
    DEFAULT_HARD_CAP,
    clampResponse,
    getChannelDimensionConfig,
    isChannelAwareDimension,
    normalizeQuestionResponse,
    getQuestionMap,
    getInitialQuestionIds,
    getFollowUpQuestionIds,
    getChannelAdaptiveQuestionIds,
    getEIAdaptiveQuestionIds,
    calculateDimensionResult,
    calculateLegacyDimensionResult,
    calculateChannelEvidence,
    calculateChannelAwareDimensionResult,
    classifyChannelDevelopmentState,
    calculateEIChannelEvidence,
    calculateEIDimensionResult,
    classifyEIDevelopmentState,
    calculateDimensionResults,
    initialScanComplete,
    channelInitialScanComplete,
    eiInitialScanComplete,
    selectChannelAdaptiveQuestionIds,
    selectEIAdaptiveQuestionIds,
    buildAdaptiveQuestionIds,
    getActiveQuestionIds,
    getDimensionResolution,
    generateCandidatePlan,
    generateCandidateTypes,
    buildAssessment
  });
})();
