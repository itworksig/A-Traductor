# A-Traductor 10.0.2

- Unified the palette, typography, form controls, focus outlines, and primary buttons across the main popup, Improve translation, text and document views, settings, and legacy popup.
- Applied the same palette to selected-text, original-text, hover-translation, and mobile overlays, isolated from website styles by shadow roots.
- Added live synchronization for Light, Dark, and Follow system preferences.
- Fixed pale text on white website-rule cards in dark mode, including expanded lists and AI privacy notes.
- Improved settings row layout so long labels do not overlap action buttons.
- Removed per-view injected color overrides in favor of one shared theme module and stylesheet.

## Install

Chrome: extract the Chromium ZIP and load the folder at chrome://extensions with Developer mode enabled. Reload an existing unpacked installation after replacing its files.

Firefox: temporarily load the Firefox ZIP or manifest.json from about:debugging#/runtime/this-firefox. The generated XPI is unsigned; standard Firefox requires Mozilla signing for permanent installation.

Refresh open web pages after updating to reload in-page styles.

## Validation

Project regression checks and archive validation were run. Browser theme fixtures checked six UI pages in light, dark, and system modes, explicit preference overrides, and shadow-root theme changes. Rule-card labels and helper text were checked against a minimum 4.5:1 contrast ratio. Page controllers are stubbed in the visual fixture; the separate browser smoke suite uses mocked extension APIs for translation interactions.
