/* ===== Player feedback: one anonymous form, opened from the menu, Help, the ticket card and the end of the day ===== */
/* Answers are posted to the address in <meta name="linklight:feedback">. If that fails they stay in this browser and are sent again the next time the game loads. */
GKEYS.push('fbq');
const FBQ=[['exp','How much networking experience do you have?',['None yet','Some classes or labs','Network+ or CCNA level','I work in networking']],
  ['stuck','What were you trying to do when you first got stuck?'],
  ['learned','What did you learn or remember from playing?'],
  ['tedious','What felt tedious in a bad way?'],
  ['labs','How does it compare with Packet Tracer or your class labs?',['Helps me more','About the same','Helps me less','Never used them']],
  ['again','Would you play again on your own time?',['Yes','Maybe','No']],
  ['why','Why, or why not?']];
const FB={el:null,draft:{},last:null,t0:Date.now(),
  url:()=>(document.querySelector('meta[name="linklight:feedback"]')?.content||'').trim(),
  /* what goes along with the answers: how far the player got, never the profile name */
  play(){ const d=U.day||{},done=d.done||{}; return {minutes:Math.round((Date.now()-FB.t0)/60000),level:PF.id?EXP[PF.exp][0]:'',day:d.n||1,clock:clockText(G.now()),dayOver:!!d.over,closed:Object.keys(done).map(k=>({ticket:k,quality:done[k].total,onTime:!!done[k].onTime})),onTicket:S&&S.accepted&&!S.over&&!S.errand?S.tk:'',place:S&&S.accepted?S.area:'desk',unsavedFixCameBack:Object.keys(d.back||{}).length,rackDone:!!d.rackDone,lowDetail:!!W.lowRes,screen:innerWidth+'x'+innerHeight}; },
  async post(x){ const u=FB.url(); if(!u||!/^http/.test(location.protocol)&&!/^https?:/.test(u)) return false;
    const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
    try{ const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(x),signal:c.signal}); return r.ok&&(await r.json()).ok===true; }catch{ return false; }finally{ clearTimeout(t); } },
  async flush(){ for(const x of store.get('fbq',[])) { if(!await FB.post(x)) return; store.set('fbq',store.get('fbq',[]).filter(y=>y.id!==x.id)); } },
  text:x=>`Link Light feedback, ${x.at}\n\n`+FBQ.map(([k,q])=>`${q}\n${x.answers[k]||'(blank)'}`).join('\n\n')+`\n\nPlay data: ${JSON.stringify(x.play)}\n`,
  keep(){ const f=FB.el&&FB.el.querySelector('form'); if(f) FB.draft=Object.fromEntries(new FormData(f)); },
  open(){ if(FB.el) return; const was=U.pause; U.pause=true; W.keys={}; W.path=null; const el=FB.el=document.createElement('dialog'); el.className='card fb'; el.setAttribute('aria-labelledby','fbh');
    el.innerHTML=`<form id="fbform"><div class="head"><h2 id="fbh">How was it?</h2><button type="button" data-a="fbx">Close</button></div><p>It takes about two minutes, and you can skip any question. It is anonymous, so please leave out names. How far you got in the game is sent along with your answers.</p>
${FBQ.map(([k,q,o])=>o?`<fieldset><legend>${q}</legend><div class="fbo">${o.map(v=>`<label class="opt"><input type="radio" name="${k}" value="${v}" ${FB.draft[k]===v?'checked':''}>${v}</label>`).join('')}</div></fieldset>`:`<label class="fbt"><span>${q}</span><textarea name="${k}" rows="2" maxlength="1000">${esc(FB.draft[k]||'')}</textarea></label>`).join('')}
<p class="fbe" role="alert" hidden></p><div class="row"><button class="go" type="submit">Send feedback</button></div></form>`;
    document.body.append(el);
    el.addEventListener('close',()=>{ FB.keep(); el.remove(); FB.el=null; U.pause=was; W.keys={}; });
    el.querySelector('form').onsubmit=e=>{ e.preventDefault(); FB.send(); };
    el.showModal(); el.scrollTop=0; },
  async send(){ FB.keep(); const el=FB.el,a={}; for(const [k] of FBQ){ const v=(FB.draft[k]||'').trim(); if(v) a[k]=v; }
    if(!Object.keys(a).length){ const m=el.querySelector('.fbe'); m.textContent='Answer at least one question first.'; m.hidden=false; return; }
    const b=el.querySelector('[type=submit]'); b.disabled=true; b.textContent='Sending…';
    const id=Date.now().toString(36)+'-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>n.toString(16).padStart(2,'0')).join('');
    const x=FB.last={v:1,id,at:new Date().toISOString(),answers:a,play:FB.play()};
    store.set('fbq',[...store.get('fbq',[]),x]); const ok=await FB.post(x); if(ok) store.set('fbq',store.get('fbq',[]).filter(y=>y.id!==id));
    el.innerHTML=`<div class="head"><h2 id="fbh">${ok?'Thank you':'Not sent yet'}</h2></div><p role="status">${ok?'Your feedback was sent.':'The game could not reach the server. Your answers are kept in this browser and will be sent the next time the game opens with a connection. You can also save a copy and hand it in.'}</p><div class="row"><button class="go" data-a="fbx">Back to the game</button>${ok?'':'<button data-a="fbsave">Save a copy</button>'}</div>`;
    FB.draft={}; el.querySelector('button').focus(); } };
Object.assign(MORE,{ fb(){ FB.open(); }, fbx(){ FB.el&&FB.el.close(); },
  fbsave(){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([FB.text(FB.last)],{type:'text/plain'})); a.download=`link-light-feedback-${FB.last.id}.txt`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000); } });
/* typing in the form must not walk the engineer or open other cards */
for(const t of ['keydown','keyup']) addEventListener(t,e=>{ if(FB.el) e.stopImmediatePropagation(); },true);
setTimeout(FB.flush,4000);
