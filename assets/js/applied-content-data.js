(function() {
  "use strict";

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  }

  const dimension = (lens, firstLetter, secondLetter, translationPrefix) => ({ lens, firstLetter, secondLetter, translationPrefix });

  const data = {
    meta: {
      version: "applied-content-v1"
    },
    domainOrder: ["communication", "learning", "work", "growth"],
    dimensionOrder: ["EI", "SN", "TF", "JP"],
    domains: {
      communication: {
        icon: "bi-chat-square-text",
        dimensions: {
          EI: dimension("processingResponse", "E", "I", "applied.communication.ei"),
          SN: dimension("informationExplanation", "S", "N", "applied.communication.sn"),
          TF: dimension("decisionLanguage", "T", "F", "applied.communication.tf"),
          JP: dimension("closureConversation", "J", "P", "applied.communication.jp")
        }
      },
      learning: {
        icon: "bi-journal-bookmark",
        dimensions: {
          EI: dimension("processingFeedback", "E", "I", "applied.learning.ei"),
          SN: dimension("buildingUnderstanding", "S", "N", "applied.learning.sn"),
          TF: dimension("meaningCoherence", "T", "F", "applied.learning.tf"),
          JP: dimension("structureExploration", "J", "P", "applied.learning.jp")
        }
      },
      work: {
        icon: "bi-briefcase",
        dimensions: {
          EI: dimension("collaborationFocus", "E", "I", "applied.work.ei"),
          SN: dimension("problemFraming", "S", "N", "applied.work.sn"),
          TF: dimension("decisionCriteria", "T", "F", "applied.work.tf"),
          JP: dimension("structureAdaptability", "J", "P", "applied.work.jp")
        }
      },
      growth: {
        icon: "bi-compass",
        dimensions: {
          EI: dimension("interactionReflection", "E", "I", "applied.growth.ei"),
          SN: dimension("groundingPossibility", "S", "N", "applied.growth.sn"),
          TF: dimension("criteriaContext", "T", "F", "applied.growth.tf"),
          JP: dimension("closureFlexibility", "J", "P", "applied.growth.jp")
        }
      }
    }
  };

  window.MBTICompassAppliedContentData = deepFreeze(data);
})();
