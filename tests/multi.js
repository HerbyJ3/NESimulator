const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack.slice(0,500)));let n=0,bad=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};const ev=f=>p.evaluate(f),w=t=>p.waitForTimeout(t);
const arrows="W.navs.filter(g=>g.visible).length";
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("localStorage.clear()");await p.reload();await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("quickStart();U.day.t=(700-480)*60/25;G.board()");await w(500);
await p.click('#take-dana');await w(900);ok(await ev("working()==='dana'&&mine().join()==='dana'"),'first ticket taken');
await ev("G.lapUI('t')");await w(300);ok(/Working on it/.test(await p.locator('#ov #take-dana').innerText())&&await p.locator('#ov #take-dana').isDisabled(),'laptop marks the ticket in hand');ok(/Accept too/.test(await p.locator('#ov #take-cafe').innerText()),'other tickets offer Accept too');
await p.click('#ov #take-cafe');await w(300);await p.click('#ov #take-marcus');await w(300);ok(await ev("working()==='dana'&&mine().join()==='dana,cafe,marcus'"),'two more accepted without dropping the first: '+await ev("mine().join()"));ok(/Switch to this/.test(await p.locator('#ov #take-cafe').innerText()),'accepted tickets offer Switch to this');await p.screenshot({path:'/home/claude/game/shots/mt-list.png'});await ev("G.shut()");
// arrows: in your office both destinations are outside, one exit arrow; on campus one per building
ok(await ev(arrows)===1,'in your own office: one arrow, to the way out ('+await ev(arrows)+')');
await ev("G.enter('campus','base')");await p.waitForFunction("S.area==='campus'&&!U.busy");await w(600);ok(await ev(arrows)===2,'on campus: two arrows, accounting and the tower ('+await ev(arrows)+')');
ok(await ev("(()=>{const P=W.player.position,ids=['acc','tower'].map(i=>W.cur.things.find(t=>t.id===i));return ids.every(t=>W.navs.some(g=>g.visible&&Math.abs(g.rotation.y-Math.atan2(t.at[0]-P.x,t.at[2]-P.z))<.05))})()"),'each arrow points at its building');await p.screenshot({path:'/home/claude/game/shots/mt-campus.png'});
await ev("G.enter('office','campus')");await p.waitForFunction("S.area==='office'&&!U.busy");await ev("W.player.position.set(0,0,0)");await w(500);ok(await ev(arrows)===1,'inside accounting: only the tower ticket still has an arrow, to the exit');
ok(await ev("live(W.cur).filter(t=>t.id==='contact').length===2"),'both accounting people on your tickets can be approached');
// walking up to the other person switches ticket and keeps the first on hold
await ev("S.talked=true;S.notes.push('x')");await ev("G.use(live(W.cur).find(t=>t.id==='contact'&&t.tk==='marcus'))");await w(400);ok(await ev("working()==='marcus'&&!!U.day.hold.dana&&U.day.hold.dana.talked&&S.area==='office'"),'talking to Marcus switches to his ticket; Dana is held with progress');ok(/Marcus|morning|network/i.test(await p.locator('#talk').innerText()),'Marcus answers');await ev("G.hush()");
await ev("G.use(live(W.cur).find(t=>t.id==='contact'&&t.tk==='dana'))");await w(400);ok(await ev("working()==='dana'&&S.talked&&mine().length===3"),'back to Dana with her progress intact');await ev("G.hush()");
// in the tower: no arrow for the cafe ticket on any floor; arrow to the exit for the accounting ones
await ev("G.enter('campus','office')");await p.waitForFunction("S.area==='campus'&&!U.busy");await ev("G.enter('t1')");await p.waitForFunction("S.area==='t1'&&!U.busy");await ev("W.player.position.set(-3,0,0)");await w(500);
ok(await ev("W.navs.filter(g=>g.visible).length===1&&(()=>{const t=W.cur.things.find(t=>t.id==='out'),P=W.player.position;return Math.abs(W.navs.find(g=>g.visible).rotation.y-Math.atan2(t.at[0]-P.x,t.at[2]-P.z))<.3})()"),'in the tower lobby: no arrow for the tower ticket, one to the exit for accounting');
// closing a ticket removes it
await ev("U.day.done.cafe={total:900,pay:900};U.day.mine=mine()");ok(await ev("mine().length===2&&!mine().includes('cafe')"),'a closed ticket leaves the list');
console.log(n-bad,'ok of',n,errs);await b.close()})()
