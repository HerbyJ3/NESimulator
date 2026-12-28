const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const pg=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|software/i.test(m.text()))errs.push(m.text())});p.on('pageerror',e=>errs.push(e.stack));await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await p.evaluate(()=>window.quickStart&&quickStart());await p.evaluate(()=>{R.shadowMap.enabled=false;R.setPixelRatio(.5);R.setSize(innerWidth,innerHeight,false)});return p};
const p=await pg(1280,760),ev=(f,a)=>p.evaluate(f,a),ok=(c,m)=>{console.log(c?' ok  ':' FAIL',m);if(!c)process.exitCode=1},s=n=>p.screenshot({path:`shots/o-${n}.png`});
try{
ok(await ev(()=>U.day.mail.length===2),'two emails at 8:00');await s('board');await p.click('#dmail');await s('mail');await p.keyboard.press('Escape');ok(await ev(()=>!U.ov&&!document.getElementById('title').hidden),'inbox closes to the board');
const at=m=>ev(m=>{U.day.t=(m-480)*2.4+.1;G.events()},m);
await at(511);ok(await ev(()=>U.day.mail[0].id==='ups1'),'battery alert');await p.click('#dmail');await p.click('[data-a=callv]');await s('call');await p.keyboard.press('Escape');
ok(await ev(()=>U.day.vendor.st==='called'),'vendor booked');await at(565);await ev('G.board()');ok(await ev(()=>U.day.vendor.st==='here'),'vendor arrives');await s('board2');
await p.click('#take-vendor');await p.waitForTimeout(500);await ev("S.area='office';placePlayer('office','map');G.pins();G.hud()");await p.waitForTimeout(700);await s('vend');
const pin=async(t,c)=>{await p.waitForFunction('!U.busy');await ev(t=>[...document.querySelectorAll('#pins button')].find(b=>b.textContent===t).click(),t);await p.waitForFunction(c,null,{timeout:90000})};
await pin('Luis Ortega, vendor','!!U.talk');await p.click('#talk button >> nth=0');await p.click('#talk button >> nth=0');ok(await ev(()=>U.day.vendor.st==='with'),'following');
await pin('Closet IDF-A',"U.ov==='card'");ok(await ev(()=>Math.hypot(W.vend.position.x-W.player.position.x,W.vend.position.z-W.player.position.z)<2.6),'he kept up');await p.click('[data-a=goidf]');await p.waitForFunction("S.area==='idf'&&!U.busy");await p.waitForTimeout(1500);await s('idf');
await pin('Luis Ortega, vendor','!!U.talk');await p.locator('#talk button',{hasText:'battery backup'}).click();await p.click('#talk button >> nth=0');
await ev("G.enter('office')");await p.waitForTimeout(900);ok(await ev(()=>U.day.vendor.st==='with'),'leaving stops the work');await ev("G.enter('idf')");await p.waitForFunction("S.area==='idf'&&!U.busy");await ev(()=>{U.day.vendor.st='work';U.day.vendor.left=1});await p.waitForFunction("U.day.vendor.st==='done'",null,{timeout:60000});ok(await ev(()=>!upsBad()&&G.earned()===300),'battery replaced, paid');
await ev("G.ups()");await s('ups');await ev("G.shut();G.act('quit');G.board()");
await at(780);await ev("U.day.plan.test=780;G.events();G.board()");ok(await ev(()=>U.day.mail.some(m=>m.id==='genok')),'test passes with a good battery');
// unsaved fix comes back
await ev(()=>{U.day=newDay(1);dayPlus(U.day);U.day.plan.test=780;U.day.plan.hot=false;U.day.f.dana='D';G.events();G.begin('dana')});
await ev(()=>{CLI.reset();for(const l of['en','conf t','int gi1/0/'+tPort(),'sw acc vlan 20','end'])runCli(l);S.verified=true;S.talked=true;G.close();document.getElementById('causeD').checked=true;G.submit();G.board()});
ok(await ev(()=>!!U.day.done.dana&&U.day.loose.dana==='D'),'closed without saving is remembered');const earned=await ev('G.earned()');
await ev(()=>{G.begin('wifi','C');CLI.reset();for(const l of['en','conf t','int gi1/0/'+tPort(),'no shut'])runCli(l);window.a=svcOK();U.day.t=300*2.4-.5});await p.waitForFunction('U.day.ev.test',null,{timeout:30000});await p.waitForTimeout(400);await s('dark');
ok(await ev(()=>window.a&&!svcOK()&&S.dark>0&&!S.ports[tPort()].admin&&!Object.keys(S.dropped).length),'live ticket loses its unsaved change');ok(await ev(()=>!U.day.done.dana&&!!U.day.back.dana&&G.openNow().includes('dana')),'closed ticket reopens');ok(await ev(e=>G.earned()===e-300,earned),'first pay kept, outage charged');
await p.waitForFunction('!S.dark',null,{timeout:60000});ok(await ev(()=>online(1)),'switch back up');await ev("G.act('quit');G.board()");await s('back');
await p.click('#take-dana');ok(await ev(()=>S.fault==='D'&&!svcOK()&&tk().due>1000-120),'same fault again');await ev(()=>{CLI.reset();for(const l of['en','conf t','int gi1/0/'+tPort(),'sw acc vlan 20','end','wr'])runCli(l);S.verified=true;G.close();document.getElementById('causeD').checked=true;G.submit()});await s('repeat');ok(await ev(e=>G.earned()===e-300&&!U.day.loose.dana,earned),'repeat visit pays nothing');await ev('G.board()');
await ev(()=>{const d=U.day;d.done={dana:d.done.dana};U.day=newDay(2);U.day.plan={test:810,bad:true,hot:true,heat:640};U.day.t=0;G.events();G.act('endday')});ok(await ev(()=>['heatx','genbad','vout','ups2'].filter(k=>U.day.mail.some(m=>m.id===k)).length===3),'ignored alerts get worse');await s('endday');
await ev(()=>{const o={v:1,n:3,t:200,f:U.day.f,done:{},hold:{},over:false};localStorage.setItem(store.key('day'),JSON.stringify(o))});await p.reload();await p.waitForFunction('window.__ready');await p.evaluate(()=>window.quickStart&&quickStart());ok(await ev(()=>U.day.n===3&&U.day.mail.length>=2),'a day saved by the old version still loads');
// base room
await ev("G.begin('dana','B');G.enter('base')");await p.waitForTimeout(1500);await s('base');await ev("G.mail()");ok(await ev(()=>U.ov==='card'),'mail in the office');await ev('G.shut()');
// T568A in the field
await ev("G.begin('marcus','B');G.jack();G.act('plate')");await s('codeA');ok(await ev(()=>S.code==='A'&&wname(0)==='white-green'&&wname(5)==='orange'),'T568A jack');await ev("G.shut();G.board()");
// bench
await p.click('#dbench');ok(await ev(()=>document.querySelectorAll('[data-t]:disabled').length===2),'speed tests locked');await s('bench');
const run=async(c,t)=>{await p.locator(`[data-a=bgo][data-c=${c}]`+(t?'[data-t]':':not([data-t])')).first().click();if(!t){const w=await ev(()=>KS.side[0].find(x=>x!==BN.hold));await p.keyboard.press(String(w+1));ok(await ev(()=>BN.err===1&&/does not go/.test(BN.msg)),'wrong pin refused');await s('b1')}
 for(let n=0;n<80&&await ev(()=>!!BN);n++){await p.waitForFunction('!U.punching&&!U.kturn');const k=await ev(()=>{if(!BN)return -2;const P=KS.side[BN.side];if(BN.hold!=null)return BN.hold;const l=P.find(i=>BN.wires[i]===1);return l==null?-1:l});if(k===-2)break;if(k<0){await p.waitForTimeout(120);continue}await p.keyboard.press(String(k+1));if(n===6)await s('b2'+c+t)}
 ok(await ev(()=>!BN),'jack '+c+' finished');await s('b3'+c+t);await p.locator('#ov [data-a=bench]').click()};
await run('B',0);await run('A',0);ok(await ev(()=>document.querySelectorAll('[data-t]:disabled').length===0),'speed tests unlocked');await run('A',1);ok(await ev(()=>store.get('punch.A',0)>0),'time saved '+await ev(()=>store.get('punch.A',0)));await p.keyboard.press('Escape');
}catch(e){ok(false,e.stack);await s('fail')}
const q=await pg(390,800);for(const [n,c] of [['0','1'],['1','G.mail()'],['2',"G.shut();G.bstart('B',false)"],['3','G.rs()'],['4',"RSU.on=false;U.ov=null;G.begin('dana','B')"]]){await q.evaluate(c);await q.waitForTimeout(500);await q.screenshot({path:`shots/om-${n}.png`})}
ok(!errs.length,'no errors '+JSON.stringify(errs));await b.close()})()
