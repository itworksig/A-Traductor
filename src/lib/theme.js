"use strict";

// One preference and palette for extension pages and isolated page overlays.
const twpTheme = (() => {
  const media = matchMedia("(prefers-color-scheme: dark)");
  function mode() {
    const preference = twpConfig.get("darkMode");
    return preference === "yes" || (preference === "auto" && media.matches) ? "dark" : "light";
  }
  function refresh() {
    const theme = mode();
    if (document.documentElement.hasAttribute("data-twp-ui")) {
      document.documentElement.dataset.theme = theme;
      if (document.body) document.body.classList.toggle("dark", theme === "dark");
    }
    document.querySelectorAll("[data-twp-theme-host]").forEach(host => {
      host.dataset.theme = theme;
    });
  }
  function attach(shadowRoot) {
    const host = shadowRoot.host;
    host.setAttribute("data-twp-theme-host", "");
    host.dataset.theme = mode();
    if (!shadowRoot.querySelector("[data-twp-theme-styles]")) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = chrome.runtime.getURL("/lib/theme.css");
      link.setAttribute("data-twp-theme-styles", "");
      shadowRoot.appendChild(link);
    }
  }
  twpConfig.onReady().then(refresh);
  twpConfig.onChanged((name) => { if (name === "darkMode") refresh(); });
  media.addEventListener("change", refresh);
  return { refresh, attach };
})();
