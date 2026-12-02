import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir, readFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.SERVIFY_PLAYWRIGHT_PATH??'C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base=process.env.SERVIFY_MARKETING_URL??'http://127.0.0.1:3001',output='artifacts/hero-tool-pattern';
await mkdir(output,{recursive:true});
const baseline=process.env.SERVIFY_HERO_BASELINE?JSON.parse(await readFile(process.env.SERVIFY_HERO_BASELINE,'utf8')):null;
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 for(const width of [320,390,430,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.goto(base,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  const layer=page.locator('[data-hero-tool-pattern]');assert.equal(await layer.count(),1);assert.equal(await layer.getAttribute('aria-hidden'),'true');
  assert.equal(await layer.locator('a,button,[tabindex]').count(),0);
  const state=await layer.evaluate(el=>{const s=getComputedStyle(el);return{position:s.position,pointerEvents:s.pointerEvents,clipped:s.overflowX,mask:s.maskImage,animations:el.getAnimations({subtree:true}).length,tools:[...el.querySelectorAll('svg')].map(svg=>({kind:svg.dataset.heroTool,focusable:svg.getAttribute('focusable'),opacity:Number(getComputedStyle(svg).opacity),display:getComputedStyle(svg).display,width:svg.getBoundingClientRect().width}))};});
  assert.equal(state.position,'absolute');assert.equal(state.pointerEvents,'none');assert.equal(state.clipped,'hidden');assert(state.mask.includes('radial-gradient'));assert.equal(state.animations,0);
  assert.equal(state.tools.length,10);assert(new Set(state.tools.map(t=>t.kind)).size>=8);assert(state.tools.every(t=>t.focusable==='false'&&t.opacity>0&&t.opacity<=.25));
  const shown=state.tools.filter(t=>t.display!=='none');assert.equal(shown.length,width<768?6:10);assert(shown.every(t=>t.width<= (width<768?65:120)),'Tool motif remains small');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow '+width);
  const boxes=await page.locator('.home-header,.site-hero,.site-hero-copy,#home-title,.site-hero .site-lead,.site-hero .button,.hero-note').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return{text:e.textContent,x:r.x,y:r.y,width:r.width,height:r.height,hero:e.matches(".site-hero")};}));
  if(baseline){const before=baseline.find(item=>item.width===width).boxes;assert.equal(boxes.length,before.length);for(let i=0;i<boxes.length;i++){assert.equal(boxes[i].text,before[i].text);if(boxes[i].hero){assert(Math.abs(boxes[i].x)<.1);assert(Math.abs(boxes[i].width-width)<.1);for(const key of ['y','height'])assert(Math.abs(boxes[i][key]-before[i][key])<.1);}else for(const key of ['x','y','width','height'])assert(Math.abs(boxes[i][key]-before[i][key])<.1,`Hero copy ${key} changed at ${width}px`);}}
  const cta=page.getByRole('link',{name:'Meet the Servify app',exact:true});assert(await cta.evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('a')===el;}),'Background cannot intercept CTA');
  if([320,390,430,1440].includes(width)){const hero=await page.locator('.site-hero').boundingBox();await page.screenshot({path:`${output}/hero-${width}.png`,clip:{x:0,y:0,width,height:Math.ceil(hero.y+hero.height)}});}
  await cta.focus();await page.keyboard.press('Enter');await page.waitForURL(url=>url.hash==='#app');
 }
 for(const route of ['/about','/contact']){await page.goto(base+route,{waitUntil:'networkidle'});assert.equal(await page.locator('[data-hero-tool-pattern]').count(),0);}
 const normal=await browser.newContext({reducedMotion:'no-preference',viewport:{width:1440,height:900}}),motion=await normal.newPage();motion.on('pageerror',e=>errors.push(e.message));await motion.goto(base,{waitUntil:'networkidle'});assert.equal(await motion.locator('[data-hero-tool-pattern]').evaluate(el=>el.getAnimations({subtree:true}).length),0);await motion.setViewportSize({width:320,height:900});assert(await motion.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await normal.close();
 const noJs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}}),staticPage=await noJs.newPage();await staticPage.goto(base,{waitUntil:'networkidle'});assert.equal(await staticPage.locator('[data-hero-tool]').evaluateAll(els=>els.filter(el=>getComputedStyle(el).display!=='none').length),6);assert(await staticPage.getByRole('heading',{level:1}).isVisible());await noJs.close();
 assert.deepEqual(errors,[]);console.log('PASS six widths: full-width hero, unchanged copy geometry, small low-contrast static tools, fewer mobile motifs, decorative semantics, keyboard/pointer CTA, no overflow, no-JS and reduced/normal motion; About/Contact unchanged; no browser errors.');
}finally{await browser.close();}
