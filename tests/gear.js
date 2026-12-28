const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|software/i.test(m.text()))errs.push(m.text().slice(0,300))});p.on('pageerror',e=>errs.push('PE '+e.stack.slice(0,400)));
let n=0,bad=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};const ev=f=>p.evaluate(f);
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("localStorage.clear()");await p.reload();await p.waitForFunction('window.__ready',null,{timeout:90000});
await ev("quickStart(true)");await p.waitForTimeout(500);await ev("G.begin('dana','B')");await p.waitForTimeout(1200);
ok(await ev("KIT.every(k=>!has(k))"),'new profile starts with no gear');
ok(await p.locator('#slots button.none').count()===5,'all five slots empty');
ok(await ev("W.areas.base.gear.toolbox.visible&&W.areas.base.gear.laptop.visible"),'gear is on the shelf');
await ev("G.item(1)");await p.waitForTimeout(200);ok(/not picked up your tester/.test(await p.locator('#toasts').innerText()),'tester slot says not picked up');ok(await ev("S.hand")===null,'nothing in hand');
await p.screenshot({path:'/home/claude/game/shots/gear-0.png'});
const t=await ev("(()=>{const t=W.areas.base.things.find(t=>t.id==='gear');W.player.position.set(t.sx,0,t.sz);return live(W.cur).includes(t)})()");ok(t,'gear shelf is usable');
await p.waitForTimeout(400);ok(/Pick up the toolbox/i.test(await p.locator('#use').innerText()),'button names the toolbox: '+await p.locator('#use').innerText());
await p.keyboard.press('e');await p.waitForTimeout(300);ok(await ev("has('toolbox')&&!has('tester')"),'E picks up the toolbox first');ok(await p.locator('#slots button.none').count()===4,'one slot filled');
await p.screenshot({path:'/home/claude/game/shots/gear-1.png'});
// leaving early warns; tools refuse
await ev("placePlayer('office','map');S.area='office';G.jack();G.act('cord');G.act('lead')");await p.waitForTimeout(300);ok(await ev("!S.lead"),'no tester, no test lead');ok(/not picked up your tester/.test(await ev("U.msg")),'jack view explains');
await ev("G.shut();placePlayer('idf','office');S.area='idf';G.rack()");await p.waitForTimeout(1800);await ev("G.act('con')");ok(await ev("!S.laptop&&U.ov!=='term'"),'no laptop, no console');ok(await ev("!W.areas.idf.lap.visible"),'no laptop on the closet cart');
await ev("G.unrack()");await p.waitForTimeout(800);await ev("placePlayer('base','desk');S.area='base';G.pins();G.hud()");
for(let i=0;i<3;i++){await ev("G.gear()");}
ok(await ev("KIT.every(has)"),'all gear collected');ok(await p.locator('#slots button.none').count()===1,'only the ladder slot is empty');ok(await ev("!live(W.cur).some(t=>t.id==='gear')"),'shelf no longer offered');ok(await ev("!W.areas.base.gear.laptop.visible"),'shelf is empty');
await ev("G.item(1)");ok(await ev("S.hand")==='tester','tester can be held now');
// kept across a reload and the next ticket
await p.reload();await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("quickStart(true)");await p.waitForTimeout(400);await ev("G.begin('marcus','B')");ok(await ev("KIT.every(has)"),'gear kept after reload and on the next ticket');
// a second new profile starts empty; the first keeps its gear
await ev("pfLoad(pfNew('Second',1))");ok(await ev("KIT.every(k=>!has(k))"),'second profile starts empty');await ev("pfLoad('u1')");ok(await ev("KIT.every(has)"),'first profile still has gear');
// an older profile with no gear record keeps everything
await ev("localStorage.removeItem('linklight.u1.kit');pfLoad('u1')");ok(await ev("KIT.every(has)"),'older profile keeps its gear');
console.log(n-bad,'ok of',n,errs);await b.close()})()
