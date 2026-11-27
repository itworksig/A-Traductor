<div align="center">
  <img src="assets/brand/logo-v10.png" width="88" height="88" alt="A-Traductor logo">
  <h1>A-Traductor</h1>
  <p>Translate web pages, selected text, and documents with the services you choose.</p>
  <p><strong>Version 10.0.3</strong> · Chrome & Firefox · Manifest V3 · MPL-2.0</p>
</div>

A-Traductor brings translation into your browser. Read a page in another language, translate a passage, or use an AI provider with your own model and prompt. Choose separate providers for page and text translation, and keep frequently used controls within reach.

[Getting started](#getting-started) · [Translation providers](#translation-providers) · [AI setup](#ai-setup) · [Build from source](#build-from-source) · [Privacy](#privacy)

## Updated in 10.0.3

- All settings action buttons now match the Languages page: solid teal, rounded corners, and consistent sizing, typography, hover, and disabled states.
- Updated shortcut management, LibreTranslate, DeepL, AI configuration, cache, and import/export actions.

## Updated in 10.0.2

- Unified light, dark, and system themes across popups, settings, and in-page translation overlays.
- Restyled Improve translation to match the main workspace.
- Fixed low-contrast website rule cards and expanded lists in dark mode.
- Theme changes now update open extension interfaces and overlays automatically.

## Fixed in 10.0.1

- Restoring the original, translating, and switching providers no longer report an unreachable page just because a content script did not reply.
- Legacy pages are checked for connectivity without repeating translation requests.
- A hint explains when the target language matches the original page language.
- The popup uses the saved target language instead of assuming the first language in history is active.

## What's new in 10.0.0

- **A redesigned workspace:** dedicated Web page, Text, and Document entry points.
- **Fewer steps:** choose the target language and an enabled page translation provider directly in the popup.
- **Visible reading preferences:** access website rules, the selected-text button, and hover translation without digging through settings.
- **Clearer feedback:** see when a page cannot be reached or a text translation fails. Outdated text responses no longer replace newer results.
- **A refreshed appearance:** a new “文 / A” logo, teal accents, and updated light and dark interfaces.

Existing translation features, provider settings, and stored preferences are retained.

## What you can do

| Area | Features |
| --- | --- |
| Web pages | Translate in place, restore the original, retranslate, and handle dynamically added content. |
| Text | Translate selected or pasted text, switch providers, copy results, and listen to text. |
| Documents | Detect PDFs and access document conversion or external translation services. |
| Reading | Show original text on hover, translate on hover, and enable a selected-text translation button. |
| Automation | Always or never translate selected websites and languages. |
| Customization | Configure dictionaries, force-translate and exclusion rules, shortcuts, context menus, and appearance. |
| Settings | Manage translation cache and import or export configuration. |

Document translation uses the existing conversion and external-service workflows; it is not a built-in offline PDF translator.

## Translation providers

Page and text translation can use different providers.

| Provider | Web pages | Text | Setup |
| --- | :---: | :---: | --- |
| Google | ✓ | ✓ | Select an enabled provider. |
| Bing | ✓ | ✓ | Select an enabled provider. |
| Yandex | ✓ | ✓ | Select an enabled provider. |
| DeepL | — | ✓ | Available through the text translation integration. |
| OpenRouter | ✓ | ✓ | Configure your API key and model. |
| AiHubMix | ✓ | ✓ | Configure your API key and model. |
| Custom AI | ✓ | ✓ | Configure an OpenAI-compatible endpoint, API key, and model. |

Language support and availability depend on the selected service. Optional AI services may charge for requests according to your provider account.

## Getting started

First [build the extension](#build-from-source), then load the package for your browser. The instructions below describe local installation; building an archive does not sign it or publish it to a browser store.

### Chrome and Chromium-based browsers

1. Open `chrome://extensions` in Chrome, or your browser's extensions page.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select `build/A-Traductor_10.0.3_Chromium`.
5. Pin A-Traductor to the toolbar for quick access.

If you have a Chromium ZIP package, extract it first and select the directory containing `manifest.json`.

To update an existing unpacked installation, replace its files with the new build and click **Reload** on the extensions page. Refresh open web pages before translating them.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `build/A-Traductor_10.0.3_Firefox/manifest.json` or the generated Firefox ZIP.

Temporary installations are removed when Firefox restarts. The generated `Firefox-unsigned.xpi` is **unsigned**; permanent installation in standard Firefox requires Mozilla signing. The manifest declares Firefox 109 or newer.

### Translate your first page

1. Open a regular web page and click the extension icon.
2. Under **Web page**, choose a target language and provider.
3. Click **Translate**. Use **Original** to restore the page.
4. Expand **Reading preferences** to adjust website and hover behavior.

Manual page translation retains the existing behavior of remembering the site for automatic translation. Manage that behavior using the website preferences.

Use **Text** to type or paste a passage. Open **Settings** for AI configuration, language rules, shortcuts, and advanced controls.

## AI setup

No A-Traductor account is required. To use an optional AI provider:

1. Open **Settings → Translations**.
2. Enable **OpenRouter AI**, **AiHubMix AI**, or **Custom AI**.
3. Enter the endpoint, API key, and model identifier supplied by your provider.
4. Choose a prompt template or enter a custom translation prompt.
5. Click **Test** to check the configuration.
6. Select the provider for page translation, text translation, or both.

The extension includes these endpoint defaults:

| Provider | Endpoint |
| --- | --- |
| OpenRouter | `https://openrouter.ai/api/v1/chat/completions` |
| AiHubMix | `https://aihubmix.com/v1/chat/completions` |
| Custom AI | Your OpenAI-compatible `/chat/completions` endpoint |

Included prompt templates cover accurate, natural, literal, and technical translation. Model availability and API compatibility depend on the provider.

## Privacy

Translation sends page text or selected text to the provider you choose. AI requests use your configured endpoint and credentials. Text-to-speech and external document services also process the content you send to them.

- The extension does not include analytics or send usage data to this repository.
- Saved API keys are stored in the browser extension's local storage using `chrome.storage.local`.
- Exported settings may contain API keys. Keep exports private and do not commit them to a repository.
- Broad website access allows the extension to translate pages in place. Browser-protected pages may still block extensions.

Read the [privacy statement](PRIVACY) and [privacy policy](PrivacyPolicy.md) for more information.

## Build from source

You need Git, Node.js, and npm. Python 3 is optional for validating the generated archives.

```sh
git clone https://github.com/itworksig/A-Traductor.git
cd A-Traductor
npm ci
npm test
npm run build
```

The build uses Gulp and Babel and produces:

```text
build/
├── A-Traductor_10.0.3_Chromium/
├── A-Traductor_10.0.3_Chromium.zip
├── A-Traductor_10.0.3_Firefox/
├── A-Traductor_10.0.3_Firefox.zip
├── A-Traductor_10.0.3_Firefox-unsigned.xpi
├── INSTALL.md
└── SHA256SUMS.txt
```

Validate archive integrity, versions, script references, and icon assets:

```sh
python3 scripts/check-packages.py
```

For local source maps, run `npm run build:local-sourcemaps` instead of the default build.

### Project layout

| Path | Purpose |
| --- | --- |
| `src/background/` | Translation services, caching, text-to-speech, and background coordination. |
| `src/contentScript/` | Page translation, selected-text controls, and hover interactions. |
| `src/popup/` | Web page, text, and document interfaces. |
| `src/options/` | Settings and provider configuration. |
| `src/lib/` | Shared configuration, language data, and localization helpers. |
| `src/_locales/` | Interface translations. |
| `scripts/` | Project checks, archive validation, and browser UI smoke checks. |

Both browser builds use Manifest V3. Chromium uses a background service worker; Firefox uses background scripts. See the [MV3 migration notes](docs/MV3_MIGRATION.md).

`npm test` runs the project's static regression checks. `scripts/browser-smoke.js` is a function intended for a Playwright browser runner, with `src/` served at `http://127.0.0.1:8765`. It uses mocked extension APIs to check interface behavior; it does not validate real extension installation or live translation-provider connectivity.

## Troubleshooting

- **The page cannot be reached:** open a regular website and refresh it after installing or updating the extension. Internal browser pages and some protected pages cannot be translated.
- **AI translation fails:** verify the endpoint, model identifier, API key, and available provider credits, then run the connection test in Settings.
- **A provider is missing from the popup:** enable it in Settings. DeepL is available for text translation, not full-page translation.
- **A website translates automatically:** review the always-translate website and language lists.
- **Firefox rejects the XPI:** the local build is unsigned. Use temporary loading for development or a Mozilla-signed package for permanent installation.

## Contributing

Bug reports and focused pull requests are welcome. Include your browser version, extension version, selected provider, steps to reproduce, and a public example page when possible. Remove API keys and private page content from screenshots, logs, and configuration exports.

Run `npm test` before submitting code changes. For packaging changes, also build both browser packages and run the archive validator.

## License

Licensed under the [Mozilla Public License 2.0](LICENSE).
