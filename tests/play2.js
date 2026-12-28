const {chromium}=require('playwright');const [tk,f]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const errs=[],log=[];const p=await b.newPage({viewport:{width:1000,height:680}});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|software/i.test(m.text()))errs.push(m.text())});p.on('pageerror',e=>errs.push('PE '+e.stack));
const ev=(f,a)=>p.evaluate(f,a),bad=m=>{log.push('FAIL '+m);process.exitCode=1},ok=(c,m)=>c?0:bad(m);
const wait=c=>p.waitForFunction(c,null,{timeout:200000}),btn=async t=>p.locator('button:visible:not(#pins button)',{hasText:t}).first().click({timeout:30000});
const pin=async(t,c)=>{await wait('!U.busy');await ev(t=>[...document.querySelectorAll('#pins button')].find(b=>b.textContent===t).click(),t);await wait(c);};
const type=async l=>{await p.fill('#tin',l);await p.press('#tin','Enter')},scr=()=>ev(()=>document.querySelector('.scr')?.innerText.replace(/\n+/g,' | ')),lk=()=>ev(()=>!!document.querySelector('.lk.on'));
const port=async(k,n)=>{const q=await ev(([k,n])=>k==='pn'?toScreen(RK.pX(n),RK.py-.004,RK.zf+.01):toScreen(RK.sX(n),RK.sy+RK.sY(n),RK.zf+.01),[k,n]);await p.mouse.click(q[0],q[1]);await p.waitForTimeout(500)};
try{
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await p.evaluate(()=>window.quickStart&&quickStart());
await ev(f=>{window.__nf=newState;newState=(id,x,l)=>window.__nf(id,x||(window.__first?undefined:f),l)},f).catch(()=>{});
await ev(()=>{R.shadowMap.enabled=false;R.setPixelRatio(.25);R.setSize(innerWidth,innerHeight,false)});await ev(t=>{U.day.plan.bad=false;U.day.plan.hot=false;U.day.t=700;G.board()});await p.click('#take-'+tk);await ev(f=>{if(S.fault!==f){const t=S.tk;G.begin(t,f)}},f);ok(await ev(()=>S.fault)===f,'fault set');
const T=await ev(()=>({who:tk().who,dev:tk().device,jack:jk(TJ),j:TJ}));
// ride over
const ride=tk==='exec'?'Scooter':'Campus cart';
ok(await ev(()=>S.area==='base'),'starts at your desk');await pin('Way out',"S.area==='campus'&&!U.busy");
if(tk==='wifi'&&f==='G'){await pin('Ladder','S.ladder');await pin('Scooter','U.near||true');await p.waitForTimeout(2500);ok(await ev(()=>!S.ride),'ladder does not fit scooter');}
await pin(ride,'!!S.ride');const t0=await ev(()=>S.t);await pin('Harlan & Moss Accounting',"S.area==='office'&&!U.busy");ok(await ev(()=>!S.ride),'parked at the door');
await pin(T.who,'!!U.talk');if(tk==='exec')await btn('my only job');await btn(/screen|people seeing/);await btn('Did anything change');log.push('news: '+await ev(()=>document.querySelector('#talk p').innerText));await btn("I'll take a look");
await pin(T.dev,"U.ov==='card'");
if(f==='Q'){await btn('Press the laptop down');}
await btn('Step back');await pin('Wall jack '+T.jack,"U.ov==='card'");
const toRack=async()=>{await pin('Closet IDF-A',"U.ov==='card'||S.area==='idf'");if(await ev(()=>S.area)!=='idf')await btn('Go in');await wait("S.area==='idf'&&!U.busy");await pin('Network rack',"W.view==='rack'&&!U.busy&&!W.fly");};
const back=async()=>{await btn('Step back');await wait("W.view==='walk'&&!U.busy");await p.keyboard.press('m');await btn('Harlan & Moss');await wait("S.area==='office'&&!U.busy");};
if(f==='P'){await btn('Push the cord in');await btn('Step back');}
else if(f==='Q'){await btn('Step back');}
else{ await btn('Unplug the');await p.keyboard.press('2');ok(await ev(()=>S.lead&&!!document.querySelector('.leadsvg')),'tester lead drawn');const L=await lk();ok(L===(f==='D'||f==='G'),'link light '+L);
 await btn('Port check');log.push('port: '+await scr());await btn('Wire map');log.push('map: '+await scr());
 if(f==='B'){ await btn('Open the faceplate');await p.keyboard.press('1');await p.locator('.tray button').nth(0).click();log.push(await ev(()=>document.querySelector('.tip2').innerText));await p.locator('.tray button').nth(3).click();
  let bx;const P=(x,y)=>{const k=Math.min(bx.width/460,bx.height/330);return [bx.x+(bx.width-460*k)/2+x*k,bx.y+(bx.height-330*k)/2+y*k]};
  const sx=i=>ev(i=>KS.X(KS.side[U.kside||0].indexOf(i)),i);
  const fit=async()=>{await wait('!U.punching&&!U.kturn');bx=await p.locator('svg.back').boundingBox()};const drag=async(i,slot)=>{await fit();const h=await p.locator(`.w[data-i="${i}"] circle`).last().boundingBox();await p.mouse.move(h.x+h.width/2,h.y+h.height/2);await p.mouse.down();await p.mouse.move(...P(200,120),{steps:4});await p.mouse.move(...P(await sx(slot),222),{steps:4});await p.mouse.up();await p.waitForTimeout(150)};
  const lo=await ev(()=>S.wires.map((w,i)=>w?-1:i).filter(i=>i>=0));if(lo[0]===2||lo[0]===6){log.push('side 1: '+await ev(()=>document.querySelector('.tip2').innerText));ok(await ev(()=>!document.querySelector('svg.key .w')),'this side is tight');await btn('Turn the jack around');await p.waitForTimeout(500);ok(await ev(()=>U.kside===1),'jack turned around');}
  await drag(lo[0],lo[1]);log.push('wrong slot: '+await ev(()=>document.querySelector('.tip2').innerText));ok(await ev(i=>S.wires[i]===0,lo[0]),'wrong slot refused');
  await drag(lo[0],lo[0]);await drag(lo[1],lo[1]);ok(await ev(()=>S.wires.filter(w=>w===1).length===2),'both wires laid');await p.screenshot({path:`shots/punch-${tk}.png`});
  for(const i of lo){await fit();await p.mouse.click(...P(await sx(i),226));await p.waitForTimeout(700);await wait('!U.punching')}ok(await ev(()=>!S.runOpen),'jack repaired');await btn('Close the faceplate');await p.keyboard.press('2');ok(await lk(),'link light on after punch-down'); }
 await btn('Plug in the');await btn('Step back');
 if('ACD'.includes(f)){await toRack();
  if(f==='A'){await port('pn',T.j);await btn('Unplug panel end');await btn('Unplug switch end');await btn('Test this cord');log.push('cord: '+await scr());await p.keyboard.press('3');ok(await ev(()=>linkUp(tPort())),'light on');}
  else{await p.keyboard.press('4');const n=await ev(()=>tPort());for(const l of['en','sh int st','conf t','int gi1/0/'+n,f==='C'?'no shut':'sw acc vlan '+await ev(()=>WANT_VLAN),'end','wr'])await type(l);await p.press('#tin','Escape');}
  await back();}
 if(f==='G'){await pin(T.dev,"U.ov==='card'");await p.keyboard.press('5');await btn('Replace the access point');await btn('Step back');}
}
await pin(T.who,'!!U.talk');await btn('Can you try it now');if(tk==='exec')await btn('worked loose');await btn('Close the ticket');await p.click('#cause'+f);await btn('Submit and close');
const tot=await ev(()=>U.end.r.total);ok(await ev(()=>!/\$/.test(document.querySelector('.card').innerText)),'no money on the end card');ok(tot>=950,'score '+tot+' '+await ev(()=>document.querySelector('.card').innerText.replace(/\n+/g,' | ')));log.push('score '+tot+' in '+(await ev(()=>S.t|0))+'s');const at=await ev(()=>[S.area,W.player.position.x,W.player.position.z]);await btn('Carry on');await p.waitForTimeout(300);ok(await ev(a=>S.roam&&S.accepted&&!S.over&&document.getElementById('title').hidden&&S.area===a[0]&&Math.hypot(W.player.position.x-a[1],W.player.position.z-a[2])<.3,at),'free roam where you stand');ok(await ev(()=>/No ticket in hand/.test(document.getElementById('otx').innerText)),'objective: no ticket in hand');await p.keyboard.press('4');ok(await ev(()=>U.ov==='laptop'&&/points/.test(document.querySelector('.tklist .did')?.innerText)),'laptop shows it closed');await p.screenshot({path:`shots/lap-${tk}.png`});
}catch(e){bad(e.message.split('\n')[0]+(e.stack.match(/play2.js:\d+/g)||[]).join());await p.screenshot({path:`shots/fail-${tk}${f}.png`});}
console.log(`== ${tk} ${f}\n  `+log.join('\n  ')+'\n   errors: '+JSON.stringify(errs));await b.close();})();
