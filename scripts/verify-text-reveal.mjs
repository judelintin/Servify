import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.SERVIFY_PLAYWRIGHT_PATH??'C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base=process.env.SERVIFY_MARKETING_URL??'http://127.0.0.1:3001';
const output='artifacts/text-reveal';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage(),errors=[],geometry=[];
 page.on('pageerror',e=>errors.push(e.message));
 for(const route of ['/','/about','/contact'])for(const width of [320,390,430,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.goto(base+route,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  geometry.push({route,width,headings:await page.locator('.app-site h1,.app-site h2').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return{text:el.textContent,x:r.x,width:r.width,height:r.height};}))});
  assert(await page.locator('[data-text-reveal]').evaluateAll(els=>els.every(el=>!el.hasAttribute('data-text-playing')&&[...el.querySelectorAll('.reveal-source')].every(s=>getComputedStyle(s).opacity==='1'))));
  const heading=page.getByRole('heading',{level:1});assert.equal(await heading.count(),1);assert((await heading.innerText()).trim().length>0);
 }
 if(process.env.SERVIFY_HEADING_BASELINE){const baseline=JSON.parse(await readFile(process.env.SERVIFY_HEADING_BASELINE,'utf8'));assert.equal(baseline.length,geometry.length);for(let i=0;i<baseline.length;i++){assert.equal(baseline[i].headings.length,geometry[i].headings.length);for(let j=0;j<baseline[i].headings.length;j++){const a=baseline[i].headings[j],b=geometry[i].headings[j];assert.equal(a.text,b.text);for(const key of ['x','width','height'])assert(Math.abs(a[key]-b[key])<.1,`${geometry[i].route} ${geometry[i].width}px ${a.text}: ${key} changed`);}}}
 await writeFile(path.join(output,'geometry.json'),JSON.stringify(geometry,null,2));
 await context.close();
 const normal=await browser.newContext({reducedMotion:'no-preference',viewport:{width:390,height:900}}),moving=await normal.newPage();moving.on('pageerror',e=>errors.push(e.message));
 await moving.goto(base);const hero=moving.locator('#home-title');await hero.locator('[data-glyph]').first().waitFor();await moving.waitForFunction(()=>document.querySelector('#home-title')?.hasAttribute('data-text-playing'));
 const wave=await hero.evaluate(el=>{const a=el.getAnimations({subtree:true}).filter(x=>x.effect.target?.classList.contains('reveal-glyph'));return a.map(x=>({delay:x.effect.getTiming().delay,keyframes:x.effect.getKeyframes().map(k=>k.transform)}));});
 assert(wave.length>15);assert(wave.at(-1).delay>wave[0].delay);assert(wave[0].keyframes[0].includes('Y'));
 await moving.screenshot({path:path.join(output,'hero-in-motion-390.png')});
 // Freeze decorative letters just before their end, then compare their final baseline with real text.
 await hero.evaluate(el=>{for(const a of el.getAnimations({subtree:true})){if(a.effect.target?.classList.contains('reveal-glyph')){a.pause();const t=a.effect.getTiming();a.currentTime=Number(t.delay)+Number(t.duration)-.01;}}});
 await moving.waitForTimeout(800);await hero.screenshot({path:path.join(output,'glyphs-at-rest.png')});
 await moving.evaluate(()=>dispatchEvent(new Event('resize')));assert.equal(await hero.getAttribute('data-text-playing'),null);await hero.screenshot({path:path.join(output,'original-text-at-rest.png')});
 assert.equal(await moving.getByRole('heading',{level:1,name:'Find the right person. Get it done.',exact:true}).count(),1);
 const section=moving.locator('#request-title');await section.scrollIntoViewIfNeeded();await moving.waitForFunction(()=>document.querySelector('#request-title')?.hasAttribute('data-text-playing'));
 assert(await section.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.effect.getKeyframes().some(k=>String(k.transform).includes('X')))));
 await moving.emulateMedia({reducedMotion:'reduce'});await moving.waitForFunction(()=>!document.querySelector('#request-title')?.hasAttribute('data-text-playing'),null,{timeout:5000});assert.equal(await section.getAttribute('data-text-playing'),null);
 await moving.emulateMedia({reducedMotion:'no-preference'});await moving.evaluate(()=>scrollTo(0,0));await section.scrollIntoViewIfNeeded();assert.equal(await section.getAttribute('data-text-playing'),null,'Completed headings must not replay');
 await moving.setViewportSize({width:1440,height:900});await moving.goto(base,{waitUntil:'networkidle'});await moving.waitForTimeout(1700);await moving.screenshot({path:path.join(output,'home-1440.png'),fullPage:true});await moving.setViewportSize({width:320,height:900});assert(await moving.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Completed glyphs cannot cause overflow after resizing');await normal.close();
 for(const disable of ['javascript','observer','animate']){
  const c=await browser.newContext({javaScriptEnabled:disable!=='javascript',viewport:{width:320,height:800}});
  if(disable!=='javascript')await c.addInitScript(kind=>{if(kind==='observer')delete window.IntersectionObserver;else Element.prototype.animate=undefined;},disable);
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base,{waitUntil:'networkidle'});assert(await p.locator('#home-title .reveal-source').evaluateAll(els=>els.every(e=>getComputedStyle(e).opacity==='1')));assert.equal(await p.locator('#home-title').getAttribute('data-text-playing'),null);await c.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS: 18 page/width layouts, approved heading metrics, stagger/direction, readable semantics, resize recovery, live reduced-motion cancellation, no replay, no-JS/observer/animation fallbacks; no page errors.');
}finally{await browser.close();}
