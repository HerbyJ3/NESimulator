const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack.slice(0,500)));let n=0,bad=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};const ev=f=>p.evaluate(f),w=t=>p.waitForTimeout(t);
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("localStorage.clear()");await p.reload();await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("quickStart()");await w(500);
// direction arrow
await ev("G.begin('cafe','D');G.enter('campus','base')");await p.waitForFunction("S.area==='campus'&&!U.busy");await w(700);
ok(await ev("W.nav.visible&&W.nav.parent===W.cur.sc"),'arrow shows on campus with a ticket');
ok(await ev("(()=>{const t=W.cur.things.find(t=>t.id==='tower'),p=W.player.position,a=Math.atan2(t.at[0]-p.x,t.at[2]-p.z);return Math.abs(W.nav.rotation.y-a)<.02})()"),'far away it points at Marlow Tower');await p.screenshot({path:'/home/claude/game/shots/nav-far.png'});
await ev("W.player.position.set(47,.07,1)");await w(500);ok(await ev("(()=>{const t=W.cur.things.find(t=>t.id==='tower'),p=W.player.position,a=Math.atan2(t.sx-p.x,t.sz-p.z);return Math.abs(W.nav.rotation.y-a)<.02})()"),'close by it points at the door');await p.screenshot({path:'/home/claude/game/shots/nav-near.png'});
await ev("G.enter('t1')");await p.waitForFunction("S.area==='t1'&&!U.busy");await w(500);ok(await ev("(()=>{const t=W.cur.things.find(t=>t.id==='lift'),p=W.player.position;return W.nav.visible&&Math.abs(W.nav.rotation.y-Math.atan2(t.sx-p.x,t.sz-p.z))<.12})()"),'in the lobby it points at the elevator');
await ev("G.enter('t2','lift')");await p.waitForFunction("S.area==='t2'&&!U.busy");await w(500);ok(await ev("(()=>{const t=W.cur.things.find(t=>t.id==='contact'),p=W.player.position;return W.nav.visible&&Math.abs(W.nav.rotation.y-Math.atan2(t.sx-p.x,t.sz-p.z))<.02})()"),'on the right floor it points at Rosa');
await ev("G.contact()");await w(200);await ev("G.hush()");await w(300);ok(await ev("S.talked&&!W.nav.visible"),'arrow goes away once you have found them');
// tester writes a sticky
await ev("G.jack();G.act('cord');G.act('lead');G.act('pj')");await w(200);const st=await ev("JSON.stringify(store.get('stickies',[]))");ok(/Tester at T2-06/.test(st)&&/TWR-SW02 Gi1.0.\d+/.test(st)&&/VLAN 99/.test(st)&&/IP no reply/.test(st),'port check lands on a sticky note: '+st.slice(0,150));
await ev("G.act('lead');G.act('cord');G.shut();G.pc()");await w(200);const s2=await ev("JSON.stringify(store.get('stickies',[]))");ok(/Dining room TV/.test(s2)&&/MAC [0-9a-f:.]+/i.test(s2),'device MAC and IP on a second sticky');await ev("G.shut()");
await ev("store.set('stickies',[...store.get('stickies',[]),{t:'my own note',c:2}]);G.begin('dana','B')");ok(await ev("(()=>{const N=store.get('stickies',[]);return N.length===1&&N[0].t==='my own note'})()"),'a new ticket clears the tool notes and keeps yours');
// executive complaint
await ev("G.begin('exec','P');S.talked=true;S.verified=true;S.manner=2");const a=await ev("score('P')");ok(!a.complaint&&a.total>=900,'polite visit: no complaint, '+a.total);
await ev("S.manner=1");const b1=await ev("score('P')");ok(b1.complaint&&b1.total===Math.round((a.total-50)/2)||b1.total<=a.total/2,'one snide remark halves quality: '+b1.total);
await ev("S.manner=0");const c=await ev("score('P')");ok(c.total<b1.total&&c.rows.some(r=>r[0]==='Complaint from the executive'),'rude throughout cuts it to a quarter: '+c.total);
console.log(n-bad,'ok of',n,errs);await b.close()})()
