/* ===== Office work: email, alerts, power tests, vendor visits, the punch-down bench ===== */
const TEST_CLOCK=d=>clockText(d.plan.test);
/* fills in what a day needs; also upgrades a day saved by an older version */
function dayPlus(d){
  d.plan=d.plan||{test:pick([780,810,840]),bad:d.n===1||Math.random()<.75,hot:d.n===1||Math.random()<.6,heat:640};
  d.mail=d.mail||[];d.ev=d.ev||{};d.vendor=d.vendor||{st:'none'};d.loose=d.loose||{};d.back=d.back||{};d.due=d.due||{};d.money=d.money||[];
  if(!d.pts){ d.pts=1; for(const o of[d.done,d.back]) for(const k in o) if(o[k].pay) o[k].pay*=5; for(const m of d.money) m[1]*=5; } // a day saved when the game still counted money
  return d; }
const upsBad=()=>!!U.day&&U.day.plan.bad&&U.day.vendor.st!=='done'&&(U.day.ev.ups1||U.day.ev.test);
/* every email. b: body paragraphs, a: buttons [label, action] */
const MAIL={
  warn:{hot:1,f:'Ray, Senior Engineer',s:(d,m)=>`Warning: complaint from ${m.who}`,b:(d,m)=>[`${m.who} called me about how she was spoken to on her ticket. ${m.bad>1?'She said she felt talked down to from start to finish.':'One remark in particular did not sit well with her.'}`,'The fix can be perfect and the visit still fails if the person feels insulted. With an executive, stay calm, own the problem and never make it sound like their fault.',`This is written warning number ${m.n} on your record. Quality on that ticket has been marked down.`]},
  gen:{f:'Marlow Creek Facilities',s:d=>`Generator test today at ${TEST_CLOCK(d)}`,b:d=>[`We are testing the backup generator at ${TEST_CLOCK(d)}. Every building will lose utility power for about ten seconds before the generator picks up.`,'Anything on a healthy battery backup will not notice. Anything else will switch off and restart.']},
  rack:{f:'Nadia Brandt, Network Architect',s:()=>'New rack is ready to build',b:()=>['The new switch and UPS are in the staging room at your office. Please mount them, cable them to my diagram and connect the fiber uplink to the core. Then bring up two ports: the uplink and the auxiliary port.','I need it by 3:00 PM. Message me when it is done. I will connect and take it from there.'],a:[['Start Rack and Stack','rs']]},
  ups1:{f:'UPS-IDF-A, automatic alert',s:()=>'Battery needs replacing',b:()=>['Self-test failed. Battery health 11%. Estimated runtime on battery: 0 minutes.','Service contract: Harbor Power. They need about 50 minutes to get here, and their technician must be escorted.'],a:[['Call Harbor Power','callv']]},
  ups2:{f:'UPS-IDF-A, automatic alert',s:()=>'Second notice: no battery protection',hot:1,b:d=>['The battery has still not been replaced. If utility power drops, everything in closet IDF-A switches off.',`A generator test is planned for ${TEST_CLOCK(d)}.`],a:[['Call Harbor Power','callv']]},
  phish:{f:'IT Support Desk',s:()=>'Your mailbox is full, act now',b:()=>['Dear user, your mailbox will be deleted in 1 hour. Confirm your password to keep it.','Sent from: helpdesk@harlan-rnoss-support.example'],a:[['Report as phishing','phok'],['Open the link','phbad']]},
  heat1:{f:'Closet IDF-A, temperature sensor',s:()=>'Warning: 86 °F and rising',b:()=>['Normal is below 77 °F. The air vent may be blocked. Facilities can clear it from the hallway side.','The switch protects itself by restarting at 113 °F.'],a:[['Ask Facilities to clear the vent','cool']]},
  heat2:{f:'Closet IDF-A, temperature sensor',s:()=>'Critical: 104 °F',hot:1,b:()=>['The closet is still heating up. The switch will restart soon if nothing changes.'],a:[['Ask Facilities to clear the vent','cool']]},
  heatx:{f:'Closet IDF-A, temperature sensor',s:()=>'ACC-SW01 overheated and restarted',hot:1,b:()=>['The switch reached 113 °F and restarted. Everyone in Accounting lost service while it came back. Facilities has now cleared the vent.','It loaded its saved config. Any change that was not saved is gone.']},
  vcall:{f:'Harbor Power, dispatch',s:()=>'Your technician is booked',b:d=>[`Luis Ortega will be at the front door of Harlan & Moss at about ${clockText(d.vendor.at)}. He has work order HP-2231 for UPS-IDF-A.`,'He can wait two and a half hours. Someone has to walk him to the closet and stay with him.']},
  vin:{f:'Ines Costa, front desk',s:()=>'Someone from Harbor Power is here',b:()=>['A technician named Luis is standing at the front door with a battery. He says he needs an escort. Can you come and get him?']},
  vout:{f:'Harbor Power, dispatch',s:()=>'Nobody met our technician',hot:1,b:()=>['Luis waited two and a half hours and had to leave. You can book him again.'],a:[['Book him again','callv']]},
  vdone:{f:'Harbor Power, dispatch',s:()=>'Battery replaced',b:()=>['New battery fitted in UPS-IDF-A. Self-test passed. Estimated runtime: 34 minutes. Thank you for the escort.']},
  gen2:{f:'Marlow Creek Facilities',s:()=>'Reminder: generator test in 30 minutes',b:d=>[`Utility power goes off at ${TEST_CLOCK(d)} for about ten seconds.`,'If you changed any equipment today, check that it will come back the way you left it.']},
  genok:{f:'Marlow Creek Facilities',s:()=>'Generator test passed',b:()=>['The generator picked up in nine seconds. Closet IDF-A stayed up on its battery.']},
  genbad:{f:'Marlow Creek Facilities',s:()=>'Generator test: IDF-A lost power',hot:1,b:()=>['The generator picked up in nine seconds, but the battery in closet IDF-A failed at once. The switch there went down and restarted.','It loaded its saved config. Any change that was not saved is gone.']},
  back:{f:'Dispatch',s:(d,m)=>`${TK[m.k].wo} is open again`,hot:1,b:(d,m)=>[`${TK[m.k].who} has the same problem as before. It came back when the switch restarted.`,'The repair was made in the running config but never written to memory.']}
};
Object.assign(G,{
  post(id,x={}){ const d=U.day,m={id,at:G.now(),...x},t=MAIL[id]; d.mail.unshift(m); if(S&&S.accepted&&!S.over&&!S.practice){ G.sound(t.hot?'bad':'ok'); G.toast(`Email: ${t.s(d,m)}`,t.hot?'bad':'new'); G.hud(); } },
  pay2(label,amt){ U.day.money.push([label,amt]); },
  earned(){ const d=U.day; let a=0; for(const k in TK) a+=d.done[k]?d.done[k].pay:d.back[k]?d.back[k].pay:0; return a+d.money.reduce((q,m)=>q+m[1],0); },
  /* everything that happens by the clock, in order */
  agenda(){ const d=U.day,p=d.plan,v=d.vendor,L=[['gen',480],['rack',480]];
    if(p.bad){ L.push(['ups1',510]); if(v.st==='none')L.push(['ups2',615]); }
    L.push(['phish',575]); if(p.hot&&!d.cool) L.push(['heat1',p.heat],['heat2',p.heat+55],['heatx',p.heat+105]);
    if(v.st==='called') L.push(['vin'+v.n,v.at]); if(v.st==='here') L.push(['vout'+v.n,v.at+150]);
    L.push(['gen2',p.test-30],['test',p.test]);
    return L.filter(e=>!d.ev[e[0]]&&e[1]<END).sort((a,b)=>a[1]-b[1]); },
  events(){ const d=U.day; for(let n=0;n<40;n++){ const e=G.agenda()[0]; if(!e||e[1]>G.now()+.02) return; d.ev[e[0]]=1; const [id,at]=e;
      if(id==='test'){ if(p2bad()){ G.pay2('Outage in the generator test',-300); G.post('genbad',{at}); G.restart(at); } else G.post('genok',{at}); }
      else if(id==='heatx'){ d.cool=1; G.pay2('Closet overheated',-300); G.post('heatx',{at}); G.restart(at); }
      else if(id.startsWith('vin')){ d.vendor.st='here'; G.post('vin',{at}); G.pins(); }
      else if(id.startsWith('vout')){ d.vendor={st:'gone',n:d.vendor.n}; G.pay2('Missed vendor visit',-200); G.post('vout',{at}); G.pins(); }
      else G.post(id,{at}); } },
  nextUp(){ const now=G.now(),t=Object.keys(TK).filter(k=>!U.day.done[k]).map(k=>TK[k].open).concat(G.agenda().filter(e=>e[0]==='test'||e[0].startsWith('vin')).map(e=>e[1])).filter(m=>m>now+.02); return t.length?Math.min(...t):0; },
  /* the closet switch loses power: whatever was not saved is gone */
  restart(at){ const d=U.day, cp=o=>JSON.parse(JSON.stringify(o));
    for(const k in d.hold){ const h=d.hold[k]; h.ports=cp(h.startup); h.verified=false; }
    for(const k in d.loose) if(d.done[k]){ d.back[k]={pay:d.done[k].pay}; delete d.done[k]; d.f[k]=d.loose[k]; d.due[k]=Math.min(END,Math.max(at,480)+120); G.post('back',{at,k}); }
    d.loose={};
    if(S&&S.accepted&&!S.over&&!S.practice){ S.wasOk=S.verified; S.dark=S.t+12; S.ports=cp(S.startup); const k={...S.dropped}; recheck(); S.dropped=k; note('The closet switch lost power and restarted from its saved config.');
      G.sound('bad'); G.toast('The lights flickered. ACC-SW01 is restarting','bad'); if(U.ov==='term'&&!CLI.host) G.shut(); CLI.reset(); U.term=['ACC-SW01 con0 is now available','','Press RETURN to get started.','']; if(W.view==='rack')G.side(); G.hud(); } },
  backUp(){ S.dark=0; const k={...S.dropped}; recheck(); S.dropped=k; if(svcOK()&&S.wasOk) S.verified=true; note('ACC-SW01 finished restarting.'); G.toast('ACC-SW01 is back up'); if(W.view==='rack')G.side(); G.hud(); },
  /* ----- inbox ----- */
  mailHTML(n){ const d=U.day; if(typeof n!=='number') n=U.mi=Math.max(0,d.mail.findIndex(m=>!m.read)); U.mi=n; const m=d.mail[n]; if(m)m.read=1; const t=m&&MAIL[m.id];
    const row=(q,i)=>{const e=MAIL[q.id];return `<button data-a="mread" data-n="${i}" class="${i===n?'sel':''} ${q.read?'':'new'}"><b>${esc(e.f)}</b><time>${clockText(q.at)}</time><span class="${e.hot?'hot':''}">${esc(e.s(d,q))}</span></button>`;};
    const solo=U.msolo&&m, nav=solo?`<div class="row mnav"><button data-a="mread" data-n="${n-1}" ${n>0?'':'disabled'}>Newer</button><button data-a="mread" data-n="${n+1}" ${n<d.mail.length-1?'':'disabled'}>Older</button><button data-a="mail">All mail</button></div>`:'';
    const h=`<div class="mail${solo?' solo':''}">${solo?'':`<div class="ml">${d.mail.map(row).join('')||'<p>No email yet.</p>'}</div>`}${m?`<article><h3>${esc(t.s(d,m))}</h3><small>From ${esc(t.f)}, ${clockText(m.at)}</small>${t.b(d,m).map(p=>`<p>${esc(p)}</p>`).join('')}${m.did?`<p class="said">${esc(m.did)}</p>`:t.a?`<div class="row">${t.a.map(([l,a],i)=>`<button class="${i||m.id==='phish'?'':'go'}" data-a="${a}">${esc(l)}</button>`).join('')}</div>`:''}${nav}</article>`:''}</div>`; G.saveDay(); return h; },
  mail(n){ if(U.ov==='laptop') return G.lapUI('m',n); const body=G.mailHTML(n); G.open(`<div class="head"><h2>${U.msolo&&U.day.mail[U.mi]?'Email':'Inbox'}</h2><button data-a="x">Close</button></div>${body}`,U.msolo&&U.day.mail[U.mi]?undefined:'wide'); if(!$('title').hidden) deskDraw(); },
  did(ids,t){ for(const m of U.day.mail) if(ids.includes(m.id)&&!m.did) m.did=t; if(U.ov==='card'||U.ov==='laptop') G.mail(U.mi); },
  /* ----- vendor ----- */
  errText(){ const s=U.day.vendor.st; if(S.roam&&!['here','with','work'].includes(s)) return U.day.over?['The day is over','Your results are on your office computer']:['No ticket in hand','Open your laptop, or use your office computer']; return s==='here'?['Meet Luis Ortega','Front door of Harlan & Moss Accounting']:s==='with'?['Take Luis to the battery backup','Closet IDF-A, grey door down the hall']:s==='work'?['Stay with Luis','He needs an escort until he is done']:['The visit is finished','Open your laptop for the next ticket']; },
  errCard(){ const s=U.day.vendor.st,o=G.errText(); G.open(`<div class="head"><h2>Vendor visit</h2><button data-a="x">Close</button></div><p><b>${o[0]}.</b> ${o[1]}.</p><p>Work order HP-2231: replace the battery in UPS-IDF-A. Your permit WO-1070 opens the closet. Visitors are never left alone in there.</p><div class="row"><button class="${s==='done'?'go':''}" data-a="quit">OK</button></div>`); },
  vendor(){ const v=U.day.vendor, idf=W.cur.name==='idf', nm='Luis Ortega, Harbor Power';
    if(!idf) return G.say(nm,"Morning. I have a battery for one of your closets. I'm told I need an escort.",[
      ['Can I see your badge and work order?',()=>{ v.id=1; note('Checked the vendor badge and work order.'); G.learn('escort'); G.say(nm,'Sure. Badge, and work order HP-2231: one battery, UPS-IDF-A.',[['That matches. Follow me',G.lead2,1]]); }],['Sure, follow me',G.lead2],['Give me a few minutes',null]]);
    if(v.st==='done') return G.say(nm,'All set. It passed its self-test. I can find my own way out from the hall.',[['Thanks, Luis',null,1]]);
    if(v.st==='work') return G.say(nm,`Nearly there. About ${Math.ceil(v.left)} more seconds.`,[["I'll be right here",null,1]]);
    const o=[['The battery backup at the bottom',()=>{ v.st='work'; v.left=v.left||12; G.sound('click'); G.say(nm,'Got it, the Harbor 1500. I can swap it while it stays on. Give me a few minutes.',[["I'll stay here with you",null,1]]); G.hud(); }],
      ['The white one in the middle',()=>{ G.pay2('Vendor unplugged the switch',-250); G.say(nm,'This one? OK, power off. Oh. That was a switch, was it?',[['Plug it back in, please',null,1]]); G.restart(G.now()); }],["I'm not sure. Let me check",null]];
    G.say(nm,'Here we are. Which unit am I working on?',S.code==='A'?[o[1],o[0],o[2]]:o); },
  lead2(){ const v=U.day.vendor; v.st='with'; W.trail=[]; G.toast('Luis is following you'); G.pins();G.hud(); },
  working(dt){ const v=U.day.vendor; if(v.st!=='work'||W.cur.name!=='idf') return; v.left-=dt; if(v.left>0) return;
    v.st='done'; const fee=v.id?300:200; G.pay2(v.id?'Vendor escorted':'Vendor escorted, badge not checked',fee); note('Harbor Power replaced the battery in UPS-IDF-A.'); G.sound('ok'); G.toast(`Battery replaced. ${fee} points`,'good'); G.post('vdone'); if(W.view==='rack')G.side(); G.pins();G.hud(); },
  ups(){ G.learn('ups'); const b=upsBad(); note(`Battery backup: ${b?'battery failed, 0 minutes':'healthy, 34 minutes'}.`);
    G.open(`<div class="head"><h2>Harbor UPS 1500</h2><button data-a="x">Step back</button></div><svg viewBox="0 0 500 150" role="img" aria-label="Battery backup, ${b?'replace battery':'on line'}"><rect width="500" height="150" rx="10" fill="#2a2f32"/><g fill="#171b1d">${[0,1,2,3,4,5].map(i=>`<rect x="24" y="${26+i*17}" width="190" height="8" rx="4"/>`).join('')}</g><rect x="250" y="22" width="220" height="82" rx="7" fill="${b?'#5a1f12':'#123f38'}"/><text x="360" y="58" font-size="26" font-weight="700" text-anchor="middle" fill="${b?'#ffc27a':'#7ff0c8'}">${b?'Replace battery':'98%, on line'}</text><text x="360" y="86" font-size="18" text-anchor="middle" fill="${b?'#ffc27a':'#7ff0c8'}">Runtime ${b?0:34} min</text><circle cx="262" cy="126" r="7" fill="${b?'#ff4335':'#2bee6c'}"/><text x="280" y="132" font-size="17" fill="#dfe5e6">${b?'Battery fault':'Normal'}</text></svg><p>${b?'It is passing wall power through, but the battery holds nothing. If the power blinks, the whole rack goes down.':'If the power blinks, this carries the rack until the generator starts.'}</p>${b&&['none','gone'].includes(U.day.vendor.st)&&!S.practice?'<div class="row"><button class="go" data-a="callv">Call Harbor Power</button></div>':''}`); }
});
const p2bad=()=>U.day.plan.bad&&U.day.vendor.st!=='done';
const MORE={
  gtake(el){ const id=el.dataset.n,k=kitGet(); k[id]=id==='cords'?CORDS:1; store.set('kit',k); G.sound('click'); const n=ITEMS.findIndex(t=>t.id===id); G.toast(`${id==='cords'?'Two patch cords':ITEMS[n].name} in slot ${n+1}`,'good'); G.pins();G.hud(); if(KIT.every(has)&&k.cords>=CORDS){ G.shut(); G.hud(); } else G.gear(); },
  mail(){ U.msolo=false; if(S&&S.accepted&&!S.over&&$('title').hidden) G.lapUI('m'); else G.mail(); }, mread(el){ if(el.closest('#inbox')) U.msolo=true; /* opened from the monitor's own list: show just the message */ G.mail(+el.dataset.n); },
  callv(){ const d=U.day,v=d.vendor; if(!['none','gone'].includes(v.st)) return; if(G.now()+50>=END-20) return G.toast('Harbor Power has no one left today','bad'); d.vendor={st:'called',n:(v.n||0)+1,at:G.now()+50}; G.sound('ok'); const t=`You called Harbor Power. Luis arrives at about ${clockText(d.vendor.at)}.`; for(const m of d.mail) if(['ups1','ups2','vout'].includes(m.id)) m.did=t; G.post('vcall'); if((U.ov==='card'||U.ov==='laptop')&&document.querySelector('.mail')) G.mail(U.mi+1); else { G.shut(); G.toast(t,'good'); } },
  cool(){ U.day.cool=1; G.sound('ok'); G.did(['heat1','heat2'],'Facilities cleared the vent. The closet is back to 72 °F.'); },
  phok(){ G.pay2('Reported a phishing email',100); G.sound('ok'); G.did(['phish'],'Reported. Security blocked the sender for everyone. That is 100 points. The giveaway was the address: rn standing in for m.'); },
  phbad(){ G.pay2('Clicked a phishing link',-200); G.sound('bad'); G.did(['phish'],'That was a phishing test from Security. It cost you 200 points. The address said "rnoss", with r and n standing in for m.'); },
  errand(){ inPlace(errandStart); },
  roam(){ G.roam($('title').hidden); },
  laptab(el){ G.lapUI(el.dataset.n); },
  deskpc(){ G.deskPC(); },
  _errand(){ G.reset('dana','none'); S.errand=true; S.practice=false; G.learn('escort'); try{U.ac=U.ac||new (window.AudioContext||window.webkitAudioContext)();}catch{} $('title').hidden=true;S.accepted=true;S.talked=S.pcSeen=S.jackSeen=true;S.on=onlineMap();U.running=true;U.c='';G.sound('ok');G.pins();G.hud(); },
  bench(){ G.bench(); }, rs(){ if(S&&S.accepted&&!S.over&&$('title').hidden&&W.cur.name!=='base') return G.toast('The new rack is in the staging room at your office','bad'); G.rs(); }
};
/* leaving a closet or building with a vendor in tow */
function vendorDoor(to){ const v=U.day.vendor; if(S.practice) return; if(v.st==='work'&&to!=='idf'){ v.st='with'; G.toast('Luis has to stop. He cannot stay in the closet alone','bad'); } if(v.st==='done'&&S.area==='idf'&&to!=='idf') v.gone=true; /* job finished: he packs up and leaves once you step out */ if(v.st==='with'&&(to==='campus'||to==='base')){ v.st='here'; G.toast('Luis will wait at the front door'); } }
/* Luis walks in your footsteps */
function vendorStep(dt){ const v=U.day&&U.day.vendor,g=W.vend; if(!g||!S) return; const a=W.cur.name,p=W.player.position,live2=S.accepted&&!S.over&&!S.practice, show=live2&&(v.st==='here'?a==='office':['with','work'].includes(v.st)?a==='office'||a==='idf':v.st==='done'?a==='idf'&&!v.gone:false)&&(a!=='idf'||(!S.away&&tkSite()==='A'));
  g.visible=show; if(!show){W.vA=null;return;}
  if(g.parent!==W.cur.sc) W.cur.sc.add(g);
  if(W.vA!==a+(v.st==='here')){ W.vA=a+(v.st==='here'); W.trail=[]; if(v.st==='here'){if(!W.vAt)g.position.set(2.35,0,4.35);g.rotation.y=-Math.PI/2;} else if(v.st==='with'&&a==='office'&&Math.hypot(g.position.x-p.x,g.position.z-p.z)<4){} else g.position.set(p.x,0,p.z+(a==='idf'?.3:.6)); }
  let tx=g.position.x,tz=g.position.z,gap=.05,fy=null;
  if(v.st==='here'){tx=2.35;tz=4.35;fy=-Math.PI/2;} else if(a==='idf'){ [tx,tz]=v.st==='work'?[-.72,-.45]:[-1.15,.35]; fy=v.st==='work'?2.2:Math.PI*.8; }
  else { const T=W.trail,l=T[T.length-1]||[g.position.x,g.position.z]; if(Math.hypot(p.x-l[0],p.z-l[1])>.25) T.push([p.x,p.z]); if(Math.hypot(p.x-g.position.x,p.z-g.position.z)>1.15&&T.length){ for(let b=dt*3.9;T.length;){ const q=T[0],l2=Math.hypot(q[0]-g.position.x,q[1]-g.position.z); tx=q[0];tz=q[1]; if(l2>b||T.length<2) break; b-=l2; g.position.x=q[0];g.position.z=q[1]; T.shift(); } } }
  const dx=tx-g.position.x,dz=tz-g.position.z,l=Math.hypot(dx,dz); if(l>gap){ const st=Math.min(l,dt*3.7); g.position.x+=dx/l*st;g.position.z+=dz/l*st; g.rotation.y=Math.atan2(dx,dz); stride(g,1,dt); } else { stride(g,0,dt); if(fy!==null)g.rotation.y=fy; }
  if(v.st==='work'){ const q=g.userData.parts; q.a1.rotation.x=q.a2.rotation.x=-.6+.15*Math.sin(W.t*5); q.e1.rotation.x=q.e2.rotation.x=-.7+.2*Math.sin(W.t*5+1); } }
function buildVendor(){ W.vend=person({top:'#c9a227',leg:'#3b3f46',skin:'#a9714b',hair:'#2a1b14'}); const g=W.vend; rbox(g,.16,.24,.34,mat('#23282c',.6),-.36,.66,.05,{r:.03}); g.visible=false; W.areas.office.sc.add(g);
  thing(W.areas.office,{id:'vendor',label:'Luis Ortega, vendor',at:[2.35,.9,4.35],hit:[.8,1.9,.8],sx:1.6,sz:4.35,pin:2,hide:()=>S.practice||!U.day||U.day.vendor.st!=='here',act:()=>G.vendor()});
  thing(W.areas.idf,{id:'vendor',label:'Luis Ortega, vendor',at:[-1.15,.9,.35],hit:[.7,1.9,.7],sx:-.62,sz:.6,pin:2,hide:()=>S.practice||!U.day||!['with','work','done'].includes(U.day.vendor.st),act:()=>G.vendor()});
  thing(W.areas.idf,{id:'ups',label:'Battery backup',at:[0,.35,-.78],hit:[.5,.3,.2],sx:.62,sz:-.02,pin:.42,quiet:1,act:()=>G.ups()}); }
/* ----- your own office: computer, bench, staging rack ----- */
function buildBase(){
  const A=area('base',{bg:0x24343b,shadow:7,dir:[-4,10,7],sun:2.1,sunc:0xfff0d8,hemi:.42,soft:4,cfg:{dist:14.5,pitch:.82,off:-.4,bounds:[-3.7,-2.7,3.7,2.8],look:[-.6,-.5,.6,.5],title:'Network Services, your office'}}), s=A.sc;
  const fl=new THREE.MeshStandardMaterial({roughness:.85,map:tex(512,512,(g,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#7f9698':'#889fa0';g.fillRect(i*128,j*128,128,128);}noise(g,w,h,['#6f878a','#98adad'],3500,3);},[2,1.5])});
  add(s,new THREE.PlaneGeometry(8,6),fl,0,.001,0,{rx:-Math.PI/2,cast:false});box(s,8.4,.4,6.4,mat('#3a4a50',.9),0,-.21,0,{cast:false});
  wall(A,-4,-3,4,-3,2.5);wall(A,-4,-3,-4,3);wall(A,4,-3,4,3);wall(A,-4,3,-.9,3,.8);wall(A,.9,3,4,3,.8);
  sign(s,2.4,.5,0,2,-2.88,'#1d7f73','#fffaf0',[['Network Services',.6]]);
  // desk with the computer
  const d=desk(A,-2.6,-1.5,{screen:'#2f6f8f',mug:'#1d7f73'});A.scr=d.sm;chair(s,-2.8,-2.25,0,'#1d7f73');box(s,1.2,.8,.05,mat('#b98d58',.85),-2.6,1.6,-2.88);for(const [x,y,c] of[[-2.95,1.7,'#f4e6a0'],[-2.6,1.5,'#f7f5ee'],[-2.3,1.72,'#c9e4ea']])box(s,.26,.24,.02,mat(c,.9),x,y,-2.84);
  // punch-down bench
  rbox(s,1.9,.07,.75,mat('#c79a63',.55),.1,.88,-2.35,{r:.03});for(const x of[-.75,.95])for(const z of[-2.6,-2.1])box(s,.06,.86,.06,mat('#8b979c',.4,.5),x,.43,z);block(A,.1,-2.4,2,.85);
  for(let i=0;i<3;i++){rbox(s,.24,.34,.05,mat('#fbfaf5',.4),-.45+i*.42,1.12,-2.55,{r:.02,b:.006,rx:-.2});box(s,.09,.08,.03,mat('#15181a',.6),-.45+i*.42,1.12,-2.51,{rx:-.2,cast:false});}
  rbox(s,.34,.2,.22,mat('#c94a0a',.5),.82,1.02,-2.4,{r:.03});for(let k=0;k<3;k++)add(s,new THREE.TorusGeometry(.11,.012,6,24),mat(['#2f6fd0','#4a9a4f','#ef6a1f'][k],.6),.35,.94+k*.022,-2.2,{rx:Math.PI/2});
  // empty staging rack with its parts on a cart
  const b=mat('#24282b',.5,.5);for(const x of[2.35,2.95])for(const z of[-2.05,-2.7])box(s,.05,1.95,.05,b,x,.98,z);for(const y of[.03,1.93])for(const z of[-2.05,-2.7])box(s,.65,.05,.05,b,2.65,y,z);for(const x of[2.35,2.95])for(const y of[.03,1.93])box(s,.05,.05,.65,b,x,y,-2.37);rbox(s,.56,.06,.4,mat('#3b4246',.5,.4),2.65,1.7,-2.27,{r:.01});block(A,2.65,-2.4,.75,.8);
  rbox(s,.95,.05,.6,mat('#c9cfcf',.4,.5),2.7,.62,-.35,{r:.03});for(const x of[-.4,.4])for(const z of[-.22,.22]){cyl(s,.018,.018,.55,mat('#8f999a',.4,.6),2.7+x,.35,-.35+z);cyl(s,.05,.05,.04,mat('#22272b',.6),2.7+x,.05,-.35+z,{rz:Math.PI/2});}block(A,2.7,-.35,1,.7);
  rbox(s,.6,.14,.4,mat('#2a2f32',.5,.3),2.7,.72,-.35,{r:.01});rbox(s,.6,.07,.4,mat('#dfe2e2',.45,.3),2.7,.83,-.35,{r:.01});
  plant(s,-3.5,2.4,1.1);block(A,-3.5,2.4,.5,.5);
  // gear shelf by the door: the toolbox, tester, patch cords and laptop wait here until they are picked up
  { const st=mat('#8b979c',.4,.5), x=3.6, z=1.35; for(const a of[-.2,.2])for(const b of[-.62,.62])box(s,.04,1.5,.04,st,x+a,.75,z+b); for(const y of[.35,.85,1.35])rbox(s,.5,.03,1.34,mat('#c9cfcf',.45,.4),x,y,z,{r:.01}); block(A,x,z,.6,1.45);
    const g=k=>{const q=new THREE.Group();s.add(q);return A.gear[k]=q;}; A.gear={};
    let q=g('toolbox');rbox(q,.2,.2,.4,mat('#c94a0a',.5),x,.97,z-.4,{r:.03});box(q,.03,.04,.2,mat('#22282b',.6),x,1.09,z-.4);
    q=g('tester');rbox(q,.15,.06,.26,mat('#17645f',.45),x,.9,z+.02,{r:.02});box(q,.1,.01,.1,mat('#bfe6c9',.3,0,{emissive:0x9fe0b0,emissiveIntensity:.5}),x,.933,z+.06);
    q=g('cords');for(let i=0;i<3;i++)add(q,new THREE.TorusGeometry(.1,.013,8,24),mat(['#2f6fd0','#ef6a1f','#4a9a4f'][i],.6),x,.89+i*.026,z+.4,{rx:Math.PI/2});
    q=g('laptop');rbox(q,.26,.03,.36,mat('#3a4247',.4,.4),x,1.385,z,{r:.02,b:.006});
    thing(A,{id:'gear',label:'Your gear',at:[x-.1,1,z],hit:[.6,1.5,1.4],sx:x-.75,sz:z,pin:1.75,hide:()=>KIT.every(has)&&kitGet().cords>=CORDS,act:()=>G.gear()}); }box(s,1.6,.03,.8,mat('#4d3b2c',1),0,.02,2.4,{cast:false});
  const ray=person({top:'#4e6d5a',leg:'#2b3440',skin:'#7a4e35',hair:'#8d8d8a',sit:1});chair(s,-2.6,1.3,Math.PI/2,'#39474f');ray.position.x=-2.6;ray.position.z=1.3;ray.rotation.y=Math.PI/2;s.add(ray);block(A,-2.6,1.3,.7,.7);
  thing(A,{id:'mailpc',label:'Your computer',at:[-2.6,1,-1.4],hit:[1.7,1,.8],sx:-2.6,sz:-.65,pin:1.5,act:()=>G.deskPC()});
  thing(A,{id:'bench',label:'Punch-down bench',at:[.1,1,-2.35],hit:[1.9,.9,.7],sx:.1,sz:-1.55,pin:1.5,act:()=>G.bench()});
  thing(A,{id:'stage',label:'Rack and Stack',at:[2.65,1,-2.3],hit:[.8,2,.8],sx:1.75,sz:-1.5,pin:2.1,act:()=>G.rs()});
  thing(A,{id:'ray',label:'Ray, senior engineer',at:[-2.6,.9,1.3],hit:[.8,1.6,.8],sx:-1.75,sz:1.3,pin:1.55,act:()=>G.say('Ray','Watch your inbox. Tickets shout at you, but alerts just sit there and get worse. And write your config to memory. Every time.',[['Will do',null,1]])});
  thing(A,{id:'out',label:'Way out',at:[0,.6,3.1],hit:[1.8,1.4,.5],sx:0,sz:2.4,pin:.4,act:()=>G.enter('campus')});
  A.spawn={campus:[0,2],desk:[-2.6,-.5]};
}

/* ===== Punch-down bench: learn both color codes, then race the clock ===== */
const COD={B:['white-orange','orange','white-green','blue','white-blue','green','white-brown','brown'],A:['white-green','green','white-orange','blue','white-blue','orange','white-brown','brown']};
const COL={orange:'#e06a12',green:'#2c8a3a',blue:'#2f6fd0',brown:'#7a4a22'}, colOf=n=>COL[n.replace('white-','')], isW=n=>n.startsWith('white');
const MEDAL=[[25,'Gold'],[38,'Silver'],[55,'Bronze']], medal=t=>(MEDAL.find(m=>t<=m[0])||[0,''])[1];
let BN=null;
Object.assign(G,{
  bench(){ G.learn('codes'); BN=null; U.pause=true; const L=store.get('learn',{}),un=L.A&&L.B,b=c=>store.get('punch.'+c,0), bt=c=>b(c)?`Best ${b(c).toFixed(1)} s${medal(b(c))?', '+medal(b(c)).toLowerCase():''}`:'No time yet';
    G.open(`<div class="head"><h2>Punch-down bench</h2><button data-a="x">Leave the bench</button></div><p>Wire a keystone jack from bare cable: four wires on one side, then turn it around for the other four. Two color codes are in use. T568A and T568B swap the orange and green pairs, and nothing else changes.</p><div class="codes">${['B','A'].map(c=>`<div><h3>T568${c}</h3>${strip(c)}<button class="${L[c]?'':'go'}" data-a="bgo" data-c="${c}">${L[c]?'Practice again':'Learn it'}</button><button class="${un?'go':''}" data-a="bgo" data-c="${c}" data-t="1" ${un?'':'disabled'}>Speed test</button><small>${un?bt(c):'Locked'}</small></div>`).join('')}</div><p>${un?'In a speed test a wrong slot adds 3 seconds. Gold is under 25 seconds, silver 38, bronze 55.':'Finish both codes once without the clock to unlock the speed tests.'}</p>`,'wide'); },
});
const strip=c=>`<svg viewBox="0 0 320 58" role="img" aria-label="T568${c}: ${COD[c].join(', ')}">${COD[c].map((n,i)=>`<rect x="${4+i*39.5}" y="4" width="34" height="32" rx="5" fill="${colOf(n)}"/>${isW(n)?`<path d="M${4+i*39.5} 9q0-5 5-5h12v32h-12q-5 0-5-5z" fill="#fff" stroke="#cfc6b2"/>`:''}<text x="${21+i*39.5}" y="53" font-size="14" font-weight="700" text-anchor="middle" fill="#1f2a30">${i+1}</text>`).join('')}</svg>`;
MORE.bgo=el=>G.bstart(el.dataset.c,!!el.dataset.t);
addEventListener('keydown',e=>{ if(U.ov==='bench'&&BN&&e.key>='1'&&e.key<='8'&&e.key.length===1&&!e.repeat) G.bslot(+e.key-1); if(e.key==='Escape'&&S&&!S.accepted&&U.ov) G.act('x'); });
