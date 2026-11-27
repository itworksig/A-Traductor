// Visual/theme integration fixture: use a Playwright runner with src on port 8765.
// Page controllers are stubbed to isolate theme behavior from translation APIs.
async (page) => {
  const context = await page.context().browser().newContext({viewport:{width:1100,height:850}});
  page = await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*.js', route => route.request().url().endsWith('/lib/theme.js') ? route.continue() : route.fulfill({contentType:'application/javascript',body:''}));
  await page.addInitScript(()=>{
    let preference='no';
    const listeners=[];
    window.twpConfig={get:()=>preference,onReady:()=>Promise.resolve(),onChanged:fn=>listeners.push(fn)};
    window.setTheme=mode=>{preference=mode;listeners.forEach(fn=>fn('darkMode'));};
    window.chrome={runtime:{getURL:path=>location.origin+path}};
  });
  const screens=['popup/popup.html','popup/improve-translation.html','popup/popup-translate-text.html','popup/popup-translate-document.html','options/options.html','popup/old-popup.html'];
  const checked=[];
  for(const screen of screens) {
    await page.goto('http://127.0.0.1:8765/'+screen);
    await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');
    for(const [mode,expected] of [['no','rgb(255, 255, 255)'],['yes','rgb(25, 35, 34)']]) {
      await page.evaluate(mode=>window.setTheme(mode),mode);
      await page.waitForFunction(mode=>[...document.querySelectorAll('#btnApply,.tabButton:not([value="original"]),.w3-blue')].filter(e=>e.getBoundingClientRect().height).every(e=>getComputedStyle(e).backgroundColor===(mode==='yes'?'rgb(105, 203, 178)':'rgb(22, 117, 104)')),mode);
      const colors=await page.evaluate(()=>({body:getComputedStyle(document.body).backgroundColor,buttons:[...document.querySelectorAll('#btnApply,.tabButton:not([value="original"]),.w3-blue')].filter(e=>e.getBoundingClientRect().height).map(e=>getComputedStyle(e).backgroundColor)}));
      if(colors.body!==expected) throw Error(screen+' body mismatch '+JSON.stringify(colors));
      const accent=mode==='yes'?'rgb(105, 203, 178)':'rgb(22, 117, 104)';
      if(colors.buttons.some(color=>color!==accent)) throw Error(screen+' button mismatch '+JSON.stringify(colors));
      if(screen==='options/options.html') {
        const mismatches=await page.evaluate(()=>{
          const properties=['backgroundColor','color','borderRadius','borderTopWidth','fontSize','fontWeight','minHeight','paddingTop','paddingLeft'];
          const reference=getComputedStyle(document.querySelector('#languages button'));
          return [...document.querySelectorAll('.w3-main button')].filter(el=>properties.some(property=>getComputedStyle(el)[property]!==reference[property])).map(el=>el.id||el.textContent.trim());
        });
        if(mismatches.length)throw Error('Settings buttons differ from Languages: '+mismatches.join(', '));
        await page.locator('#experimental').screenshot({path:'output/playwright/buttons-experimental-'+mode+'.png'});
        await page.locator('#hotkeys').screenshot({path:'output/playwright/buttons-hotkeys-'+mode+'.png'});
        const contrast=await page.evaluate(()=>{
          const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
          const luminance=s=>rgb(s).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
          return [...document.querySelectorAll('.siteListDisclosure summary span,.ai-privacy-note,.forceTranslateRuleSelector')].map(el=>{
            let parent=el;
            while(parent&&getComputedStyle(parent).backgroundColor==='rgba(0, 0, 0, 0)')parent=parent.parentElement;
            const foreground=luminance(getComputedStyle(el).color);
            const background=luminance(getComputedStyle(parent||document.body).backgroundColor);
            return {text:el.textContent.trim().slice(0,60),ratio:(Math.max(foreground,background)+.05)/(Math.min(foreground,background)+.05)};
          });
        });
        if(contrast.some(item=>item.ratio<4.5))throw Error('Low text contrast '+JSON.stringify(contrast));
        await page.locator('#sites').screenshot({path:'output/playwright/theme-sites-'+mode+'.png'});
      }
      await page.screenshot({path:'output/playwright/theme-'+screen.split('/').pop().replace('.html','')+'-'+mode+'.png'});
    }
    await page.evaluate(()=>window.setTheme('auto'));
    await page.emulateMedia({colorScheme:'light'});
    await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');
    await page.emulateMedia({colorScheme:'dark'});
    await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
    await page.evaluate(()=>window.setTheme('no'));
    if(await page.evaluate(()=>document.documentElement.dataset.theme)!=='light') throw Error('Explicit preference ignored');
    checked.push(screen);
  }
  // The same stylesheet also styles actual overlay selectors inside a shadow root.
  await page.evaluate(()=>{
    const host=document.createElement('div');document.body.appendChild(host);
    const root=host.attachShadow({mode:'open'});
    root.innerHTML='<div id="originalText">Original</div><div id="eDivResult"><li class="selected">Selected</li>Translation</div>';
    twpTheme.attach(root);window.testHost=host;
  });
  await page.waitForFunction(()=>getComputedStyle(window.testHost.shadowRoot.querySelector('#originalText')).backgroundColor==='rgb(255, 255, 255)');
  await page.evaluate(()=>window.setTheme('yes'));
  await page.waitForFunction(()=>getComputedStyle(window.testHost.shadowRoot.querySelector('#originalText')).backgroundColor==='rgb(25, 35, 34)');
  if(errors.length) throw Error(errors.join('\n'));
  await context.close();
  return {checked,modes:['light','dark','system','explicit override'],shadowTheme:'passed',errors};
}
