/* ===== Main menu: profiles, continue or new game, experience level, display ===== */
const EXP=[['New to networking','Ray walks you through each step, and the full field guide is open.'],['Some experience (Network+)','Ray gives two hints per ticket. The field guide shows only what you have already used.'],['Working engineer (CCNA)','No hints and no field guide. You look things up outside the game, like on the job.']];
const pfList=()=>store.get('profiles',[]), pfPeek=(id,k,d)=>{try{return JSON.parse(localStorage.getItem('linklight.'+id+'.'+k))??d}catch{return d}}, pfRec=()=>pfList().find(p=>p.id===PF.id)||null;
const dayOK=d=>!!d&&d.v===1&&!!d.f&&!Object.keys(TK).some(k=>!d.f[k]);
/* saves made before profiles existed become the first profile */
function pfMigrate(){ if(pfList().length) return; let keys=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k.startsWith('linklight.')&&!/^linklight\.u\d+\./.test(k)&&!GKEYS.includes(k.slice(10))) keys.push(k); } }catch{}
  if(!keys.includes('linklight.day')&&!keys.includes('linklight.career')) return; let nm='Engineer 1'; try{ nm=JSON.parse(localStorage.getItem('linklight.pname'))||nm; }catch{}
  try{ for(const k of keys){ if(k!=='linklight.pname') localStorage.setItem('linklight.u1.'+k.slice(10),localStorage.getItem(k)); localStorage.removeItem(k); } }catch{}
  store.set('profiles',[{id:'u1',name:nm,exp:0}]); store.set('profile','u1'); }
function pfLoad(id,day){ const r=pfList().find(p=>p.id===id); PF.id=r?r.id:null; PF.exp=r?r.exp:0; PF.name=r?r.name:''; if(r) store.set('profile',r.id);
  KITC=r&&r.id===pfNew.fresh?{}:store.get('kit',null)||Object.fromEntries(KIT.map(k=>[k,1])); if(r){ pfNew.fresh=null; store.set('kit',KITC); } // profiles from before gear pickup keep their gear
  U.guide=store.get('guide',{})||{}; U.day=day||(r?store.get('day',null):null); if(!dayOK(U.day)) U.day=newDay(1); dayPlus(U.day); G.events(); if(r) G.saveDay(); RS=null; G.board(); }
function pfBoot(hot){ pfMigrate(); const cur=store.get('profile',null); pfLoad(pfList().some(p=>p.id===cur)?cur:null,hot&&hot.day); if(hot&&hot.S&&PF.id) return; menuDraw(); }
function pfNew(name,exp){ const L=pfList(),n=1+Math.max(0,...L.map(p=>+p.id.slice(1)||0)),r={id:'u'+n,name:(name||'').trim().slice(0,18)||'Engineer '+n,exp}; L.push(r); store.set('profiles',L); pfNew.fresh=r.id; return r.id; }
/* tests and quick starts: skip the menu with the current profile, or a new one */
const zoomIn=()=>{ $('menu').hidden=true; U.menu=false; $('title').classList.remove('wide'); };
function quickStart(bare){ if(!PF.id) pfLoad(pfNew('Tester',0)); if(!bare){ KITC=Object.fromEntries(KIT.map(k=>[k,1])); store.set('kit',KITC); } zoomIn(); if(S&&S.accepted) G.hud(); }
function menuDraw(form){ const m=$('menu'),L=pfList(),cur=pfRec(),res=store.get('res','high'); m.hidden=false; U.menu=true; $('title').classList.add('wide');
  const row=p=>{ const c=pfPeek(p.id,'career',0),d=pfPeek(p.id,'day',null),lv=levelOf(c); return `<button data-a="pfgo" data-id="${p.id}" class="${cur&&p.id===cur.id?'cur':''}"><b>${esc(p.name)}</b><span>${lv.name}, ${num(c)} career points</span><small>${EXP[p.exp][0]}. ${dayOK(d)?`Day ${d.n}${d.over?', finished':d.t>1?', in progress':''}`:'Day 1'}</small></button>`; };
  m.innerHTML=`<div class="mbox" role="dialog" aria-label="Main menu"><h1>Link Light</h1><p class="sub">A day in the life of a network engineer</p>
${form?`<form id="pfform"><h2>New profile</h2><label for="pfname">Your name</label><input id="pfname" maxlength="18" autocomplete="off" placeholder="Engineer ${L.length+1}"><fieldset><legend>How much network experience do you have?</legend>${EXP.map((e,i)=>`<label class="opt"><input type="radio" name="exp" value="${i}" ${i===0?'checked':''}><span><b>${e[0]}</b><small>${e[1]}</small></span></label>`).join('')}</fieldset><div class="row"><button class="go" type="submit">Start day 1</button>${L.length?'<button type="button" data-a="menu">Back</button>':''}</div></form>`
:`${cur?`<button class="go big" data-a="pfgo" data-id="${cur.id}" id="mcont">Continue as ${esc(cur.name)}</button>`:''}<button class="${cur?'':'go '}big" data-a="pfnew" id="mnew">New game</button>
${L.length?`<h2>Profiles</h2><div class="pfs">${L.map(row).join('')}</div>`:''}
<h2>Display</h2><div class="seg" role="group" aria-label="3D detail"><span>3D detail</span>${[['low','Low'],['med','Medium'],['high','High']].map(([k,t])=>`<button data-a="res" data-n="${k}" class="${res===k?'on':''}" aria-pressed="${res===k}">${t}</button>`).join('')}</div><div class="seg"><span>Window</span><button data-a="full" id="mfull">${document.fullscreenElement?'Leave full screen':'Full screen'}</button></div><p class="sub">Lower 3D detail runs smoother on slower computers. Your progress is saved in this browser, one save per profile.</p>`}</div>`;
  const f=$('pfform'); if(f){ f.onsubmit=e=>{ e.preventDefault(); const id=pfNew($('pfname').value,+new FormData(f).get('exp')); try{U.ac=U.ac||new (window.AudioContext||window.webkitAudioContext)();}catch{} G.sound('ok'); zoomIn(); pfLoad(id); }; $('pfname').onkeydown=e=>e.stopPropagation(); $('pfname').focus(); } }
Object.assign(MORE,{
  menu(){ if(S&&S.accepted&&!S.over) return; G.saveDay(); menuDraw(); },
  pfnew(){ menuDraw(true); },
  pfgo(el){ try{U.ac=U.ac||new (window.AudioContext||window.webkitAudioContext)();}catch{} G.sound('ok'); zoomIn(); if(el.dataset.id!==PF.id) pfLoad(el.dataset.id); else G.board(); },
  res(el){ store.set('res',el.dataset.n); sizeGL(); menuDraw(); },
  full(){ try{ (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>G.toast('Full screen is not available here','bad')); }catch{ G.toast('Full screen is not available here','bad'); } }
});
document.addEventListener('fullscreenchange',()=>{ const b=$('mfull'); if(b) b.textContent=document.fullscreenElement?'Leave full screen':'Full screen'; sizeGL(); });
