# A-Traductor 10.0.1

- Fixed false “This page cannot be reached” messages after restoring the original page, translating, retranslating, or changing providers. Page commands now acknowledge acceptance explicitly.
- Added a top-frame connectivity check for older content scripts that execute commands without replying. Commands are not replayed during this check.
- Ignore stale command callbacks when a newer operation is in progress.
- Explain when the selected target language matches the page language; translation remains available for mixed-language pages.
- Capture the target language at click time so rapid selector changes cannot alter an earlier request.
- Initialize the target selector from the saved target language rather than the first history entry.

## Installation

Chrome: extract the Chromium ZIP, open chrome://extensions, enable Developer mode and load the folder containing manifest.json. For an existing unpacked installation, replace its files and click Reload.

Firefox: load the Firefox ZIP or manifest.json temporarily through about:debugging#/runtime/this-firefox. The generated Firefox-unsigned.xpi is unsigned; permanent installation in standard Firefox requires Mozilla signing.

Refresh existing web pages after updating. To translate an English page into Chinese, select Chinese (Simplified) under Translate to, then click Translate.

## Validation

Project checks include executable message-handler and popup messaging regression tests. Browser UI smoke tests simulate missing responses, closed ports, Chinese target selection, same-language hints, and unavailable pages. Live provider connectivity is not covered by these mocks.
