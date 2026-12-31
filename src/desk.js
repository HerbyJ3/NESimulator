/* ===== Laptop on the console: plug in, wait for it to load, sticky notes beside it ===== */
const STK_C=['#ffe36b','#ffb7cb','#bdeeb4','#aedcff'], LOAD_MS=5000;
function stkDraw(){ const el=document.querySelector('.stks'); if(!el) return; const N=store.get('stickies',[{t:'',c:0}]);
  el.innerHTML=N.map((n,i)=>`<div class="stk" style="--c:${STK_C[n.c%4]};--r:${[-2.5,1.8,-1.2,2.4][i%4]}deg"><textarea data-n="${i}" maxlength="160" placeholder="Write a note" aria-label="Sticky note ${i+1}">${esc(n.t)}</textarea><button data-a="stkdel" data-n="${i}" aria-label="Throw away sticky note ${i+1}">×</button></div>`).join('')+(N.length<4?'<button data-a="stkadd">New sticky note</button>':'');
  el.querySelectorAll('textarea').forEach(t=>{ t.onkeydown=e=>{ if(e.key!=='Escape') e.stopPropagation(); }; t.oninput=()=>{ const M=store.get('stickies',[{t:'',c:0}]); if(M[+t.dataset.n]){ M[+t.dataset.n].t=t.value; store.set('stickies',M); } }; }); }
Object.assign(MORE,{
  stkadd(){ const N=store.get('stickies',[{t:'',c:0}]); if(N.length>3) return; N.push({t:'',c:(N[N.length-1]?N[N.length-1].c+1:0)%4}); store.set('stickies',N); G.sound('click'); stkDraw(); document.querySelector('.stks .stk:last-of-type textarea')?.focus(); },
  stkdel(el){ const N=store.get('stickies',[{t:'',c:0}]); N.splice(+el.dataset.n,1); store.set('stickies',N); G.sound('click'); stkDraw(); },
  unplug(){ U.boot=0; U.btok=(U.btok||0)+1; G.sound('click'); if(CLI.host){ RS.con=false; RSU.term=[]; rsBack(); RSU.msg='Console cable unplugged.'; return G.rsDraw(); } S.laptop=false; note('Unplugged the laptop from the console port.'); syncCables(); G.shut(); G.toast('Console cable unplugged'); }
});
Object.assign(G,{
  /* fresh: the cable was just plugged in, so show it going in and make the player wait for the session */
  termUI(title,back,fresh){ U.ov='term';$('ov').hidden=false; const now=performance.now(); if(fresh) U.boot=now+900+LOAD_MS; const wait=Math.max(0,(U.boot||0)-now);
    $('ov').innerHTML=`<div class="lap" role="dialog" aria-label="Laptop on the console"><div class="lapmain">
<svg id="conplug" viewBox="0 0 760 64" aria-hidden="true"><rect width="760" height="64" rx="6" fill="#2d3438"/><rect width="760" height="3" fill="#fff3"/><rect y="58" width="760" height="6" rx="3" fill="#0005"/>${[0,1,2,3,4,5].map(i=>`<rect x="${250+i*46}" y="17" width="36" height="30" rx="3" fill="#9aa5a9"/><rect x="${254+i*46}" y="22" width="28" height="21" rx="2" fill="#0b0d0e"/><path d="M${259+i*46} 24h18" stroke="#d6a840" stroke-width="2"/>`).join('')}<text x="34" y="29" font-size="13" font-weight="700" fill="#fff">${esc(title.replace('Console: ',''))}</text><text x="34" y="45" font-size="11" fill="#a9b6ba">front panel</text><rect x="150" y="17" width="36" height="30" rx="3" fill="#4fa3c4"/><rect x="154" y="22" width="28" height="21" rx="2" fill="#0b0d0e"/><text x="168" y="13" font-size="10" font-weight="700" text-anchor="middle" fill="#bfe6f5">CON</text><circle id="conled" cx="196" cy="22" r="3.500" fill="${fresh?'#4a565b':'#23c861'}"/>
<g id="cplug"><path d="M168 46C168 80 150 70 120 90" fill="none" stroke="#6fc7e6" stroke-width="9" stroke-linecap="round"/><rect x="156" y="24" width="24" height="26" rx="3" fill="#e9f4f8" stroke="#6fc7e6" stroke-width="2"/><rect x="163" y="46" width="10" height="9" fill="#6fc7e6"/></g></svg>
<div class="lapscr"><div id="term"><header><span>${title}</span><div class="row"><button data-a="unplug">Unplug the console</button><button data-a="x">${back}</button></div></header><div id="tout"><pre id="tlog"></pre><div id="tline"><label for="tin" id="tpr"></label><input id="tin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Command"></div></div><footer>Type ? for help. Tab completes, arrow up repeats. Short forms like "sh int status" work.</footer></div></div>
<div class="lapkb" aria-hidden="true"><i></i></div></div><aside class="stks" aria-label="Sticky notes"></aside></div>`;
    stkDraw(); const t=$('tin');
    if(fresh&&!kCalm()) $('cplug').animate([{transform:'translate(46px,44px)',opacity:0},{transform:'translate(46px,44px)',opacity:1,offset:.15},{transform:'translate(0px,14px)',offset:.7},{transform:'translate(0px,0px)'}],{duration:900,easing:'ease-in-out'});
    if(wait>0){ const tok=U.btok=(U.btok||0)+1; $('tout').classList.add('boot'); $('tlog').textContent=''; t.disabled=true;
      if(fresh) setTimeout(()=>{ if(U.btok===tok&&$('conled')){ G.sound('click'); $('conled').setAttribute('fill','#23c861'); } },Math.max(0,wait-LOAD_MS));
      setTimeout(()=>{ if(U.btok!==tok) return; U.boot=0; const i=$('tin'); if(!i) return; $('tout').classList.remove('boot'); i.disabled=false; G.term(); i.focus(); },wait); }
    else { G.term(); t.focus(); }
    const q=()=>{ U.term.push(CLI.prompt()+t.value+'?',helpCli(t.value));G.term(); };
    t.onkeydown=e=>{ e.stopPropagation(); const k=e.key;
      if(k==='Enter'){ G.cmd(t.value);if($('tin'))t.value=''; }
      else if(k==='?'){ e.preventDefault();q(); }
      else if(k==='Tab'){ e.preventDefault();t.value=tabCli(t.value); }
      else if(k==='ArrowUp'||k==='ArrowDown'){ e.preventDefault();U.hi=Math.max(0,Math.min(CLI.hist.length,U.hi+(k==='ArrowUp'?-1:1)));t.value=CLI.hist[U.hi]||''; }
      else if(k==='Escape') G.act('x');
      else if(e.ctrlKey&&k.toLowerCase()==='z'){ e.preventDefault();if(CLI.mode==='config'||CLI.mode==='if'){U.term.push(CLI.prompt()+t.value+'^Z');CLI.mode='priv';t.value='';G.term();} }
      else if(e.ctrlKey&&k.toLowerCase()==='c'&&!getSelection().toString()){ U.term.push(CLI.prompt()+t.value+'^C');t.value='';G.term(); } };
    t.oninput=()=>{ if(t.value.includes('?')){t.value=t.value.replace('?','');q();} };
    $('tout').onclick=()=>{ if(!getSelection().toString()&&!t.disabled) t.focus(); }; }
});

/* ===== Your desk: three monitors with email, tickets and today's calendar ===== */
function deskDraw(){ const d=U.day,now=G.now(),nu=d.mail.filter(m=>!m.read).length;
  $('inbox').innerHTML=`<div class="ml">${d.mail.slice(0,6).map((q,i)=>{const e=MAIL[q.id];return `<button data-a="mread" data-n="${i}" class="${q.read?'':'new'}"><b>${esc(e.f)}</b><time>${clockText(q.at)}</time><span class="${e.hot?'hot':''}">${esc(e.s(d,q))}</span></button>`;}).join('')||'<p>No email yet.</p>'}</div><button data-a="mail" id="dmail">Open inbox${nu?`<em>${nu} new</em>`:''}</button>`; const c=$('mcnt'),a=$('mav'); if(c) c.textContent=nu||''; if(a) a.textContent=(PF.name||'E').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase(); }


/* career points and level for this profile. The tiers are placeholders */
function rankDraw(today){ const el=$('rank'); if(!el) return; const c=store.get('career',0)+today,l=levelOf(c); el.innerHTML=`<b>${esc(PF.name||'')}</b><span>${l.name}, ${num(c)} career points${l.next?`. ${num(l.next[0]-c)} more to ${l.next[1]}`:''}</span><button data-a="menu" id="menub">Menu</button>`; }

/* ===== Free roam: no ticket in hand, the laptop anywhere, the office computer at your desk ===== */
const errandStart=()=>MORE._errand();
/* start a ticket or go off the clock without being moved: keeps where you stand, where you parked and what you carry */
function inPlace(fn){ const on=!!S&&S.accepted&&$('title').hidden; if(on&&S.ride) G.hopOff(true); const k=on?{a:S.area,x:W.player.position.x,z:W.player.position.z,park:S.park,hand:S.hand,ladder:S.ladder,drop:S.drop}:null; fn(); if(!k) return;
  S.area=k.a; S.visited[k.a]=1; placePlayer(k.a,[k.x,k.z]); S.park=k.park; if(k.ladder){ S.ladder=k.ladder; S.hand=k.hand; } S.drop=k.ladder?null:k.drop||null; syncCables(); G.pins(); G.hud(); }
Object.assign(G,{
  roam(keep){ const go=()=>{ errandStart(); S.roam=true; }; if(keep) inPlace(go); else go(); G.saveDay(); G.hud(); },
  /* one screen: tickets or email */
  lapUI(tab,n){ if(S.laptop&&W.cur.name!=='idf') return G.toast('Your laptop is still plugged into the switch in closet IDF-A','bad'); tab=U.lapTab=tab||U.lapTab||'t'; const d=U.day,body=tab==='t'?(d.over?`<div class="wo"><div><h2>The day is over</h2><p>Your results are on your office computer.</p></div><button class="go" data-a="board">See the results</button></div>`:G.tkHTML()):G.mailHTML(n),nu=d.mail.filter(m=>!m.read).length;
    U.ov='laptop'; $('ov').hidden=false; $('ov').innerHTML=`<div class="lap one" role="dialog" aria-label="Your laptop"><div class="lapmain"><div class="lapscr"><div class="lapui"><header><div class="tabs"><button data-a="laptab" data-n="t" class="${tab==='t'?'on':''}">Tickets</button><button data-a="laptab" data-n="m" class="${tab==='m'?'on':''}">Email${nu?`<em>${nu}</em>`:''}</button></div><span>Day ${d.n}, ${clockText(G.now())}. ${num(G.earned())} points today</span><button data-a="x">Close the laptop</button></header><div class="lapbody ${tab==='t'?'tklist':''}">${body}</div></div></div><div class="lapkb" aria-hidden="true"><i></i></div></div></div>`; G.hud(); },
  /* sitting down at the two monitors. A ticket in hand goes on hold */
  deskPC(){ if(S.ride) G.hopOff(true); if(S.accepted&&!S.over&&!S.errand&&!S.practice){ U.day.hold[S.tk]=JSON.parse(JSON.stringify(S)); G.saveDay(); } const t=$('title'); t.classList.add('wide'); G.board(); requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(!U.menu) t.classList.remove('wide'); })); }
});

/* the engineer at the desk follows the pointer: head turns, mouse hand moves, and clicks when you click */
addEventListener('pointermove',e=>{ const t=$('title'); if(!t||t.hidden||U.menu) return; t.style.setProperty('--mx',(e.clientX/innerWidth*2-1).toFixed(3)); t.style.setProperty('--my',(e.clientY/innerHeight*2-1).toFixed(3)); },{passive:true});
addEventListener('pointerdown',()=>{ const h=document.querySelector('.hand'),t=$('title'); if(!h||!t||t.hidden||U.menu) return; h.classList.add('clk'); setTimeout(()=>h.classList.remove('clk'),150); },{passive:true});

/* notes the tools write for you: one sticky per source, replaced as readings change, cleared when a new ticket starts */
function stkAuto(k,text){ let N=store.get('stickies',[{t:'',c:0}]);
  if(k===null){ const M=N.filter(n=>!n.k); if(M.length===N.length) return; N=M.length?M:[{t:'',c:0}]; store.set('stickies',N); return stkDraw(); }
  const i=N.findIndex(n=>n.k===k), e=N.findIndex(n=>!n.k&&!n.t.trim());
  if(i>=0){ if(N[i].t===text) return; N[i].t=text; } else if(e>=0) N[e]={t:text,c:N[e].c,k}; else if(N.length<4) N.push({t:text,c:(N[N.length-1].c+1)%4,k}); else return;
  store.set('stickies',N); stkDraw(); if(S&&S.accepted&&!S.over) G.toast('Written on a sticky note by your laptop'); }
