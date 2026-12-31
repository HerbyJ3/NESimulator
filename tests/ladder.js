const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack.slice(0,500)));let n=0,bad=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};const ev=f=>p.evaluate(f),w=t=>p.waitForTimeout(t);
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("localStorage.clear()");await p.reload();await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("quickStart();U.day.t=(700-480)*60/25;G.board()");await w(500);
await p.click('#take-wifi');await w(900);await ev("G.enter('campus','base')");await p.waitForFunction("S.area==='campus'&&!U.busy");
await ev("G.use(live(W.cur).find(t=>t.id==='ladder'))");await w(600);ok(await ev("S.ladder&&S.hand==='ladder'&&W.hold.ladder.visible"),'picked up the ladder');
await ev("W.player.position.set(20,0,6);W.player.rotation.y=.6");await w(700);await p.screenshot({path:'/home/claude/game/shots/ld-carry.png',clip:{x:340,y:180,width:600,height:420}});
ok(/Put down/.test(await p.locator('#slots button').nth(4).innerText()),'slot 5 offers Put down');
await p.keyboard.press('5');await w(500);ok(await ev("!S.ladder&&!S.hand&&S.drop&&S.drop.a==='campus'&&W.dropL.visible&&!W.hold.ladder.visible"),'pressing 5 again puts it down on the campus');
ok(await ev("!W.areas.campus.ladder.visible&&live(W.cur).filter(t=>t.id==='ladder').length===1&&Math.abs(live(W.cur).find(t=>t.id==='ladder').at[0]-S.drop.x)<.01"),'only the dropped ladder can be picked up, where it stands');await p.screenshot({path:'/home/claude/game/shots/ld-drop.png',clip:{x:340,y:180,width:600,height:420}});
await ev("G.use(live(W.cur).find(t=>t.id==='ladder'))");await w(400);ok(await ev("S.ladder&&!S.drop&&!W.dropL.visible"),'picked up again from where it was left');
await ev("G.enter('office','campus')");await p.waitForFunction("S.area==='office'&&!U.busy");await ev("G.idfDoor()");await p.waitForFunction("S.area==='idf'&&!U.busy");await ev("W.player.position.set(.8,0,.2)");await w(300);
await p.locator('#slots button').nth(4).click();await w(500);ok(await ev("S.drop&&S.drop.a==='idf'&&W.dropL.visible&&W.dropL.parent===W.areas.idf.sc"),'left in the closet by tapping the slot');await p.screenshot({path:'/home/claude/game/shots/ld-idf.png'});
await ev("W.cur.things.find(t=>t.id==='out').act()");await p.waitForFunction("S.area==='office'&&!U.busy");await w(300);ok(await ev("!W.dropL.visible&&!live(W.cur).some(t=>t.id==='ladder')"),'not in the office while it is in the closet');
await ev("G.act('climb')");await w(200);ok(await ev("!S.ladderUp"),'cannot climb to the access point without it');
await ev("G.idfDoor()");await p.waitForFunction("S.area==='idf'&&!U.busy");await w(300);ok(await ev("W.dropL.visible"),'still in the closet on return');await ev("G.use(live(W.cur).find(t=>t.id==='ladder'))");await w(300);
await ev("W.cur.things.find(t=>t.id==='out').act()");await p.waitForFunction("S.area==='office'&&!U.busy");await ev("G.act('climb')");await w(400);ok(await ev("S.ladderUp&&!S.ladder&&S.drop.a==='office'&&W.dropL.visible"),'climbing leaves the ladder under the access point');await ev("G.shut()");await w(300);
await ev("G.use(live(W.cur).find(t=>t.id==='ladder'))");await w(300);ok(await ev("S.ladder&&!S.ladderUp&&!S.drop"),'taking it from under the access point brings you down with it');
console.log(n-bad,'ok of',n,errs);await b.close()})()
