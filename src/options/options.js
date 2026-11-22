"use strict";

var $ = document.querySelector.bind(document);

twpConfig
  .onReady()
  .then(() =>
    twpI18n.updateUiMessages(sessionStorage.getItem("temporaryUiLanguage"))
  )
  .then(() => {
    twpI18n.translateDocument();
    document.querySelector("[data-i18n='msgDefaultLanguage']").textContent =
      twpI18n.getMessage("msgDefaultLanguage") + " - Default language";

    const temporaryUiLanguage = sessionStorage.getItem("temporaryUiLanguage");
    sessionStorage.removeItem("temporaryUiLanguage");

    if (platformInfo.isMobile.any) {
      let style = document.createElement("style");
      style.textContent = ".desktopOnly {display: none !important}";
      document.head.appendChild(style);
    }

    if (!chrome.pageAction) {
      let style = document.createElement("style");
      style.textContent = ".firefox-only {display: none !important}";
      document.head.appendChild(style);
    }

    let sideBarIsVisible = false;
    $("#btnOpenMenu").onclick = (e) => {
      $("#menuContainer").classList.toggle("change");

      if (sideBarIsVisible) {
        $("#sideBar").style.display = "none";
        sideBarIsVisible = false;
      } else {
        $("#sideBar").style.display = "block";
        sideBarIsVisible = true;
      }
    };

    function hashchange() {
      let hash = location.hash || "#languages";
      if (!$(hash)) {
        hash = "#languages";
        history.replaceState(null, "", hash);
      }
      const divs = [
        $("#languages"),
        $("#sites"),
        $("#translations"),
        $("#style"),
        $("#hotkeys"),
        $("#privacy"),
        $("#storage"),
        $("#others"),
        $("#experimental"),
      ];
      divs.forEach((element) => {
        element.style.display = "none";
      });

      document.querySelectorAll("nav a").forEach((a) => {
        a.classList.remove("w3-light-grey");
      });

      $(hash).style.display = "block";
      $('a[href="' + hash + '"]').classList.add("w3-light-grey");

      let text;
      text = document.querySelector('nav a[href="' + hash + '"]').textContent;
      $("#itemSelectedName").textContent = text;

      if (sideBarIsVisible) {
        $("#menuContainer").classList.toggle("change");
        $("#sideBar").style.display = "none";
        sideBarIsVisible = false;
      }

      if (hash === "#translations") {
        $("#translations").insertBefore(
          $("#selectServiceContainer"),
          $("#translations").firstChild
        );
      } else if (hash === "#privacy") {
        $("#privacy").insertBefore(
          $("#selectServiceContainer"),
          $("#privacy").firstChild
        );
      }
    }
    hashchange();
    window.addEventListener("hashchange", hashchange);

    function fillLanguageList(select) {
      let langs = twpLang.getLanguageList();

      const langsSorted = [];

      for (const i in langs) {
        langsSorted.push([i, langs[i]]);
      }

      langsSorted.sort(function (a, b) {
        return a[1].localeCompare(b[1]);
      });

      langsSorted.forEach((value) => {
        const option = document.createElement("option");
        option.value = value[0];
        option.textContent = value[1];
        select.appendChild(option);
      });
    }

    fillLanguageList($("#selectTargetLanguage"));
    fillLanguageList($("#selectTargetLanguageForText"));

    fillLanguageList($("#favoriteLanguage1"));
    fillLanguageList($("#favoriteLanguage2"));
    fillLanguageList($("#favoriteLanguage3"));

    fillLanguageList($("#addToNeverTranslateLangs"));
    fillLanguageList($("#addToAlwaysTranslateLangs"));
    fillLanguageList($("#addLangToTranslateWhenHovering"));

    function updateDarkMode() {
      switch (twpConfig.get("darkMode")) {
        case "auto":
          if (matchMedia("(prefers-color-scheme: dark)").matches) {
            enableDarkMode();
          } else {
            disableDarkMode();
          }
          break;
        case "yes":
          enableDarkMode();
          break;
        case "no":
          disableDarkMode();
          break;
        default:
          break;
      }
    }
    updateDarkMode();

    // target languages
    $("#selectUiLanguage").value =
      temporaryUiLanguage || twpConfig.get("uiLanguage");
    $("#selectUiLanguage").onchange = (e) => {
      if (e.target.value === "default") {
        twpConfig.set("uiLanguage", "default");
      } else {
        sessionStorage.setItem("temporaryUiLanguage", e.target.value);
      }
      location.reload();
    };
    $("#btnApplyUiLanguage").onclick = () => {
      if (temporaryUiLanguage) {
        twpConfig.set(
          "uiLanguage",
          temporaryUiLanguage === "default"
            ? "default"
            : twpLang.fixUILanguageCode(temporaryUiLanguage)
        );
        location.reload();
      }
    };

    const targetLanguage = twpConfig.get("targetLanguage");
    $("#selectTargetLanguage").value = targetLanguage;
    $("#selectTargetLanguage").onchange = (e) => {
      twpConfig.setTargetLanguage(e.target.value);
      location.reload();
    };

    const targetLanguageTextTranslation = twpConfig.get(
      "targetLanguageTextTranslation"
    );
    $("#selectTargetLanguageForText").value = targetLanguageTextTranslation;
    $("#selectTargetLanguageForText").onchange = (e) => {
      twpConfig.setTargetLanguage(e.target.value, true);
      twpConfig.setTargetLanguage(targetLanguage, false);
      location.reload();
    };

    const targetLanguages = twpConfig.get("targetLanguages");

    $("#favoriteLanguage1").value = targetLanguages[0];
    $("#favoriteLanguage2").value = targetLanguages[1];
    $("#favoriteLanguage3").value = targetLanguages[2];

    $("#favoriteLanguage1").onchange = (e) => {
      targetLanguages[0] = e.target.value;
      twpConfig.set("targetLanguages", targetLanguages);
      if (targetLanguages.indexOf(twpConfig.get("targetLanguage")) == -1) {
        twpConfig.set("targetLanguage", targetLanguages[0]);
      }
      if (
        targetLanguages.indexOf(
          twpConfig.get("targetLanguageTextTranslation")
        ) == -1
      ) {
        twpConfig.set("targetLanguageTextTranslation", targetLanguages[0]);
      }
      location.reload();
    };

    $("#favoriteLanguage2").onchange = (e) => {
      targetLanguages[1] = e.target.value;
      twpConfig.set("targetLanguages", targetLanguages);
      if (targetLanguages.indexOf(twpConfig.get("targetLanguage")) == -1) {
        twpConfig.set("targetLanguage", targetLanguages[0]);
      }
      if (
        targetLanguages.indexOf(
          twpConfig.get("targetLanguageTextTranslation")
        ) == -1
      ) {
        twpConfig.set("targetLanguageTextTranslation", targetLanguages[0]);
      }
      location.reload();
    };

    $("#favoriteLanguage3").onchange = (e) => {
      targetLanguages[2] = e.target.value;
      twpConfig.set("targetLanguages", targetLanguages);
      if (targetLanguages.indexOf(twpConfig.get("targetLanguage")) == -1) {
        twpConfig.set("targetLanguage", targetLanguages[0]);
      }
      if (
        targetLanguages.indexOf(
          twpConfig.get("targetLanguageTextTranslation")
        ) == -1
      ) {
        twpConfig.set("targetLanguageTextTranslation", targetLanguages[0]);
      }
      location.reload();
    };

    // Never translate these languages

    function createNodeToNeverTranslateLangsList(langCode, langName) {
      const li = document.createElement("li");
      li.setAttribute("class", "w3-display-container");
      li.value = langCode;
      li.textContent = langName;

      const close = document.createElement("span");
      close.setAttribute("class", "w3-button w3-transparent w3-display-right");
      close.textContent = "\u00d7";

      close.onclick = (e) => {
        e.preventDefault();

        twpConfig.removeLangFromNeverTranslate(langCode);
        li.remove();
      };

      li.appendChild(close);

      return li;
    }

    const neverTranslateLangs = twpConfig.get("neverTranslateLangs");
    neverTranslateLangs.sort((a, b) => a.localeCompare(b));
    neverTranslateLangs.forEach((langCode) => {
      const langName = twpLang.codeToLanguage(langCode);
      const li = createNodeToNeverTranslateLangsList(langCode, langName);
      $("#neverTranslateLangs").appendChild(li);
    });

    $("#addToNeverTranslateLangs").onchange = (e) => {
      const langCode = e.target.value;
      const langName = twpLang.codeToLanguage(langCode);
      const li = createNodeToNeverTranslateLangsList(langCode, langName);
      $("#neverTranslateLangs").appendChild(li);

      twpConfig.addLangToNeverTranslate(langCode);
    };

    // Always translate these languages

    function createNodeToAlwaysTranslateLangsList(langCode, langName) {
      const li = document.createElement("li");
      li.setAttribute("class", "w3-display-container");
      li.value = langCode;
      li.textContent = langName;

      const close = document.createElement("span");
      close.setAttribute("class", "w3-button w3-transparent w3-display-right");
      close.textContent = "\u00d7";

      close.onclick = (e) => {
        e.preventDefault();

        twpConfig.removeLangFromAlwaysTranslate(langCode);
        li.remove();
      };

      li.appendChild(close);

      return li;
    }

    const alwaysTranslateLangs = twpConfig.get("alwaysTranslateLangs");
    alwaysTranslateLangs.sort((a, b) => a.localeCompare(b));
    alwaysTranslateLangs.forEach((langCode) => {
      const langName = twpLang.codeToLanguage(langCode);
      const li = createNodeToAlwaysTranslateLangsList(langCode, langName);
      $("#alwaysTranslateLangs").appendChild(li);
    });

    $("#addToAlwaysTranslateLangs").onchange = (e) => {
      const langCode = e.target.value;
      const langName = twpLang.codeToLanguage(langCode);
      const li = createNodeToAlwaysTranslateLangsList(langCode, langName);
      $("#alwaysTranslateLangs").appendChild(li);

      twpConfig.addLangToAlwaysTranslate(langCode);
    };

    // langsToTranslateWhenHovering

    function createNodeToLangsToTranslateWhenHoveringList(langCode, langName) {
      const li = document.createElement("li");
      li.setAttribute("class", "w3-display-container");
      li.value = langCode;
      li.textContent = langName;

      const close = document.createElement("span");
      close.setAttribute("class", "w3-button w3-transparent w3-display-right");
      close.textContent = "\u00d7";

      close.onclick = (e) => {
        e.preventDefault();

        twpConfig.removeLangFromTranslateWhenHovering(langCode);
        li.remove();
      };

      li.appendChild(close);

      return li;
    }

    const langsToTranslateWhenHovering = twpConfig.get(
      "langsToTranslateWhenHovering"
    );
    langsToTranslateWhenHovering.sort((a, b) => a.localeCompare(b));
    langsToTranslateWhenHovering.forEach((langCode) => {
      const langName = twpLang.codeToLanguage(langCode);
      const li = createNodeToLangsToTranslateWhenHoveringList(
        langCode,
        langName
      );
      $("#langsToTranslateWhenHovering").appendChild(li);
    });

    $("#addLangToTranslateWhenHovering").onchange = (e) => {
      const langCode = e.target.value;
      const langName = twpLang.codeToLanguage(langCode);
      const li = createNodeToLangsToTranslateWhenHoveringList(
        langCode,
        langName
      );
      $("#langsToTranslateWhenHovering").appendChild(li);

      twpConfig.addLangToTranslateWhenHovering(langCode);
    };

    // Always translate these Sites

    function createNodeToAlwaysTranslateSitesList(hostname) {
      const li = document.createElement("li");
      li.setAttribute("class", "w3-display-container");
      li.value = hostname;
      li.textContent = hostname;

      const close = document.createElement("span");
      close.setAttribute("class", "w3-button w3-transparent w3-display-right");
      close.textContent = "\u00d7";

      close.onclick = (e) => {
        e.preventDefault();

        twpConfig.removeSiteFromAlwaysTranslate(hostname);
        li.remove();
      };

      li.appendChild(close);

      return li;
    }

    const alwaysTranslateSites = twpConfig.get("alwaysTranslateSites");
    alwaysTranslateSites.sort((a, b) => a.localeCompare(b));
    alwaysTranslateSites.forEach((hostname) => {
      const li = createNodeToAlwaysTranslateSitesList(hostname);
      $("#alwaysTranslateSites").appendChild(li);
    });

    $("#addToAlwaysTranslateSites").onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const hostname = prompt("Enter the site hostname", "www.site.com");
      if (!hostname) return;

      const li = createNodeToAlwaysTranslateSitesList(hostname);
      $("#alwaysTranslateSites").appendChild(li);

      twpConfig.addSiteToAlwaysTranslate(hostname);
    };

    // Never translate these Sites

    function createNodeToNeverTranslateSitesList(hostname) {
      const li = document.createElement("li");
      li.setAttribute("class", "w3-display-container");
      li.value = hostname;
      li.textContent = hostname;

      const close = document.createElement("span");
      close.setAttribute("class", "w3-button w3-transparent w3-display-right");
      close.textContent = "\u00d7";

      close.onclick = (e) => {
        e.preventDefault();

        twpConfig.removeSiteFromNeverTranslate(hostname);
        li.remove();
      };

      li.appendChild(close);

      return li;
    }

    const neverTranslateSites = twpConfig.get("neverTranslateSites");
    neverTranslateSites.sort((a, b) => a.localeCompare(b));
    neverTranslateSites.forEach((hostname) => {
      const li = createNodeToNeverTranslateSitesList(hostname);
      $("#neverTranslateSites").appendChild(li);
    });

    $("#addToNeverTranslateSites").onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const hostname = prompt("Enter the site hostname", "www.site.com");
      if (!hostname) return;

      const li = createNodeToNeverTranslateSitesList(hostname);
      $("#neverTranslateSites").appendChild(li);

      twpConfig.addSiteToNeverTranslate(hostname);
    };

    function createcustomDictionary(keyWord, customValue) {
      const li = document.createElement("li");
      li.setAttribute("class", "w3-display-container");
      li.value = keyWord;
      if (customValue !== "") {
        li.textContent = keyWord + " ------------------- " + customValue;
      } else {
        li.textContent = keyWord;
      }
      const close = document.createElement("span");
      close.setAttribute("class", "w3-button w3-transparent w3-display-right");
      close.textContent = "\u00d7";

      close.onclick = (e) => {
        e.preventDefault();
        twpConfig.removeKeyWordFromcustomDictionary(keyWord);
        li.remove();
      };
      li.appendChild(close);
      return li;
    }

    let customDictionary = twpConfig.get("customDictionary");
    customDictionary = new Map(
      [...customDictionary.entries()].sort((a, b) =>
        String(a[0]).localeCompare(String(b[0]))
      )
    );
    customDictionary.forEach(function (customValue, keyWord) {
      const li = createcustomDictionary(keyWord, customValue);
      $("#customDictionary").appendChild(li);
    });

    $("#addToCustomDictionary").onclick = (e) => {
      let keyWord = prompt("Enter the keyWord, Minimum two letters ", "");
      if (!keyWord || keyWord.length < 2) return;
      keyWord = keyWord.trim().toLowerCase();
      let customValue = prompt(
        "(Optional)\nYou can enter a value to replace it , or fill in nothing.",
        ""
      );
      if (!customValue) customValue = "";
      customValue = customValue.trim();
      const li = createcustomDictionary(keyWord, customValue);
      $("#customDictionary").appendChild(li);
      twpConfig.addKeyWordTocustomDictionary(keyWord, customValue);
    };

    // sitesToTranslateWhenHovering

    function createNodeToSitesToTranslateWhenHoveringList(hostname) {
      const li = document.createElement("li");
      li.setAttribute("class", "w3-display-container");
      li.value = hostname;
      li.textContent = hostname;

      const close = document.createElement("span");
      close.setAttribute("class", "w3-button w3-transparent w3-display-right");
      close.textContent = "\u00d7";

      close.onclick = (e) => {
        e.preventDefault();

        twpConfig.removeSiteFromTranslateWhenHovering(hostname);
        li.remove();
      };

      li.appendChild(close);

      return li;
    }

    const sitesToTranslateWhenHovering = twpConfig.get(
      "sitesToTranslateWhenHovering"
    );
    sitesToTranslateWhenHovering.sort((a, b) => a.localeCompare(b));
    sitesToTranslateWhenHovering.forEach((hostname) => {
      const li = createNodeToSitesToTranslateWhenHoveringList(hostname);
      $("#sitesToTranslateWhenHovering").appendChild(li);
    });

    $("#addSiteToTranslateWhenHovering").onclick = (e) => {
      const hostname = prompt("Enter the site hostname", "www.site.com");
      if (!hostname) return;

      const li = createNodeToSitesToTranslateWhenHoveringList(hostname);
      $("#sitesToTranslateWhenHovering").appendChild(li);

      twpConfig.addSiteToTranslateWhenHovering(hostname);
    };

    function normalizeForceTranslateRules(rules) {
      const normalizedRules = [];
      (Array.isArray(rules) ? rules : []).forEach((rule) => {
        if (!rule || typeof rule.hostname !== "string") return;
        const hostname = rule.hostname.trim();
        if (!hostname || !Array.isArray(rule.selectors)) return;
        const selectors = [...new Set(rule.selectors)]
          .map((selector) => String(selector).trim())
          .filter(Boolean);
        if (selectors.length === 0) return;
        normalizedRules.push({ hostname, selectors });
      });
      return normalizedRules;
    }

    function getAreaRuleControls(prefix) {
      return {
        hostname: $(`#${prefix}Hostname`),
        selector: $(`#${prefix}Selector`),
        list: $(`#${prefix}Rules`),
      };
    }

    function setAreaRules(configName, listPrefix, rules) {
      twpConfig.set(configName, normalizeForceTranslateRules(rules));
      renderAreaRules(configName, listPrefix);
    }

    function addAreaRule(configName, listPrefix, hostname, selector) {
      hostname = String(hostname || "").trim();
      selector = String(selector || "").trim();
      if (!hostname || !selector) return;

      const rules = normalizeForceTranslateRules(
        twpConfig.get(configName)
      );
      let rule = rules.find((rule) => rule.hostname === hostname);
      if (!rule) {
        rule = { hostname, selectors: [] };
        rules.push(rule);
      }
      if (!rule.selectors.includes(selector)) {
        rule.selectors.push(selector);
      }
      setAreaRules(configName, listPrefix, rules);
    }

    function removeAreaRule(configName, listPrefix, hostname, selector) {
      const rules = normalizeForceTranslateRules(
        twpConfig.get(configName)
      )
        .map((rule) =>
          rule.hostname === hostname
            ? {
                hostname: rule.hostname,
                selectors: rule.selectors.filter((item) => item !== selector),
              }
            : rule
        )
        .filter((rule) => rule.selectors.length > 0);
      setAreaRules(configName, listPrefix, rules);
    }

    function createAreaRuleListItem(configName, listPrefix, hostname, selector) {
      const li = document.createElement("li");
      li.className = "w3-display-container";
      li.textContent = hostname;

      const selectorText = document.createElement("span");
      selectorText.className = "forceTranslateRuleSelector";
      selectorText.textContent = selector;
      li.appendChild(selectorText);

      const close = document.createElement("span");
      close.className = "w3-button w3-transparent w3-display-right";
      close.textContent = "\u00d7";
      close.onclick = (event) => {
        event.preventDefault();
        removeAreaRule(configName, listPrefix, hostname, selector);
      };
      li.appendChild(close);
      return li;
    }

    function renderAreaRules(configName, listPrefix) {
      const controls = getAreaRuleControls(listPrefix);
      controls.list.textContent = "";
      normalizeForceTranslateRules(twpConfig.get(configName))
        .sort((a, b) => a.hostname.localeCompare(b.hostname))
        .forEach((rule) => {
          rule.selectors
            .slice()
            .sort((a, b) => a.localeCompare(b))
            .forEach((selector) => {
              controls.list.appendChild(
                createAreaRuleListItem(
                  configName,
                  listPrefix,
                  rule.hostname,
                  selector
                )
              );
            });
        });
    }

    function wireAddAreaRuleButton(configName, listPrefix) {
      const controls = getAreaRuleControls(listPrefix);
      $(`#add${listPrefix[0].toUpperCase()}${listPrefix.slice(1)}Rule`).onclick =
        () => {
          addAreaRule(
            configName,
            listPrefix,
            controls.hostname.value,
            controls.selector.value
          );
          controls.selector.value = "";
        };
    }

    function exportAreaRules(configName, exportKey, fileName) {
      const rulesJSON = JSON.stringify(
        {
          version: chrome.runtime.getManifest().version,
          [exportKey]: normalizeForceTranslateRules(twpConfig.get(configName)),
        },
        null,
        2
      );
      const element = document.createElement("a");
      element.href =
        "data:application/json;charset=utf-8," + encodeURIComponent(rulesJSON);
      element.download = fileName;
      document.body.appendChild(element);
      element.click();
      element.remove();
    }

    function importAreaRules(configName, listPrefix, exportKey) {
      const element = document.createElement("input");
      element.type = "file";
      element.accept = "application/json,text/plain";
      element.oninput = (event) => {
        const input = event.target;
        if (!input.files || !input.files[0]) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(reader.result);
            const importedRules = data[exportKey] || data;
            setAreaRules(configName, listPrefix, importedRules);
          } catch (error) {
            alert(twpI18n.getMessage("fileIsCorrupted"));
            console.error(error);
          }
        };
        reader.readAsText(input.files[0]);
      };
      element.click();
    }

    wireAddAreaRuleButton("forceTranslateRules", "forceTranslate");
    wireAddAreaRuleButton("forceNoTranslateRules", "forceNoTranslate");

    function pickAreaRule(configName, listPrefix, pickerHint) {
      const controls = getAreaRuleControls(listPrefix);
      chrome.tabs.query(
        {
          currentWindow: true,
          url: ["http://*/*", "https://*/*", "file://*/*"],
        },
        (tabs) => {
          tabs = tabs || [];
          const activeTab = tabs.find((tab) => tab.active);
          const activeTabIndex = Math.max(0, tabs.indexOf(activeTab));
          const tab =
            (isForceTranslatePickableTab(activeTab) && activeTab) ||
            tabs
              .slice(0, activeTabIndex)
              .reverse()
              .find(isForceTranslatePickableTab) ||
            tabs.find(isForceTranslatePickableTab);
          if (!tab || !tab.id) return;
          chrome.tabs.sendMessage(
            tab.id,
            { action: "pickForceTranslateArea", pickerHint },
            (response) => {
              checkedLastError();
              if (!response || !response.hostname || !response.selector) return;
              controls.hostname.value = response.hostname;
              controls.selector.value = response.selector;
              addAreaRule(
                configName,
                listPrefix,
                response.hostname,
                response.selector
              );
            }
          );
        }
      );
    }

    $("#pickForceTranslateArea").onclick = () => {
      pickAreaRule(
        "forceTranslateRules",
        "forceTranslate",
        "Click to force translate this area. Press Esc to cancel."
      );
    };

    function isForceTranslatePickableTab(tab) {
      return tab && tab.id && (!tab.url || /^(https?|file):/.test(tab.url));
    }

    $("#pickForceNoTranslateArea").onclick = () => {
      pickAreaRule(
        "forceNoTranslateRules",
        "forceNoTranslate",
        "Click to never translate this area. Press Esc to cancel."
      );
    };

    $("#exportForceTranslateRules").onclick = () => {
      exportAreaRules(
        "forceTranslateRules",
        "forceTranslateRules",
        "a-traductor-force-translate-rules.json"
      );
    };

    $("#exportForceNoTranslateRules").onclick = () => {
      exportAreaRules(
        "forceNoTranslateRules",
        "forceNoTranslateRules",
        "a-traductor-force-no-translate-rules.json"
      );
    };

    $("#importForceTranslateRules").onclick = () => {
      importAreaRules(
        "forceTranslateRules",
        "forceTranslate",
        "forceTranslateRules"
      );
    };

    $("#importForceNoTranslateRules").onclick = () => {
      importAreaRules(
        "forceNoTranslateRules",
        "forceNoTranslate",
        "forceNoTranslateRules"
      );
    };

    $("#restoreBuiltInForceNoTranslateRules").onclick = () => {
      setAreaRules(
        "forceNoTranslateRules",
        "forceNoTranslate",
        twpConfig.getBuiltInForceNoTranslateRules()
      );
    };

    renderAreaRules("forceTranslateRules", "forceTranslate");
    renderAreaRules("forceNoTranslateRules", "forceNoTranslate");

    // translations options
    $("#pageTranslatorService").onchange = (e) => {
      twpConfig.set("pageTranslatorService", e.target.value);
    };
    $("#pageTranslatorService").value = twpConfig.get("pageTranslatorService");

    $("#textTranslatorService").onchange = (e) => {
      twpConfig.set("textTranslatorService", e.target.value);
    };
    $("#textTranslatorService").value = twpConfig.get("textTranslatorService");

    $("#textToSpeechService").onchange = (e) => {
      twpConfig.set("textToSpeechService", e.target.value);
    };
    $("#textToSpeechService").value = twpConfig.get("textToSpeechService");

    $("#ttsSpeed").oninput = (e) => {
      twpConfig.set("ttsSpeed", e.target.value);
      $("#displayTtsSpeed").textContent = e.target.value;
    };
    $("#ttsSpeed").value = twpConfig.get("ttsSpeed");
    $("#displayTtsSpeed").textContent = twpConfig.get("ttsSpeed");

    $("#showOriginalTextWhenHovering").onchange = (e) => {
      twpConfig.set("showOriginalTextWhenHovering", e.target.value);
    };
    $("#showOriginalTextWhenHovering").value = twpConfig.get(
      "showOriginalTextWhenHovering"
    );

    $("#translateTag_pre").onchange = (e) => {
      twpConfig.set("translateTag_pre", e.target.value);
    };
    $("#translateTag_pre").value = twpConfig.get("translateTag_pre");

    $("#dontSortResults").onchange = (e) => {
      twpConfig.set("dontSortResults", e.target.value);
    };
    $("#dontSortResults").value = twpConfig.get("dontSortResults");

    $("#translateDynamicallyCreatedContent").onchange = (e) => {
      twpConfig.set("translateDynamicallyCreatedContent", e.target.value);
    };
    $("#translateDynamicallyCreatedContent").value = twpConfig.get(
      "translateDynamicallyCreatedContent"
    );

    $("#autoTranslateWhenClickingALink").onchange = (e) => {
      if (e.target.value == "yes") {
        chrome.permissions.request(
          {
            permissions: ["webNavigation"],
          },
          (granted) => {
            if (granted) {
              twpConfig.set("autoTranslateWhenClickingALink", "yes");
            } else {
              twpConfig.set("autoTranslateWhenClickingALink", "no");
              e.target.value = "no";
            }
          }
        );
      } else {
        twpConfig.set("autoTranslateWhenClickingALink", "no");
        chrome.permissions.remove({
          permissions: ["webNavigation"],
        });
      }
    };
    $("#autoTranslateWhenClickingALink").value = twpConfig.get(
      "autoTranslateWhenClickingALink"
    );

    function enableOrDisableTranslateSelectedAdvancedOptions(value) {
      if (value === "no") {
        document
          .querySelectorAll("#translateSelectedAdvancedOptions input")
          .forEach((input) => {
            input.setAttribute("disabled", "");
          });
      } else {
        document
          .querySelectorAll("#translateSelectedAdvancedOptions input")
          .forEach((input) => {
            input.removeAttribute("disabled");
          });
      }
    }

    $("#showTranslateSelectedButton").onchange = (e) => {
      twpConfig.set("showTranslateSelectedButton", e.target.value);
      enableOrDisableTranslateSelectedAdvancedOptions(e.target.value);
    };
    $("#showTranslateSelectedButton").value = twpConfig.get(
      "showTranslateSelectedButton"
    );
    enableOrDisableTranslateSelectedAdvancedOptions(
      twpConfig.get("showTranslateSelectedButton")
    );

    $("#dontShowIfPageLangIsTargetLang").onchange = (e) => {
      twpConfig.set(
        "dontShowIfPageLangIsTargetLang",
        e.target.checked ? "yes" : "no"
      );
    };
    $("#dontShowIfPageLangIsTargetLang").checked =
      twpConfig.get("dontShowIfPageLangIsTargetLang") === "yes" ? true : false;

    $("#dontShowIfPageLangIsUnknown").onchange = (e) => {
      twpConfig.set(
        "dontShowIfPageLangIsUnknown",
        e.target.checked ? "yes" : "no"
      );
    };
    $("#dontShowIfPageLangIsUnknown").checked =
      twpConfig.get("dontShowIfPageLangIsUnknown") === "yes" ? true : false;

    $("#dontShowIfSelectedTextIsTargetLang").onchange = (e) => {
      twpConfig.set(
        "dontShowIfSelectedTextIsTargetLang",
        e.target.checked ? "yes" : "no"
      );
    };
    $("#dontShowIfSelectedTextIsTargetLang").checked =
      twpConfig.get("dontShowIfSelectedTextIsTargetLang") === "yes"
        ? true
        : false;

    $("#dontShowIfSelectedTextIsUnknown").onchange = (e) => {
      twpConfig.set(
        "dontShowIfSelectedTextIsUnknown",
        e.target.checked ? "yes" : "no"
      );
    };
    $("#dontShowIfSelectedTextIsUnknown").checked =
      twpConfig.get("dontShowIfSelectedTextIsUnknown") === "yes" ? true : false;

    // style options
    twpConfig.set("useOldPopup", "no");

    $("#darkMode").onchange = (e) => {
      twpConfig.set("darkMode", e.target.value);
      updateDarkMode();
    };
    $("#darkMode").value = twpConfig.get("darkMode");

    $("#popupBlueWhenSiteIsTranslated").onchange = (e) => {
      twpConfig.set("popupBlueWhenSiteIsTranslated", e.target.value);
    };
    $("#popupBlueWhenSiteIsTranslated").value = twpConfig.get(
      "popupBlueWhenSiteIsTranslated"
    );

    // hotkeys options
    function replaceCtrlPlaceholderWithKbd(element) {
      const parts = element.textContent.split("[Ctrl]");
      element.replaceChildren();
      parts.forEach((part, index) => {
        if (index > 0) {
          const kbd = document.createElement("kbd");
          kbd.textContent = "Ctrl";
          element.appendChild(kbd);
        }
        element.append(part);
      });
    }
    replaceCtrlPlaceholderWithKbd(
      $('[data-i18n="lblTranslateSelectedWhenPressTwice"]')
    );
    replaceCtrlPlaceholderWithKbd(
      $('[data-i18n="lblTranslateTextOverMouseWhenPressTwice"]')
    );

    $("#openNativeShortcutManager").onclick = (e) => {
      tabsCreate("chrome://extensions/shortcuts");
    };

    $("#translateSelectedWhenPressTwice").onclick = (e) => {
      twpConfig.set(
        "translateSelectedWhenPressTwice",
        e.target.checked ? "yes" : "no"
      );
    };
    $("#translateSelectedWhenPressTwice").checked =
      twpConfig.get("translateSelectedWhenPressTwice") === "yes";

    $("#translateTextOverMouseWhenPressTwice").onclick = (e) => {
      twpConfig.set(
        "translateTextOverMouseWhenPressTwice",
        e.target.checked ? "yes" : "no"
      );
    };
    $("#translateTextOverMouseWhenPressTwice").checked =
      twpConfig.get("translateTextOverMouseWhenPressTwice") === "yes";

    const defaultShortcuts = {};
    for (const name of Object.keys(
      chrome.runtime.getManifest().commands || {}
    )) {
      const info = chrome.runtime.getManifest().commands[name];
      if (info.suggested_key && info.suggested_key.default) {
        defaultShortcuts[name] = info.suggested_key.default;
      } else {
        defaultShortcuts[name] = "";
      }
    }

    function addHotkey(hotkeyname, description) {
      if (
        (hotkeyname === "_execute_browser_action" ||
          hotkeyname === "_execute_action") &&
        !description
      ) {
        description = "Enable the extension";
      }

      const li = document.createElement("li");
      li.classList.add("shortcut-row");
      li.setAttribute("id", hotkeyname);

      const descriptionElement = document.createElement("div");
      descriptionElement.textContent = description;

      const shortcutOptions = document.createElement("div");
      shortcutOptions.className = "shortcut-input-options";

      const inputWrapper = document.createElement("div");
      inputWrapper.style.position = "relative";

      const shortcutInput = document.createElement("input");
      shortcutInput.name = "input";
      shortcutInput.className = "w3-input w3-border shortcut-input";
      shortcutInput.type = "text";
      shortcutInput.readOnly = true;
      shortcutInput.placeholder = "Enter a shortcut";
      shortcutInput.dataset.i18nPlaceholder = "enterShortcut";

      const shortcutError = document.createElement("p");
      shortcutError.setAttribute("name", "error");
      shortcutError.className = "shortcut-error";
      shortcutError.style.position = "absolute";

      inputWrapper.append(shortcutInput, shortcutError);

      const removeButton = document.createElement("div");
      removeButton.className = "w3-hover-light-grey shortcut-button";
      removeButton.setAttribute("name", "removeKey");
      const removeIcon = document.createElement("i");
      removeIcon.className = "gg-trash";
      removeButton.appendChild(removeIcon);

      const resetButton = document.createElement("div");
      resetButton.className = "w3-hover-light-grey shortcut-button";
      resetButton.setAttribute("name", "resetKey");
      const resetIcon = document.createElement("i");
      resetIcon.className = "gg-sync";
      resetButton.appendChild(resetIcon);

      shortcutOptions.append(inputWrapper, removeButton, resetButton);
      li.append(descriptionElement, shortcutOptions);
      $("#KeyboardShortcuts").appendChild(li);

      const input = li.querySelector(`[name="input"]`);
      const error = li.querySelector(`[name="error"]`);
      const removeKey = li.querySelector(`[name="removeKey"]`);
      const resetKey = li.querySelector(`[name="resetKey"]`);

      input.value = twpConfig.get("hotkeys")[hotkeyname];
      if (input.value) {
        resetKey.style.display = "none";
      } else {
        removeKey.style.display = "none";
      }

      function setError(errorname) {
        const text = twpI18n.getMessage("hotkeyError_" + errorname);
        switch (errorname) {
          case "ctrlOrAlt":
            error.textContent = text ? text : "Include Ctrl or Alt";
            break;
          case "letter":
            error.textContent = text ? text : "Type a letter";
            break;
          case "invalid":
            error.textContent = text ? text : "Invalid combination";
            break;
          default:
            error.textContent = "";
            break;
        }
      }

      function getKeyString(e) {
        let result = "";
        if (e.ctrlKey) {
          result += "Ctrl+";
        }
        if (e.altKey) {
          result += "Alt+";
        }
        if (e.shiftKey) {
          result += "Shift+";
        }
        if (e.code.match(/Key([A-Z])/)) {
          result += e.code.match(/Key([A-Z])/)[1];
        } else if (e.code.match(/Digit([0-9])/)) {
          result += e.code.match(/Digit([0-9])/)[1];
        }

        return result;
      }

      function setShortcut(name, keystring) {
        const hotkeys = twpConfig.get("hotkeys");
        hotkeys[hotkeyname] = keystring;
        twpConfig.set("hotkeys", hotkeys);
        browser.commands.update({
          name: name,
          shortcut: keystring,
        });
      }

      function onkeychange(e) {
        input.value = getKeyString(e);

        if (e.Key == "Tab") {
          return;
        }
        if (e.key == "Escape") {
          input.blur();
          return;
        }
        if (e.key == "Backspace" || e.key == "Delete") {
          setShortcut(hotkeyname, getKeyString(e));
          input.blur();
          return;
        }
        if (!e.ctrlKey && !e.altKey) {
          setError("ctrlOrAlt");
          return;
        }
        if (e.ctrlKey && e.altKey && e.shiftKey) {
          setError("invalid");
          return;
        }
        e.preventDefault();
        if (!e.code.match(/Key([A-Z])/) && !e.code.match(/Digit([0-9])/)) {
          setError("letter");
          return;
        }

        setShortcut(hotkeyname, getKeyString(e));
        input.blur();

        setError("none");
      }

      input.onkeydown = (e) => onkeychange(e);
      input.onkeyup = (e) => onkeychange(e);

      input.onfocus = (e) => {
        input.value = "";
        setError("");
      };

      input.onblur = (e) => {
        input.value = twpConfig.get("hotkeys")[hotkeyname];
        setError("");
      };

      removeKey.onclick = (e) => {
        input.value = "";
        setShortcut(hotkeyname, "");

        removeKey.style.display = "none";
        resetKey.style.display = "block";
      };

      resetKey.onclick = (e) => {
        input.value = defaultShortcuts[hotkeyname];
        setShortcut(hotkeyname, defaultShortcuts[hotkeyname]);

        removeKey.style.display = "block";
        resetKey.style.display = "none";
      };

      //*
      if (typeof browser === "undefined") {
        input.setAttribute("disabled", "");
        resetKey.style.display = "none";
        removeKey.style.display = "none";
      } else {
        $("#openNativeShortcutManager").style.display = "none";
      }
      // */
    }

    if (typeof chrome.commands !== "undefined") {
      chrome.commands.getAll((results) => {
        for (const result of results) {
          addHotkey(result.name, result.description);
        }
      });
    }

    // privacy options
    $("#useAlternativeService").oninput = (e) => {
      twpConfig.set("useAlternativeService", e.target.value);
    };
    $("#useAlternativeService").value = twpConfig.get("useAlternativeService");

    {
      if (platformInfo.isMobile.any) {
        $("#btnEnableDeepL").setAttribute("disabled", "");
      }

      const updateServiceSelector = (enabledServices) => {
        document
          .querySelectorAll("#pageTranslatorService option")
          .forEach((option) => option.setAttribute("hidden", ""));
        document
          .querySelectorAll("#textTranslatorService option")
          .forEach((option) => option.setAttribute("hidden", ""));
        enabledServices.forEach((svName) => {
          let option;
          option = $(`#pageTranslatorService option[value="${svName}"]`);
          if (option) {
            option.removeAttribute("hidden");
          }
          option = $(`#textTranslatorService option[value="${svName}"]`);
          if (option) {
            option.removeAttribute("hidden");
          }
        });
      };

      const servicesInfo = [
        { selectors: ["#btnEnableGoogle"], svName: "google" },
        { selectors: ["#btnEnableBing"], svName: "bing" },
        { selectors: ["#btnEnableYandex"], svName: "yandex" },
        { selectors: ["#btnEnableDeepL"], svName: "deepl" },
        {
          selectors: ["#btnEnableOpenRouter", "#btnEnableOpenRouterPrivacy"],
          svName: "openrouter",
          needsCustomService: true,
        },
        {
          selectors: ["#btnEnableAiHubMix", "#btnEnableAiHubMixPrivacy"],
          svName: "aihubmix",
          needsCustomService: true,
        },
        {
          selectors: ["#btnEnableCustomAi", "#btnEnableCustomAiPrivacy"],
          svName: "customai",
          needsCustomService: true,
        },
      ];

      const aiProviderInfo = [
        {
          serviceName: "openrouter",
          defaultUrl: "https://openrouter.ai/api/v1/chat/completions",
          defaultModel: "openai/gpt-4o-mini",
          urlSelector: "#openrouterURL",
          apiKeySelector: "#openrouterKEY",
          modelSelector: "#openrouterMODEL",
          promptTemplateSelector: "#openrouterPromptTemplate",
          promptSelector: "#openrouterPROMPT",
          saveSelector: "#saveOpenRouter",
          testSelector: "#testOpenRouter",
          removeSelector: "#removeOpenRouter",
          statusSelector: "#openrouterStatus",
        },
        {
          serviceName: "aihubmix",
          defaultUrl: "https://aihubmix.com/v1/chat/completions",
          defaultModel: "gpt-4o-mini",
          urlSelector: "#aihubmixURL",
          apiKeySelector: "#aihubmixKEY",
          modelSelector: "#aihubmixMODEL",
          promptTemplateSelector: "#aihubmixPromptTemplate",
          promptSelector: "#aihubmixPROMPT",
          saveSelector: "#saveAiHubMix",
          testSelector: "#testAiHubMix",
          removeSelector: "#removeAiHubMix",
          statusSelector: "#aihubmixStatus",
        },
        {
          serviceName: "customai",
          defaultUrl: "",
          defaultModel: "gpt-4o-mini",
          urlSelector: "#customaiURL",
          apiKeySelector: "#customaiKEY",
          modelSelector: "#customaiMODEL",
          promptTemplateSelector: "#customaiPromptTemplate",
          promptSelector: "#customaiPROMPT",
          saveSelector: "#saveCustomAi",
          testSelector: "#testCustomAi",
          removeSelector: "#removeCustomAi",
          statusSelector: "#customaiStatus",
        },
      ];

      const aiPromptTemplates = {
        balanced:
          "Translate from {sourceLanguage} to {targetLanguage}. Keep the meaning accurate and preserve the original tone. Preserve HTML tags, placeholders, numbers, punctuation, names, whitespace intent, and line breaks.",
        natural:
          "Translate from {sourceLanguage} to {targetLanguage} in natural, fluent language. Prefer idiomatic wording when it improves readability, while preserving facts, names, HTML tags, placeholders, numbers, and formatting.",
        literal:
          "Translate from {sourceLanguage} to {targetLanguage} as faithfully and consistently as possible. Keep terminology stable across repeated phrases. Preserve HTML tags, placeholders, numbers, punctuation, and formatting.",
        technical:
          "Translate from {sourceLanguage} to {targetLanguage} for technical documentation. Preserve product names, code, commands, API names, file paths, units, placeholders, HTML tags, and Markdown-like syntax. Use concise and professional terminology.",
      };

      const defaultAiPrompt = aiPromptTemplates.balanced;

      function getServiceCheckboxes(svInfo) {
        return svInfo.selectors.map((selector) => $(selector)).filter(Boolean);
      }

      function serviceIsChecked(svInfo) {
        return getServiceCheckboxes(svInfo).some((checkbox) => checkbox.checked);
      }

      function setServiceChecked(svInfo, checked) {
        getServiceCheckboxes(svInfo).forEach((checkbox) => {
          checkbox.checked = checked;
        });
      }

      function hasCustomService(serviceName) {
        return twpConfig
          .get("customServices")
          .some((service) => service.name === serviceName);
      }

      function getCustomService(serviceName) {
        return twpConfig
          .get("customServices")
          .find((service) => service.name === serviceName);
      }

      function getServiceInfo(serviceName) {
        return servicesInfo.find((info) => info.svName === serviceName);
      }

      function updateEnabledServices(changedInfo = null, changedElement = null) {
        if (
          changedInfo &&
          changedInfo.needsCustomService &&
          changedElement &&
          changedElement.checked &&
          !hasCustomService(changedInfo.svName)
        ) {
          changedElement.checked = false;
          setServiceChecked(changedInfo, false);
          alert("Save the AI provider settings before enabling this service.");
        }

        const enabledServices = [];
        let enabledCount = 0;
        servicesInfo.forEach((svInfo) => {
          if (serviceIsChecked(svInfo)) {
            enabledCount++;
          }
        });
        if (
          enabledCount === 0 ||
          (enabledCount === 1 && serviceIsChecked(getServiceInfo("deepl")))
        ) {
          setServiceChecked(getServiceInfo("google"), true);
        }
        servicesInfo.forEach((svInfo) => {
          if (serviceIsChecked(svInfo)) {
            enabledServices.push(svInfo.svName);
            setServiceChecked(svInfo, true);
          } else {
            setServiceChecked(svInfo, false);
          }
        });

        if (!enabledServices.includes(twpConfig.get("textTranslatorService"))) {
          twpConfig.set("textTranslatorService", enabledServices[0]);
        }
        if (!enabledServices.includes(twpConfig.get("pageTranslatorService"))) {
          twpConfig.set("pageTranslatorService", enabledServices[0]);
        }

        const pageTranslationServices = [
          "google",
          "bing",
          "yandex",
          "openrouter",
          "aihubmix",
          "customai",
        ];
        chrome.runtime.sendMessage(
          {
            action: "restorePagesWithServiceNames",
            serviceNames: pageTranslationServices.filter(
              (svName) => !enabledServices.includes(svName)
            ),
            newServiceName: twpConfig.get("pageTranslatorService"),
          },
          checkedLastError
        );

        twpConfig.set("enabledServices", enabledServices);

        $("#pageTranslatorService").value = twpConfig.get(
          "pageTranslatorService"
        );
        $("#textTranslatorService").value = twpConfig.get(
          "textTranslatorService"
        );
        updateServiceSelector(enabledServices);
      }

      servicesInfo.forEach((svInfo) => {
        getServiceCheckboxes(svInfo).forEach((checkbox) => {
          checkbox.oninput = (e) => {
            setServiceChecked(svInfo, e.target.checked);
            updateEnabledServices(svInfo, e.target);
          };
        });
        setServiceChecked(
          svInfo,
          twpConfig.get("enabledServices").indexOf(svInfo.svName) !== -1
        );

        updateServiceSelector(twpConfig.get("enabledServices"));
      });

      function fillAiProviderForm(providerInfo) {
        const service = getCustomService(providerInfo.serviceName);
        $(providerInfo.urlSelector).value = service
          ? service.url
          : providerInfo.defaultUrl;
        $(providerInfo.apiKeySelector).value = service ? service.apiKey : "";
        $(providerInfo.modelSelector).value = service
          ? service.model
          : providerInfo.defaultModel;
        $(providerInfo.promptSelector).value =
          service && service.prompt ? service.prompt : defaultAiPrompt;
        if ($(providerInfo.statusSelector)) {
          $(providerInfo.statusSelector).textContent = "";
          $(providerInfo.statusSelector).className = "ai-provider-status";
        }
      }

      function getAiProviderFormValue(providerInfo) {
        const url =
          $(providerInfo.urlSelector).value.trim() || providerInfo.defaultUrl;
        const apiKey = $(providerInfo.apiKeySelector).value.trim();
        const model =
          $(providerInfo.modelSelector).value.trim() ||
          providerInfo.defaultModel;
        const prompt =
          $(providerInfo.promptSelector).value.trim() || defaultAiPrompt;

        try {
          new URL(url);
        } catch (error) {
          alert("Enter a valid AI service URL.");
          return null;
        }

        if (!apiKey || !model) {
          alert("Enter both the AI API key and model.");
          return null;
        }

        return {
          name: providerInfo.serviceName,
          url,
          apiKey,
          model,
          prompt,
        };
      }

      function saveAiProvider(providerInfo) {
        const aiService = getAiProviderFormValue(providerInfo);
        if (!aiService) return;

        const customServices = twpConfig
          .get("customServices")
          .filter((service) => service.name !== providerInfo.serviceName);
        customServices.push(aiService);
        twpConfig.set("customServices", customServices);

        chrome.runtime.sendMessage(
          {
            action: "createAiTranslationService",
            aiService,
          },
          checkedLastError
        );

        setServiceChecked(getServiceInfo(providerInfo.serviceName), true);
        twpConfig.set("enableDiskCache", "yes");
        $("#enableDiskCache").value = "yes";
        updateEnabledServices();
      }

      function setAiProviderStatus(providerInfo, type, message) {
        const status = $(providerInfo.statusSelector);
        if (!status) return;
        status.className = `ai-provider-status ${type}`;
        status.textContent = message;
      }

      function testAiProvider(providerInfo) {
        const aiService = getAiProviderFormValue(providerInfo);
        if (!aiService) return;

        setAiProviderStatus(providerInfo, "pending", "Testing connection...");
        chrome.runtime.sendMessage(
          {
            action: "testAiTranslationService",
            aiService,
          },
          (response) => {
            checkedLastError();
            if (response && response.ok) {
              setAiProviderStatus(
                providerInfo,
                "success",
                "Connection test passed."
              );
            } else {
              setAiProviderStatus(
                providerInfo,
                "error",
                (response && response.error) || "Connection test failed."
              );
            }
          }
        );
      }

      function removeAiProvider(providerInfo) {
        const serviceName = providerInfo.serviceName;
        const customServices = twpConfig
          .get("customServices")
          .filter((service) => service.name !== serviceName);
        twpConfig.set("customServices", customServices);

        chrome.runtime.sendMessage(
          {
            action: "removeAiTranslationService",
            serviceName,
          },
          checkedLastError
        );

        if (twpConfig.get("textTranslatorService") === serviceName) {
          twpConfig.set("textTranslatorService", "google");
        }
        if (twpConfig.get("pageTranslatorService") === serviceName) {
          twpConfig.set("pageTranslatorService", "google");
        }

        setServiceChecked(getServiceInfo(serviceName), false);
        fillAiProviderForm(providerInfo);
        updateEnabledServices();
      }

      aiProviderInfo.forEach((providerInfo) => {
        fillAiProviderForm(providerInfo);
        $(providerInfo.promptTemplateSelector).onchange = (e) => {
          $(providerInfo.promptSelector).value =
            aiPromptTemplates[e.target.value] || defaultAiPrompt;
        };
        $(providerInfo.saveSelector).onclick = () => {
          saveAiProvider(providerInfo);
        };
        $(providerInfo.testSelector).onclick = () => {
          testAiProvider(providerInfo);
        };
        $(providerInfo.removeSelector).onclick = () => {
          removeAiProvider(providerInfo);
        };
      });

      window.updateEnabledTranslationServices = updateEnabledServices;
    }

    // storage options
    $("#deleteTranslationCache").onclick = (e) => {
      if (confirm(twpI18n.getMessage("doYouWantToDeleteTranslationCache"))) {
        chrome.runtime.sendMessage(
          {
            action: "deleteTranslationCache",
            reload: true,
          },
          checkedLastError
        );
      }
    };

    $("#enableDiskCache").oninput = (e) => {
      twpConfig.set("enableDiskCache", $("#enableDiskCache").value);
    };
    $("#enableDiskCache").value = twpConfig.get("enableDiskCache");

    $("#backupToFile").onclick = (e) => {
      const configJSON = twpConfig.export();

      const element = document.createElement("a");
      element.setAttribute(
        "href",
        "data:text/plain;charset=utf-8," + encodeURIComponent(configJSON)
      );
      element.setAttribute(
        "download",
        "twp-backup_" +
          new Date()
            .toISOString()
            .replace(/T/, "_")
            .replace(/\..+/, "")
            .replace(/\:/g, ".") +
          ".txt"
      );

      element.style.display = "none";
      document.body.appendChild(element);

      element.click();

      document.body.removeChild(element);
    };
    $("#restoreFromFile").onclick = (e) => {
      const element = document.createElement("input");
      element.setAttribute("type", "file");
      element.setAttribute("accept", "text/plain");

      element.style.display = "none";
      document.body.appendChild(element);

      element.oninput = (e) => {
        const input = e.target;

        const reader = new FileReader();
        reader.onload = function () {
          try {
            if (confirm(twpI18n.getMessage("doYouWantOverwriteAllSettings"))) {
              twpConfig.import(reader.result);
            }
          } catch (e) {
            alert(twpI18n.getMessage("fileIsCorrupted"));
            console.error(e);
          }
        };

        reader.readAsText(input.files[0]);
      };

      element.click();

      document.body.removeChild(element);
    };
    $("#resetToDefault").onclick = (e) => {
      if (confirm(twpI18n.getMessage("doYouWantRestoreSettings"))) {
        twpConfig.restoreToDefault();
      }
    };

    // others options
    $("#showPopupMobile").onchange = (e) => {
      twpConfig.set("showPopupMobile", e.target.value);
    };
    $("#showPopupMobile").value = twpConfig.get("showPopupMobile");

    $("#showTranslatePageContextMenu").onchange = (e) => {
      twpConfig.set("showTranslatePageContextMenu", e.target.value);
    };
    $("#showTranslatePageContextMenu").value = twpConfig.get(
      "showTranslatePageContextMenu"
    );

    $("#showTranslateSelectedContextMenu").onchange = (e) => {
      twpConfig.set("showTranslateSelectedContextMenu", e.target.value);
    };
    $("#showTranslateSelectedContextMenu").value = twpConfig.get(
      "showTranslateSelectedContextMenu"
    );

    $("#showButtonInTheAddressBar").onchange = (e) => {
      twpConfig.set("showButtonInTheAddressBar", e.target.value);
    };
    $("#showButtonInTheAddressBar").value = twpConfig.get(
      "showButtonInTheAddressBar"
    );

    $("#translateClickingOnce").onchange = (e) => {
      twpConfig.set("translateClickingOnce", e.target.value);
    };
    $("#translateClickingOnce").value = twpConfig.get("translateClickingOnce");

    $("#btnCalculateStorage").style.display = "inline-block";
    $("#storageUsed").style.display = "none";
    $("#btnCalculateStorage").onclick = (e) => {
      $("#btnCalculateStorage").style.display = "none";

      chrome.runtime.sendMessage(
        {
          action: "getCacheSize",
        },
        (result) => {
          checkedLastError();

          $("#storageUsed").textContent = result;
          $("#storageUsed").style.display = "inline-block";
        }
      );
    };

    // experimental options
    $("#addLibre").onclick = () => {
      const libre = {
        name: "libre",
        url: $("#libreURL").value,
        apiKey: $("#libreKEY").value,
      };
      try {
        new URL(libre.url);
        if (libre.apiKey.length < 10) {
          throw new Error("Provides an API Key");
        }

        const customServices = twpConfig.get("customServices");

        const index = customServices.findIndex((cs) => cs.name === "libre");
        if (index !== -1) {
          customServices.splice(index, 1);
        }

        customServices.push(libre);
        twpConfig.set("customServices", customServices);
        chrome.runtime.sendMessage({ action: "createLibreService", libre });
      } catch (e) {
        alert(e);
      }
    };

    $("#removeLibre").onclick = () => {
      const customServices = twpConfig.get("customServices");
      const index = customServices.findIndex((cs) => cs.name === "libre");

      if (index !== -1) {
        customServices.splice(index, 1);
        twpConfig.set("customServices", customServices);
        chrome.runtime.sendMessage(
          { action: "removeLibreService" },
          checkedLastError
        );
      }

      if (twpConfig.get("textTranslatorService") === "libre") {
        twpConfig.set(
          "textTranslatorService",
          twpConfig.get("pageTranslatorService")
        );
      }

      $("#libreURL").value = "";
      $("#libreKEY").value = "";
    };

    const libre = twpConfig
      .get("customServices")
      .find((cs) => cs.name === "libre");
    if (libre) {
      $("#libreURL").value = libre.url;
      $("#libreKEY").value = libre.apiKey;
    }

    async function testDeepLFreeApiKey(apiKey) {
      return await new Promise((resolve) => {
        const xhttp = new XMLHttpRequest();
        xhttp.open("GET", "https://api-free.deepl.com/v2/usage");
        xhttp.responseType = "json";
        xhttp.setRequestHeader("Authorization", "DeepL-Auth-Key " + apiKey);
        xhttp.onload = () => {
          resolve(xhttp.response);
        };
        xhttp.send();
      });
    }

    $("#addDeepL").onclick = async () => {
      const deepl_freeapi = {
        name: "deepl_freeapi",
        apiKey: $("#deeplKEY").value,
      };
      try {
        const response = await testDeepLFreeApiKey(deepl_freeapi.apiKey);
        $("#deeplApiResponse").textContent = JSON.stringify(response);
        if (response) {
          const customServices = twpConfig.get("customServices");

          const index = customServices.findIndex(
            (cs) => cs.name === "deepl_freeapi"
          );
          if (index !== -1) {
            customServices.splice(index, 1);
          }

          customServices.push(deepl_freeapi);
          twpConfig.set("customServices", customServices);
          chrome.runtime.sendMessage({
            action: "createDeeplFreeApiService",
            deepl_freeapi,
          });
        } else {
          alert("Invalid API key");
        }
      } catch (e) {
        alert(e);
      }
    };

    $("#removeDeepL").onclick = () => {
      const customServices = twpConfig.get("customServices");
      const index = customServices.findIndex(
        (cs) => cs.name === "deepl_freeapi"
      );
      if (index !== -1) {
        customServices.splice(index, 1);
        twpConfig.set("customServices", customServices);
        chrome.runtime.sendMessage(
          { action: "removeDeeplFreeApiService" },
          checkedLastError
        );
      }
      $("#deeplKEY").value = "";
      $("#deeplApiResponse").textContent = "";
    };

    const deepl_freeapi = twpConfig
      .get("customServices")
      .find((cs) => cs.name === "deepl_freeapi");
    if (deepl_freeapi) {
      $("#deeplKEY").value = deepl_freeapi.apiKey;
      testDeepLFreeApiKey(deepl_freeapi.apiKey).then((response) => {
        $("#deeplApiResponse").textContent = JSON.stringify(response);
      });
    }

  });

window.scrollTo({
  top: 0,
});
