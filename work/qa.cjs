/** Offline QA. Run with rtk node work/qa.cjs from the workspace root. */
const {chromium}=require('playwright-core');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const target=pathToFileURL(path.join(__dirname,'..','outputs','Mimi.html')).href;
const errors=[];
const record=(reason)=>{ errors.push(reason); console.error('FAIL',reason); };
const snap=async(p,key)=>p.screenshot({path:path.join(__dirname,'qa-'+key+'.png'), timeout:12000});
const menu=key=>'[data-menu="'+key+'"]';
const action=key=>'[data-action="'+key+'"]';
async function open(browser,mobile){
  const viewport=mobile?{width:390,height:844}:{width:1100,height:680};
  const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,
    deviceScaleFactor:1,locale:'tr-TR',offline:true});
  const page=await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror',e=>record(e.stack || String(e)));
  page.on('console',msg=>{ if(msg.type()==='error') record(msg.text().slice(0,400)); });
  page.on('request',r=>{if(/^https?:/.test(r.url()))record('Unexpected dependency '+r.url());});
  await page.addInitScript(()=>{
    // Test denial and a synthetic input tone. A real microphone is never opened.
    window.qaMicCalls=0;
    window.qaTone=false;
    window.qaPitch=null;
    if(navigator.mediaDevices) Object.defineProperty(navigator.mediaDevices,'getUserMedia',{
      value:async()=>{
        window.qaMicCalls++;
        if(!window.qaTone)throw new DOMException('Simulated refusal','NotAllowedError');
        const ctx=window.qaContext=new AudioContext();
        await ctx.resume();
        const input=ctx.createMediaStreamDestination();
        const tone=ctx.createOscillator();
        tone.frequency.value=330;
        tone.connect(input);
        tone.start();
        window.qaTrack=input.stream.getAudioTracks()[0];
        return input.stream;
      }
    });
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      window.qaPitch=this.playbackRate.value;
      return start.apply(this,args);
    };
  });
  await page.clock.install();
  await page.goto(target,{waitUntil:'load',timeout:30000});
  return page;
}
async function checkHud(page,mobile){
  const buttons=[...['home','games','wardrobe','settings'].map(menu),
    ...['eat','toy','dance','mic'].map(action),'#sound'];
  const stage=page.locator('canvas#stage');
  await stage.waitFor({state:'visible'});
  await page.locator(action('eat')).waitFor({state:'visible'});
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  await page.waitForTimeout(550);
  const view=await page.evaluate(()=>{
    const canvas=document.querySelector('canvas#stage');
    const gl=canvas.getContext('webgl2');
    const debug=gl?.getExtension('WEBGL_debug_renderer_info');
    return {width:innerWidth,height:innerHeight,buffer:[canvas.width,canvas.height],
      webgl:!!gl && !gl.isContextLost(),renderer:debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)};
  });
  console.log('VIEW',view);
  assert(view.webgl,'WebGL 2 context missing');
  assert(view.buffer[0]>0 && view.buffer[1]>0,'Canvas empty');
  if(view.renderer) assert.match(view.renderer,/swiftshader/i,'Headless tests require software rendering');
  await snap(page,mobile?'mobile':'desktop');
  for(const selector of buttons){
    const loc=page.locator(selector).first();
    const b=await loc.boundingBox();
    assert(b && b.width>=30 && b.height>=30 && b.x>=-1 && b.y>=-1 &&
      b.x+b.width<=view.width+1 && b.y+b.height<=view.height+1,selector+' layout '+JSON.stringify(b));
    const reachable=await loc.evaluate(el=>{
      const rect=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
    });
    assert(reachable,'Obscured '+selector);
  }
  const hit=loc=>mobile?loc.first().tap():loc.first().click();
  await hit(page.locator(menu('home')));
  const toggle=page.locator('#sound');
  const before=await toggle.evaluate(el=>el.outerHTML);
  await hit(toggle);
  assert.notEqual(await toggle.evaluate(el=>el.outerHTML),before,'Sound icon unchanged');
  await hit(toggle);
  // Center of head and belly under orthographic projection.
  const poses=[];
  for(const y of [.34,.65]){
    const point=[view.width*.5,view.height*y];
    if(mobile) await page.touchscreen.tap(...point);
    else await page.mouse.click(...point);
    poses.push(await stage.getAttribute('data-pose'));
  }
  for (const k of ['eat','toy','dance','mic']){
    await hit(page.locator(action(k)));
    const pose=await stage.getAttribute('data-pose');
    if(pose && k!=='mic')await page.waitForFunction(key=>document.querySelector('#stage').dataset.pose===key,k);
  }
  await page.waitForTimeout(100);
  const mic=await page.evaluate(()=>window.qaMicCalls);
  console.log('HUD',mobile?'touch':'desktop','poses',poses,'mock microphone requests',mic);
  assert(mic>0,'Mock permission denial test did not reach getUserMedia');
  await page.clock.fastForward(4500);
  if(!mobile){
    await page.evaluate(()=>window.qaTone=true);
    const button=page.locator(action('mic'));
    await hit(button);
    await page.locator(action('mic')+'.record').waitFor();
    await page.waitForTimeout(850);
    if(await page.locator(action('mic')+'.record').isVisible())await hit(button);
    await page.waitForFunction(()=>window.qaPitch>1 && !window.qaTrack.enabled);
    console.log('Synthetic playback speed',await page.evaluate(()=>window.qaPitch));
    await page.evaluate(()=>window.qaContext.close());
  }
}
async function checkMenus(page,mobile){
  const click=selector=>mobile?page.locator(selector).first().tap():page.locator(selector).first().click();
  const choice=(part,value)=>'[data-part="'+part+'"][data-value="'+value+'"]';
  await click(menu('wardrobe'));
  await page.locator('.mmRack').waitFor();
  const outfit={bow:'lilac',hat:'crown',outfit:'mint',frames:'glasses'};
  for(const [part,value] of Object.entries(outfit)){await click('[data-group='+part+']');
    await click(choice(part,value));
    assert.equal(await page.locator(choice(part,value)).getAttribute('aria-pressed'),'true');
  }
  await page.waitForTimeout(250);
  await snap(page,mobile?'wardrobe-mobile':'wardrobe');
  await click('.mmClose');
  if(mobile){
    await click(menu('games'));
    assert.equal(await page.locator('#lobby [data-pick]').count(),39);
    await click('.toHome');
    return;
  }
  const inputs={name:'Fındık'};
  const field=k=>page.locator('.mmForm [name="'+k+'"]');
  await click(menu('settings'));
  for(const [k,v] of Object.entries(inputs)) await field(k).fill(v);
  await click('.mmSave');
  await page.locator('.mmBox').waitFor({state:'hidden'});
  await page.reload({timeout:30000});
  await click(menu('settings'));
  for(const [k,v] of Object.entries(inputs)) assert.equal(await field(k).inputValue(),v,'Settings persistence '+k);
  await page.keyboard.press('Escape');
  await click(menu('wardrobe'));
  for(const [k,v] of Object.entries(outfit)){
    assert.equal(await page.locator(choice(k,v)).getAttribute('aria-pressed'),'true','Outfit persistence '+k);
  }
  await click('.mmClose');
}
async function checkGame(page,key){
  const list=page.locator('[data-pick="'+key+'"]').first();
  if (!await list.isVisible()) await page.locator(menu('games')).first().click();
  await list.click();
  await page.locator('.mp-start').first().click();
  const replay=page.locator('.mp-box .mp-start').first();
  switch(key){
    case 'cards':{
      const deck=page.locator('.mp-deck button[data-face]');
      await deck.first().waitFor();
      const pairs=await deck.evaluateAll(arr=>[...new Set(arr.map(el=>el.dataset.face))]);
      assert.equal(pairs.length,3,'Expected three pairs in the first round');
      for(const face of pairs){
        const pair=deck.and(page.locator('[data-face="'+face+'"]'));
        assert.equal(await pair.count(),2,'Uneven card deck');
        await pair.nth(0).click();
        await pair.nth(1).click();
        await page.clock.fastForward(190);
        await page.clock.fastForward(190);
        if(face!==pairs.at(-1))await pair.and(page.locator('.paired')).first().waitFor();
      }
      await page.clock.fastForward(800);
      break;
    }
    case 'catch': {
      const sky=page.locator('.mp-sky');
      const b=await sky.boundingBox(); assert(b,'Missing play area');
      await page.mouse.move(b.x+b.width*.2,b.y+b.height*.7);
      await page.mouse.down();
      await page.mouse.move(b.x+b.width*.8,b.y+b.height*.7,{steps:4});
      await page.mouse.up();
      break;
    }
    case 'berry':{
      await page.locator('.mp-garden button.ripe').first().click();
      break;
    }
    case 'rhythm':{
      await page.waitForFunction(()=>{
        const cue=document.querySelector('.mp-pads button.go');
        if(!cue)return false;
        cue.click();return true;
      },null,{polling:32});
      break;
    }
    case 'bubble':{
      for(let turn=0;turn<3;turn++){
        const next=await page.locator('.mp-pattern span.next[data-face]').first().getAttribute('data-face');
        await page.locator('.mp-pool button[data-face="'+next+'"]').first().click({force:true});
      }
      assert.equal(await page.locator('.mp-pill span').innerText(),'6');
      break;
    }
  }
  // Simulate frames near the 180ms clock clamp. No game/renderer replacement.
  for(let i=0;i<150;i++){
    if(i%5===0 && await replay.isVisible())break;
    await page.clock.fastForward(184);
  }
  await replay.waitFor({state:'visible'});
  const score=await page.evaluate(k=>localStorage.getItem('mimi.score.'+k+'.1'),key);
  assert(score!==null,'Missing stored record '+key);
  if(key==='cards') assert.equal(score,'3','All three pairs should match');
  if(['berry','rhythm','bubble'].includes(key))assert(+score>0,'Expected nonzero score '+key);
  console.log('RESULT',key,(await page.locator('.mp-box').first().innerText()).replace(/\s+/g,' '));
  await replay.click();
  await page.locator('.mp-close').first().click();
  await page.locator('.mp-close').first().waitFor({state:'hidden'});
}
async function run(browser,mobile){
  const p=await open(browser,mobile);
  const check=async(name,fn)=>{
    try{
      await fn();
      console.log('PASS',name);
    }catch(e){
      record(name+' '+e.message);
      await snap(p,'failed-'+name).catch(()=>{});
      await p.reload({timeout:30000});
    }
  };
  try{
    await check(mobile?'mobile':'desktop',()=>checkHud(p,mobile));
    await check(mobile?'touch-menus':'menus',()=>checkMenus(p,mobile));
    if(!mobile){
      for(const key of ['catch','berry','cards','rhythm','bubble'])
        await check(key,()=>checkGame(p,key));
    }
  }finally{
    await p.context().close();
  }
}
(async()=>{
  const browser=await chromium.launch({
    executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',
      '--disable-gpu-compositing','--disable-gpu','--disable-background-networking','--mute-audio']
  });
  try{
    await run(browser,false);
    await run(browser,true);
    console.log('QA failures:',errors.length);
    if(errors.length) process.exitCode=1;
  }finally{ await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
