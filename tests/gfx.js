const {chromium}=require('playwright');const tag=process.argv[2]||'x';(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=new Set();p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|software/i.test(m.text()))errs.add(m.text().slice(0,400))});p.on('pageerror',e=>errs.add('PE '+e.stack.slice(0,500)));
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await p.evaluate(()=>window.quickStart&&quickStart());await p.waitForTimeout(800);const ev=f=>p.evaluate(f),s=(n,t=1500)=>p.waitForTimeout(t).then(()=>p.screenshot({path:`/home/claude/game/shots/g-${tag}-${n}.png`}));
await ev("FX.force=true;G.begin('dana','B');placePlayer('idf','office');S.area='idf';G.pins();G.hud()");await s('idf',2500);
console.log('fx',await ev("FX.on"));
await ev("G.rack()");await s('fly',350);await s('rack',4000);
await ev("G.pick('pn',7)");await s('sel',1200);
console.log([...errs]);await b.close()})()
