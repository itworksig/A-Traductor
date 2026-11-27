"use strict";

var $ = document.querySelector.bind(document);

twpConfig
  .onReady()
  .then(() => twpI18n.updateUiMessages())
  .then(() => {
    twpI18n.translateDocument();
    const popupSectionCount = 0;

    $("#btnImproveTranslation").onclick = () => {
      window.location = "improve-translation.html";
    };
    $("#btnClosePopup").onclick = () => {
      window.close();
    };
    function buildCustomOptionsMenu() {
      const menu = $("#customOptionsMenu");
      menu.textContent = "";
      Array.from($("#btnOptions").options).forEach((option) => {
        const isVisible =
          !option.disabled &&
          !option.hidden &&
          option.style.display !== "none";
        if (!isVisible) return;

        const menuItem = document.createElement("button");
        menuItem.type = "button";
        menuItem.className = "customOption";
        menuItem.textContent = option.textContent;
        menuItem.onclick = (event) => {
          event.stopPropagation();
          setCustomOptionsMenuVisible(false);
          $("#btnOptions").value = option.value;
          $("#btnOptions").dispatchEvent(new Event("change"));
        };
        menu.appendChild(menuItem);
      });
    }

    function setCustomOptionsMenuVisible(visible) {
      $("#customOptionsMenu").hidden = !visible;
      $("#btnMenu").setAttribute("aria-expanded", String(visible));
      if (visible) $("#customOptionsMenu button")?.focus();
      $(".popupShell").classList.toggle("menuOpen", visible);
    }

    $("#btnMenu").onclick = (event) => {
      event.stopPropagation();
      buildCustomOptionsMenu();
      setCustomOptionsMenuVisible($("#customOptionsMenu").hidden);
    };

    document.addEventListener("click", (event) => {
      if (!$("#divMenu").contains(event.target)) {
        setCustomOptionsMenuVisible(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setCustomOptionsMenuVisible(false);
        $("#btnMenu").focus();
      }
    });
    $("#openSettings").onclick = () => chrome.runtime.openOptionsPage();
    const status = (key, error = false) => {
      $("#pageStatus").textContent = twpI18n.getMessage(key);
      $("#pageStatus").classList.toggle("error", error);
    };
    let commandRevision = 0;
    function sendPageCommand(tabId, request, successStatus) {
      const revision = ++commandRevision;
      twpPageMessaging.sendCommand(tabId, request, (reachable) => {
        if (revision !== commandRevision) return;
        pageAvailable = reachable;
        status(reachable ? successStatus : "workspaceUnavailable", !reachable);
      });
    }
    // Probe the top frame before enabling page actions. Restricted pages have no receiver.
    let pageAvailable = false;
    const pageButtons = [...document.querySelectorAll(".tabButton"), $("#btnRetranslatePage"), $("#btnImproveTranslation")];
    pageButtons.forEach(button => button.disabled = true);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (chrome.runtime.lastError || !tabs?.[0]?.id) {
        status("workspaceUnavailable", true);
        return;
      }
      chrome.tabs.sendMessage(tabs[0].id, { action: "getCurrentPageLanguageState" }, { frameId: 0 }, state => {
        pageAvailable = !chrome.runtime.lastError && !!state;
        pageButtons.forEach(button => button.disabled = !pageAvailable);
        if (commandRevision === 0) {
          status(pageAvailable ? (state === "translated" ? "workspaceActive" : "workspaceReady") : "workspaceUnavailable", !pageAvailable);
        }
      });
    });
    let popupPanelSection = 0;

    function updatePopupSection() {
      document.querySelectorAll("[data-popupPanelSection]").forEach((node) => {
        const nodePopupPanelSection = parseInt(
          node.getAttribute("data-popupPanelSection")
        );
        if (isNaN(nodePopupPanelSection)) return;

        if (nodePopupPanelSection > popupPanelSection) {
          node.style.display = "none";
        } else {
          node.style.display = "block";
        }
      });

      document.querySelectorAll("[data-popupPanelSection2]").forEach((node) => {
        const nodePopupPanelSection2 = parseInt(
          node.getAttribute("data-popupPanelSection2")
        );
        if (isNaN(nodePopupPanelSection2)) return;

        if (nodePopupPanelSection2 <= popupPanelSection) {
          node.style.display = "none";
        } else {
          node.style.display = "block";
        }
      });

      $("#more").style.display = "block";
      $("#less").style.display = "block";

      if (popupPanelSection >= popupSectionCount) {
        $("#more").style.display = "none";
      } else if (popupPanelSection <= 0) {
        $("#less").style.display = "none";
      }
    }
    updatePopupSection();

    $("#more").onclick = (e) => {
      if (popupPanelSection < popupSectionCount) {
        popupPanelSection++;
        updatePopupSection();
      }
      twpConfig.set("popupPanelSection", popupPanelSection);
    };
    $("#less").onclick = (e) => {
      if (popupPanelSection > 0) {
        popupPanelSection--;
        updatePopupSection();
      }
      twpConfig.set("popupPanelSection", popupPanelSection);
    };

    let originalTabLanguage = "und";
    let currentPageLanguage = "und";
    let currentPageLanguageState = "original";
    let currentPageTranslatorService = twpConfig.get("pageTranslatorService");

    const twpButtons = document.querySelectorAll(".tabButton");
    const serviceDisplayNames = {
      google: "Google Translate",
      bing: "Bing Translate",
      yandex: "Yandex Translate",
      openrouter: "OpenRouter AI",
      aihubmix: "AiHubMix AI",
      customai: "Custom AI",
    };

    function getServiceDisplayName(serviceName) {
      return serviceDisplayNames[serviceName] || serviceName;
    }

    twpButtons.forEach((button) => {
      button.addEventListener("click", (event) => {
        const selectedButton = event.currentTarget;
        const selectedTargetLanguage = selectedButton.value;
        twpButtons.forEach((button) => {
          button.classList.remove("w3-buttonSelected");
        });
        selectedButton.classList.add("w3-buttonSelected");

        currentPageLanguage = selectedTargetLanguage;
        if (currentPageLanguage === "original") {
          currentPageLanguageState = "original";
        } else {
          currentPageLanguageState = "translated";
          twpConfig.setTargetLanguage(selectedTargetLanguage);
        }

        chrome.tabs.query(
          {
            active: true,
            currentWindow: true,
          },
          (tabs) => {
        if (!tabs || !tabs[0] || !tabs[0].url) { checkedLastError(); return; }
            sendPageCommand(
              tabs[0].id,
              {
                action: "translatePage",
                targetLanguage: selectedTargetLanguage || "original",
                persistSite: selectedTargetLanguage !== "original",
              },
              selectedTargetLanguage === "original" ? "workspaceOriginal" : "workspaceRequested"
            );
          }
        );
      });
    });

    $("#btnRetranslatePage").onclick = () => {
      const targetLanguage = $("#quickTarget").value || twpConfig.get("targetLanguages")[0];
      currentPageLanguage = targetLanguage;
      currentPageLanguageState = "translated";
      twpConfig.setTargetLanguage(targetLanguage);
      twpButtons.forEach((button) => {
        button.classList.toggle(
          "w3-buttonSelected",
          button.value === targetLanguage
        );
      });
      chrome.tabs.query(
        {
          active: true,
          currentWindow: true,
        },
        (tabs) => {
        if (!tabs || !tabs[0] || !tabs[0].url) { checkedLastError(); return; }
          sendPageCommand(
            tabs[0].id,
            {
              action: "translatePage",
              targetLanguage,
              persistSite: true,
            },
            "workspaceRequested"
          );
        }
      );
    };

    function updateLanguageHint() {
      // Keep translation available for mixed-language pages; explain why a
      // same-language request may leave the main page text unchanged.
      $("#sameLanguageHint").hidden = originalTabLanguage === "und" ||
        $("#quickTarget").value !== originalTabLanguage;
    }
    const preferredTargetLanguage = twpConfig.get("targetLanguage") || twpConfig.get("targetLanguages")[0];
    const languageList = twpLang.getLanguageList();
    Object.entries(languageList).sort((a,b) => a[1].localeCompare(b[1])).forEach(([code,name]) => {
      const option = document.createElement("option");
      option.value = code; option.textContent = name;
      $("#quickTarget").appendChild(option);
    });
    $("#quickTarget").value = preferredTargetLanguage;
    $("#quickTarget").onchange = event => {
      twpConfig.setTargetLanguage(event.target.value, true);
      twpButtons[1].value = event.target.value;
      twpButtons[1].textContent = twpI18n.getMessage("btnTranslate");
      updateLanguageHint();
    };
    const availableServices = twpConfig.get("enabledServices").filter(name => name !== "deepl");
    if (!availableServices.includes(currentPageTranslatorService)) availableServices.push(currentPageTranslatorService);
    availableServices.forEach(name => {
      const option = document.createElement("option");
      option.value = name; option.textContent = getServiceDisplayName(name);
      $("#quickService").appendChild(option);
    });
    $("#quickService").value = currentPageTranslatorService;
    $("#quickService").onchange = event => {
      currentPageTranslatorService = event.target.value;
      twpConfig.set("pageTranslatorService", currentPageTranslatorService);
      updateInterface();
      if (pageAvailable) chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        if (!tabs[0]) return;
        sendPageCommand(tabs[0].id, { action: "swapTranslationService", newServiceName: currentPageTranslatorService }, currentPageLanguageState === "translated" ? "workspaceRequested" : "workspaceOriginal");
      });
    };
    twpButtons[1].value = preferredTargetLanguage;
    twpButtons[1].textContent = twpI18n.getMessage("btnTranslate");

    chrome.tabs.query(
      {
        active: true,
        currentWindow: true,
      },
      (tabs) => {
        if (!tabs || !tabs[0] || !tabs[0].url) { checkedLastError(); return; }
        chrome.tabs.sendMessage(
          tabs[0].id,
          {
            action: "getOriginalTabLanguage",
          },
          {
            frameId: 0,
          },
          (tabLanguage) => {
            checkedLastError();
            if (
              !tabLanguage ||
              (tabLanguage = twpLang.fixTLanguageCode(tabLanguage))
            ) {
              originalTabLanguage = tabLanguage || "und";
              $("#originalLanguageName").textContent =
                twpLang.codeToLanguage(originalTabLanguage);
              updateInterface();
            }
          }
        );

        chrome.tabs.sendMessage(
          tabs[0].id,
          {
            action: "getCurrentPageLanguage",
          },
          {
            frameId: 0,
          },
          (pageLanguage) => {
            checkedLastError();
            if (pageLanguage) {
              currentPageLanguage = pageLanguage;
              updateInterface();
            }
          }
        );

        chrome.tabs.sendMessage(
          tabs[0].id,
          {
            action: "getCurrentPageLanguageState",
          },
          {
            frameId: 0,
          },
          (pageLanguageState) => {
            checkedLastError();
            if (pageLanguageState) {
              currentPageLanguageState = pageLanguageState;
              updateInterface();
            }
          }
        );

        chrome.tabs.sendMessage(
          tabs[0].id,
          {
            action: "getCurrentPageTranslatorService",
          },
          {
            frameId: 0,
          },
          (pageTranslatorService) => {
            checkedLastError();
            if (pageTranslatorService) {
              currentPageTranslatorService = pageTranslatorService;
              updateInterface();
            }
          }
        );
      }
    );

    function updateInterface() {
      updateLanguageHint();
      $("#quickService").value = currentPageTranslatorService;
      if (currentPageTranslatorService == "yandex") {
        $("#btnOptions option[value='translateInExternalSite']").textContent =
          twpI18n.getMessage("msgOpenOnYandexTranslator");
        $("#iconTranslate").setAttribute(
          "src",
          "/icons/yandex-translate-32.png"
        );
      } else if (currentPageTranslatorService == "bing") {
        $("#btnOptions option[value='translateInExternalSite']").textContent =
          twpI18n.getMessage("btnOpenOnGoogleTranslate");
        $("#iconTranslate").setAttribute("src", "/icons/bing-translate-32.png");
      } else if (currentPageTranslatorService == "openrouter") {
        $("#btnOptions option[value='translateInExternalSite']").textContent =
          twpI18n.getMessage("btnOpenOnGoogleTranslate");
        $("#iconTranslate").setAttribute(
          "src",
          "/icons/google-translate-32.png"
        );
      } else if (currentPageTranslatorService == "aihubmix") {
        $("#btnOptions option[value='translateInExternalSite']").textContent =
          twpI18n.getMessage("btnOpenOnGoogleTranslate");
        $("#iconTranslate").setAttribute(
          "src",
          "/icons/google-translate-32.png"
        );
      } else if (currentPageTranslatorService == "customai") {
        $("#btnOptions option[value='translateInExternalSite']").textContent =
          twpI18n.getMessage("btnOpenOnGoogleTranslate");
        $("#iconTranslate").setAttribute(
          "src",
          "/icons/google-translate-32.png"
        );
      } else {
        // google
        $("#btnOptions option[value='translateInExternalSite']").textContent =
          twpI18n.getMessage("btnOpenOnGoogleTranslate");
        $("#iconTranslate").setAttribute(
          "src",
          "/icons/google-translate-32.png"
        );
      }
      $("#serviceFooterLabel").textContent = getServiceDisplayName(
        currentPageTranslatorService
      );

      twpButtons.forEach((button) => {
        button.classList.remove("w3-buttonSelected");
        if (
          (currentPageLanguageState !== "translated" &&
            button.value === "original") ||
          (currentPageLanguageState === "translated" &&
            button.value === currentPageLanguage)
        ) {
          button.classList.add("w3-buttonSelected");
        }
      });

      if (originalTabLanguage !== "und") {
        $("#cbAlwaysTranslateThisLang").checked =
          twpConfig.get("alwaysTranslateLangs").indexOf(originalTabLanguage) !==
          -1;
        $("#lblAlwaysTranslateThisLang").textContent = twpI18n.getMessage(
          "lblAlwaysTranslate",
          twpLang.codeToLanguage(originalTabLanguage)
        );
        $("#cbAlwaysTranslateThisLang").removeAttribute("disabled");
        $("#lblShowTranslatedWhenHoveringThisLang").textContent = twpI18n.getMessage("lblShowTranslatedWhenHoveringThisLang", twpLang.codeToLanguage(originalTabLanguage));

        $("#cbShowTranslatedWhenHoveringThisLang").checked =
          twpConfig
            .get("langsToTranslateWhenHovering")
            .indexOf(originalTabLanguage) !== -1;
        $("#cbShowTranslatedWhenHoveringThisLang").removeAttribute("disabled");

        const neverTranslateLangText = twpI18n.getMessage(
          "btnNeverTranslateThisLanguage"
        );
        if (
          twpConfig.get("neverTranslateLangs").indexOf(originalTabLanguage) ===
          -1
        ) {
          $("option[data-i18n=btnNeverTranslateThisLanguage]").textContent =
            neverTranslateLangText;
        } else {
          $("option[data-i18n=btnNeverTranslateThisLanguage]").textContent =
            "✔ " + neverTranslateLangText;
        }
        $("option[data-i18n=btnNeverTranslateThisLanguage]").style.display =
          "block";
      }
    }
    updateInterface();

    function enableDarkMode() { document.body.classList.add("dark"); }
    function disableDarkMode() { document.body.classList.remove("dark"); }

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

    chrome.tabs.query(
      {
        active: true,
        currentWindow: true,
      },
      (tabs) => {
        if (!tabs || !tabs[0] || !tabs[0].url) { checkedLastError(); return; }
        $("#cbAlwaysTranslateThisLang").addEventListener("change", (e) => {
          const hostname = new URL(tabs[0].url).hostname;
          if (e.target.checked) {
            twpConfig.addLangToAlwaysTranslate(originalTabLanguage, hostname);
          } else {
            twpConfig.removeLangFromAlwaysTranslate(originalTabLanguage);
          }
        });

        $("#cbAlwaysTranslateThisSite").addEventListener("change", (e) => {
          const hostname = new URL(tabs[0].url).hostname;
          if (e.target.checked) {
            twpConfig.addSiteToAlwaysTranslate(hostname);
          } else {
            twpConfig.removeSiteFromAlwaysTranslate(hostname);
          }
        });

        $("#cbShowTranslateSelectedButton").addEventListener("change", (e) => {
          if (e.target.checked) {
            twpConfig.set("showTranslateSelectedButton", "yes");
          } else {
            twpConfig.set("showTranslateSelectedButton", "no");
          }
        });

        $("#cbShowOriginalWhenHovering").addEventListener("change", (e) => {
          if (e.target.checked) {
            twpConfig.set("showOriginalTextWhenHovering", "yes");
          } else {
            twpConfig.set("showOriginalTextWhenHovering", "no");
          }
        });

        $("#cbShowTranslatedWhenHoveringThisSite").addEventListener(
          "change",
          (e) => {
            const hostname = new URL(tabs[0].url).hostname;
            if (e.target.checked) {
              twpConfig.addSiteToTranslateWhenHovering(hostname);
            } else {
              twpConfig.removeSiteFromTranslateWhenHovering(hostname);
            }
          }
        );

        $("#cbShowTranslatedWhenHoveringThisLang").addEventListener(
          "change",
          (e) => {
            if (e.target.checked) {
              twpConfig.addLangToTranslateWhenHovering(originalTabLanguage);
            } else {
              twpConfig.removeLangFromTranslateWhenHovering(
                originalTabLanguage
              );
            }
          }
        );

        $("#cbShowTranslateSelectedButton").checked =
          twpConfig.get("showTranslateSelectedButton") == "yes" ? true : false;
        $("#cbShowOriginalWhenHovering").checked =
          twpConfig.get("showOriginalTextWhenHovering") == "yes" ? true : false;

        const hostname = new URL(tabs[0].url).hostname;
        $("#cbAlwaysTranslateThisSite").checked =
          twpConfig.get("alwaysTranslateSites").indexOf(hostname) !== -1;
        $("#cbShowTranslatedWhenHoveringThisSite").checked =
          twpConfig.get("sitesToTranslateWhenHovering").indexOf(hostname) !==
          -1;

      }
    );

    $("#btnOptions").addEventListener("change", (event) => {
      const btnOptions = event.target;

      chrome.tabs.query(
        {
          active: true,
          currentWindow: true,
        },
        (tabs) => {
        if (!tabs || !tabs[0] || !tabs[0].url) { checkedLastError(); return; }
          const hostname = new URL(tabs[0].url).hostname;
          switch (btnOptions.value) {
            case "changeLanguage":
              location = chrome.runtime.getURL(
                "/popup/improve-translation.html"
              );
              break;
            case "alwaysTranslateThisSite":
              if (
                twpConfig.get("alwaysTranslateSites").indexOf(hostname) === -1
              ) {
                twpConfig.addSiteToAlwaysTranslate(hostname);
              } else {
                twpConfig.removeSiteFromAlwaysTranslate(hostname);
              }
              window.close();
              break;
            case "neverTranslateThisSite":
              if (
                twpConfig.get("neverTranslateSites").indexOf(hostname) === -1
              ) {
                twpConfig.addSiteToNeverTranslate(hostname);
              } else {
                twpConfig.removeSiteFromNeverTranslate(hostname);
              }
              window.close();
              break;
            case "alwaysTranslateThisLanguage":
              if (
                twpConfig
                  .get("alwaysTranslateLangs")
                  .indexOf(originalTabLanguage) === -1
              ) {
                twpConfig.addLangToAlwaysTranslate(
                  originalTabLanguage,
                  hostname
                );
              } else {
                twpConfig.removeLangFromAlwaysTranslate(originalTabLanguage);
              }
              window.close();
              break;
            case "neverTranslateThisLanguage":
              if (
                twpConfig
                  .get("neverTranslateLangs")
                  .indexOf(originalTabLanguage) === -1
              ) {
                twpConfig.addLangToNeverTranslate(
                  originalTabLanguage,
                  hostname
                );
              } else {
                twpConfig.removeLangFromNeverTranslate(originalTabLanguage);
              }
              window.close();
              break;
            case "translateInExternalSite":
              chrome.tabs.query(
                {
                  active: true,
                  currentWindow: true,
                },
                (tabs) => {
        if (!tabs || !tabs[0] || !tabs[0].url) { checkedLastError(); return; }
                  if (currentPageTranslatorService === "yandex") {
                    tabsCreate(
                      `https://translate.yandex.com/translate?view=compact&url=${encodeURIComponent(
                        tabs[0].url
                      )}&lang=${twpConfig.get("targetLanguage").split("-")[0]}`
                    );
                  } else {
                    // google
                    tabsCreate(
                      `https://translate.google.com/translate?tl=${twpConfig.get(
                        "targetLanguage"
                      )}&u=${encodeURIComponent(tabs[0].url)}`
                    );
                  }
                }
              );
              break;
            case "moreOptions":
              tabsCreate(chrome.runtime.getURL("/options/options.html"));
              break;
            default:
              break;
          }
          btnOptions.value = "options";
        }
      );
    });

    chrome.tabs.query(
      {
        active: true,
        currentWindow: true,
      },
      (tabs) => {
        if (!tabs || !tabs[0] || !tabs[0].url) { checkedLastError(); return; }
        const hostname = new URL(tabs[0].url).hostname;
        const textNever = twpI18n.getMessage("btnNeverTranslate");
        if (twpConfig.get("neverTranslateSites").indexOf(hostname) === -1) {
          $("option[data-i18n=btnNeverTranslate]").textContent = textNever;
        } else {
          $("option[data-i18n=btnNeverTranslate]").textContent =
            "✔ " + textNever;
        }

        const textAlways = twpI18n.getMessage("btnAlwaysTranslate");
        if (twpConfig.get("alwaysTranslateSites").indexOf(hostname) === -1) {
          $("option[data-i18n=btnAlwaysTranslate]").textContent = textAlways;
        } else {
          $("option[data-i18n=btnAlwaysTranslate]").textContent =
            "✔ " + textAlways;
        }
      }
    );
  });
