import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.SERVIFY_PLAYWRIGHT_PATH??'C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const sharp=require('sharp');
const base=process.env.SERVIFY_MARKETING_URL??'http://127.0.0.1:3001';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
async function checkContrast(target) {
  const saved=await target.evaluate(el=>({style:el.getAttribute('style'),color:getComputedStyle(el).color.match(/[\d.]+/g).slice(0,3).map(Number)}));
  await target.evaluate(el=>el.style.setProperty('color','transparent','important'));
  const pixels=await sharp(await target.screenshot()).ensureAlpha().raw().toBuffer();
  await target.evaluate((el,style)=>{if(style===null)el.removeAttribute('style');else el.setAttribute('style',style);},saved.style);
  const lum=rgb=>rgb.map(v=>{const n=v/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
  const front=lum(saved.color);let min=Infinity;
  for(let i=0;i<pixels.length;i+=12){const back=lum([...pixels.subarray(i,i+3)]);min=Math.min(min,(Math.max(front,back)+.05)/(Math.min(front,back)+.05));}
  assert(min>=4.5,'Footer functional text contrast '+min.toFixed(2));
}
try{
  await mkdir('artifacts/marketing-footer',{recursive:true});
  const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  for(const route of ['/','/about','/contact'])for(const width of [320,390,430,768,1024,1440]){
    await page.setViewportSize({width,height:1000});await page.goto(base+route,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);await page.addStyleTag({content:'nextjs-portal{display:none!important}'});
    const footer=page.getByRole('contentinfo',{name:'Servify',exact:true});assert.equal(await footer.count(),1);
    await footer.scrollIntoViewIfNeeded();
    assert.equal(await footer.getByRole('navigation',{name:'Explore Servify',exact:true}).getByRole('link').count(),3);
    assert.equal(await footer.locator(':scope > div').count(),1,'Only the dark panel remains');
    assert.equal(await footer.locator(':scope > div').getByText('© 2026 Servify',{exact:true}).count(),1,'Copyright is inside the panel');
    const links=await footer.getByRole('link').evaluateAll(items=>items.map(el=>el.getAttribute('href')));
    assert.equal(links.length,3,'Only primary public destinations remain');
    assert(links.every(href=>!/^\/(customer|provider|admin|auth|jobs|offers|conversations)(\/|$)/.test(href)&&!/^mailto:|^tel:|apps\.apple\.com|play\.google\.com/.test(href)),'No restricted/unverified links');
    const geometry=await footer.locator('[data-footer-wordmark]').evaluate(el=>{const r=el.getBoundingClientRect(),text=el.firstElementChild.getBoundingClientRect(),dot=el.lastElementChild.getBoundingClientRect();return {width:r.width,left:r.x,right:r.right,textLeft:text.x,textRight:text.right,dotRight:dot.right,font:parseFloat(getComputedStyle(el).fontSize)};});
    assert(geometry.textLeft>=geometry.left-1&&geometry.dotRight<=geometry.right+1,'Complete wordmark fits at '+width);
    assert(geometry.font>60,'Large wordmark at '+width);
    assert(await footer.locator('[data-footer-wordmark]').evaluate(el=>el.closest('[aria-hidden=true]')!==null),'Decorative wordmark is not repeated to screen readers');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow on '+route+' at '+width);
    assert.equal(await footer.locator('[data-footer-wordmark]').evaluate(el=>getComputedStyle(el).opacity),'1','Reduced motion shows wordmark immediately');
    assert.equal(await footer.locator('[data-footer-glow]').evaluate(el=>getComputedStyle(el).transform),'none');
    const home=footer.getByRole('navigation',{name:'Explore Servify',exact:true}).getByRole('link',{name:'Home',exact:true});await page.keyboard.press('Tab');await home.focus();assert(await home.evaluate(el=>el===document.activeElement&&getComputedStyle(el).outlineStyle!=='none'),'Visible footer keyboard focus');
    assert(await home.evaluate(el=>el.getBoundingClientRect().height>=44),'Primary touch target');
    await page.evaluate(()=>document.activeElement?.blur());
    if(route==='/'&&[390,1440].includes(width)){for(const item of await footer.getByRole('navigation',{name:'Explore Servify',exact:true}).getByRole('link').all())await checkContrast(item);await checkContrast(footer.locator('[class*=message] > p'));await checkContrast(footer.getByText('© 2026 Servify',{exact:true}));}
    if(route==='/'&&[390,1440].includes(width))await footer.screenshot({path:`artifacts/marketing-footer/footer-${width}.png`});
  }
  await page.goto(base+'/contact');await page.getByRole('navigation',{name:'Explore Servify',exact:true}).getByRole('link',{name:'About Us',exact:true}).focus();await page.keyboard.press('Enter');await page.waitForURL('**/about');
  await page.getByRole('navigation',{name:'Explore Servify',exact:true}).getByRole('link',{name:'Home',exact:true}).focus();await page.keyboard.press('Enter');await page.waitForURL(base+'/');assert(await page.locator('#home-title').isVisible());
  const normal=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'no-preference'}),moving=await normal.newPage();moving.on('pageerror',e=>errors.push(e.message));await moving.goto(base,{waitUntil:'networkidle'});
  const movingFooter=moving.locator('[data-marketing-footer]'),word=moving.locator('[data-footer-wordmark]');assert.equal(await movingFooter.getAttribute('data-footer-state'),'waiting');await word.scrollIntoViewIfNeeded();await moving.waitForFunction(()=>document.querySelector('[data-marketing-footer]').dataset.footerState==='playing');assert.equal(await word.evaluate(el=>el.getAnimations()[0].effect.getTiming().duration),900);await moving.waitForFunction(()=>document.querySelector('[data-marketing-footer]').dataset.footerState==='complete');
  const box=await word.boundingBox(),before=await movingFooter.getByRole('navigation',{name:'Explore Servify'}).boundingBox();await moving.mouse.move(box.x+box.width*.8,box.y+box.height*.5);await moving.waitForTimeout(400);assert(await movingFooter.evaluate(el=>Math.abs(parseFloat(el.style.getPropertyValue('--footer-x')))>1),'Cursor moves glow subtly');assert.deepEqual(await movingFooter.getByRole('navigation',{name:'Explore Servify'}).boundingBox(),before,'Cursor effect does not move content');await moving.mouse.move(0,0);await moving.waitForTimeout(400);assert.equal(await movingFooter.evaluate(el=>el.style.getPropertyValue('--footer-x')),'','Pointer exit resets glow');
  await moving.evaluate(()=>scrollTo(0,0));await word.scrollIntoViewIfNeeded();assert.equal(await movingFooter.getAttribute('data-footer-state'),'complete','No wordmark replay');await moving.emulateMedia({reducedMotion:'reduce'});assert.equal(await movingFooter.locator('[data-footer-glow]').evaluate(el=>getComputedStyle(el).transform),'none');const live=await normal.newPage();await live.goto(base,{waitUntil:'networkidle'});await live.locator('[data-footer-wordmark]').scrollIntoViewIfNeeded();await live.waitForFunction(()=>document.querySelector('[data-marketing-footer]').dataset.footerState==='playing');await live.emulateMedia({reducedMotion:'reduce'});await live.waitForFunction(()=>document.querySelector('[data-marketing-footer]').dataset.footerState==='complete');assert.equal(await live.locator('[data-footer-wordmark]').evaluate(el=>el.getAnimations().filter(a=>a.playState==='running').length),0,'Live reduced-motion cancellation');await live.emulateMedia({reducedMotion:'no-preference'});assert.equal(await live.locator('[data-marketing-footer]').getAttribute('data-footer-state'),'complete');await normal.close();
  for(const fallback of ['no-js','no-observer','touch']){
    const options={viewport:{width:390,height:844},reducedMotion:fallback==='touch'?'reduce':'no-preference',javaScriptEnabled:fallback!=='no-js',hasTouch:fallback==='touch',isMobile:fallback==='touch'};
    const ctx=await browser.newContext(options),p=await ctx.newPage();if(fallback==='no-observer')await p.addInitScript(()=>{delete window.IntersectionObserver;});await p.goto(base,{waitUntil:'networkidle'});const f=p.locator('[data-marketing-footer]');await f.scrollIntoViewIfNeeded();assert.equal(await f.locator('[data-footer-wordmark]').evaluate(el=>getComputedStyle(el).opacity),'1','Static fallback '+fallback);assert(await f.getByRole('navigation',{name:'Explore Servify'}).isVisible());await ctx.close();
  }
  assert.deepEqual(errors,[]);console.log('PASS footer: Home/About/Contact at six widths, complete wordmark, public links and internal copyright, keyboard focus/navigation, 44px targets, one-time reveal, bounded cursor glow/reset, reduced-motion and static fallbacks; no overflow or browser errors.');
}finally{await browser.close();}
