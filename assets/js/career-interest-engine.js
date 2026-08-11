(function() {
  "use strict";

  const data = window.MBTICompassCareerInterestData;

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.getOwnPropertyNames(value).forEach((key) => deepFreeze(value[key]));
    return Object.freeze(value);
  }

  function isPlainObject(value) {
    return Boolean(value) && Object.prototype.toString.call(value) === "[object Object]";
  }

  function unavailableResult() {
    return deepFreeze({
      resultReady: false,
      domains: null,
      maxTotal: null,
      topDomains: [],
      positiveDomains: [],
      allNeutral: false,
      allDomainTotalsEqual: false
    });
  }

  function evaluate(responses) {
    if (!data || !isPlainObject(responses)) return unavailableResult();
    const knownIds = new Set(data.questions.map((question) => question.id));
    const keys = Object.keys(responses);
    const valid = keys.length === data.meta.itemCount && keys.every((id) => {
      return knownIds.has(id) && Number.isInteger(responses[id]) && responses[id] >= data.meta.responseMin && responses[id] <= data.meta.responseMax;
    });
    if (!valid) return unavailableResult();

    const domains = {};
    data.domainOrder.forEach((domain) => {
      const values = data.questions.filter((question) => question.domain === domain).map((question) => responses[question.id]);
      const total = values.reduce((sum, value) => sum + value, 0);
      domains[domain] = {
        total,
        midpointRelation: total > 15 ? "ABOVE_MIDPOINT" : (total < 15 ? "BELOW_MIDPOINT" : "AT_MIDPOINT"),
        responseMix: {
          positive: values.filter((value) => value >= 4).length,
          neutral: values.filter((value) => value === 3).length,
          negative: values.filter((value) => value <= 2).length
        }
      };
    });

    const totals = data.domainOrder.map((domain) => domains[domain].total);
    const maxTotal = Math.max(...totals);
    return deepFreeze({
      resultReady: true,
      domains,
      maxTotal,
      topDomains: data.domainOrder.filter((domain) => domains[domain].total === maxTotal),
      positiveDomains: data.domainOrder.filter((domain) => domains[domain].total > 15),
      allNeutral: data.questions.every((question) => responses[question.id] === 3),
      allDomainTotalsEqual: new Set(totals).size === 1
    });
  }

  window.MBTICompassCareerInterestEngine = Object.freeze({ evaluate });
})();
