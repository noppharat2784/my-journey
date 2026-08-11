(function() {
  "use strict";

  const i18n = window.MBTICompassI18n;
  const groupOrder = ["Analysts", "Diplomats", "Sentinels", "Explorers"];
  const defaults = ["ENTP", "INFJ"];
  const preferencePairs = Object.freeze([
    { key: "energy", label: { th: "พลังงาน", en: "Energy" }, letters: ["E", "I"], names: { E: "Extraversion", I: "Introversion" }, area: { th: "รูปแบบการใช้พลังงาน", en: "energy and processing style" }, definition: { th: "การประมวลผลผ่านปฏิสัมพันธ์และโลกภายนอก เทียบกับการไตร่ตรองและโลกภายใน", en: "Processing through outward interaction compared with reflection in the inner world" } },
    { key: "information", label: { th: "การรับข้อมูล", en: "Information" }, letters: ["S", "N"], names: { S: "Sensing", N: "Intuition" }, area: { th: "การรับข้อมูล", en: "information" }, definition: { th: "การให้น้ำหนักกับข้อเท็จจริงและประสบการณ์ เทียบกับรูปแบบและความเป็นไปได้", en: "Attention to facts and experience compared with patterns and possibilities" } },
    { key: "decisions", label: { th: "การตัดสินใจ", en: "Decisions" }, letters: ["T", "F"], names: { T: "Thinking", F: "Feeling" }, area: { th: "การตัดสินใจ", en: "decision making" }, definition: { th: "การให้น้ำหนักกับหลักการและเกณฑ์ที่สอดคล้อง เทียบกับคุณค่า บริบท และผลกระทบต่อผู้คน", en: "Attention to consistent principles and criteria compared with values, context, and human impact" } },
    { key: "lifestyle", label: { th: "รูปแบบการใช้ชีวิต", en: "Lifestyle" }, letters: ["J", "P"], names: { J: "Judging", P: "Perceiving" }, area: { th: "การวางแผนและความยืดหยุ่น", en: "planning and flexibility" }, definition: { th: "การให้ความสำคัญกับโครงสร้างและการปิดงาน เทียบกับความยืดหยุ่นและการเปิดทางเลือก", en: "A preference for structure and closure compared with flexibility and keeping options open" } }
  ]);

  const selectA = document.querySelector('[data-compare-select="a"]');
  const selectB = document.querySelector('[data-compare-select="b"]');
  const swapButton = document.querySelector("[data-compare-swap]");
  const params = new URLSearchParams(window.location.search);

  function valid(code) {
    const normalized = String(code || "").trim().toUpperCase();
    return mbtiTypes[normalized] ? normalized : null;
  }

  const parameterA = valid(params.get("a"));
  const parameterB = valid(params.get("b"));
  let codeA = parameterA || (parameterB === defaults[0] ? defaults[1] : defaults[0]);
  let codeB = parameterB || (codeA === defaults[1] ? defaults[0] : defaults[1]);

  function local(value) {
    return i18n.localize(value);
  }

  function localList(value) {
    return Array.isArray(value) ? value : (value?.[i18n.getCurrentLanguage()] || value?.th || []);
  }

  function buildComparison(a, b) {
    return preferencePairs.map((dimension, index) => {
      const letterA = a.code[index];
      const letterB = b.code[index];
      return { ...dimension, letterA, letterB, shared: letterA === letterB };
    });
  }

  function populateSelect(select, selected) {
    if (!select) return;
    select.replaceChildren();
    groupOrder.forEach((group) => {
      const optgroup = document.createElement("optgroup");
      optgroup.label = group;
      Object.values(mbtiTypes).filter((type) => type.group === group).forEach((type) => {
        const option = document.createElement("option");
        option.value = type.code;
        option.textContent = `${type.code} — ${local(type.title)}`;
        optgroup.append(option);
      });
      select.append(optgroup);
    });
    select.value = selected;
  }

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach((element) => { element.textContent = value; });
  }

  function renderPerson(side, type) {
    const title = local(type.title);
    const image = document.querySelector(`[data-compare-image="${side}"]`);
    image.src = type.image;
    image.alt = i18n.t("compare.dynamic.imageAlt", { code: type.code, title });
    const card = document.querySelector(`[data-compare-person="${side}"]`);
    if (card) card.dataset.group = type.group.toLowerCase();
    setText(`[data-compare-code="${side}"]`, type.code);
    setText(`[data-compare-title="${side}"]`, title);
    setText(`[data-compare-group="${side}"]`, type.group);
    setText(`[data-table-code="${side}"]`, type.code);
  }

  function statusBadge(shared) {
    const span = document.createElement("span");
    span.className = `preference-status ${shared ? "preference-shared" : "preference-different"}`;
    const icon = document.createElement("i");
    icon.className = shared ? "bi bi-check-circle" : "bi bi-arrow-left-right";
    icon.setAttribute("aria-hidden", "true");
    span.append(icon, ` ${i18n.t(shared ? "compare.preference.shared" : "compare.preference.different")}`);
    return span;
  }

  function renderPreferenceTable(comparison) {
    const tbody = document.querySelector("[data-preference-rows]");
    tbody.replaceChildren();
    comparison.forEach((item) => {
      const row = document.createElement("tr");
      const dimension = document.createElement("th");
      dimension.scope = "row";
      dimension.className = "preference-dimension";
      dimension.innerHTML = `<strong>${local(item.label)}</strong><small>${item.definition[i18n.getCurrentLanguage()]}</small>`;
      const a = document.createElement("td");
      a.className = "preference-letter";
      a.innerHTML = `<strong>${item.letterA}</strong><small>${item.names[item.letterA]}</small>`;
      const result = document.createElement("td");
      result.append(statusBadge(item.shared));
      const b = document.createElement("td");
      b.className = "preference-letter";
      b.innerHTML = `<strong>${item.letterB}</strong><small>${item.names[item.letterB]}</small>`;
      row.append(dimension, a, result, b);
      tbody.append(row);
    });
  }

  function renderPreferenceSummaries(comparison) {
    const sharedRoot = document.querySelector("[data-shared-preferences]");
    const differentRoot = document.querySelector("[data-different-preferences]");
    sharedRoot.replaceChildren();
    differentRoot.replaceChildren();
    const shared = comparison.filter((item) => item.shared);
    const different = comparison.filter((item) => !item.shared);

    if (!shared.length) {
      const p = document.createElement("p");
      p.textContent = i18n.t("compare.preference.noShared");
      sharedRoot.append(p);
    } else {
      const list = document.createElement("ul");
      shared.forEach((item) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${i18n.t("compare.preference.bothPrefer", { name: item.names[item.letterA], letter: item.letterA })}</strong><span>${local(item.definition)}</span>`;
        list.append(li);
      });
      sharedRoot.append(list);
    }

    if (!different.length) {
      const p = document.createElement("p");
      p.textContent = i18n.t("compare.preference.allShared");
      differentRoot.append(p);
    } else {
      const list = document.createElement("ul");
      different.forEach((item) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${i18n.t("compare.preference.diffHeading", { a: item.letterA, b: item.letterB, dimension: local(item.label) })}</strong><span>${local(item.definition)}</span>`;
        list.append(li);
      });
      differentRoot.append(list);
    }
  }

  function interactionBadge(text, kind) {
    const span = document.createElement("span");
    const className = kind === "shared" ? "interaction-badge-shared" : (kind === "different" ? "interaction-badge-different" : "interaction-badge-neutral");
    span.className = `interaction-badge ${className}`;
    span.textContent = text;
    return span;
  }

  function renderSnapshot(comparison) {
    const sharedRoot = document.querySelector("[data-interaction-shared]");
    const differentRoot = document.querySelector("[data-interaction-different]");
    sharedRoot.replaceChildren();
    differentRoot.replaceChildren();
    const shared = comparison.filter((item) => item.shared);
    const different = comparison.filter((item) => !item.shared);
    if (shared.length) shared.forEach((item) => sharedRoot.append(interactionBadge(i18n.t("compare.dynamic.sharedBadge", { letter: item.letterA }), "shared")));
    else sharedRoot.append(interactionBadge(i18n.t("compare.dynamic.none"), "neutral"));
    if (different.length) different.forEach((item) => differentRoot.append(interactionBadge(i18n.t("compare.dynamic.differentBadge", { a: item.letterA, b: item.letterB }), "different")));
    else differentRoot.append(interactionBadge(i18n.t("compare.dynamic.none"), "neutral"));

    let key = "compare.summary.mixed";
    if (shared.length === 4) key = "compare.summary.allShared";
    else if (!shared.length) key = "compare.summary.noneShared";
    const summary = document.querySelector("[data-interaction-summary]");
    if (key === "compare.summary.mixed") {
      const sharedNames = shared.map((item) => `${item.names[item.letterA]} (${item.letterA})`).join(", ");
      const areas = different.map((item) => local(item.area)).join(", ");
      summary.textContent = `${i18n.t("compare.summary.shared", { a: codeA, b: codeB, names: sharedNames })} ${i18n.t("compare.summary.differentAfterShared", { areas })} ${i18n.t("compare.summary.mixed")}`;
    } else summary.textContent = i18n.t(key, { a: codeA, b: codeB, areas: comparison.map((item) => local(item.area)).join(", ") });
  }

  function getRule(item) {
    const dimensionRules = interactionRules[item.key];
    return item.shared ? dimensionRules.same[item.letterA] : dimensionRules.different;
  }

  function renderInteractionDomains(comparison) {
    const root = document.querySelector("[data-interaction-domains]");
    root.replaceChildren();
    interactionDomains.forEach((domain, index) => {
      const relevant = domain.dimensions.map((key) => comparison.find((item) => item.key === key));
      const details = document.createElement("details");
      details.className = "interaction-domain";
      if (index === 0) details.open = true;
      const summary = document.createElement("summary");
      summary.className = "interaction-domain-summary";
      const icon = document.createElement("span");
      icon.className = "interaction-domain-icon";
      icon.innerHTML = `<i class="bi ${domain.icon}" aria-hidden="true"></i>`;
      const heading = document.createElement("span");
      heading.className = "interaction-domain-titles";
      heading.innerHTML = `<strong>${local(domain.title)}</strong><small>${i18n.t("compare.dynamic.insightHeading", { domain: local(domain.title) })}</small>`;
      const action = document.createElement("span");
      action.className = "interaction-domain-action";
      action.innerHTML = `<span class="interaction-expand-text">${i18n.t("compare.dynamic.expand")}</span><span class="interaction-collapse-text">${i18n.t("compare.dynamic.collapse")}</span><i class="bi bi-chevron-down" aria-hidden="true"></i>`;
      summary.append(icon, heading, action);

      const content = document.createElement("div");
      content.className = "interaction-domain-content";
      const basis = document.createElement("div");
      basis.className = "interaction-basis";
      const basisLabel = document.createElement("strong");
      basisLabel.textContent = i18n.t("compare.dynamic.basedOn");
      basis.append(basisLabel);
      relevant.forEach((item) => basis.append(interactionBadge(item.shared ? i18n.t("compare.dynamic.sharedBadge", { letter: item.letterA }) : i18n.t("compare.dynamic.differentBadge", { a: item.letterA, b: item.letterB }), item.shared ? "shared" : "different")));
      content.append(basis);

      const points = document.createElement("div");
      points.className = "interaction-points";
      [["strength", "compare.dynamic.strength", "interaction-strength", "+"], ["friction", "compare.dynamic.friction", "interaction-friction", "~"], ["approach", "compare.dynamic.approach", "interaction-approach", "→"]].forEach(([field, labelKey, className, symbol]) => {
        const point = document.createElement("section");
        point.className = `interaction-point ${className}`;
        const h = document.createElement("h4");
        h.textContent = `${symbol} ${i18n.t(labelKey)}`;
        const ul = document.createElement("ul");
        relevant.forEach((item) => {
          const li = document.createElement("li");
          li.textContent = local(getRule(item)[field]);
          ul.append(li);
        });
        point.append(h, ul);
        points.append(point);
      });
      content.append(points);
      details.setAttribute("aria-label", i18n.t("compare.dynamic.insightHeading", { domain: local(domain.title) }));
      details.append(summary, content);
      root.append(details);
    });
  }

  function renderLongSections(a, b) {
    document.querySelectorAll("[data-compare-text]").forEach((element) => {
      const type = element.dataset.side === "a" ? a : b;
      element.textContent = local(type[element.dataset.compareText]);
    });
    document.querySelectorAll("[data-compare-list]").forEach((element) => {
      const type = element.dataset.side === "a" ? a : b;
      element.replaceChildren();
      localList(type[element.dataset.compareList]).forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        element.append(li);
      });
    });
  }

  function updateUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set("a", codeA);
    url.searchParams.set("b", codeB);
    history.replaceState(null, "", `${url.pathname}?${url.searchParams.toString()}${url.hash}`);
  }

  function render(options = {}) {
    const a = mbtiTypes[codeA];
    const b = mbtiTypes[codeB];
    populateSelect(selectA, codeA);
    populateSelect(selectB, codeB);
    renderPerson("a", a);
    renderPerson("b", b);
    const comparison = buildComparison(a, b);
    renderPreferenceTable(comparison);
    renderPreferenceSummaries(comparison);
    renderSnapshot(comparison);
    renderInteractionDomains(comparison);
    renderLongSections(a, b);
    const sameNote = document.querySelector("[data-same-type-note]");
    if (sameNote) sameNote.hidden = codeA !== codeB;
    document.title = `${codeA} vs ${codeB} | My Journey`;
    if (options.updateUrl !== false) updateUrl();
  }

  selectA?.addEventListener("change", () => { codeA = valid(selectA.value) || defaults[0]; render(); });
  selectB?.addEventListener("change", () => { codeB = valid(selectB.value) || defaults[1]; render(); });
  swapButton?.addEventListener("click", () => { [codeA, codeB] = [codeB, codeA]; render(); });
  window.addEventListener("languagechange", () => render({ updateUrl: false }));

  render();
})();
