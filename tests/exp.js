const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.stack.slice(0,400)));let n=0,bad=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t);}};const ev=f=>p.evaluate(f),w=t=>p.waitForTimeout(t);
await p.goto('file:///home/claude/game/index.html');await p.waitForFunction('window.__ready',null,{timeout:90000});await ev("localStorage.clear()");await p.reload();await p.waitForFunction('window.__ready',null,{timeout:90000});
await p.click('#mnew');await w(200);const f=await p.locator('#pfform').innerText();ok(/Junior Entry-Level Engineer/.test(f)&&/Mid-level Network Engineer/.test(f)&&/Senior Network Engineer/.test(f),'three levels named');await p.screenshot({path:'/home/claude/game/shots/exp-form.png'});
for(const [e,name] of [[0,'J'],[1,'M'],[2,'S']]){ await ev(`pfLoad(pfNew('${name}',${e}));quickStart();G.begin('dana','D')`);await w(300);await ev("G.help()");await w(150);
  if(e<2){ await p.click('[data-a=ray]');await w(200);const t=await p.locator('#ov').innerText();ok(/Call Ray/.test(t)&&(await p.locator('#ov .said').count())>0,name+': Ray gives a hint');ok((await p.locator('#ov .lesson').count())===(e===0?1:0),name+(e===0?': hint comes with a lesson':': no lesson'));if(e===0)await p.screenshot({path:'/home/claude/game/shots/exp-lesson.png'}); }
  else { const t=await p.locator('#ov').innerText();ok(/You are the senior engineer/.test(t)&&(await p.locator('[data-a=ray]').count())===0&&/field guide is closed/.test(t),'S: no hints, no guide, you are the senior'); }
  await ev("G.shut()"); }
console.log(n-bad,'ok of',n,errs);await b.close()})()
