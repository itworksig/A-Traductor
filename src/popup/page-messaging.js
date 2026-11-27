"use strict";

// A command acknowledgement means it was accepted, not that a remote
// translation provider has finished. Keep broadcasts for translated iframes.
const twpPageMessaging = {
  sendCommand(tabId, request, callback) {
    chrome.tabs.sendMessage(tabId, request, (response) => {
      const error = chrome.runtime.lastError;
      if (!error && response && response.accepted === true) {
        callback(true);
        return;
      }
      // Older content scripts perform commands without replying. A closed
      // message port alone does not mean the page is unreachable. Probe the
      // top frame without replaying the command (which could translate twice).
      chrome.tabs.sendMessage(
        tabId,
        { action: "getCurrentPageLanguageState" },
        { frameId: 0 },
        (state) => {
          const probeError = chrome.runtime.lastError;
          callback(!probeError && (state === "original" || state === "translated"));
        }
      );
    });
  },
};
