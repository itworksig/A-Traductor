// Run this function with the Playwright browser tool. Browser APIs are mocked;
// this verifies UI behavior, not live provider connectivity or extension installation.
async (page) => {
  const context = await page.context().browser().newContext();
  page = await context.newPage();
  await page.setViewportSize({width:1100,height:850});
  const origin = 'http://127.0.0.1:8765';
  const messages = await (await page.request.get(origin + '/_locales/zh_CN/messages.json')).json();
  await page.addInitScript(messages => {
    window.calls = [];
    window.saved = { uiLanguage:'zh-CN', targetLanguages:['zh-CN','en','ja'], targetLanguage:'zh-CN', darkMode:'no' };
    window.chrome = {
      runtime:{ getURL:p=>location.origin+p, getManifest:()=>({version:'10.0.2',commands:{}}), sendMessage:(r,cb)=>cb?.(), openOptionsPage:()=>window.calls.push({action:'options'}), onMessage:{addListener:()=>{}} },
      storage:{local:{get:(k,cb)=>setTimeout(()=>cb(window.saved),0),set:o=>Object.assign(window.saved,o)},onChanged:{addListener:()=>{}}},
      i18n:{getAcceptLanguages:cb=>cb(['zh-CN']),getUILanguage:()=> 'zh-CN',getMessage:k=>messages[k]?.message||k,detectLanguage:(text,cb)=>cb({languages:[{language:'en',percentage:100}]})},
      tabs:{detectLanguage:(id,cb)=>cb("en"),query:(q,cb)=>setTimeout(()=>cb([{id:1,url:'https://example.com'}]),0),create:()=>{},sendMessage:(id,r,options,cb)=>{
        if(typeof options==='function') cb=options;
        window.calls.push(r);
        if (["translatePage", "swapTranslationService"].includes(r.action)) {
          setTimeout(() => {
            chrome.runtime.lastError = { message: "The message port closed before a response was received." };
            cb?.();
            delete chrome.runtime.lastError;
          }, 0);
          return;
        }
        const values={getOriginalTabLanguage:'en',getCurrentPageLanguage:'en',getCurrentPageLanguageState:'original',getCurrentPageTranslatorService:'google'};
        setTimeout(()=>cb?.(values[r.action]),0);
      }}
    };
  }, messages);
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  await page.goto(origin+'/popup/popup.html');
  await page.waitForFunction(()=>document.querySelector('#quickTarget')?.options.length>10);
  await page.locator('.tabButton[value="original"]').click();
  await page.waitForFunction(()=>document.querySelector('#pageStatus').textContent.includes('正在显示原文'));
  if (await page.locator('#pageStatus').evaluate(el=>el.classList.contains('error'))) throw Error('Restore falsely reported an unreachable page');
  await page.locator('#quickTarget').selectOption('en');
  if (!await page.locator('#sameLanguageHint').isVisible()) throw Error('Same-language hint missing');
  await page.locator('#quickTarget').selectOption('zh-CN');
  if (await page.locator('#sameLanguageHint').isVisible()) throw Error('Different-language hint is stale');
  await page.locator('.tabButton').nth(1).click();
  await page.waitForFunction(()=>window.calls.some(r=>r.action==='translatePage'&&r.targetLanguage==='zh-CN'));
  await page.locator('#quickTarget').selectOption('ja');
  await page.locator('.tabButton').nth(1).click();
  await page.locator('#quickTarget').selectOption('de');
  await page.locator('#btnRetranslatePage').click();
  await page.waitForFunction(()=>document.querySelector('#pageStatus').textContent.includes('已请求翻译'));
  await page.locator('#quickService').selectOption('bing');
  await page.locator('summary').click();
  await page.locator('#cbShowTranslateSelectedButton').uncheck();
  await page.locator('#btnMenu').click();
  await page.keyboard.press('Escape');
  const state=await page.evaluate(()=>({requests:window.calls,saved:window.saved,menuClosed:document.querySelector('#customOptionsMenu').hidden}));
  if(!state.requests.some(r=>r.action==='translatePage'&&r.targetLanguage==='ja'&&r.persistSite)) throw Error('Translation request missing');
  if(!state.requests.some(r=>r.action==='translatePage'&&r.targetLanguage==='de')) throw Error('Retranslate ignored language selection');
  if(state.saved.pageTranslatorService!=='bing'||state.saved.showTranslateSelectedButton!=='no'||!state.menuClosed) throw Error('Settings/menu regression');
  await page.locator('summary').click();
  await page.locator('.popupShell').screenshot({path:'output/playwright/popup-light.png'});
  await page.evaluate(()=>{twpConfig.set('darkMode','yes');twpTheme.refresh();});
  await page.locator('.popupShell').screenshot({path:'output/playwright/popup-dark.png'});
  await page.locator('a[href="popup-translate-text.html"]').click();
  await page.locator('#eOrigText').fill('Hello world');
  await page.waitForFunction(()=>document.querySelector('#eTextTranslated').textContent.includes('失败'));
  await page.locator('#eOrigText').fill('');
  await page.waitForFunction(()=>document.querySelector('#eTextTranslated').textContent==='');
  if(errors.length) throw Error(errors.join('\n'));
  // A missing receiver must disable page actions and explain what to do.
  await page.addInitScript(()=>{
    chrome.tabs.sendMessage=(id,r,options,cb)=>{
      if(typeof options==='function') cb=options;
      chrome.runtime.lastError={message:'Could not establish connection'};
      cb?.();
      delete chrome.runtime.lastError;
    };
  });
  await page.goto(origin+'/popup/popup.html');
  await page.waitForFunction(()=>document.querySelector('#pageStatus').classList.contains('error'));
  if(!await page.locator('#btnRetranslatePage').isDisabled()) throw Error('Unavailable page action is enabled');
  await context.close();
  return {passed:['same-language hint','Chinese target delivered','restore without a reply','closed-port fallback','language selection','translate request','provider selection','reading preference persistence','keyboard menu dismissal','light/dark screenshots','text failure feedback','empty input','restricted page'],errors};
}
