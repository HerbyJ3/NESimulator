const {chromium}=require('playwright');const tag=process.argv[2]||'x',file=process.argv[3]||'/home/claude/game/index.html';(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=new Set();p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|software/i.test(m.text()))errs.add(m.text().slice(0,300))});p.on('pageerror',e=>errs.add('PE '+e.stack.slice(0,400)));
await p.goto('file://'+file);await p.waitForFunction('window.__ready',null,{timeout:90000});await p.evaluate(()=>window.quickStart&&quickStart());await p.waitForTimeout(1200);const ev=f=>p.evaluate(f),s=n=>p.waitForTimeout(1500).then(()=>p.screenshot({path:`/home/claude/game/shots/g-${tag}-${n}.png`}));
await ev("G.begin('dana','B')");await s('base');
await ev("placePlayer('campus','start');S.area='campus';G.pins();G.hud()");await s('campus');
await ev("placePlayer('office','map');S.area='office';G.pins();G.hud()");await s('office');
await ev("placePlayer('idf','office');S.area='idf';G.pins();G.hud()");await s('idf');
await ev("G.rack()");await p.waitForTimeout(2500);await s('rack');
console.log([...errs]);await b.close()})()
