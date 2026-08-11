(function() {
  "use strict";

  const i18n = window.MBTICompassI18n;
  const dynamicsData = window.MBTICompassTypeDynamicsData;
  const contextApi = window.MBTICompassJourneyContext;
  const telemetry = window.MBTICompassTelemetry;
  const heroRoot = document.querySelector("[data-dynamics-hero]");
  const contentRoot = document.querySelector("[data-dynamics-root]");
  if (!i18n || !dynamicsData || !contextApi || !heroRoot || !contentRoot || typeof mbtiTypes === "undefined") return;

  const MODES = Object.freeze({ GENERIC: "generic", REFERENCE: "reference", PERSONALIZED: "personalized" });
  const PROCESS_ORDER = Object.freeze(["Se", "Si", "Ne", "Ni", "Te", "Ti", "Fe", "Fi"]);
  const ROLE_ORDER = Object.freeze(["dominant", "auxiliary", "tertiary", "inferior"]);
  const viewedProcesses = new Set();
  const params = new URLSearchParams(window.location.search);
  const queryType = (params.get("type") || "").trim().toUpperCase();
  const validQueryType = dynamicsData.types[queryType] ? queryType : null;
  const journeyContext = contextApi.load();
  const reviewedType = journeyContext?.bestFitReview.status === "selected" && dynamicsData.types[journeyContext.bestFitReview.selectedType]
    ? journeyContext.bestFitReview.selectedType
    : null;
  const mode = validQueryType ? MODES.REFERENCE : (reviewedType ? MODES.PERSONALIZED : MODES.GENERIC);
  const displayType = validQueryType || reviewedType || null;

  function t(key, variables) {
    return i18n.t(key, variables);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function section(className, titleKey, id) {
    const node = element("section", `dynamics-section ${className}`);
    const heading = element("h2", "", t(titleKey));
    if (id) {
      heading.id = id;
      node.setAttribute("aria-labelledby", id);
    }
    node.append(heading);
    return node;
  }

  function processName(code) {
    return t(`dynamics.process.${code.toLowerCase()}.name`);
  }

  function processLetterName(letter) {
    return t(`dynamics.processLetter.${letter.toLowerCase()}`);
  }

  function renderHero() {
    const panel = element("div", "dynamics-hero-panel");
    panel.append(element("span", "section-kicker", t("dynamics.hero.kicker")));
    let titleKey = "dynamics.hero.generic.title";
    let descriptionKey = "dynamics.hero.generic.description";
    if (mode === MODES.PERSONALIZED) {
      titleKey = "dynamics.hero.personalized.title";
      descriptionKey = "dynamics.hero.personalized.description";
    } else if (mode === MODES.REFERENCE) {
      titleKey = "dynamics.hero.reference.title";
      descriptionKey = "dynamics.hero.reference.description";
    }
    const heading = element("h1", "", t(titleKey, { type: displayType || "" }));
    heading.id = "dynamics-page-title";
    panel.append(heading, element("p", "dynamics-hero-copy", t(descriptionKey, { type: displayType || "" })));
    heroRoot.replaceChildren(panel);
  }

  function buildStepper() {
    const node = section("dynamics-stepper-section", "dynamics.steps.title", "dynamics-steps-title");
    const list = element("ol", "journey-stepper dynamics-stepper");
    const priorStatus = journeyContext ? "reviewed" : "explore";
    const reviewStatus = reviewedType ? "reviewed" : (journeyContext ? "available" : "explore");
    const steps = [
      ["discover", priorStatus],
      ["review", reviewStatus],
      ["preferences", journeyContext ? "available" : "explore"],
      ["dynamics", "current"],
      ["apply", "next"],
      ["compare", "available"]
    ];
    steps.forEach(([key, status], index) => {
      const item = element("li", `journey-stepper-item journey-step-${status}`);
      const number = element("span", "journey-stepper-number", String(index + 1).padStart(2, "0"));
      number.setAttribute("aria-hidden", "true");
      const copy = element("div", "journey-stepper-copy");
      copy.append(
        element("strong", "", t(`dynamics.steps.${key}.title`)),
        element("span", "", t(`dynamics.steps.${key}.description`)),
        element("small", "journey-stepper-status", t(`dynamics.steps.status.${status}`))
      );
      item.append(number, copy);
      list.append(item);
    });
    node.append(list);
    return node;
  }

  function buildWholeType() {
    const node = section("dynamics-whole-type", "dynamics.intro.title", "dynamics-intro-title");
    node.append(element("p", "dynamics-section-intro", t("dynamics.intro.text")));
    const grid = element("div", "dynamics-preference-explainer");
    [
      ["ei", "E / I"],
      ["sn", "S / N"],
      ["tf", "T / F"],
      ["jp", "J / P"]
    ].forEach(([key, code]) => {
      const card = element("article", "dynamics-preference-card");
      card.append(
        element("span", "dynamics-preference-code", code),
        element("h3", "", t(`dynamics.intro.preference.${key}.label`)),
        element("p", "", t(`dynamics.intro.preference.${key}.description`))
      );
      grid.append(card);
    });
    const bridge = element("div", "dynamics-whole-type-bridge");
    bridge.append(element("i", "bi bi-arrow-down", ""), element("strong", "", t("dynamics.intro.wholeType")));
    bridge.querySelector("i").setAttribute("aria-hidden", "true");
    node.append(grid, bridge);
    return node;
  }

  function buildRoleEducation() {
    const node = section("dynamics-order-education", "dynamics.order.title", "dynamics-order-title");
    node.append(element("p", "dynamics-section-intro", t("dynamics.order.intro")));
    const grid = element("div", "dynamics-role-grid");
    ROLE_ORDER.forEach((role, index) => {
      const card = element("article", "dynamics-role-card");
      card.append(
        element("span", "dynamics-role-index", String(index + 1).padStart(2, "0")),
        element("h3", "", t(`dynamics.role.${role}.label`)),
        element("p", "", t(`dynamics.role.${role}.description`)),
        element("p", "dynamics-role-guard", t(`dynamics.role.${role}.guard`))
      );
      grid.append(card);
    });
    node.append(grid);
    return node;
  }

  function buildTypePatternCard(role, roleData) {
    const isVariable = role === "tertiary";
    const card = element(isVariable ? "article" : "details", `dynamics-pattern-card dynamics-pattern-${role}`);
    const content = isVariable ? card : element("summary", "dynamics-pattern-summary");
    content.append(element("span", "dynamics-pattern-role", t(`dynamics.role.${role}.label`)));
    if (role === "tertiary") {
      content.append(
        element("h3", "dynamics-pattern-code dynamics-pattern-variable", processLetterName(roleData.process)),
        element("strong", "dynamics-pattern-name", t("dynamics.type.possible", {
          first: roleData.possibleCodes[0],
          second: roleData.possibleCodes[1]
        }))
      );
    } else {
      content.append(
        element("strong", "dynamics-pattern-code", roleData.code),
        element("span", "dynamics-pattern-name", processName(roleData.code)),
        element("span", "dynamics-expand-label", t("dynamics.library.expand"))
      );
    }
    const placement = element("p", "dynamics-pattern-context", t("dynamics.type.placement", {
      type: displayType,
      process: role === "tertiary" ? processLetterName(roleData.process) : roleData.code,
      role: t(`dynamics.role.${role}.short`)
    }));
    if (!isVariable) {
      const process = dynamicsData.processes[roleData.code];
      const body = element("div", "dynamics-pattern-body");
      body.append(
        placement,
        element("h4", "", t("dynamics.library.focus")),
        element("p", "", t(`dynamics.process.${roleData.code.toLowerCase()}.focus`)),
        element("h4", "", t("dynamics.library.reflection")),
        element("p", "", t(`dynamics.process.${roleData.code.toLowerCase()}.reflection`))
      );
      card.append(content, body);
      card.addEventListener("toggle", () => {
        if (card.open) trackProcess(process, "type-pattern");
      });
    } else {
      card.append(placement);
    }
    return card;
  }

  function buildTypePattern() {
    if (!displayType) return null;
    const node = section("dynamics-type-pattern", "dynamics.type.title", "dynamics-type-title");
    const identity = element("header", "dynamics-type-identity");
    identity.append(
      element("span", "section-kicker", t("dynamics.type.kicker")),
      element("strong", "dynamics-type-code", displayType),
      element("span", "dynamics-type-name", i18n.localize(mbtiTypes[displayType].title))
    );
    const grid = element("div", "dynamics-pattern-grid");
    const pattern = dynamicsData.types[displayType];
    ROLE_ORDER.forEach((role) => grid.append(buildTypePatternCard(role, pattern[role])));
    node.append(identity, grid, element("p", "dynamics-measurement-note", t("dynamics.type.measurementGuard")));
    return node;
  }

  function buildOrientation() {
    const node = section("dynamics-orientation", "dynamics.orientation.title", "dynamics-orientation-title");
    node.append(element("p", "dynamics-section-intro", t("dynamics.orientation.text")));
    const examples = element("div", "dynamics-orientation-examples");
    ["Ne", "Ni"].forEach((code) => {
      const card = element("article", "dynamics-orientation-card");
      card.append(
        element("h3", "", code),
        element("p", "", t("dynamics.orientation.process", { letter: code[0], name: processLetterName(code[0]) })),
        element("p", "", t(`dynamics.orientation.${code[1]}`))
      );
      examples.append(card);
    });
    node.append(examples);
    return node;
  }

  function trackProcess(process, context) {
    const guardKey = `${context}:${process.code}`;
    if (viewedProcesses.has(guardKey)) return;
    viewedProcesses.add(guardKey);
    telemetry?.track("process_detail_viewed", "dynamics", {
      processFamily: process.family,
      orientation: process.orientation,
      context
    });
  }

  function buildProcessLibrary() {
    const node = section("dynamics-library", "dynamics.library.title", "dynamics-library-title");
    node.append(element("p", "dynamics-section-intro", t("dynamics.library.intro")));
    [["perceiving", PROCESS_ORDER.slice(0, 4)], ["judging", PROCESS_ORDER.slice(4)]].forEach(([group, codes]) => {
      const groupSection = element("section", "dynamics-process-group");
      groupSection.append(element("h3", "", t(`dynamics.library.${group}`)));
      const grid = element("div", "dynamics-process-grid");
      codes.forEach((code) => {
        const process = dynamicsData.processes[code];
        const details = element("details", "dynamics-process-card");
        const summary = element("summary", "dynamics-process-summary");
        const identity = element("span", "dynamics-process-identity");
        identity.append(element("strong", "", code), element("span", "", processName(code)));
        summary.append(identity, element("span", "dynamics-expand-label", t("dynamics.library.expand")));
        const body = element("div", "dynamics-process-body");
        body.append(
          element("h4", "", t("dynamics.library.focus")),
          element("p", "", t(`dynamics.process.${code.toLowerCase()}.focus`)),
          element("h4", "", t("dynamics.library.reflection")),
          element("p", "", t(`dynamics.process.${code.toLowerCase()}.reflection`))
        );
        details.append(summary, body);
        details.addEventListener("toggle", () => {
          if (details.open) trackProcess(process, "library");
        });
        grid.append(details);
      });
      groupSection.append(grid);
      node.append(groupSection);
    });
    return node;
  }

  function buildDerivation() {
    if (!displayType) return null;
    const pattern = dynamicsData.types[displayType];
    const perceivingLetter = displayType[1];
    const judgingLetter = displayType[2];
    const outward = [pattern.dominant, pattern.auxiliary].find((process) => process.attitude === "e");
    const balancing = pattern.auxiliary;
    const node = section("dynamics-derivation", "dynamics.derivation.title", "dynamics-derivation-title");
    node.append(element("p", "dynamics-section-intro", t("dynamics.derivation.intro", { type: displayType })));
    const list = element("ol", "dynamics-derivation-list");
    [
      t("dynamics.derivation.middle", { perceiving: perceivingLetter, judging: judgingLetter }),
      t(`dynamics.derivation.outer.${displayType[3].toLowerCase()}`, { letter: outward.process, code: outward.code }),
      t(`dynamics.derivation.energy.${displayType[0].toLowerCase()}`, { code: pattern.dominant.code }),
      t("dynamics.derivation.balance", { letter: balancing.process, code: balancing.code }),
      t("dynamics.derivation.complete", {
        tertiary: processLetterName(pattern.tertiary.process),
        inferior: pattern.inferior.code
      })
    ].forEach((copy) => list.append(element("li", "", copy)));
    node.append(list);
    return node;
  }

  function buildTertiaryExplainer() {
    if (!displayType) return null;
    const tertiary = dynamicsData.types[displayType].tertiary;
    const node = section("dynamics-tertiary", "dynamics.tertiary.title", "dynamics-tertiary-title");
    const identity = element("div", "dynamics-tertiary-identity");
    identity.append(
      element("span", "dynamics-pattern-role", t("dynamics.role.tertiary.label")),
      element("strong", "", processLetterName(tertiary.process)),
      element("span", "", t("dynamics.type.possible", { first: tertiary.possibleCodes[0], second: tertiary.possibleCodes[1] }))
    );
    node.append(identity, element("h3", "", t("dynamics.tertiary.why")), element("p", "", t("dynamics.tertiary.text")));
    return node;
  }

  function buildTypeExplorer() {
    if (mode !== MODES.GENERIC) return null;
    const node = section("dynamics-explorer", "dynamics.explore.title", "dynamics-explore-title");
    node.append(element("p", "dynamics-section-intro", t("dynamics.explore.text")));
    const field = element("div", "dynamics-explorer-field");
    const label = element("label", "", t("dynamics.explore.label"));
    label.htmlFor = "dynamics-type-select";
    const select = element("select", "", "");
    select.id = "dynamics-type-select";
    const placeholder = element("option", "", t("dynamics.explore.placeholder"));
    placeholder.value = "";
    placeholder.selected = true;
    select.append(placeholder);
    ["Analysts", "Diplomats", "Sentinels", "Explorers"].forEach((group) => {
      const optgroup = element("optgroup", "", "");
      optgroup.label = t(`dynamics.explore.group.${group.toLowerCase()}`);
      Object.values(mbtiTypes).filter((type) => type.group === group).forEach((type) => {
        const option = element("option", "", `${type.code} — ${i18n.localize(type.title)}`);
        option.value = type.code;
        optgroup.append(option);
      });
      select.append(optgroup);
    });
    select.addEventListener("change", () => {
      if (dynamicsData.types[select.value]) window.location.href = `dynamics.html?type=${encodeURIComponent(select.value)}`;
    });
    field.append(label, select);
    node.append(field);
    return node;
  }

  function buildGuard() {
    const node = section("dynamics-guard", "dynamics.guard.title", "dynamics-guard-title");
    node.append(element("p", "", t("dynamics.guard.text")));
    return node;
  }

  function buildSource() {
    const node = element("aside", "dynamics-source-note");
    node.setAttribute("aria-labelledby", "dynamics-source-title");
    const icon = element("i", "bi bi-journal-check", "");
    icon.setAttribute("aria-hidden", "true");
    const copy = element("div", "");
    const heading = element("h2", "", t("dynamics.source.title"));
    heading.id = "dynamics-source-title";
    copy.append(heading, element("p", "", t("dynamics.source.text")));
    node.append(icon, copy);
    return node;
  }

  function buildApplyNextStep() {
    const node = section("dynamics-apply-next", "dynamics.next.title", "dynamics-next-title");
    node.prepend(element("span", "section-kicker", t("dynamics.next.kicker")));
    node.append(element("p", "dynamics-section-intro", t("dynamics.next.description")));
    const action = element("a", "btn-primary-brand", t("dynamics.next.action"));
    action.href = "apply.html";
    node.append(action);
    return node;
  }

  function render() {
    document.body.dataset.dynamicsMode = mode;
    document.body.dataset.displayType = displayType || "";
    renderHero();
    const children = [buildStepper(), buildWholeType(), buildRoleEducation()];
    const typePattern = buildTypePattern();
    if (typePattern) children.push(typePattern);
    children.push(buildOrientation(), buildProcessLibrary());
    const derivation = buildDerivation();
    if (derivation) children.push(derivation);
    const tertiary = buildTertiaryExplainer();
    if (tertiary) children.push(tertiary);
    const explorer = buildTypeExplorer();
    if (explorer) children.push(explorer);
    children.push(buildGuard(), buildApplyNextStep(), buildSource());
    contentRoot.replaceChildren(...children);
    document.title = displayType
      ? t("meta.dynamics.typeTitle", { type: displayType })
      : t("meta.dynamics.title");
  }

  render();
  telemetry?.track("type_dynamics_opened", "dynamics", { mode });
  window.addEventListener("languagechange", render);

  window.MBTICompassTypeDynamics = Object.freeze({
    getState: () => Object.freeze({ mode, displayType, reviewedType })
  });
})();
