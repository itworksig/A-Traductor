var $ = document.querySelector.bind(document);

function enableDarkMode() {
  sessionStorage.setItem("darkModeIsEnabled", "yes");
  if (!$("#darkModeElement")) {
    const el = document.createElement("style");
    el.setAttribute("id", "darkModeElement");
    el.setAttribute("rel", "stylesheet");
    el.textContent = `
      :root { --canvas:#111a19; --panel:#192322; --panel-soft:#20302c; --ink:#edf4f1; --muted:#a2b4ae; --stroke:#344641; --stroke-strong:#456056; --accent:#69cbb2; --accent-soft:#233c34; }
      body { color-scheme:dark; }
      .w3-main, #sideBar { background:var(--canvas)!important; }
      .settings-panel, .ai-provider-card, .rule-card, .w3-display-container.w3-padding.w3-margin-top { background:var(--panel)!important; }
      input, select, textarea, .w3-light-grey { color:var(--ink)!important; background:var(--panel-soft)!important; }
      label { color:var(--ink)!important; }
    `;
    document.head.appendChild(el);
  }
}
if (sessionStorage.getItem("darkModeIsEnabled") === "yes") {
  enableDarkMode();
}

function disableDarkMode() {
  sessionStorage.setItem("darkModeIsEnabled", "no");
  if ($("#darkModeElement")) {
    $("#darkModeElement").remove();
  }
}
