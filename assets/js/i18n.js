(function() {
  "use strict";

  const STORAGE_KEY = "mbtiCompassLanguage";
  const SUPPORTED_LANGUAGES = Object.freeze(["th", "en"]);

  function normalizeLanguage(language) {
    const normalized = String(language || "").trim().toLowerCase().split("-")[0];
    return SUPPORTED_LANGUAGES.includes(normalized) ? normalized : null;
  }

  function readSavedLanguage() {
    try {
      return normalizeLanguage(window.localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      return null;
    }
  }

  function detectInitialLanguage() {
    const saved = readSavedLanguage();
    if (saved) return saved;
    return "th";
  }

  let currentLanguage = detectInitialLanguage();

  function getCurrentLanguage() {
    return currentLanguage;
  }

  function interpolate(value, variables) {
    return String(value).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) => {
      return Object.prototype.hasOwnProperty.call(variables, key) ? String(variables[key]) : match;
    });
  }

  function t(key, variables = {}, language = currentLanguage) {
    const normalized = normalizeLanguage(language) || currentLanguage;
    const primary = window.mbtiTranslations[normalized] || {};
    const fallback = window.mbtiTranslations.en || {};
    const value = primary[key] ?? fallback[key] ?? key;
    return interpolate(value, variables);
  }

  function localize(value, language = currentLanguage) {
    if (value == null) return "";
    if (typeof value !== "object" || Array.isArray(value)) return value;
    const normalized = normalizeLanguage(language) || currentLanguage;
    return value[normalized] ?? value.en ?? value.th ?? "";
  }

  function applyAttributeTranslations(root) {
    root.querySelectorAll("[data-i18n-attr]").forEach((element) => {
      const declarations = element.dataset.i18nAttr.split(";").map((item) => item.trim()).filter(Boolean);
      declarations.forEach((declaration) => {
        const separator = declaration.indexOf(":");
        if (separator < 1) return;
        const attribute = declaration.slice(0, separator).trim();
        const key = declaration.slice(separator + 1).trim();
        if (attribute && key) element.setAttribute(attribute, t(key));
      });
    });
  }

  function applyTranslations(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    applyAttributeTranslations(root);

    if (root === document) {
      const pageTitleKey = document.body?.dataset.pageTitleKey;
      if (pageTitleKey) document.title = t(pageTitleKey);
    }
  }

  function updateLanguageControls() {
    document.querySelectorAll("[data-language]").forEach((button) => {
      const active = normalizeLanguage(button.dataset.language) === currentLanguage;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
      const languageName = button.dataset.language === "th" ? "ไทย" : "English";
      button.setAttribute("aria-label", `${t("language.change")}: ${languageName}`);
    });
  }

  function persistLanguage(language) {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch (error) {
      // The interface still works when storage is unavailable.
    }
  }

  function setLanguage(language) {
    const normalized = normalizeLanguage(language);
    if (!normalized) return false;

    currentLanguage = normalized;
    document.documentElement.lang = currentLanguage;
    persistLanguage(currentLanguage);
    applyTranslations(document);
    updateLanguageControls();
    window.dispatchEvent(new CustomEvent("languagechange", {
      detail: { language: currentLanguage }
    }));
    return true;
  }

  function bindLanguageControls() {
    document.querySelectorAll("[data-language]").forEach((button) => {
      button.addEventListener("click", () => setLanguage(button.dataset.language));
    });
  }

  window.MBTICompassI18n = Object.freeze({
    supportedLanguages: SUPPORTED_LANGUAGES,
    getCurrentLanguage,
    t,
    localize,
    setLanguage,
    applyTranslations
  });

  document.documentElement.lang = currentLanguage;
  applyTranslations(document);
  bindLanguageControls();
  updateLanguageControls();
})();
