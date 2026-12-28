const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|software/i.test(m.text()))errs.push(m.text().slice(0,300))});p.on('pageerror',e=>errs.push('PE '+e.stack.slice(0,600)));
let n=0,bad=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};const ev=f=>p.evaluate(f),w=t=>p.waitForTimeout(t),shot=k=>p.screenshot({path:`/home/claude/game/shots/t-${k}.png`});
const go=async(a,f)=>{await ev(`G.enter('${a}'${f?`,'${f}'`:''})`);await p.waitForFunction(`S.area==='${a}'&&!U.busy`,null,{timeout:60000});await w(300);};
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("localStorage.clear()");await p.reload();await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("quickStart()");await w(500);
for(const f of ['D','W']){
  await ev(`G.begin('cafe','${f}')`);await w(600);
  ok(await ev("tkSite()==='T2'&&TJ===6&&PEOPLE===PEOPLE_T2&&WANT_VLAN===50"),f+': ticket uses the floor 2 closet');
  ok(await ev("!svcOK()&&linkUp(tPort())"),f+': link is up but no service');
  if(f==='W') ok(await ev("S.want&&tPort()!==S.want&&S.ports[S.want].name==='DINING-TV'&&S.ports[S.want].vlan===50&&S.ports[tPort()].vlan===99"),'W: cord sits on a spare port, labelled port is empty');
  await go('campus','base');await ev("W.player.position.set(50,.07,-2.9)");await w(700);if(f==='D')await shot('campus');
  ok(await ev("live(W.cur).some(t=>t.id==='tower')&&live(W.cur).some(t=>t.id==='b3')"),f+': both new buildings are on the campus');
  await go('t1');if(f==='D'){await w(900);await shot('lobby');}
  await ev("G.lift(1)");ok(await p.locator('[data-a=lift]').count()===4&&await p.locator('[data-a=lift][data-n="1"]').isDisabled(),f+': elevator lists four floors');
  await p.click('[data-a=lift][data-n="2"]');await p.waitForFunction("S.area==='t2'&&!U.busy",null,{timeout:60000});await w(900);if(f==='D')await shot('cafe');
  ok(await ev("live(W.cur).some(t=>t.id==='contact')&&live(W.cur).some(t=>t.id==='pc')&&live(W.cur).some(t=>t.id==='jack')"),f+': Rosa, the TV and the wall jack are there');
  await ev("G.contact()");await w(200);ok(/dining room TV has been blank/.test(await p.locator('#talk').innerText()),f+': Rosa explains');await ev("G.hush()");
  await ev("G.pc()");ok(/waiting for network/i.test(await p.locator('#ov').innerHTML()),f+': TV says the receiver is waiting');if(f==='D')await shot('tv');await ev("G.shut()");
  await ev("G.jack();G.act('cord');G.act('lead');G.act('pj')");await w(200);const scr=await ev("JSON.stringify(U.scr)");ok(/VLAN/.test(scr)&&/99/.test(scr)&&/TWR-SW02/.test(scr),f+': port check at T2-06 shows VLAN 99 on TWR-SW02: '+scr.slice(0,160));
  ok(await ev(`S.ev['${f}']===1`),f+': evidence recorded');await ev("G.act('lead');G.act('cord');G.shut()");
  // the closet on this floor
  await ev("W.cur.things.find(t=>t.id==='idfdoor').act()");await w(200);ok(/IDF-T2/.test(await p.locator('#ov').innerText())&&!/IDF-A/.test(await p.locator('#ov').innerText()),f+': door card names IDF-T2');
  await p.click('[data-a=goidf]');await p.waitForFunction("S.area==='idf'&&!U.busy",null,{timeout:60000});await w(500);ok(await ev("!S.away&&S.closet==='T2'&&W.areas.idf.title==='Closet IDF-T2'"),f+': inside IDF-T2, the ticket closet');
  await ev("G.rack()");await p.waitForFunction("W.view==='rack'&&!W.fly",null,{timeout:60000});await w(400);
  if(f==='D'){ await ev("G.act('con')");await p.waitForFunction("!!document.querySelector('.term input, #term input, input.cli, .lapscr input')",null,{timeout:60000}).catch(()=>{});await w(6000);
    const out=await ev("['enable','show interfaces status','configure terminal','interface gi1/0/'+tPort(),'switchport access vlan 50','end','copy running-config startup-config'].map(c=>{const r=runCli(c);return typeof r==='string'?r:JSON.stringify(r)}).join('|')");
    ok(/OK/.test(out),'D: fixed from the console and saved');ok(await ev("CLI.prompt().startsWith('TWR-SW02')"),'D: prompt is TWR-SW02');await ev("G.con&&S.laptop&&G.act('con')");await ev("G.shut()"); }
  else { const q=await ev("tPort()"),want=await ev("S.want");await ev("G.pick('sw',S.want)");await w(200);ok(/DINING-TV/.test(await p.locator('#side').innerText()),'W: the empty port shows its description');
    await ev("G.pick('pn',6)");await w(100);await p.click('#side [data-a=plug][data-e=sw]');await w(200);await ev("G.pick('sw',S.want)");await w(200);await shot('move');await p.click('#side [data-a=move]');await w(300);
    ok(await ev("tPort()===S.want&&S.cables[6].sw&&svcOK()"),'W: cord moved to the labelled port and service is back'); }
  ok(await ev("svcOK()&&!S.blind"),f+': service restored with evidence first');
  await ev("G.unrack()");await p.waitForFunction("W.view==='walk'&&!U.busy",null,{timeout:60000});await ev("W.cur.things.find(t=>t.id==='out').act()");await p.waitForFunction("S.area==='t2'&&!U.busy",null,{timeout:60000});
  await ev("G.contact()");await w(300);const t=await p.locator('#talk').innerText();await ev("document.querySelector('#talk button').click()");await w(200);ok(await ev("S.verified"),f+': Rosa confirms: '+t.slice(0,60));
  const sc=await ev(`JSON.stringify(score('${f}'))`);const tot=JSON.parse(sc).total;ok(tot>=900,f+': score '+tot+' '+(tot<900?sc:''));
}
// other floors: closets exist, look only
await ev("G.lift(2)");await p.click('[data-a=lift][data-n="4"]');await p.waitForFunction("S.area==='t4'&&!U.busy",null,{timeout:60000});await w(800);await shot('floor4');
const home=await ev("JSON.stringify(S.cables)");
await ev("W.cur.things.find(t=>t.id==='idfdoor').act()");await w(200);ok(/covers closet IDF-T2 only/.test(await p.locator('#ov').innerText()),'floor 4 closet: permit warning');await p.click('[data-a=goidf]');await p.waitForFunction("S.area==='idf'&&!U.busy",null,{timeout:60000});await w(900);
ok(await ev("S.away&&S.away.site==='T4'&&PEOPLE===PEOPLE_T4&&W.areas.idf.fx.carpet"),'IDF-T4 has its own rack and a carpet floor');await shot('idf4');
await ev("G.rack()");await p.waitForFunction("W.view==='rack'&&!W.fly",null,{timeout:60000});await ev("G.pick('pn',3)");await w(200);ok(/Look only/.test(await p.locator('#side').innerText())&&/T4-03/.test(await p.locator('#side').innerText()),'look-only note and T4 labels');
await p.click('#side [data-a=plug][data-e=sw]');await w(200);ok(await ev("S.cables[3].sw"),'cannot pull cords in a closet that is not on the ticket');
await ev("G.unrack()");await p.waitForFunction("W.view==='walk'&&!U.busy",null,{timeout:60000});await ev("W.cur.things.find(t=>t.id==='out').act()");await p.waitForFunction("S.area==='t4'&&!U.busy",null,{timeout:60000});
ok(await ev("!S.away&&PEOPLE===PEOPLE_T2&&TJ===6")&&await ev("JSON.stringify(S.cables)")===home,'leaving puts the ticket closet state back');
await go('campus','t1');await go('b3');await w(800);await shot('b3');ok(await ev("live(W.cur).filter(t=>t.id==='chat').length===4"),'Brightwell has four people to talk to');
// tickets on floors 1, 3 and 4: device, person and jack are on the right floor, and each can be fixed in its own closet
for(const [id,f,ar,st,jack] of [['lobby','C','t1','T1','T1-05'],['aiko','A','t3','T3','T3-01'],['leo','W','t4','T4','T4-02']]){
  await ev(`G.begin('${id}','${f}')`);await w(400);ok(await ev(`tkSite()==='${st}'&&jk(TJ)==='${jack}'&&!svcOK()`),id+': ticket is on closet '+st);
  await ev(`placePlayer('${ar}','lift');S.area='${ar}';G.pins();G.hud()`);await w(700);await shot(id);
  ok(await ev("['contact','pc','jack'].every(k=>live(W.cur).some(t=>t.id===k))&&!live(W.cur).some(t=>t.id==='chat'&&t.ntk===S.tk)"),id+': person, device and wall jack are live on that floor');
  await ev("G.contact()");await w(150);ok((await p.locator('#talk').innerText()).length>40,id+': they explain the problem');await ev("G.hush()");
  await ev("G.pc()");await w(150);ok(/unplugged|no internet/i.test(await p.locator('#ov').innerText()),id+': device shows the fault');await ev("G.shut()");
  await ev("G.jack()");await w(200);ok(new RegExp(jack).test(await p.locator('#ov').innerText()),id+': jack view opens for '+jack);await ev("G.shut()");
  await ev("W.cur.things.find(t=>t.id==='idfdoor').act()");await w(200);await p.click('[data-a=goidf]');await p.waitForFunction("S.area==='idf'&&!U.busy",null,{timeout:60000});ok(await ev(`!S.away&&S.closet==='${st}'`),id+': its closet is the working one');
  if(f==='C') await ev("['enable','configure terminal','interface gi1/0/'+tPort(),'no shutdown','end','copy running-config startup-config'].forEach(c=>runCli(c))");
  if(f==='A') await ev("replaceCable(TJ)");
  if(f==='W') await ev("setPlug(TJ,'sw',false);movePlug(TJ,S.want)");
  ok(await ev("svcOK()"),id+': fixed, service is back');
  await ev("W.cur.things.find(t=>t.id==='out').act()");await p.waitForFunction(`S.area==='${ar}'&&!U.busy`,null,{timeout:60000});
}
// an accounting ticket is unchanged, and IDF-A is still IDF-A
await ev("G.begin('dana','D')");ok(await ev("tkSite()==='A'&&PEOPLE===PEOPLE_A&&jk(7)==='A-07'&&CLI.prompt().startsWith('ACC-SW01')"),'accounting ticket still uses IDF-A');
console.log(n-bad,'ok of',n,errs);await b.close()})()
