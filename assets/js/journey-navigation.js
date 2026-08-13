(function() {
  "use strict";

  const i18n = window.MBTICompassI18n;
  if (!i18n) return;

  const STAGES = Object.freeze([
    Object.freeze({ key: "discover", href: () => "typing.html" }),
    Object.freeze({ key: "review", href: () => "typing.html#best-fit-review", requiresJourneyContext: true }),
    Object.freeze({ key: "preferences", href: () => "journey.html#preferences", requiresJourneyContext: true }),
    Object.freeze({ key: "dynamics", href: (selectedType) => selectedType ? `dynamics.html?type=${encodeURIComponent(selectedType)}` : "dynamics.html" }),
    Object.freeze({ key: "apply", href: () => "apply.html" }),
    Object.freeze({ key: "compare", href: () => "reflect.html" })
  ]);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function buildStepper(options) {
    const currentStage = options?.currentStage;
    const hasAssessment = Boolean(options?.hasCurrentAssessmentEvidence ?? options?.hasAssessment);
    const hasReviewedBestFit = Boolean(options?.hasReviewedBestFit);
    const hasJourneyContext = hasAssessment || hasReviewedBestFit;
    const reviewStatus = options?.reviewStatus || "not-reviewed";
    const selectedType = options?.selectedType || null;
    const list = element("ol", options?.className || "journey-stepper");
    list.setAttribute("aria-label", i18n.t("journey.steps.navigationLabel"));

    STAGES.forEach((stage, index) => {
      const isCurrent = stage.key === currentStage;
      const isAvailable = !stage.requiresJourneyContext || hasJourneyContext;
      const isCompleted = !isCurrent && (
        (stage.key === "discover" && hasAssessment) ||
        (stage.key === "review" && hasJourneyContext && ["selected", "deferred"].includes(reviewStatus))
      );
      const status = isCurrent ? "current" : (isCompleted ? "completed" : (isAvailable ? "available" : "unavailable"));
      const item = element("li", `journey-stepper-item journey-step-${status}`);
      if (isCurrent) item.setAttribute("aria-current", "step");
      if (!isAvailable) item.setAttribute("aria-disabled", "true");

      const number = element("span", "journey-stepper-number", String(index + 1).padStart(2, "0"));
      number.setAttribute("aria-hidden", "true");
      const copy = element("span", "journey-stepper-copy");
      const title = i18n.t(`journey.steps.${stage.key}.title`);
      copy.append(
        element("strong", "", title),
        element("span", "", i18n.t(`journey.steps.${stage.key}.description`)),
        element("small", "journey-stepper-status", i18n.t(`journey.steps.status.${status}`))
      );

      if (isAvailable && !isCurrent) {
        const link = element("a", "journey-stepper-link");
        link.href = stage.href(selectedType);
        link.setAttribute("aria-label", `${title} — ${i18n.t(`journey.steps.status.${status}`)}`);
        link.append(number, copy);
        item.append(link);
      } else {
        const content = element("span", "journey-stepper-static");
        content.append(number, copy);
        item.append(content);
      }
      list.append(item);
    });

    return list;
  }

  window.MBTICompassJourneyNavigation = Object.freeze({ buildStepper });
})();
