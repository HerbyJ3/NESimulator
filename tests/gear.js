const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|software/i.test(m.text()))errs.push(m.text().slice(0,300))});p.on('pageerror',e=>errs.push('PE '+e.stack.slice(0,400)));
let n=0,bad=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};const ev=f=>p.evaluate(f),w=t=>p.waitForTimeout(t);
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("localStorage.clear()");await p.reload();await p.waitForFunction('window.__ready',null,{timeout:90000});
await ev("quickStart(true)");await w(500);await ev("G.begin('dana','A')");await w(1000);
ok(await ev("KIT.every(k=>!has(k))"),'new profile starts with no gear');ok(await p.locator('#slots button.none').count()===5,'all five slots empty');
await ev("G.item(1)");await w(200);ok(/not picked up your tester/.test(await p.locator('#toasts').innerText()),'tester slot says not picked up');
await ev("(()=>{const t=W.areas.base.things.find(t=>t.id==='gear');W.player.position.set(t.sx,0,t.sz)})()");await w(400);ok(/gear shelf/i.test(await p.locator('#use').innerText()),'button offers the gear shelf');
await p.keyboard.press('e');await w(300);ok(await p.locator('[data-a=gtake]').count()===4,'shelf lists four items to take');await p.screenshot({path:'/home/claude/game/shots/gear-shelf.png'});
await p.click('[data-a=gtake][data-n=tester]');await w(200);ok(await ev("has('tester')&&!has('toolbox')&&!has('cords')"),'you choose which item to take: tester only');ok(await p.locator('[data-a=gtake][data-n=tester]').isDisabled(),'taken item is marked');
await p.click('[data-a=gtake][data-n=cords]');await w(200);ok(await ev("kitGet().cords===2"),'patch cords: two');
await p.click('[data-a=gtake][data-n=toolbox]');await w(150);await p.click('[data-a=gtake][data-n=laptop]');await w(300);ok(await ev("KIT.every(has)&&U.ov!=='gear'&&document.getElementById('ov').hidden"),'card closes when everything is taken');ok(await ev("!live(W.cur).some(t=>t.id==='gear')"),'shelf not offered while you carry everything');ok(/Cords ×2/.test(await p.locator('#slots').innerText()),'slot shows the count');
// two cords, then out
await ev("placePlayer('idf','office');S.area='idf';S.unlocked=true;G.rack()");await p.waitForFunction("W.view==='rack'&&!W.fly",null,{timeout:60000});
await ev("G.pick('pn',7);G.act('swap')");await w(200);ok(await ev("kitGet().cords===1"),'one cord used');ok(/1 patch cord left/.test(await p.locator('#toasts').innerText()),'toast counts down');
await ev("G.pick('pn',3);G.act('swap')");await w(200);ok(await ev("kitGet().cords===0&&!has('cords')"),'second cord used, none left');ok(/last patch cord/.test(await p.locator('#toasts').innerText()),'toast says it was the last');
const col=await ev("S.cables[5].color");await ev("G.pick('pn',5);G.act('swap')");await w(200);ok(/out of patch cords/i.test(await p.locator('#toasts').innerText()),'third swap refused: out of cords');ok(await ev("kitGet().cords===0"),'count stays at zero');
await ev("G.unrack()");await p.waitForFunction("W.view==='walk'&&!U.busy",null,{timeout:60000});await ev("placePlayer('base','desk');S.area='base';G.pins();G.hud()");await w(300);
ok(await ev("live(W.cur).some(t=>t.id==='gear')&&W.areas.base.gear.cords.visible"),'shelf is back on offer with cords on it');await ev("G.gear()");await w(200);ok(await p.locator('[data-a=gtake]:not([disabled])').count()===1,'only the cords can be taken');await p.click('[data-a=gtake][data-n=cords]');await w(200);ok(await ev("kitGet().cords===2"),'restocked to two');
// kept across a reload the same day, gone the next morning
await p.reload();await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("quickStart(true)");await w(400);ok(await ev("KIT.every(has)"),'gear kept after a reload on the same day');
await ev("G.act('shift')");await w(400);ok(await ev("KIT.every(k=>!has(k))&&U.day.n===2"),'new day: slots are empty again');await ev("G.begin('marcus','B')");await w(600);ok(await ev("W.areas.base.gear.toolbox.visible&&W.areas.base.gear.laptop.visible"),'gear is back on the shelf in the morning');
await ev("localStorage.removeItem('linklight.u1.kit');pfLoad('u1')");ok(await ev("KIT.every(has)&&kitGet().cords===2"),'older save with no gear record keeps its gear for the day in progress');
console.log(n-bad,'ok of',n,errs);await b.close()})()
