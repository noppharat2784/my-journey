(function() {
  "use strict";

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  }

  const data = {
    meta: {
      version: "type-dynamics-v1",
      tertiaryOrientation: "variable",
      sourceConvention: "myers-briggs-foundation"
    },
    processes: {
      Se: { code: "Se", process: "S", family: "sensing", attitude: "e", orientation: "extraverted" },
      Si: { code: "Si", process: "S", family: "sensing", attitude: "i", orientation: "introverted" },
      Ne: { code: "Ne", process: "N", family: "intuition", attitude: "e", orientation: "extraverted" },
      Ni: { code: "Ni", process: "N", family: "intuition", attitude: "i", orientation: "introverted" },
      Te: { code: "Te", process: "T", family: "thinking", attitude: "e", orientation: "extraverted" },
      Ti: { code: "Ti", process: "T", family: "thinking", attitude: "i", orientation: "introverted" },
      Fe: { code: "Fe", process: "F", family: "feeling", attitude: "e", orientation: "extraverted" },
      Fi: { code: "Fi", process: "F", family: "feeling", attitude: "i", orientation: "introverted" }
    },
    types: {
      ISTJ: { dominant: { process: "S", attitude: "i", code: "Si" }, auxiliary: { process: "T", attitude: "e", code: "Te" }, tertiary: { process: "F", attitude: "variable", possibleCodes: ["Fe", "Fi"] }, inferior: { process: "N", attitude: "e", code: "Ne" } },
      ISFJ: { dominant: { process: "S", attitude: "i", code: "Si" }, auxiliary: { process: "F", attitude: "e", code: "Fe" }, tertiary: { process: "T", attitude: "variable", possibleCodes: ["Te", "Ti"] }, inferior: { process: "N", attitude: "e", code: "Ne" } },
      INFJ: { dominant: { process: "N", attitude: "i", code: "Ni" }, auxiliary: { process: "F", attitude: "e", code: "Fe" }, tertiary: { process: "T", attitude: "variable", possibleCodes: ["Te", "Ti"] }, inferior: { process: "S", attitude: "e", code: "Se" } },
      INTJ: { dominant: { process: "N", attitude: "i", code: "Ni" }, auxiliary: { process: "T", attitude: "e", code: "Te" }, tertiary: { process: "F", attitude: "variable", possibleCodes: ["Fe", "Fi"] }, inferior: { process: "S", attitude: "e", code: "Se" } },
      ISTP: { dominant: { process: "T", attitude: "i", code: "Ti" }, auxiliary: { process: "S", attitude: "e", code: "Se" }, tertiary: { process: "N", attitude: "variable", possibleCodes: ["Ne", "Ni"] }, inferior: { process: "F", attitude: "e", code: "Fe" } },
      ISFP: { dominant: { process: "F", attitude: "i", code: "Fi" }, auxiliary: { process: "S", attitude: "e", code: "Se" }, tertiary: { process: "N", attitude: "variable", possibleCodes: ["Ne", "Ni"] }, inferior: { process: "T", attitude: "e", code: "Te" } },
      INFP: { dominant: { process: "F", attitude: "i", code: "Fi" }, auxiliary: { process: "N", attitude: "e", code: "Ne" }, tertiary: { process: "S", attitude: "variable", possibleCodes: ["Se", "Si"] }, inferior: { process: "T", attitude: "e", code: "Te" } },
      INTP: { dominant: { process: "T", attitude: "i", code: "Ti" }, auxiliary: { process: "N", attitude: "e", code: "Ne" }, tertiary: { process: "S", attitude: "variable", possibleCodes: ["Se", "Si"] }, inferior: { process: "F", attitude: "e", code: "Fe" } },
      ESTP: { dominant: { process: "S", attitude: "e", code: "Se" }, auxiliary: { process: "T", attitude: "i", code: "Ti" }, tertiary: { process: "F", attitude: "variable", possibleCodes: ["Fe", "Fi"] }, inferior: { process: "N", attitude: "i", code: "Ni" } },
      ESFP: { dominant: { process: "S", attitude: "e", code: "Se" }, auxiliary: { process: "F", attitude: "i", code: "Fi" }, tertiary: { process: "T", attitude: "variable", possibleCodes: ["Te", "Ti"] }, inferior: { process: "N", attitude: "i", code: "Ni" } },
      ENFP: { dominant: { process: "N", attitude: "e", code: "Ne" }, auxiliary: { process: "F", attitude: "i", code: "Fi" }, tertiary: { process: "T", attitude: "variable", possibleCodes: ["Te", "Ti"] }, inferior: { process: "S", attitude: "i", code: "Si" } },
      ENTP: { dominant: { process: "N", attitude: "e", code: "Ne" }, auxiliary: { process: "T", attitude: "i", code: "Ti" }, tertiary: { process: "F", attitude: "variable", possibleCodes: ["Fe", "Fi"] }, inferior: { process: "S", attitude: "i", code: "Si" } },
      ESTJ: { dominant: { process: "T", attitude: "e", code: "Te" }, auxiliary: { process: "S", attitude: "i", code: "Si" }, tertiary: { process: "N", attitude: "variable", possibleCodes: ["Ne", "Ni"] }, inferior: { process: "F", attitude: "i", code: "Fi" } },
      ESFJ: { dominant: { process: "F", attitude: "e", code: "Fe" }, auxiliary: { process: "S", attitude: "i", code: "Si" }, tertiary: { process: "N", attitude: "variable", possibleCodes: ["Ne", "Ni"] }, inferior: { process: "T", attitude: "i", code: "Ti" } },
      ENFJ: { dominant: { process: "F", attitude: "e", code: "Fe" }, auxiliary: { process: "N", attitude: "i", code: "Ni" }, tertiary: { process: "S", attitude: "variable", possibleCodes: ["Se", "Si"] }, inferior: { process: "T", attitude: "i", code: "Ti" } },
      ENTJ: { dominant: { process: "T", attitude: "e", code: "Te" }, auxiliary: { process: "N", attitude: "i", code: "Ni" }, tertiary: { process: "S", attitude: "variable", possibleCodes: ["Se", "Si"] }, inferior: { process: "F", attitude: "i", code: "Fi" } }
    }
  };

  window.MBTICompassTypeDynamicsData = deepFreeze(data);
})();
