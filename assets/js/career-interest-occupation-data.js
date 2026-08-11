(function() {
  "use strict";

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.getOwnPropertyNames(value).forEach((key) => deepFreeze(value[key]));
    return Object.freeze(value);
  }

  const profiles = {
    "software-developer": { onetSocCode: "15-1252.00", oi: { R: 3.61, I: 6.05, A: 2.37, S: 1.81, E: 1.87, C: 5.62 }, ih: ["I", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "computer-systems-analyst": { onetSocCode: "15-1211.00", oi: { R: 3.27, I: 6.39, A: 1.98, S: 1.91, E: 2.23, C: 5.93 }, ih: ["I", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "information-security-analyst": { onetSocCode: "15-1212.00", oi: { R: 3.56, I: 5.4, A: 1.34, S: 2.11, E: 2.85, C: 6.08 }, ih: ["C", "I"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "civil-engineer": { onetSocCode: "17-2051.00", oi: { R: 6.43, I: 5.15, A: 2.21, S: 1.69, E: 2.66, C: 4.61 }, ih: ["R", "I", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "electrical-engineer": { onetSocCode: "17-2071.00", oi: { R: 6.02, I: 5.45, A: 2.12, S: 1.72, E: 2.44, C: 4.43 }, ih: ["R", "I", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "industrial-engineer": { onetSocCode: "17-2112.00", oi: { R: 4.96, I: 4.99, A: 1.58, S: 1.37, E: 3.29, C: 5.35 }, ih: ["C", "I", "R"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "data-scientist": { onetSocCode: "15-2051.00", oi: { R: 2.17, I: 6.98, A: 2.61, S: 1.66, E: 1.71, C: 5.39 }, ih: ["I", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "environmental-scientist": { onetSocCode: "19-2041.00", oi: { R: 4.76, I: 7, A: 1.87, S: 2.75, E: 2.56, C: 4.32 }, ih: ["I", "R", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "biologist": { onetSocCode: "19-1029.04", oi: { R: 4.11, I: 7, A: 2.4, S: 2.62, E: 2.76, C: 4.45 }, ih: ["I", "C", "R"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "registered-nurse": { onetSocCode: "29-1141.00", oi: { R: 3.46, I: 4.71, A: 1.34, S: 5.57, E: 2.38, C: 4.75 }, ih: ["S", "C", "I"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "physical-therapist": { onetSocCode: "29-1123.00", oi: { R: 4.33, I: 4.87, A: 2.17, S: 5.91, E: 2.49, C: 3.07 }, ih: ["S", "I", "R"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "medical-records-specialist": { onetSocCode: "29-2072.00", oi: { R: 2.86, I: 4.33, A: 1, S: 3.41, E: 1.88, C: 6.95 }, ih: ["C", "I"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "project-management-specialist": { onetSocCode: "13-1082.00", oi: { R: 1.48, I: 2.75, A: 1.57, S: 3.32, E: 6.3, C: 5.55 }, ih: ["E", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "human-resources-specialist": { onetSocCode: "13-1071.00", oi: { R: 1.03, I: 2.52, A: 1.35, S: 3.78, E: 5.67, C: 5.52 }, ih: ["E", "C", "S"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "management-analyst": { onetSocCode: "13-1111.00", oi: { R: 1.37, I: 5.44, A: 1.63, S: 2.82, E: 4.81, C: 6.05 }, ih: ["C", "I", "E"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "market-research-analyst": { onetSocCode: "13-1161.00", oi: { R: 1.08, I: 4.6, A: 2.56, S: 2.47, E: 5.52, C: 4.62 }, ih: ["E", "C", "I"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "accountant-auditor": { onetSocCode: "13-2011.00", oi: { R: 1.14, I: 3.57, A: 1.08, S: 2.13, E: 3.87, C: 7 }, ih: ["C", "E", "I"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "financial-analyst": { onetSocCode: "13-2051.00", oi: { R: 1, I: 5.06, A: 1.78, S: 2.25, E: 5.09, C: 5.54 }, ih: ["C", "E", "I"], sourceDate: "11/2023", domainSource: "Machine Learning" },
    "elementary-school-teacher": { onetSocCode: "25-2021.00", oi: { R: 2.64, I: 3.35, A: 3.87, S: 7, E: 2.57, C: 3.78 }, ih: ["S"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "instructional-coordinator": { onetSocCode: "25-9031.00", oi: { R: 1.62, I: 4.04, A: 3.56, S: 6.16, E: 4.26, C: 3.98 }, ih: ["S", "E", "I"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "graphic-designer": { onetSocCode: "27-1024.00", oi: { R: 3.38, I: 2.86, A: 7, S: 2.16, E: 3.43, C: 3.92 }, ih: ["A", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "digital-interface-designer": { onetSocCode: "15-1255.00", oi: { R: 2.59, I: 4.88, A: 4.48, S: 2.2, E: 3.13, C: 4.4 }, ih: ["I", "A", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "editor": { onetSocCode: "27-3041.00", oi: { R: 1.03, I: 2.9, A: 5.39, S: 2.56, E: 4.13, C: 4.68 }, ih: ["A", "C", "E"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "public-relations-specialist": { onetSocCode: "27-3031.00", oi: { R: 1, I: 2.72, A: 4.68, S: 3.94, E: 5.82, C: 3.45 }, ih: ["E", "A", "S"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "lawyer": { onetSocCode: "23-1011.00", oi: { R: 1.12, I: 4.38, A: 2.4, S: 3.48, E: 5.51, C: 4.59 }, ih: ["E", "C", "I"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "urban-regional-planner": { onetSocCode: "19-3051.00", oi: { R: 3.22, I: 5.31, A: 3.06, S: 3.03, E: 4.46, C: 3.96 }, ih: ["I", "E", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "child-family-school-social-worker": { onetSocCode: "21-1021.00", oi: { R: 1.7, I: 3.32, A: 2.9, S: 6.85, E: 2.94, C: 3.57 }, ih: ["S"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "social-community-service-manager": { onetSocCode: "11-9151.00", oi: { R: 1, I: 2.17, A: 2.43, S: 5.43, E: 6.97, C: 4.21 }, ih: ["E", "S", "C"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "logistician": { onetSocCode: "13-1081.00", oi: { R: 2.35, I: 3.81, A: 1.1, S: 2.33, E: 5.02, C: 5.44 }, ih: ["C", "E", "I"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" },
    "industrial-production-manager": { onetSocCode: "11-3051.00", oi: { R: 4, I: 2.92, A: 1.4, S: 1.85, E: 6.03, C: 5.21 }, ih: ["E", "C", "R"], sourceDate: "02/2026", domainSource: "Machine Learning/Expert" }
  };

  window.MBTICompassCareerInterestOccupationData = deepFreeze({
    meta: {
      version: "career-interest-occupation-v1",
      onetVersion: "30.3",
      source: "Career Interest Types",
      license: "CC BY 4.0",
      profileScale: { id: "OI", range: [1, 7] },
      highPointScale: { id: "IH", sourceProvided: true },
      careerCount: 30,
      personalizedRankingUsed: false,
      directUserScoreComparisonUsed: false
    },
    domainOrder: ["R", "I", "A", "S", "E", "C"],
    profiles
  });
})();
