(function() {
  "use strict";

  const STORAGE_KEY = "myJourneyThemePreference";
  const PREFERENCES = Object.freeze(["system", "light", "dark"]);
  const SYSTEM_QUERY = "(prefers-color-scheme: dark)";
  const root = document.documentElement;

  function normalizePreference(value) {
    const normalized = String(value || "").trim().toLowerCase();
    return PREFERENCES.includes(normalized) ? normalized : "system";
  }

  function readPreference() {
    try {
      return normalizePreference(window.localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      return "system";
    }
  }

  function getSystemQuery() {
    try {
      return typeof window.matchMedia === "function" ? window.matchMedia(SYSTEM_QUERY) : null;
    } catch (error) {
      return null;
    }
  }

  const systemQuery = getSystemQuery();
  let currentPreference = readPreference();
  let currentTheme = "light";

  function resolveTheme(preference = currentPreference) {
    if (preference === "light" || preference === "dark") return preference;
    return systemQuery?.matches ? "dark" : "light";
  }

  function applyTheme() {
    currentTheme = resolveTheme();
    root.dataset.theme = currentTheme;
    root.dataset.themePreference = currentPreference;
    root.style.colorScheme = currentTheme;
    return currentTheme;
  }

  function persistPreference(preference) {
    try {
      window.localStorage.setItem(STORAGE_KEY, preference);
    } catch (error) {
      // Theme switching remains available for the current page without storage.
    }
  }

  function updateControls() {
    document.querySelectorAll("[data-theme-select]").forEach((select) => {
      select.value = currentPreference;
    });
  }

  function dispatchThemeChange() {
    window.dispatchEvent(new CustomEvent("themechange", {
      detail: {
        preference: currentPreference,
        theme: currentTheme
      }
    }));
  }

  function setPreference(value, options = {}) {
    currentPreference = normalizePreference(value);
    if (options.persist !== false) persistPreference(currentPreference);
    applyTheme();
    updateControls();
    dispatchThemeChange();
    return currentPreference;
  }

  function translate(key, fallback) {
    return window.MBTICompassI18n ? window.MBTICompassI18n.t(key) : fallback;
  }

  function createThemeSelect() {
    const select = document.createElement("select");
    select.className = "theme-select";
    select.dataset.themeSelect = "";
    PREFERENCES.forEach((preference) => {
      const option = document.createElement("option");
      option.value = preference;
      option.dataset.themeOption = preference;
      select.append(option);
    });
    select.value = currentPreference;
    select.addEventListener("change", () => setPreference(select.value));
    return select;
  }

  function createThemeControl(elementName, className) {
    const wrapper = document.createElement(elementName);
    wrapper.className = className;
    wrapper.dataset.themeControl = "";

    const label = document.createElement("label");
    label.className = "theme-label";
    label.dataset.themeLabel = "";

    const control = document.createElement("span");
    control.className = "theme-select-wrap";
    const icon = document.createElement("i");
    icon.className = "bi bi-circle-half";
    icon.setAttribute("aria-hidden", "true");
    const select = createThemeSelect();
    label.htmlFor = `theme-select-${elementName === "li" ? "mobile" : "desktop"}`;
    select.id = label.htmlFor;
    control.append(icon, select);
    wrapper.append(label, control);
    return wrapper;
  }

  function updateControlCopy() {
    const label = translate("theme.label", "Theme");
    const optionLabels = {
      system: translate("theme.system", "System"),
      light: translate("theme.light", "Light"),
      dark: translate("theme.dark", "Dark")
    };

    document.querySelectorAll("[data-theme-label]").forEach((element) => {
      element.textContent = label;
    });
    document.querySelectorAll("[data-theme-select]").forEach((select) => {
      select.setAttribute("aria-label", label);
      select.querySelectorAll("[data-theme-option]").forEach((option) => {
        option.textContent = optionLabels[option.dataset.themeOption];
      });
    });
    updateControls();
  }

  function bindControls() {
    const desktopLanguage = document.querySelector("#header .language-switcher");
    if (desktopLanguage && !document.querySelector(".theme-switcher")) {
      const desktopControl = createThemeControl("div", "theme-switcher d-none d-xl-flex");
      desktopLanguage.parentNode.insertBefore(desktopControl, desktopLanguage);
    }

    document.querySelectorAll("#navmenu .mobile-language-item").forEach((languageItem) => {
      if (languageItem.parentNode.querySelector(".mobile-theme-item")) return;
      const mobileControl = createThemeControl("li", "mobile-theme-item d-xl-none");
      languageItem.insertAdjacentElement("afterend", mobileControl);
    });

    updateControlCopy();
    window.addEventListener("languagechange", updateControlCopy);
  }

  function handleSystemChange() {
    if (currentPreference !== "system") return;
    applyTheme();
    updateControls();
    dispatchThemeChange();
  }

  if (systemQuery) {
    if (typeof systemQuery.addEventListener === "function") {
      systemQuery.addEventListener("change", handleSystemChange);
    } else if (typeof systemQuery.addListener === "function") {
      systemQuery.addListener(handleSystemChange);
    }
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    setPreference(event.newValue, { persist: false });
  });

  window.MyJourneyTheme = Object.freeze({
    storageKey: STORAGE_KEY,
    preferences: PREFERENCES,
    getPreference: () => currentPreference,
    getEffectiveTheme: () => currentTheme,
    setPreference
  });

  applyTheme();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindControls, { once: true });
  } else {
    bindControls();
  }
})();
