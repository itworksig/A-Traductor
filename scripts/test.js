"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertJson(file) {
  JSON.parse(read(file));
}

function assertPng(file) {
  const bytes = fs.readFileSync(path.join(root, file));
  const pngSignature = "89504e470d0a1a0a";
  assert(
    bytes.subarray(0, 8).toString("hex") === pngSignature,
    `${file} is not a PNG file`
  );
}

function testLocales() {
  const localeRoot = path.join(root, "src/_locales");
  const base = JSON.parse(
    fs.readFileSync(path.join(localeRoot, "en/messages.json"), "utf8")
  );
  const baseKeys = Object.keys(base).sort();
  for (const locale of fs.readdirSync(localeRoot)) {
    const file = path.join(localeRoot, locale, "messages.json");
    if (!fs.existsSync(file)) continue;
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    const keys = Object.keys(data).sort();
    const missing = baseKeys.filter((key) => !keys.includes(key));
    const extra = keys.filter((key) => !baseKeys.includes(key));
    assert(
      missing.length === 0 && extra.length === 0,
      `${locale} locale keys differ. missing=${missing.join(",")} extra=${extra.join(",")}`
    );
  }
}

function testPopupMenu() {
  const html = read("src/popup/popup.html");
  const popupJs = read("src/popup/popup.js");
  const popupCss = read("src/popup/popup.css");
  const optionsHtml = read("src/options/options.html");
  const configJs = read("src/lib/config.js");
  const forbiddenValues = [
    'value="translatePDF"',
    'value="showTranslateSelectedButton"',
    'value="showOriginalTextWhenHovering"',
    'value="showTranslatedWhenHoveringThisSite"',
    'value="showTranslatedWhenHoveringThisLang"',
  ];
  forbiddenValues.forEach((value) => {
    assert(!html.includes(value), `Popup menu still contains ${value}`);
  });
  assert(!html.includes("btnSwitchInterfaces"), "Popup can still switch to the old interface");
  assert(!popupJs.includes('twpConfig.set("useOldPopup", "yes")'), "Popup logic can still switch to the old interface");
  assert(!optionsHtml.includes('id="useOldPopup"'), "Options can still switch popup interface styles");
  assert(configJs.includes('useOldPopup: "no"'), "New popup must be the default interface");
  assert(
    html.includes('id="btnRetranslatePage"') &&
      html.includes("gg-refresh") &&
      popupJs.includes("btnRetranslatePage") &&
      popupJs.includes('action: "translatePage"') &&
      popupCss.includes(".gg-refresh"),
    "Popup must include a retranslate refresh button"
  );
}

function testAiProviders() {
  const optionsHtml = read("src/options/options.html");
  const optionsJs = read("src/options/options.js");
  const languagesJs = read("src/lib/languages.js");
  ["openrouter", "aihubmix", "customai"].forEach((serviceName) => {
    assert(optionsHtml.includes(serviceName), `${serviceName} missing from options UI`);
    assert(optionsJs.includes(serviceName), `${serviceName} missing from options logic`);
    assert(languagesJs.includes(`SupportedLanguages.${serviceName}`), `${serviceName} missing language support`);
  });
  assert(
    optionsHtml.includes("btnTestAiProvider"),
    "AI provider test button missing"
  );
  assert(
    optionsHtml.includes("lblAiPromptTemplate") &&
      optionsHtml.includes("lblAiPrompt") &&
      optionsJs.includes("aiPromptTemplates"),
    "AI prompt configuration missing from options"
  );
  assert(
    read("src/background/translationService.js").includes("config.prompt"),
    "AI translation service does not use configured prompts"
  );
  assert(
    read("src/background/translationService.js").includes("retryAiRequestItems") &&
      read("src/background/translationService.js").includes("Never return null") &&
      read("src/background/translationService.js").includes("left source text untranslated"),
    "AI translation service must reject and retry null or skipped translations"
  );
}

function testPersistentSiteTranslation() {
  const pageTranslatorJs = read("src/contentScript/pageTranslator.js");
  const popupJs = read("src/popup/popup.js");
  const backgroundJs = read("src/background/background.js");

  assert(
    pageTranslatorJs.includes("addSiteToAlwaysTranslate(tabHostName)") &&
      pageTranslatorJs.includes("removeSiteFromAlwaysTranslate(tabHostName)") &&
      pageTranslatorJs.includes("setSiteTranslationPersistence"),
    "Manual page translation must persist until manually restored"
  );
  assert(
    popupJs.includes("event.currentTarget") &&
      popupJs.includes('persistSite: selectedTargetLanguage !== "original"'),
    "Popup page translation must opt into persistent site translation"
  );
  assert(
    backgroundJs.includes("persistSite: true") &&
      backgroundJs.includes("persistSite: false") &&
      backgroundJs.includes("setSiteTranslationPersistence") &&
      backgroundJs.includes("addSiteToAlwaysTranslate(hostname)"),
    "Hotkey page translation must opt into persistent site translation"
  );
}

function testForceTranslateRules() {
  const configJs = read("src/lib/config.js");
  const optionsHtml = read("src/options/options.html");
  const optionsJs = read("src/options/options.js");
  const pageTranslatorJs = read("src/contentScript/pageTranslator.js");

  assert(
    configJs.includes("forceTranslateRules: []") &&
      optionsHtml.includes("forceTranslateRules") &&
      optionsHtml.includes("pickForceTranslateArea") &&
      optionsHtml.includes("exportForceTranslateRules") &&
      optionsJs.includes("normalizeForceTranslateRules") &&
      optionsJs.includes("pickForceTranslateArea") &&
      pageTranslatorJs.includes("mergeForcedTranslatePieces") &&
      pageTranslatorJs.includes("forceTranslateWholePiece") &&
      pageTranslatorJs.includes("pickForceTranslateArea"),
    "Force translate area rules must be configurable, selectable, exportable, and applied in page translation"
  );
  assert(
    configJs.includes("forceNoTranslateRules: structuredClone") &&
      optionsHtml.includes("forceNoTranslateRules") &&
      optionsHtml.includes("pickForceNoTranslateArea") &&
      optionsHtml.includes("exportForceNoTranslateRules") &&
      optionsJs.includes("forceNoTranslateRules") &&
      pageTranslatorJs.includes("getForceNoTranslateRoots") &&
      pageTranslatorJs.includes("forceNoTranslateTextNodes") &&
      pageTranslatorJs.includes("shouldForceNoTranslateTextNode") &&
      pageTranslatorJs.includes("A_TRADUCTOR_KEEP_") &&
      pageTranslatorJs.includes("forceNoTranslateRules"),
    "Force no-translate area rules must be configurable, selectable, exportable, and skipped during page translation"
  );
  assert(
    configJs.includes("builtInForceNoTranslateRules") &&
      configJs.includes("www.reddit.com") &&
      configJs.includes("x.com") &&
      configJs.includes("twitter.com") &&
      configJs.includes("github.com") &&
      configJs.includes("www.youtube.com") &&
      configJs.includes("getBuiltInForceNoTranslateRules") &&
      optionsHtml.includes("restoreBuiltInForceNoTranslateRules") &&
      optionsHtml.includes("siteListDisclosure"),
    "Built-in no-translate presets and collapsed site list management must be available"
  );
}

function testOrderedPageTranslation() {
  const pageTranslatorJs = read("src/contentScript/pageTranslator.js");

  assert(
    pageTranslatorJs.includes("activeHtmlTranslations") &&
      pageTranslatorJs.includes("maxParallelHtmlTranslations = 6") &&
      pageTranslatorJs.includes("htmlBatchSize = 4") &&
      pageTranslatorJs.includes("preloadViewportCount = 20") &&
      pageTranslatorJs.includes("intersectsScreen") &&
      pageTranslatorJs.includes("pieceIntersectsScreen") &&
      pageTranslatorJs.includes("pieceIsInPreloadWindow") &&
      pageTranslatorJs.includes("sortByDocumentPosition") &&
      pageTranslatorJs.includes(".sort(sortByDocumentPosition)") &&
      pageTranslatorJs.includes("pieceHasCompleteResults") &&
      pageTranslatorJs.includes("pieceLooksUntranslated") &&
      pageTranslatorJs.includes("getLatinLetterRatio") &&
      pageTranslatorJs.includes("translateWholePieceAsText") &&
      pageTranslatorJs.includes("backgroundTranslateSingleText") &&
      pageTranslatorJs.includes("isTranslated = false") &&
      pageTranslatorJs.includes("piecesToTranslateNow.length === 0"),
    "Page translation must prioritize visible text and preload upcoming content with bounded parallelism"
  );
}

function testManifestV3() {
  const firefoxManifest = JSON.parse(read("src/manifest.json"));
  const chromiumManifest = JSON.parse(read("src/chrome_manifest.json"));
  const serviceWorker = read("src/background/service-worker.js");
  const mv3Shims = read("src/background/mv3-shims.js");
  const backgroundJs = read("src/background/background.js");
  const gulpfile = read("gulpfile.js");

  [firefoxManifest, chromiumManifest].forEach((manifest) => {
    assert(manifest.manifest_version === 3, `${manifest.name} must use Manifest V3`);
    assert(manifest.action, `${manifest.name} must use the MV3 action key`);
    assert(!manifest.browser_action, `${manifest.name} must not use browser_action`);
    assert(Array.isArray(manifest.host_permissions), `${manifest.name} must use host_permissions`);
    assert(!manifest.permissions.includes("<all_urls>"), `${manifest.name} must not put host access in permissions`);
    assert(
      Array.isArray(manifest.web_accessible_resources) &&
        manifest.web_accessible_resources.every((entry) => Array.isArray(entry.resources)),
      `${manifest.name} must use MV3 web_accessible_resources objects`
    );
  });

  assert(
    chromiumManifest.background?.service_worker === "/background/service-worker.js",
    "Chromium MV3 build must use a background service worker"
  );
  assert(
    !chromiumManifest.update_url,
    "Chromium Web Store uploads must not include update_url"
  );
  assert(
    !chromiumManifest.page_action,
    "Chromium MV3 build must not use page_action"
  );
  assert(
    Array.isArray(firefoxManifest.background?.scripts),
    "Firefox MV3 build must keep explicit background scripts"
  );
  assert(
    firefoxManifest.page_action?.default_popup === "/popup/popup.html",
    "Firefox MV3 build must keep the address-bar page action"
  );
  assert(
    serviceWorker.indexOf("/background/mv3-shims.js") <
      serviceWorker.indexOf("/background/background.js"),
    "Chromium MV3 service worker must load compatibility shims before background logic"
  );
  assert(
    mv3Shims.includes("chrome.pageAction =") &&
      mv3Shims.includes("__isActionShim: true") &&
      mv3Shims.includes("setPopup(details") &&
      mv3Shims.includes("setIcon(details") &&
      mv3Shims.includes("chrome.action.enable") &&
      mv3Shims.includes("chrome.action.disable"),
    "Chromium MV3 must provide a pageAction compatibility shim backed by chrome.action"
  );
  assert(
    backgroundJs.includes("pageActionUsesToolbarAction") &&
      backgroundJs.includes("pageAction && !pageActionUsesToolbarAction"),
    "Chromium MV3 must not attach duplicate click handlers to the single toolbar action"
  );
  assert(
    gulpfile.includes("firefox_manifest.json") &&
      gulpfile.includes("fs.rmSync(`build/${chromium_folder_name}/firefox_manifest.json`"),
    "Chromium build must not ship the Firefox manifest backup"
  );
}

[
  "src/manifest.json",
  "src/chrome_manifest.json",
  "package.json",
].forEach(assertJson);

[
  "src/icons/icon-16.png",
  "src/icons/icon-32.png",
  "src/icons/icon-64.png",
  "src/icons/icon-128.png",
  "src/icons/icon-32-translated.png",
].forEach(assertPng);

testLocales();
testPopupMenu();
testAiProviders();
testPersistentSiteTranslation();
testForceTranslateRules();
testOrderedPageTranslation();
testManifestV3();

require("./test-page-messaging.js");

console.log("All project checks passed.");
