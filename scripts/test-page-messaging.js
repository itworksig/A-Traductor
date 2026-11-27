"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

// Execute the real content-script message handler with stubbed translation
// methods; no DOM or remote translation service is needed for this contract.
const source = read("src/contentScript/pageTranslator.js");
const start = source.indexOf("  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {");
const end = source.indexOf("  // Requests the detection", start);
assert(start !== -1 && end > start);
let handler;
const operations = [];
const context = vm.createContext({
  chrome: { runtime: { onMessage: { addListener: fn => { handler = fn; } } } },
  pageTranslator: {
    restorePage: options => operations.push(["restore", options]),
    translatePage: (language, options) => operations.push(["translate", language, options]),
    swapTranslationService: name => operations.push(["service", name]),
    improveTranslation: request => operations.push(["improve", request]),
  },
  pageLanguageState: "original",
});
vm.runInContext(source.slice(start, end), context);
for (const request of [
  { action: "translatePage", targetLanguage: "original" },
  { action: "restorePage" },
  { action: "translatePage", targetLanguage: "de", persistSite: true },
  { action: "swapTranslationService", newServiceName: "bing" },
  { action: "improveTranslation", targetLanguage: "ja" },
]) {
  let replies = 0;
  handler(request, {}, response => {
    replies++;
    assert.equal(response.accepted, true, request.action);
  });
  assert.equal(replies, 1, `${request.action} must acknowledge exactly once`);
}
assert.equal(operations.length, 5);
assert.equal(operations[0][0], "restore");
assert.equal(operations[0][1].persistSite, false);
assert.equal(operations[2][1], "de");
assert.equal(operations[2][2].persistSite, true);

function runScenario({ ack, commandError, state, probeError }) {
  const calls = [];
  const chrome = { runtime: {}, tabs: { sendMessage(id, request, options, callback) {
    if (typeof options === "function") { callback = options; options = undefined; }
    calls.push({ id, request, options });
    const probe = request.action === "getCurrentPageLanguageState";
    chrome.runtime.lastError = (probe ? probeError : commandError) ? { message: "message port closed" } : undefined;
    callback(probe ? state : ack);
    delete chrome.runtime.lastError;
  } } };
  const sandbox = vm.createContext({ chrome });
  vm.runInContext(read("src/popup/page-messaging.js") + "\nglobalThis.messaging = twpPageMessaging;", sandbox);
  const results = [];
  sandbox.messaging.sendCommand(7, { action: "translatePage", targetLanguage: "original" }, result => results.push(result));
  assert.equal(results.length, 1);
  assert.equal(calls.filter(call => call.request.action === "translatePage").length, 1, "Never replay a command to check connectivity");
  if (calls.length === 2) assert.equal(calls[1].options.frameId, 0);
  return { result: results[0], calls };
}
assert.equal(runScenario({ ack: { accepted: true } }).result, true);
assert.equal(runScenario({ ack: { accepted: true } }).calls.length, 1);
// Chrome can report a closed port after an older script performs the action.
assert.equal(runScenario({ commandError: true, state: "original" }).result, true);
assert.equal(runScenario({ commandError: true, state: "translated" }).result, true);
// Firefox may yield undefined without lastError for the same missing response.
assert.equal(runScenario({ state: "original" }).result, true);
assert.equal(runScenario({ commandError: true, probeError: true }).result, false);
assert.equal(runScenario({ state: undefined }).result, false);
assert.equal(runScenario({ state: "unexpected" }).result, false);
console.log("Page command acknowledgements and reachability regression checks passed.");
