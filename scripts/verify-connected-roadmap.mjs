import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.SERVIFY_PLAYWRIGHT_PATH??'C:/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const sharp=require('sharp');
const base=process.env.SERVIFY_MARKETING_URL??'http://127.0.0.1:3001';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try {
  await mkdir('artifacts/connected-roadmap',{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'no-preference'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(base,{waitUntil:'networkidle'});await page.addStyleTag({content:'nextjs-portal{display:none!important}'});
  const root=page.locator('[data-roadmap]'),line=page.locator('[data-roadmap-line]'),steps=root.locator('[data-roadmap-step]');
  assert.equal(await steps.count(),4);assert.equal(await root.locator('a,button,[tabindex]').count(),0,'Static milestones do not create fake controls');
  assert.deepEqual(await steps.locator('h3').allTextContents(),['Describe the job','Compare your options','Make a plan','Finish with feedback']);
  assert.equal(await root.getAttribute('data-roadmap-state'),'waiting','Sequence waits offscreen');
  await root.scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('[data-roadmap]').dataset.roadmapState==='playing');
  const delays=await root.locator('[data-roadmap-node]').evaluateAll(nodes=>nodes.map(el=>el.getAnimations()[0].effect.getTiming().delay));
  assert(delays.every((delay,i)=>Math.abs(delay-i*600)<.1),'Milestones follow the line in order');
  assert.equal(await line.evaluate(el=>el.getAnimations()[0].effect.getTiming().duration),1800);
  await page.waitForTimeout(150);
  const drawing=await line.evaluate(el=>parseFloat(getComputedStyle(el).strokeDashoffset));assert(drawing>0&&drawing<1,'Continuous path is being drawn');
  await page.waitForFunction(()=>document.querySelector('[data-roadmap]').dataset.roadmapState==='complete');
  assert.equal(await line.evaluate(el=>parseFloat(getComputedStyle(el).strokeDashoffset)),0);
  assert.equal(await root.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length),0,'No looping animation remains');
  await page.evaluate(()=>scrollTo(0,0));await root.scrollIntoViewIfNeeded();assert.equal(await root.getAttribute('data-roadmap-state'),'complete','Does not replay');
  await steps.first().hover();await page.waitForTimeout(250);
  assert(await steps.first().locator('[data-roadmap-node]').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).m42<0),'Small hover lift');
  assert(await root.locator('[data-segment="1"]').evaluate(el=>parseFloat(getComputedStyle(el).opacity)>.5),'Matching route segment highlights');
  await page.mouse.move(0,0);await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [320,390,430,768,1024,1440]) {
    await page.setViewportSize({width,height:1000});await root.scrollIntoViewIfNeeded();
    const points=await root.locator('[data-roadmap-node]').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,right:r.right};}));
    assert(points.every(point=>point.x>0&&point.right<=width),'Nodes are within viewport');
    if(width>=768){
      assert(points.every((point,i)=>i===0||point.x>points[i-1].x),'Horizontal roadmap');
      const paths=await root.locator('[data-segment]').evaluateAll(paths=>paths.map(path=>[0,path.getTotalLength()].map(distance=>{const p=path.getPointAtLength(distance),v=new DOMPoint(p.x,p.y).matrixTransform(path.getScreenCTM());return {x:v.x,y:v.y};})));
      for(let i=0;i<3;i++)for(let end=0;end<2;end++){assert(Math.abs(paths[i][end].x-points[i+end].x)<1&&Math.abs(paths[i][end].y-points[i+end].y)<1,'Curve connects the actual milestone centres');}
      const endPoint=await line.evaluate(path=>{const p=path.getPointAtLength(path.getTotalLength()*.92),v=new DOMPoint(p.x,p.y).matrixTransform(path.getScreenCTM());return {x:v.x,y:v.y};});
      const sample=await sharp(await page.screenshot({clip:{x:Math.floor(endPoint.x)-2,y:Math.floor(endPoint.y)-2,width:5,height:5}})).ensureAlpha().raw().toBuffer();
      let orange=false;for(let i=0;i<sample.length;i+=4)if(sample[i]>180&&sample[i+1]>80&&sample[i+1]<200&&sample[i+2]<70)orange=true;
      assert(orange,'Completed orange stroke reaches the final route segment at '+width);
    }else{
      assert(points.every(point=>Math.abs(point.x-points[0].x)<1),'Vertical roadmap');
      const segments=await steps.evaluateAll(items=>items.slice(0,-1).map(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el,'::after');return{x:r.x+parseFloat(s.left)+parseFloat(s.width)/2,y:r.y+parseFloat(s.top),height:parseFloat(s.height),transform:s.transform};}));
      for(let i=0;i<3;i++){assert(Math.abs(segments[i].x-points[i].x)<1);assert(Math.abs(segments[i].y-points[i].y)<1);assert(Math.abs(segments[i].y+segments[i].height-points[i+1].y)<1,'Vertical line reaches the next milestone');}
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No overflow at '+width);
    assert.equal(await root.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length),0,'Reduced motion stays static');
    await page.locator('#how-it-works').screenshot({path:`artifacts/connected-roadmap/roadmap-${width}.png`});
  }
  // Turning on reduced motion mid-sequence completes it; turning it off does not replay.
  await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'no-preference'});await page.reload({waitUntil:'networkidle'});await page.addStyleTag({content:'nextjs-portal{display:none!important}'});await page.evaluate(()=>scrollTo(0,0));await page.reload({waitUntil:'networkidle'});await root.scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('[data-roadmap]').dataset.roadmapState==='playing');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('[data-roadmap]').dataset.roadmapState==='complete');await page.emulateMedia({reducedMotion:'no-preference'});assert.equal(await root.getAttribute('data-roadmap-state'),'complete');
  // A breakpoint change during playback settles the new geometry rather than restarting.
  await page.goto(base,{waitUntil:'networkidle'});await root.scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('[data-roadmap]').dataset.roadmapState==='playing');await page.setViewportSize({width:390,height:844});assert.equal(await root.getAttribute('data-roadmap-state'),'complete');
  for(const kind of ['no-js','no-observer']){
    const fallback=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:kind!=='no-js'});
    if(kind==='no-observer')await fallback.addInitScript(()=>{delete window.IntersectionObserver;});
    const staticPage=await fallback.newPage();await staticPage.goto(base,{waitUntil:'networkidle'});
    assert.equal(await staticPage.locator('[data-roadmap-step] h3').count(),4);assert.equal(await staticPage.locator('[data-roadmap]').getAttribute('data-roadmap-state'),null,'Complete static fallback: '+kind);assert(await staticPage.locator('[data-roadmap-node]').first().isVisible());await fallback.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS connected roadmap: six widths, exact desktop/mobile connections, one-time sequenced motion, hover, static fallbacks, live reduced-motion cancellation, breakpoint recovery, readable semantic steps, no overflow or browser errors.');
}finally{await browser.close();}
