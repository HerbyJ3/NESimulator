/* ===== Main menu: profiles, continue or new game, experience level, display ===== */
const EXP=[['Junior Entry-Level Engineer','Easy. Ray, your senior, gives hints and a short lesson with each one. The full field guide is open.'],['Mid-level Network Engineer','Medium. Ray, your senior, gives two hints per ticket and no lessons. The field guide shows only what you have already used.'],['Senior Network Engineer','Hard. You are the senior, so there is nobody to ask. No hints and no field guide. You research outside the game, like on the job.']];
const pfList=()=>store.get('profiles',[]), pfPeek=(id,k,d)=>{try{return JSON.parse(localStorage.getItem('linklight.'+id+'.'+k))??d}catch{return d}}, pfRec=()=>pfList().find(p=>p.id===PF.id)||null;
const dayOK=d=>{ if(d&&d.v===1&&d.f&&d.f.dana) for(const k in TK) if(!d.f[k]) d.f[k]=pick(TK[k].faults); /* tickets added since this day was saved */ return !!d&&d.v===1&&!!d.f&&!Object.keys(TK).some(k=>!d.f[k]); };
/* saves made before profiles existed become the first profile */
function pfMigrate(){ if(pfList().length) return; let keys=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k.startsWith('linklight.')&&!/^linklight\.u\d+\./.test(k)&&!GKEYS.includes(k.slice(10))) keys.push(k); } }catch{}
  if(!keys.includes('linklight.day')&&!keys.includes('linklight.career')) return; let nm='Engineer 1'; try{ nm=JSON.parse(localStorage.getItem('linklight.pname'))||nm; }catch{}
  try{ for(const k of keys){ if(k!=='linklight.pname') localStorage.setItem('linklight.u1.'+k.slice(10),localStorage.getItem(k)); localStorage.removeItem(k); } }catch{}
  store.set('profiles',[{id:'u1',name:nm,exp:0}]); store.set('profile','u1'); }
function pfLoad(id,day){ const r=pfList().find(p=>p.id===id); PF.id=r?r.id:null; PF.exp=r?r.exp:0; PF.name=r?r.name:''; if(r) store.set('profile',r.id);
  KITC=r&&r.id===pfNew.fresh?{}:store.get('kit',null)||kitFull(); if(r){ pfNew.fresh=null; store.set('kit',KITC); } // profiles from before gear pickup keep their gear
  U.guide=store.get('guide',{})||{}; U.day=day||(r?store.get('day',null):null); if(!dayOK(U.day)) U.day=newDay(1); dayPlus(U.day); G.events(); if(r) G.saveDay(); RS=null; G.board(); }
function pfBoot(hot){ pfMigrate(); const cur=store.get('profile',null); pfLoad(pfList().some(p=>p.id===cur)?cur:null,hot&&hot.day); if(hot&&hot.S&&PF.id) return; menuDraw(); }
function pfNew(name,exp){ const L=pfList(),n=1+Math.max(0,...L.map(p=>+p.id.slice(1)||0)),r={id:'u'+n,name:(name||'').trim().slice(0,18)||'Engineer '+n,exp}; L.push(r); store.set('profiles',L); pfNew.fresh=r.id; return r.id; }
/* tests and quick starts: skip the menu with the current profile, or a new one */
const zoomIn=fast=>{ const t=$('title'); $('menu').hidden=true; U.menu=false; if(MENU.g) MENU.g.visible=false; t.classList.remove('off'); W.camPos=null;
  if(fast||matchMedia('(prefers-reduced-motion:reduce)').matches) return t.classList.remove('wide'); t.classList.add('wide'); requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(!U.menu) t.classList.remove('wide'); })); };
/* the menu's backdrop: the business park, busier than in play, with people walking and riding scooters */
const MENU={t:0,g:null,w:[]};
function menuCrowd(){ const A=W.areas.campus,g=MENU.g=new THREE.Group(),r=a=>a[Math.random()*a.length|0]; A.sc.add(g);
  const look=()=>({top:r(['#8c3b58','#d9cfae','#2f5d8a','#4e6d5a','#b5562f','#5b4a7a','#e2e0d6','#33506b','#a8372c','#3f7f73']),leg:r(['#3b4656','#4c4a42','#2b3440','#5a5348','#1f2a30']),skin:r(['#e0b08c','#a87650','#8a5a3c','#7a4e35','#c68e63','#5e3d2a']),hair:r(['#1d1713','#6b3f22','#8d8d8a','#2a2019','#b08a4a']),longHair:Math.random()<.35});
  const put=(o,x,z,rot)=>{ o.position.set(x,.07,z); if(rot!==undefined) o.rotation.y=rot; g.add(o); return o; };
  for(let i=0;i<26;i++){ const d=i%2?1:-1; MENU.w.push({k:'walk',p:put(person(look()),-17+Math.random()*55,0),z:.2+(i%6)*.4,x0:-18,x1:39,d,v:.85+Math.random()*.6}); }
  for(let i=0;i<4;i++){ const d=i%2?1:-1; MENU.w.push({k:'cross',p:put(person(look()),1.8+(i%2)*1.3,2.6+Math.random()*4),z0:2.4,z1:7.1,d,v:.9+Math.random()*.4}); }
  for(const [x,z] of [[-8.6,2.2],[12.4,2.25],[-13.6,7.6],[24,-.1],[33.4,5.6]]){ put(person(look()),x-.42,z,Math.PI/2); put(person(look()),x+.42,z+.1,-Math.PI/2-.3); }
  for(const [z,x0,x1,v] of [[7.5,-15,15,5.4],[8.7,-15,15,4.3],[9,-15,76,6.1],[3.75,-19,38,4.8]]){ const q=new THREE.Group(),p=person(look()),u=p.userData.parts; scooter(q).position.set(0,0,0); p.position.y=.17; u.a1.rotation.x=u.a2.rotation.x=-.75; u.e1.rotation.x=u.e2.rotation.x=-.45; q.add(p); const d=Math.random()<.5?1:-1; MENU.w.push({k:'ride',p:put(q,x0+Math.random()*(x1-x0),z),x0,x1,d,v}); } }
function menuWorld(dt){ const A=W.areas.campus; if(!A) return; if(!MENU.g) menuCrowd(); MENU.g.visible=true; MENU.t+=dt; W.t+=dt;
  for(const w of MENU.w){ const q=w.p.position;
    if(w.k==='cross'){ q.z+=w.d*w.v*dt; if(q.z>w.z1)w.d=-1; if(q.z<w.z0)w.d=1; w.p.rotation.y=w.d>0?0:Math.PI; stride(w.p,.55,dt); continue; }
    q.x+=w.d*w.v*dt; if(q.x>w.x1)w.d=-1; if(q.x<w.x0)w.d=1; w.p.rotation.y=w.d>0?Math.PI/2:-Math.PI/2;
    if(w.k==='walk'){ const near=Math.hypot(q.x+1.5,q.z-1.1)<2.4, tz=near?(w.z<1.1?-.8:3):w.z; q.z+=(tz-q.z)*Math.min(1,dt*2.4); stride(w.p,.55,dt); }
    else { const b=Math.abs(q.x+8)<1.4||Math.abs(q.x+15.5)<1.4||Math.abs(q.x-4.9)<1.4||Math.abs(q.x-12)<1.4; if(w.x1>30) q.z+=((b?4.05:3.75)-q.z)*Math.min(1,dt*3); q.y=.07+Math.abs(Math.sin(MENU.t*16+w.v))*.006; } }
  for(const f of A.tick) f(dt);
  const a=Math.sin(MENU.t*.05),w=innerWidth,h=innerHeight; CAM.clearViewOffset(); CAM.fov=40; CAM.aspect=w/h; CAM.position.set(7+a*13,10.5,25); CAM.lookAt(5+a*10,.6,1); $('pins').hidden=true; CAM.updateProjectionMatrix(); CAM.updateMatrixWorld();
  A.sun.target.position.set(5+a*10,0,4); A.sun.position.copy(A.sun.target.position).addScaledVector(A.sunDir,1.4);
  const P=W.player,v=P&&P.visible,c=W.cur; if(P) P.visible=false; W.cur=A; FX.pace(dt); if(FX.on) FX.comp.render(dt); else R.render(A.sc,CAM); W.cur=c; if(P) P.visible=v; }
function quickStart(bare){ if(!PF.id) pfLoad(pfNew('Tester',0)); FX.off=true; W.lowRes=true; sizeGL(); /* play-tests run on a software renderer at low detail; the closet effects are tested on their own with FX.force */ if(!bare){ KITC=kitFull(99); store.set('kit',KITC); } zoomIn(true); if(S&&S.accepted) G.hud(); }
function menuDraw(form){ const m=$('menu'),L=pfList(),cur=pfRec(),res=store.get('res','high'); m.hidden=false; U.menu=true; $('title').classList.add('wide','off');
  const row=p=>{ const c=pfPeek(p.id,'career',0),d=pfPeek(p.id,'day',null),lv=levelOf(c); return `<button data-a="pfgo" data-id="${p.id}" class="${cur&&p.id===cur.id?'cur':''}"><b>${esc(p.name)}</b><span>${lv.name}, ${num(c)} career points</span><small>${EXP[p.exp][0]}. ${dayOK(d)?`Day ${d.n}${d.over?', finished':d.t>1?', in progress':''}`:'Day 1'}</small></button>`; };
  const disp=`<div class="seg" role="group" aria-label="3D detail"><span>3D detail</span>${[['low','Low'],['med','Medium'],['high','High']].map(([k,t])=>`<button data-a="res" data-n="${k}" class="${res===k?'on':''}" aria-pressed="${res===k}">${t}</button>`).join('')}</div><div class="seg"><span>Window</span><button data-a="full" id="mfull">${document.fullscreenElement?'Leave full screen':'Full screen'}</button></div><div class="seg"><span>Sound</span><button data-a="msnd" id="msnd">${U.mute?'Off':'On'}</button></div><p class="sub">Lower 3D detail runs smoother on slower computers. The closet lighting effects need High.</p>`;
  m.innerHTML=`<div class="mbox" role="dialog" aria-label="Main menu"><h1>Link Light</h1><p class="sub">A day in the life of a network engineer</p>
${form==='opt'?`<div class="mopt"><h2>Options</h2>${disp}<div class="row"><button class="go" data-a="menu" id="mback">Back</button></div></div>`:form?`<form id="pfform"><h2>New profile</h2><label for="pfname">Your name</label><input id="pfname" maxlength="18" autocomplete="off" placeholder="Engineer ${L.length+1}"><fieldset><legend>Which engineer are you playing?</legend>${EXP.map((e,i)=>`<label class="opt"><input type="radio" name="exp" value="${i}" ${i===0?'checked':''}><span><b>${e[0]}</b><small>${e[1]}</small></span></label>`).join('')}</fieldset><div class="row"><button class="go" type="submit">Start day 1</button>${L.length?'<button type="button" data-a="menu">Back</button>':''}</div></form>`
:`${cur?`<button class="go big" data-a="pfgo" data-id="${cur.id}" id="mcont">Continue as ${esc(cur.name)}</button>`:''}<button class="${cur?'':'go '}big" data-a="pfnew" id="mnew">New game</button><button class="big" data-a="mopt" id="mopt">Options</button><button class="big" data-a="fb" id="mfb">Give feedback</button>
${L.length?`<h2>Profiles</h2><div class="pfs">${L.map(row).join('')}</div>`:''}<p class="sub">Your progress is saved in this browser, one save per profile. Plays best on a computer. All companies, people and products here are made up.</p>`}</div>`;
  const f=$('pfform'); if(f){ f.onsubmit=e=>{ e.preventDefault(); const id=pfNew($('pfname').value,+new FormData(f).get('exp')); try{U.ac=U.ac||new (window.AudioContext||window.webkitAudioContext)();}catch{} G.sound('ok'); zoomIn(); pfLoad(id); }; $('pfname').onkeydown=e=>e.stopPropagation(); $('pfname').focus(); } }
Object.assign(MORE,{
  menu(){ if(U.menu) return menuDraw(); if(S&&S.accepted&&!S.over) return; G.saveDay(); menuDraw(); },
  pfnew(){ menuDraw(true); },
  pfgo(el){ try{U.ac=U.ac||new (window.AudioContext||window.webkitAudioContext)();}catch{} G.sound('ok'); zoomIn(); if(el.dataset.id!==PF.id) pfLoad(el.dataset.id); else G.board(); },
  res(el){ store.set('res',el.dataset.n); sizeGL(); menuDraw('opt'); },
  mopt(){ menuDraw('opt'); },
  msnd(){ U.mute=!U.mute; store.set('mute',U.mute); menuDraw('opt'); },
  full(){ try{ (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>G.toast('Full screen is not available here','bad')); }catch{ G.toast('Full screen is not available here','bad'); } }
});
document.addEventListener('fullscreenchange',()=>{ const b=$('mfull'); if(b) b.textContent=document.fullscreenElement?'Leave full screen':'Full screen'; sizeGL(); });
