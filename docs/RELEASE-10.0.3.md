# A-Traductor 10.0.3

All settings action buttons now use the Languages page's solid teal style, with consistent rounded corners, minimum height, padding, typography, hover feedback, keyboard focus, and disabled states.

This includes shortcut management, LibreTranslate and DeepL configuration, AI provider actions, rule selection and import/export, cache management, backups, and resets. Related provider buttons wrap with consistent spacing on narrow screens.

## Installation

Chrome: extract the Chromium ZIP and load the folder in Developer mode at chrome://extensions. Reload an existing unpacked installation after replacing its files.

Firefox: temporarily load the Firefox ZIP or manifest.json at about:debugging#/runtime/this-firefox. The generated XPI is unsigned; permanent installation in standard Firefox requires Mozilla signing.

## Validation

Browser fixtures compare the computed appearance of every settings button with the Languages page reference in light and dark modes. Theme and contrast checks cover six UI pages and shadow-root theme changes. These visual fixtures stub translation controllers; they do not exercise provider connectivity.
