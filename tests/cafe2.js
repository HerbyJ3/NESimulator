const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|software/i.test(m.text()))errs.push(m.text().slice(0,300))});p.on('pageerror',e=>errs.push('PE '+e.stack.slice(0,500)));const ev=f=>p.evaluate(f),w=t=>p.waitForTimeout(t);let n=0,bad=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("quickStart();G.begin('cafe','D');placePlayer('t2','lift');S.area='t2';G.pins();G.hud();W.player.position.set(0,.07,-1.5)");await w(1500);await p.screenshot({path:'/home/claude/game/shots/c-cafe.png'});
ok(await ev("W.areas.t2.tvMesh.material===W.areas.t2.tv"),'ticket TV is dark while the fault is there');
await ev("S.ports[tPort()].vlan=50;S.on=onlineMap()");await w(300);ok(await ev("W.areas.t2.tvMesh.material===W.areas.t2.tvOn"),'TV shows the dining screen once fixed');await ev("W.player.position.set(1.5,.07,-3.6)");await w(900);await p.screenshot({path:'/home/claude/game/shots/c-tv.png'});
// closet: use button clear of the exit label
await ev("S.doorSite='T2';G.enter('idf')");await p.waitForFunction("S.area==='idf'&&!U.busy");await ev("W.player.position.set(0,.07,-.3)");await w(900);
const r=await ev("(()=>{const u=document.getElementById('use').getBoundingClientRect(),e=[...document.querySelectorAll('#pins button')].find(b=>/Leave the closet/.test(b.textContent)).getBoundingClientRect();return [u.top,u.bottom,e.top,e.bottom,u.left,u.right,e.left,e.right]})()");
ok(r[1]<=r[2]||r[0]>=r[3]||r[5]<=r[6]||r[4]>=r[7],'use button does not cover the exit label '+r.map(Math.round));await p.screenshot({path:'/home/claude/game/shots/c-idf.png'});
// vendor leaves after the job once you step out
await ev("G.begin('dana','B');U.day.vendor.st='done';S.doorSite='A';G.enter('idf','office')");await p.waitForFunction("S.area==='idf'&&!U.busy");await w(600);ok(await ev("W.vend.visible"),'vendor still in the closet right after finishing');
await ev("G.enter('office')");await p.waitForFunction("S.area==='office'&&!U.busy");await w(400);ok(await ev("U.day.vendor.gone&&!W.vend.visible"),'vendor gone once you leave');
await ev("G.enter('idf','office')");await p.waitForFunction("S.area==='idf'&&!U.busy");await w(500);ok(await ev("!W.vend.visible"),'and not back when you return');
console.log(n-bad,'ok of',n,errs);await b.close()})()
