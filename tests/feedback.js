const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');(async()=>{
let up=true,got=[];const page=fs.readFileSync(path.join(__dirname,'../index.html'));
const srv=http.createServer((q,r)=>{ if(q.method==='POST'&&q.url==='/api/feedback'){ let b='';q.on('data',d=>b+=d).on('end',()=>{ if(up){got.push(JSON.parse(b));r.setHeader('content-type','application/json');r.end('{"ok":true}');} else {r.statusCode=503;r.end('no');} }); } else {r.setHeader('content-type','text/html');r.end(page);} }).listen(0);
const url='http://localhost:'+srv.address().port+'/';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errs=[];
const p=await b.newPage({viewport:{width:1280,height:760}});p.setDefaultTimeout(90000);p.on('pageerror',e=>errs.push(e.stack));
const load=async()=>{await p.goto(url);await p.waitForFunction('window.__ready',null,{timeout:90000})},ev=(f,a)=>p.evaluate(f,a),ok=(c,m)=>{console.log(c?' ok  ':' FAIL',m);if(!c)process.exitCode=1},s=n=>p.screenshot({path:path.join(__dirname,`../shots/fb-${n}.png`)});
try{
await load();await p.click('#mfb');await s('form');
await p.click('.fb [type=submit]');ok(await p.isVisible('.fbe'),'an empty form is not sent');
await p.keyboard.press('Escape');ok(await ev(()=>!FB.el&&U.menu),'Escape closes the form and leaves the menu');
await ev(()=>{quickStart();G.begin('dana','D');G.help()});await p.click('#hfb');
const t0=await ev(()=>U.day.t);await p.fill('[name=stuck]','');await p.locator('[name=stuck]').pressSequentially('bet my <b>switch</b> was wasd');await p.waitForTimeout(1500);
ok(await ev(()=>document.querySelector('[name=stuck]').value==='bet my <b>switch</b> was wasd'&&!Object.keys(W.keys).length),'typing stays in the form');ok(await ev(()=>U.day.t)===t0,'the clock is stopped while the form is open');
await p.click('.fb [data-a=fbx]');ok(await ev(()=>U.ov==='card'&&U.pause===true&&!!document.getElementById('hfb')),'closing returns to Help, still paused');
await p.click('#hfb');ok(await p.inputValue('[name=stuck]')==='bet my <b>switch</b> was wasd','a closed form keeps what was typed');
await p.locator('.fb .opt',{hasText:'Maybe'}).click();await p.click('.fb [type=submit]');await p.waitForSelector('.fb >> text=Thank you');await s('sent');
ok(got.length===1&&got[0].answers.again==='Maybe'&&got[0].play.onTicket==='dana'&&!JSON.stringify(got[0]).includes('Tester'),'sent with play data and no profile name');ok(await ev(()=>!store.get('fbq',[]).length),'nothing left waiting');
await p.click('.fb [data-a=fbx]');await ev(()=>{G.shut()});ok(await ev(()=>U.pause===false),'the clock runs again after Help');
await ev(()=>{for(const l of['en','conf t','int gi1/0/'+tPort(),'sw acc vlan 20','end','wr'])runCli(l);S.verified=true;S.talked=true;G.close();document.getElementById('causeD').checked=true;G.submit()});
ok(await p.isVisible('#ov [data-a=fb]'),'the ticket card offers feedback');await ev(()=>{G.board();G.act('endday')});await s('dayend');
up=false;await p.click('#dayfb');ok(await p.inputValue('[name=stuck]')==='','a sent form starts blank for the next player');await p.fill('[name=learned]','write memory');await p.click('.fb [type=submit]');await p.waitForSelector('.fb >> text=Not sent yet');await s('offline');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=fbsave]')]);ok(/write memory/.test(fs.readFileSync(await dl.path(),'utf8')),'a copy can be saved');
ok(await ev(()=>store.get('fbq',[]).length)===1&&got.length===1,'server down: answers are kept');
up=true;await load();await p.waitForFunction(()=>!store.get('fbq',[]).length,null,{timeout:30000});ok(got.length===2&&got[1].answers.learned==='write memory','sent on the next load');
await p.setViewportSize({width:390,height:800});await p.click('#mfb');await s('phone');ok(await ev(()=>FB.el.scrollWidth<=FB.el.clientWidth&&document.documentElement.scrollWidth<=innerWidth+1),'phone: form fits');
}catch(e){ok(false,e.stack);await s('fail')}
ok(!errs.length,'no errors '+JSON.stringify(errs));await b.close();srv.close()})()
