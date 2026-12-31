import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.SERVIFY_PLAYWRIGHT_PATH ?? 'C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const sharp = require('sharp');
const deliveredImages = new Map();
const base = process.env.SERVIFY_MARKETING_URL ?? 'http://127.0.0.1:3001';
const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
  const context = await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:2,reducedMotion:'no-preference'});
  const page = await context.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(base, {waitUntil:'networkidle'});
  for (const selector of ['.site-hero','#app-preview','#how-it-works','#services','#professionals','.trust-section','#questions','#app','#meet-professionals']) assert.equal(await page.locator(selector).count(),1,'Preserved/additional section '+selector);
  assert.equal(await page.locator('.product-strip').count(),0);
  assert.equal(await page.locator('.site-hero .app-phone').count(),0);
  assert.equal(await page.locator('.motion-strip,.strip-track,.strip-control').count(),0,'Scrolling chips and pause controls were replaced');
  assert.equal(await page.locator('.professional-card figcaption>span').count(),0);
  assert.equal(await page.locator('.professional-card').count(),3);
  assert.equal(await page.locator('.professional-card figcaption').filter({hasText:'EDITORIAL IMAGE'}).count(),0);
  const text = await page.locator('main').innerText(); assert(!/[↗↘↙↖]/.test(text),'Decorative arrows removed from rendered public content');
  assert.match(await page.locator('.showcase-disclosure').innerText(),/illustrative/i);
  assert.equal(await page.locator('#how-it-works').count(),1);
  assert.equal(await page.locator('#clarity-title,.request-feature,.professional-feature').count(),0,'Repeated explanatory/professional sections consolidated');
  assert.equal(await page.getByRole('link',{name:'Explore the professional experience',exact:true}).count(),1,'One professional CTA');
  const statement=page.locator('[data-brand-statement]');
  assert.equal(await statement.count(),1);const originalCopy=statement.locator('[data-brand-group]:not([aria-hidden])');assert.equal((await originalCopy.textContent()).replace(/\s+/g,' ').trim(),'Local skills. Clear choices. Good work.');
  assert.equal(await statement.locator('a').count(),0);
  const pause=statement.locator('[data-brand-pause]'),track=statement.locator('[data-brand-track]');
  await statement.scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('[data-brand-statement]').hasAttribute('data-scroll-visible'));
  await page.mouse.move(0,0);await page.evaluate(()=>document.activeElement?.blur());
  const position=()=>track.evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).m41);
  const before=await position();await page.waitForTimeout(250);assert(Math.abs(await position()-before)>.2,'Text moves within its centred window');
  await pause.focus();await pause.press('Enter');assert.equal(await pause.getAttribute('aria-pressed'),'true');await page.evaluate(()=>document.activeElement?.blur());
  const stopped=await position();await page.waitForTimeout(150);assert(Math.abs(await position()-stopped)<.1,'Keyboard pause persists');
  const resume=page.getByRole('button',{name:'Resume text animation',exact:true});await resume.focus();await resume.press('Enter');await page.mouse.move(0,0);await page.evaluate(()=>document.activeElement?.blur());
  await statement.hover();const hovered=await position();await page.waitForTimeout(150);assert(Math.abs(await position()-hovered)<.1,'Hover pauses');await page.mouse.move(0,0);
  await mkdir('artifacts/brand-statement',{recursive:true});
  for (const width of [320,390,430,768,1024,1440]) {
    await page.setViewportSize({width,height:900});
    const title = await page.locator('#home-title').evaluate(el => ({height:el.offsetHeight,line:parseFloat(getComputedStyle(el).lineHeight)}));
    assert(title.height <= title.line*2.1, 'Hero uses two deliberate lines at '+width);
    const plumbing = page.locator('[data-service-card=plumbing]');
    const adjacent = page.locator('.marketing-service-tile').nth(1);
    const dimensions = await Promise.all([plumbing,adjacent].map(card=>card.evaluate(el=>({height:el.offsetHeight,width:el.offsetWidth}))));
    assert.deepEqual(dimensions[0],dimensions[1], 'Plumbing preserves existing card proportions');
    assert.equal(await plumbing.getByRole('heading',{name:'Plumbing',exact:true}).count(),1);
    assert.equal(await page.locator('[data-service-photo]').count(),6,'Every service has relevant photography');
    assert.equal(await page.locator('.professional-card img').count(),3);
    for (const image of await page.locator('.professional-card img').all()) assert.match(await image.getAttribute('src'),/portraits/);
    const frame = await page.locator('.app-phone').first().evaluate(el=>({width:parseFloat(getComputedStyle(el).width),height:parseFloat(getComputedStyle(el).height)}));
    assert(Math.abs(frame.width/frame.height-75.7/150.9)<.003,'iPhone 11 exterior proportions');
    assert.match(await page.locator('.phone-hardware').first().getAttribute('src'),/iphone-11-frame/);
    if(width>=1024){const nav=await page.locator('.home-desktop-nav').evaluate(el=>({radius:parseFloat(getComputedStyle(el).borderRadius),center:el.getBoundingClientRect().left+el.getBoundingClientRect().width/2}));assert(nav.radius>100);assert(Math.abs(nav.center-width/2)<2);}
    await statement.scrollIntoViewIfNeeded();
    const bounds=await statement.locator('[data-brand-window]').boundingBox();assert(bounds.width<=640.1&&bounds.x>0&&bounds.x+bounds.width<width,'Scroll stays inside a centred limited-width window');
    assert(await statement.evaluate(el=>{const s=getComputedStyle(el);return parseFloat(s.borderTopWidth)===0&&parseFloat(s.borderBottomWidth)===0;}),'No divider lines');
    const hero=await page.locator('.site-hero').boundingBox();assert(Math.abs(hero.x)<.1&&Math.abs(hero.width-width)<.1,'Full-width hero');
    assert(await page.locator('.site-hero').evaluate(el=>getComputedStyle(el,'::before').backgroundImage.includes('radial-gradient')),'Gradient retained');
    const groups=await track.locator('[data-brand-group]').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().width));assert.equal(groups.length,4);assert(groups.every(w=>Math.abs(w-groups[0])<.1));
    const seam=await track.evaluate(el=>{const a=el.getAnimations()[0];a.pause();a.currentTime=0;const start=new DOMMatrix(getComputedStyle(el).transform).m41;a.currentTime=Number(a.effect.getTiming().duration)-.01;const end=new DOMMatrix(getComputedStyle(el).transform).m41;a.currentTime=0;a.play();return Math.abs(end-start);});assert(Math.abs(seam-groups[0])<1,'Seamless loop advances exactly one copy');
    const phrases=await originalCopy.locator(':scope > span').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom,color:getComputedStyle(el).color};}));
    assert.equal(phrases.length,3);assert.notEqual(phrases[0].color,phrases[1].color);assert.equal(phrases[0].color,phrases[2].color);
    assert(Math.abs(phrases[0].y-phrases[2].y)<1,'Single line within scrolling window');
    assert(await page.locator('[data-brand-window]').evaluate(el=>getComputedStyle(el).maskImage.includes('linear-gradient')),'Soft fading edges');
    if([320,390,1440].includes(width))await statement.screenshot({path:'artifacts/brand-statement/statement-'+width+'.png'});
    await page.locator('#meet-professionals').scrollIntoViewIfNeeded();
    for (const image of await page.locator('#meet-professionals img').all()) await image.evaluate(img=>img.decode());
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow '+width);
    for (const image of await page.locator('.phone-capture img').all()) {
      await image.scrollIntoViewIfNeeded(); await image.evaluate(img => img.decode());
      const metrics = await image.evaluate(img=>({width:parseFloat(getComputedStyle(img).width),height:parseFloat(getComputedStyle(img).height),natural:img.naturalWidth}));
      assert(Math.abs(metrics.width/metrics.height-390/772)<.002,'Original screenshot ratio'); const imageUrl = await image.evaluate(img=>img.currentSrc);
      if(!deliveredImages.has(imageUrl)){const response=await fetch(imageUrl);assert.equal(response.status,200);deliveredImages.set(imageUrl,await sharp(Buffer.from(await response.arrayBuffer())).metadata());}
      assert(deliveredImages.get(imageUrl).width>=metrics.width*2-2,'Delivered screenshot pixels cover 2x display density');
    }
  }
  await page.waitForFunction(()=>!document.querySelector('[data-brand-statement]').hasAttribute('data-scroll-visible'));
  assert.equal(await track.evaluate(el=>getComputedStyle(el).animationPlayState),'paused','Offscreen loop suspends');
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await track.evaluate(el=>getComputedStyle(el).animationName),'none');assert.equal(await pause.isVisible(),false);assert.equal(await statement.locator('[data-brand-group][aria-hidden=true]').first().isVisible(),false);
  assert.equal(await page.locator('.professional-card').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  const noJs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}}),staticPage=await noJs.newPage();await staticPage.goto(base);assert.equal(await staticPage.locator('[data-brand-group]:not([aria-hidden]) > span').count(),3);assert(await staticPage.locator('[data-brand-group]:not([aria-hidden])').getByText('Clear choices.',{exact:true}).isVisible());await noJs.close();
  await page.emulateMedia({reducedMotion:'no-preference'});
  const touchContext=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'}),touchPage=await touchContext.newPage();
  await touchPage.goto(base,{waitUntil:'networkidle'});const touchBand=touchPage.locator('[data-brand-statement]');await touchBand.scrollIntoViewIfNeeded();const touchBox=await touchBand.boundingBox();await touchPage.touchscreen.tap(touchBox.x+touchBox.width/2,touchBox.y+touchBox.height/2);assert.equal(await touchBand.getAttribute('data-paused'),'true','Touch pauses');await touchPage.touchscreen.tap(touchBox.x+touchBox.width/2,touchBox.y+touchBox.height/2);assert.equal(await touchBand.getAttribute('data-paused'),null,'Touch resumes');await touchContext.close();
  // Verify internal navigation reinitializes reveals without hiding reachable controls.
  await page.goto(base+'/about'); await page.locator('.about-story').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('.about-story').hasAttribute('data-visible'));
  await page.getByRole('navigation',{name:'Public navigation',exact:true}).getByRole('link',{name:'Contact',exact:true}).click();
  await page.waitForURL('**/contact'); await page.locator('.contact-layout').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('.contact-layout').hasAttribute('data-visible'));
  await page.getByRole('link',{name:'Our story',exact:true}).focus(); assert(await page.getByRole('link',{name:'Our story',exact:true}).isVisible());
  assert.deepEqual(errors,[]);
  console.log('PASS genuine high-density screenshot ratio, preserved sections, no hero device or portrait labels, full-width gradient hero, borderless centred editorial loop, seamless scroll, hover/keyboard pause, blue emphasis, no-JS readability, six widths, reduced motion and route-change reveals.');
} finally {await browser.close();}
