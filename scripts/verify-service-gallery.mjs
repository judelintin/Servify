import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.SERVIFY_PLAYWRIGHT_PATH ?? 'C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const sharp = require('sharp');
const base = process.env.SERVIFY_MARKETING_URL ?? 'http://127.0.0.1:3001';
const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
function luminance(rgb) {return rgb.map(x => {const n=x/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);}
async function contrast(target) {
  const saved = await target.evaluate(el => {const css=getComputedStyle(el);return {style:el.getAttribute('style'),color:css.color.match(/[\d.]+/g).slice(0,3).map(Number),threshold:parseFloat(css.fontSize)>=24 || parseFloat(css.fontSize)>=18.66 && Number(css.fontWeight)>=700 ? 3 : 4.5};});
  await target.evaluate(el => el.style.setProperty('color','transparent','important'));
  const capture = await target.screenshot();
  const pixels = await sharp(capture).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  await target.evaluate((el,style)=>{if(style===null)el.removeAttribute('style');else el.setAttribute('style',style);},saved.style);
  const front=luminance(saved.color);let minimum=Infinity;
  for(let i=0;i<pixels.data.length;i+=12){const back=luminance([...pixels.data.subarray(i,i+3)]);minimum=Math.min(minimum,(Math.max(front,back)+.05)/(Math.min(front,back)+.05));}
  if(minimum<saved.threshold){await writeFile('artifacts/homepage-consolidation/contrast-failure.png',capture);console.log(await target.evaluate(el=>({text:el.textContent,hover:el.closest('a').matches(':hover'),focus:el.closest('a')===document.activeElement,opacity:getComputedStyle(el.closest('a').querySelector('[data-service-photo]')).opacity})));}
  assert(minimum>=saved.threshold,`Photographic card text contrast ${minimum.toFixed(2)} requires ${saved.threshold}`);
}
try {
  await mkdir('artifacts/homepage-consolidation',{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(base,{waitUntil:'networkidle'});
  // Exclude development tooling from sampled product contrast and review captures.
  await page.addStyleTag({content:'nextjs-portal { display: none !important; }'});
  const gallery=page.locator('#services'),cards=gallery.locator('[data-service-card]');
  assert.equal(await cards.count(),6);assert.equal(await page.locator('#professionals').count(),1);
  assert.equal(await page.getByRole('link',{name:'Explore the professional experience',exact:true}).count(),1);
  assert.equal(await page.locator('#clarity-title,.request-feature,.professional-feature').count(),0);
  assert.equal(await page.locator('#how-it-works .journey-grid > li').count(),4);
  assert.equal(await page.locator('#professionals .professional-card').count(),3);
  for(const width of [320,390,430,768,1024,1440]) {
    await page.setViewportSize({width,height:1000});await gallery.scrollIntoViewIfNeeded();
    await cards.locator('img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
    await page.mouse.move(0,0);await page.evaluate(()=>document.activeElement?.blur());
    assert.equal(await cards.first().locator('[data-service-photo]').evaluate(el=>getComputedStyle(el).opacity),'0','Clean resting state');
    const boxes=await cards.evaluateAll(items=>items.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,right:r.right,y:r.y,height:r.height};}));
    assert(boxes.every(box=>box.x>=0&&box.right<=width&&box.height>=250),'Comfortable cards within viewport');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No page overflow at '+width);
    for(const card of await cards.all()) {
      const label=await card.getByRole('heading').innerText();
      await card.hover();
      assert.equal(await card.locator('[data-service-photo]').evaluate(el=>getComputedStyle(el).opacity),'1','Hover photo: '+label);
      await contrast(card.locator('h3'));await contrast(card.locator('p'));
      await page.keyboard.press('Tab');await card.focus();
      assert(await card.evaluate(el=>el===document.activeElement&&getComputedStyle(el).outlineStyle!=='none'),'Keyboard focus visible');
      assert.equal(await card.locator('[data-service-photo]').evaluate(el=>getComputedStyle(el).opacity),'1','Keyboard photo');
    }
    for(const href of await page.locator('a[href*="#"]').evaluateAll(links=>links.map(el=>el.getAttribute('href')))) {
      if(href.startsWith('/#')||href.startsWith('#'))assert.equal(await page.locator('[id='+JSON.stringify(href.split('#')[1])+']').count(),1,'Existing anchor '+href);
    }
    if([390,1440].includes(width)){await page.mouse.move(0,0);await page.evaluate(()=>document.activeElement?.blur());await gallery.screenshot({path:`artifacts/homepage-consolidation/gallery-${width}.png`});await page.locator('#professionals').screenshot({path:`artifacts/homepage-consolidation/professionals-${width}.png`});}
  }
  await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'no-preference'});await cards.first().hover();await page.waitForTimeout(650);
  assert.notEqual(await cards.first().locator('[data-service-photo]').evaluate(el=>getComputedStyle(el).transform),'none','Subtle image zoom');
  await gallery.screenshot({path:'artifacts/homepage-consolidation/gallery-hover-1440.png'});
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await cards.first().locator('[data-service-photo]').evaluate(el=>getComputedStyle(el).transitionDuration),'0s','Reduced motion disables transitions');
  await page.keyboard.press('Tab');await cards.first().focus();await page.keyboard.press('Enter');await page.waitForURL('**/#app');
  const touch=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),mobile=await touch.newPage();await mobile.goto(base,{waitUntil:'networkidle'});await mobile.addStyleTag({content:'nextjs-portal { display: none !important; }'});
  for(const width of [320,390,430]){await mobile.setViewportSize({width,height:844});await mobile.locator('#services').scrollIntoViewIfNeeded();assert(await mobile.locator('[data-service-photo]').evaluateAll(images=>images.every(img=>getComputedStyle(img).opacity==='1')),'Touch photos always visible');await mobile.locator('#services').screenshot({path:`artifacts/homepage-consolidation/gallery-touch-${width}.png`});}
  await touch.close();
  const noJs=await browser.newContext({javaScriptEnabled:false,viewport:{width:1440,height:1000}}),staticPage=await noJs.newPage();await staticPage.goto(base);const staticCard=staticPage.locator('[data-service-card]').first();await staticCard.hover();await staticPage.waitForTimeout(650);assert.equal(await staticCard.locator('[data-service-photo]').evaluate(el=>getComputedStyle(el).opacity),'1','CSS hover works without JS');await noJs.close();
  assert.deepEqual(errors,[]);
  console.log('PASS consolidated homepage and six photo cards: six widths, hover/keyboard/touch/no-JS, readable contrast over images, reduced motion, preserved anchors/app preview, one professional CTA, no overflow or browser errors.');
} finally {await browser.close();}
