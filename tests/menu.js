const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
const p=await b.newPage({viewport:{width:1280,height:760}});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|software/i.test(m.text()))errs.push(m.text())});p.on('pageerror',e=>errs.push(e.stack));
const load=async()=>{await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000})};
const ev=(f,a)=>p.evaluate(f,a),ok=(c,m)=>{console.log(c?' ok  ':' FAIL',m);if(!c)process.exitCode=1},s=n=>p.screenshot({path:`shots/m-${n}.png`});
try{
await load();await s('first');ok(await ev(()=>!document.getElementById('menu').hidden&&!document.getElementById('mcont')&&!!document.getElementById('mnew')),'first visit: menu with New game only');
await p.click('#mopt');await p.click('[data-a=res][data-n=low]');const pr=await ev(()=>R.getPixelRatio());await p.click('[data-a=res][data-n=high]');ok(pr<await ev(()=>R.getPixelRatio()),'3D detail changes the render resolution');await p.click('#mback');
await p.click('#mnew');await s('form');await p.fill('#pfname','Herby');await p.locator('#pfform .opt').nth(2).click();await p.click('#pfform button[type=submit]');
ok(await ev(()=>document.getElementById('menu').hidden&&PF.name==='Herby'&&PF.exp===2&&U.day.n===1&&/Herby/.test(document.getElementById('rank').innerText)&&/Trainee/.test(document.getElementById('rank').innerText)),'new profile starts day 1: '+await ev(()=>document.getElementById('rank').innerText.replace(/\n/g,' ')));await s('desk');
// expert: no hints
await p.click('#take-dana');await ev('G.help()');ok(await ev(()=>/You are the senior engineer/.test(document.getElementById('ov').innerText)&&!document.querySelector('[data-a=ray]')&&!document.querySelector('.guide details')),'senior engineer: no Ray, no field guide');await s('help2');
ok(await ev(()=>{S.talked=true;G.shut();G.hud();return /Find the fault/.test(document.getElementById('otx').innerText)}),'objective no longer walks you through');
// close a ticket for points and bank a day
await ev(()=>{CLI.reset();S.fault==='D';G.act('quit');G.board()});await ev(()=>{G.begin('dana','D');for(const l of['en','conf t','int gi1/0/'+tPort(),'sw acc vlan 20','end','wr'])runCli(l);S.verified=true;S.talked=true;G.close();document.getElementById('causeD').checked=true;G.submit()});await s('end');
const txt=await ev(()=>document.getElementById('ov').innerText);ok(!/\$/.test(txt)&&/Quality of the work/.test(txt)&&/points for this ticket/.test(txt),'end card is in points, no money');const pts=await ev(()=>U.day.done.dana.pay);ok(pts>=1000,'ticket points '+pts);
await ev('G.board()');ok(await ev(()=>!/\$/.test(document.getElementById('title').innerText)&&/points today/.test(document.getElementById('daybar').innerText)),'desk is in points: '+await ev(()=>document.getElementById('daybar').innerText.replace(/\n/g,' ')));
await ev("G.pay2('Test bonus',5000);G.act('endday')");await s('dayend');const car=await ev(()=>store.get('career',0));ok(car>0&&await ev(()=>!/\$/.test(document.getElementById('tickets').innerText)),'day banked to career points: '+car);await ev('G.board()');ok(await ev(c=>store.get('career',0)===c,car),'banked only once');
// second profile, then switch back and continue
await p.click('#menub');await s('menu2');ok(await ev(()=>!!document.getElementById('mcont')&&document.querySelectorAll('.pfs button').length===1),'menu lists the profile with Continue');
await p.click('#mnew');await p.fill('#pfname','Sam');await p.click('#pfform button[type=submit]');ok(await ev(()=>PF.name==='Sam'&&PF.exp===0&&store.get('career',0)===0&&U.day.n===1&&!U.day.over&&!U.day.done.dana),'second profile is separate and brand new');
await p.click('#take-dana');await ev('G.help()');ok(await ev(()=>!!document.querySelector('[data-a=ray]')&&document.querySelectorAll('.guide details').length>10),'beginner: Ray and the full field guide');await ev("G.shut();G.act('quit');G.board()");
await ev(()=>{U.day.t=500;G.saveDay()});await load();ok(await ev(()=>!document.getElementById('menu').hidden&&/Continue as Sam/.test(document.getElementById('mcont').innerText)&&document.querySelectorAll('.pfs button').length===2),'after a reload the menu offers Continue');await s('menu3');
await p.click('#mcont');ok(await ev(()=>PF.name==='Sam'&&Math.abs(U.day.t-500)<1),'Continue resumes the saved day');
await p.click('#menub');await p.locator('.pfs button',{hasText:'Herby'}).click();ok(await ev(c=>PF.name==='Herby'&&U.day.over&&store.get('career',0)===c,car),'switching back to Herby keeps his day and points');
// old save from before profiles
await ev(()=>{const d=JSON.stringify(Object.assign(newDay(2),{pts:0,money:[['Vendor escorted',60]]}));localStorage.clear();localStorage.setItem('linklight.day',d);localStorage.setItem('linklight.career','0');});await load();ok(await ev(()=>pfList().length===1&&pfList()[0].id==='u1'&&/Continue as/.test(document.getElementById('mcont').innerText)),'an older save becomes the first profile');await p.click('#mcont');ok(await ev(()=>U.day.n===2&&U.day.money[0][1]===300),'its money is converted to points');
}catch(e){ok(false,e.stack);await s('fail')}
const q=await b.newPage({viewport:{width:390,height:800}});await q.goto('file:///home/claude/game/index.html');await q.waitForFunction('window.__ready',null,{timeout:90000});await q.screenshot({path:'shots/mm-0.png'});await q.click('#mnew');await q.screenshot({path:'shots/mm-1.png'});ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'phone: menu fits');
ok(!errs.length,'no errors '+JSON.stringify(errs));await b.close()})()
