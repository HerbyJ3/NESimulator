/* ===== Keystone jack: the punch-down view shared by wall jacks and the bench ===== */
/* which pins sit on each side of the jack, left to right, as printed on a keystone label */
const KS={side:[[0,1,4,3],[2,5,6,7]],X:k=>170+k*56}, kCalm=()=>!document.body.animate||matchMedia('(prefers-reduced-motion:reduce)').matches;
const kName=(K,i)=>COD[K.code][i], kOrg=i=>[352-i*5,84];
/* the jack is drawn from above and in front: x across, d going away from you, h up */
const kp=(x,d,h)=>[+(x+d*.36).toFixed(1),+(300-h-d*.75).toFixed(1)], kpoly=(f,...P)=>`<path d="M${P.map(p=>p.join(' ')).join('L')}z" fill="${f}"/>`;
const kBox=(x0,x1,d0,d1,h0,h1,c)=>kpoly(c[2],kp(x1,d0,h0),kp(x1,d0,h1),kp(x1,d1,h1),kp(x1,d1,h0))+kpoly(c[1],kp(x0,d0,h0),kp(x1,d0,h0),kp(x1,d0,h1),kp(x0,d0,h1))+kpoly(c[0],kp(x0,d0,h1),kp(x1,d0,h1),kp(x1,d1,h1),kp(x0,d1,h1));
const KPOST=[[118,159],[181,215],[237,271],[293,327],[349,392]], KC=['#f6f4ec','#e6e2d5','#c9c4b4'];
const kHand=(K,i)=>[[60,44],[122,92],[186,36],[42,120]][(K.order||KS.side[K.side]).filter(p=>KS.side[K.side].includes(p)).indexOf(i)];
const kLoose=(i,x,y)=>{const [a,b]=kOrg(i);return `M${a} ${b}C${a-40} ${b+34} ${x+70} ${y-26} ${x} ${y}`;};
/* a wire in a near slot: down into the valley, then toward you through the slot. Laid, its end hangs over the edge */
const kLaid=(i,x,st)=>{const [a,b]=kOrg(i),h=st===2?78:88,v=kp(x,46,h),e=kp(x,-1,h);return `M${a} ${b}C${a} ${b+46} ${v[0]+8} ${v[1]-36} ${v[0]} ${v[1]}L${e[0]} ${e[1]}${st===1?'q-2 12-6 32':''}`;};
const kFar=(i,x,st)=>{const [a,b]=kOrg(i),h=st===2?78:88,v=kp(x,52,h),e=kp(x,97,h);return `M${a} ${b}C${a} ${b+40} ${v[0]+4} ${v[1]-22} ${v[0]} ${v[1]}L${e[0]} ${e[1]}${st===1?'l5-10':''}`;};
const kWire=(K,i,d,cls='',w=8)=>{const n=kName(K,i);return `<path class="${cls}" d="${d}" stroke="${colOf(n)}" stroke-width="${w}"/>${isW(n)?`<path class="${cls}" d="${d}" stroke="#fff" stroke-width="${w}" stroke-dasharray="8 11"/>`:''}`;};
const kChan=(x,d0)=>kpoly('#1c2327',kp(x-11,d0,72),kp(x+11,d0,72),kp(x+11,d0+34,72),kp(x-11,d0+34,72))+[11,23].map(q=>[[-11,-4],[4,11]].map(([a,b])=>kpoly('#d6a840',kp(x+a,d0+q,72),kp(x+b,d0+q,72),kp(x+b,d0+q,85),kp(x+a,d0+q,85))).join('')).join('');
/* K: {code, wires[8] 0 loose 1 laid 2 punched, side 0|1, tool, hold, order?} */
function keySVG(K){ const P=KS.side[K.side],O=KS.side[1-K.side]; let ch='',lab='',wr='',top='',hand='',far='',fch='';
  O.forEach((i,k)=>{ const [a,b]=kOrg(i),x=KS.X(3-k); fch+=kChan(x,62); far+=K.wires[i]?`<g>${kWire(K,i,kFar(i,x,K.wires[i]),'',7)}${K.wires[i]===2?[73,85].map(q=>`<path d="M${kp(x-9,q,82).join(' ')}L${kp(x+9,q,82).join(' ')}" stroke="#e6c778" stroke-width="3.500"/>`).join(''):''}</g>`:kWire(K,i,`M${a} ${b}q20 -34 52 -30`,'',7); });
  P.forEach((i,k)=>{ const x=KS.X(k),w=K.wires[i],nm=kName(K,i);
    ch+=`<g class="slot" data-i="${i}" tabindex="0" role="button" aria-label="Pin ${i+1}, ${w===2?'punched down':w?'wire laid in':'empty'}"><rect x="${x-28}" y="176" width="56" height="124" fill="#0000"/>${kChan(x,0)}${w===0?`<path class="ring" d="M${[kp(x-15,-3,72),kp(x+15,-3,72),kp(x+15,37,72),kp(x-15,37,72)].map(p=>p.join(' ')).join('L')}z" fill="none" stroke="#ffb56b" stroke-width="3" stroke-linejoin="round"/>`:''}</g>`;
    lab+=`<text x="${x}" y="249" font-size="12.500" font-weight="700" text-anchor="middle" fill="#1f2a30">${i+1}</text>`+['A','B'].map((r,j)=>{const n=COD[r][i],y=253+j*19;return `<rect x="${x-17}" y="${y}" width="34" height="15" fill="${colOf(n)}"/>${isW(n)?`<path d="M${x-17} ${y}h34l-34 15z" fill="#fff"/>`:''}<rect x="${x-17}" y="${y}" width="34" height="15" fill="none" stroke="#0003"/>`;}).join('');
    if(w===0){ const [hx,hy]=kHand(K,i),d=kLoose(i,hx,hy),held=K.hold===i; top+=`<g class="wl" data-i="${i}" pointer-events="none"><path class="wp" d="${d}" stroke="#0005" stroke-width="12"/>${kWire(K,i,d,'wp')}</g>`; hand+=`<g class="w" data-i="${i}" tabindex="0" role="button" aria-label="${nm} wire, loose${held?', in your hand':''}"><circle class="wh" cx="${hx}" cy="${hy}" r="${held?22:19}" fill="${held?'#ffb56b55':'#ffffff2e'}" stroke="#ffb56b" stroke-width="${held?5:3}"/><circle class="wh" cx="${hx}" cy="${hy}" r="5" fill="#d98a3a"/></g>`; }
    else { const d=kLaid(i,x,w),e=kp(x,-1,78); wr+=`<g class="sw" data-i="${i}" pointer-events="none">${w===1?`<path d="${d}" stroke="#0005" stroke-width="10" transform="translate(2 4)"/>`:''}${kWire(K,i,d)}${w===2?[11,23].map(q=>`<path d="M${kp(x-9,q,82).join(' ')}L${kp(x+9,q,82).join(' ')}" stroke="#e6c778" stroke-width="4"/>`).join('')+`<circle cx="${e[0]}" cy="${e[1]}" r="2.400" fill="#d98a3a"/>`:''}</g>`; } });
  const posts=d0=>KPOST.map(([a,b])=>kBox(a,b,d0,d0+34,72,88,KC)).join('');
  return `<svg class="plate back key" viewBox="0 0 460 330" role="group" aria-label="Keystone jack from above, side ${K.side+1} of 2, ${K.wires.filter(w=>w<2).length} wires not punched down"><defs><linearGradient id="kb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf5"/><stop offset="1" stop-color="#e2ded1"/></linearGradient></defs><rect width="460" height="330" rx="10" fill="#39424a"/><rect x="8" y="8" width="444" height="314" rx="8" fill="#434e57"/>
<g id="kall"><path d="M${[kp(30,-6,0),kp(400,-6,0),kp(404,104,0),kp(34,104,0)].map(p=>p.join(' ')).join('L')}z" fill="#0004" transform="translate(7 7)"/>
${kBox(40,118,0,96,0,64,['#efece2','#fbfaf5','#d9d5c8'])}<rect x="40" y="236" width="13" height="64" fill="#cfcabc"/>${kBox(62,100,32,64,64,71,['#e6e2d6','#d6d2c4','#bdb7a6'])}
${kBox(118,392,0,96,0,72,['#d9d5c7','url(#kb)','#c4bfaf'])}${fch}${posts(62)}<g fill="none" stroke-linecap="round">${far}</g>
${ch}${posts(0)}<path d="M118 228h274" stroke="#fff" stroke-width="1.500" opacity=".7"/>
<rect x="126" y="236" width="258" height="58" rx="3" fill="#fff" stroke="#bdb7a6"/><text x="139" y="265" font-size="15" font-weight="700" text-anchor="middle" fill="#1f2a30">A</text><text x="139" y="284" font-size="15" font-weight="700" text-anchor="middle" fill="#1f2a30">B</text>${lab}
<g fill="none" stroke-linecap="round">${wr}</g><g id="koff" fill="none" stroke-linecap="round" pointer-events="none"></g></g>
<text x="230" y="320" font-size="13" text-anchor="middle" fill="#c9d3d8">Side ${K.side+1} of 2: pins ${P.map(i=>i+1).join(', ')}</text>
<g fill="none" stroke-linecap="round">${top}</g>${hand}<path d="M496 -40L360 66" stroke="#2f6fd0" stroke-width="42" stroke-linecap="round"/><path d="M486 -52L352 52" stroke="#5b93e6" stroke-width="6" stroke-linecap="round"/>
<g id="ptool" transform="translate(410 120)" visibility="hidden"><g class="hit"><rect x="-13" y="-112" width="26" height="70" rx="9" fill="#22282b"/><rect x="-13" y="-100" width="26" height="10" fill="#f0b429"/><rect x="-13" y="-62" width="26" height="10" fill="#f0b429"/><rect x="-8" y="-42" width="16" height="13" fill="#8b979b"/><path d="M-6-29H6V-4H2v-9h-4V0h-4z" fill="#eef2f3" stroke="#4d5a5f"/></g></g></svg>`; }
/* api: {live, redraw, say, hold, lay, punch, side} */
function keyInput(K,api){ const v=document.querySelector('svg.key'); if(!v) return; const tool=v.querySelector('#ptool'),P=KS.side[K.side]; let drag=null,moved=false;
  const pt=e=>{const m=v.getScreenCTM();return [(e.clientX-m.e)/m.a,(e.clientY-m.f)/m.d];}, slotAt=([x,y])=>{ if(y<174||y>304) return -1; const k=Math.round((x-170)/56); return k>=0&&k<4&&Math.abs(x-KS.X(k))<28?P[k]:-1; };
  const put=(i,x,y)=>{v.querySelectorAll(`.wl[data-i="${i}"] .wp`).forEach(p=>p.setAttribute('d',kLoose(i,x,y)));v.querySelectorAll(`.w[data-i="${i}"] .wh`).forEach(c=>{c.setAttribute('cx',x);c.setAttribute('cy',y);});};
  const slot=i=>{ if(K.hold!=null&&K.wires[K.hold]===0) return api.lay(K.hold,i); if(K.wires[i]===0) return api.say(`Pin ${i+1} is empty. Drag the ${kName(K,i)} wire into it first.`); if(!K.tool){ if(K.wires[i]===1) api.say('You need the right tool to seat this wire. Open your toolbox.'); return; } keyPunch(K,api,i); };
  v.onpointermove=e=>{ const p=pt(e); if(drag){ moved=moved||Math.hypot(p[0]-drag.p[0],p[1]-drag.p[1])>6; put(drag.i,p[0],p[1]); return; } if(U.punching) return; const show=K.tool&&p[1]>150&&!e.target.closest?.('.w'); v.classList.toggle('tool',!!show); tool.setAttribute('visibility',show?'visible':'hidden'); if(show) tool.setAttribute('transform',`translate(${p[0]} ${p[1]})`); };
  v.onpointerdown=e=>{ const g=e.target.closest('.w'),p=pt(e); e.preventDefault(); if(U.punching||U.kturn) return;
    if(g){ drag={i:+g.dataset.i,p};moved=false;try{v.setPointerCapture(e.pointerId);}catch{} tool.setAttribute('visibility','hidden');v.classList.remove('tool');return; }
    const i=slotAt(p); if(i>=0) slot(i); };
  v.onpointerup=e=>{ if(!drag) return; const p=pt(e),i=drag.i; drag=null; if(!moved) return api.hold(i); const sl=slotAt(p); if(sl>=0) api.lay(i,sl); else api.redraw(); };
  v.onpointercancel=()=>{drag=null;api.redraw();};
  v.onkeydown=e=>{ if(e.key!=='Enter'&&e.key!==' ') return; const w=e.target.closest('.w'),s=e.target.closest('.slot'); if(!w&&!s) return; e.preventDefault(); if(U.punching||U.kturn) return; if(w) api.hold(+w.dataset.i); else slot(+s.dataset.i); }; }
/* the tool comes down, the wire pops between the blades, and the trimmed end falls away */
function keyPunch(K,api,i){ const v=document.querySelector('svg.key'),k=KS.side[K.side].indexOf(i); if(!v||k<0||U.punching) return; const tool=v.querySelector('#ptool'),x=KS.X(k),was=K.wires[i];
  tool.setAttribute('visibility','visible'); tool.setAttribute('transform',`translate(${x+4} 190)`); U.punching=true; const h=tool.querySelector('.hit'); h.style.transition='transform .09s';h.style.transform='translateY(24px)'; G.sound('punch');
  setTimeout(()=>{ U.punching=false; if(!api.live()) return; api.punch(i); const n=document.querySelector('svg.key'); if(!n||!api.live()) return; const t=n.querySelector('#ptool'); t.setAttribute('transform',`translate(${x+4} 172)`); if(K.tool) t.setAttribute('visibility','visible');
    if(was===1&&K.wires[i]===2&&!kCalm()){ const nm=kName(K,i),e=kp(x,-1,88),d=`M${e[0]} ${e[1]+3}q-2 12-6 30`; n.querySelector('#koff').innerHTML=`<g class="kcut"><path d="${d}" stroke="${colOf(nm)}" stroke-width="8"/>${isW(nm)?`<path d="${d}" stroke="#fff" stroke-width="8" stroke-dasharray="8 11"/>`:''}</g>`; const c=n.querySelector('.kcut');
      c.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:'translate(-12px,52px) rotate(-70deg)',opacity:1,offset:.75},{transform:'translate(-18px,70px) rotate(-95deg)',opacity:0}],{duration:620,easing:'ease-in'}).onfinish=()=>c.remove();
      n.querySelector(`.sw[data-i="${i}"]`)?.animate([{transform:'translateY(-7px)'},{transform:'translateY(0)'}],{duration:140,easing:'ease-out'}); }
    if(KS.side[K.side].every(p=>K.wires[p]===2)&&K.wires.some(w=>w<2)) setTimeout(()=>{ if(api.live()&&KS.side[K.side].every(p=>K.wires[p]===2)) kTurn(K,api); },560); },130); }
/* turn the jack around to its other four slots */
function kTurn(K,api){ if(U.kturn||U.punching||!K) return; const go=()=>{ U.kturn=false; if(!api.live()) return; K.side^=1; K.hold=null; api.side(K.side); api.redraw(); document.querySelector('svg.key #kall')?.animate?.([{transform:'scaleX(.03)'},{transform:'scaleX(1)'}],{duration:180,easing:'ease-out'}); }, el=document.querySelector('svg.key #kall'); G.sound('step');
  if(!el||kCalm()) return go(); U.kturn=true; el.animate([{transform:'scaleX(1)'},{transform:'scaleX(.03)'}],{duration:180,easing:'ease-in',fill:'forwards'}); setTimeout(go,185); }

/* ----- at a wall jack ----- */
const kOther=()=>{ const P=KS.side[U.kside||0]; return P.every(i=>S.wires[i]===2)&&S.wires.some(w=>w<2); };
function punchTip(){ const w=S.wires,P=KS.side[U.kside||0],here=P.filter(i=>w[i]===0).length;
  if(here) return `${here===1?'One wire has':'Two wires have'} come out. Drag ${here===1?'it':'each one'} into its slot. This jack follows the ${S.code} row on the label.`;
  if(P.some(i=>w[i]===1)) return S.tool==='punch'?'Click each new wire with the tool to punch it into its slot.':'The wires are in place but not held. Get the right tool out of your toolbox.';
  if(kOther()) return 'These four are tight. Turn the jack around to see the other side.';
  return S.fault==='B'?`All eight wires are tight. Close the faceplate and plug the ${tk().cord} back in.`:'All eight wires are seated. Nothing is loose here.'; }
function backSVG(){ U.K={code:S.code,wires:S.wires,side:U.kside||0,tool:S.tool==='punch',hold:U.hold}; return keySVG(U.K); }
const FAPI={ live:()=>!!U.jackOpen&&U.ov==='card'&&S.plateOpen, redraw:()=>{ if(FAPI.live()) G.jackView(); }, side:s=>{U.kside=s;U.msg='';}, say:m=>{U.msg=m;G.jackView();},
  hold:i=>{U.hold=i;U.msg=`Holding the ${wname(i)} wire. Now pick its slot.`;G.jackView();}, lay:(i,sl)=>layWire(i,sl),
  punch:i=>{ const r=punchSlot(i); U.msg=r==='again'?'That wire was already tight.':r==='seated'?'Seated and trimmed. One more to go.':''; if(r==='seated'&&!S.wires.includes(1))U.msg=''; if(r==='done')G.toast('Snap. Both wires are punched down tight','good'); G.jackView(); } };
function punchInput(){ keyInput(U.K,FAPI); }
/* the faceplate: zoom in, screws out, plate off, and the jack comes out of it. Closing plays it backwards */
function kScene(){ const scr=y=>`<g class="ksc"><circle cx="230" cy="${y}" r="7" fill="#d9d4c7" stroke="#8e897c"/><path d="M224.500 ${y-2}l11 4" stroke="#8e897c" stroke-width="2.200"/></g>`;
  return `<svg class="plate kscene" viewBox="0 0 460 330" role="img" aria-label="The faceplate and its jack"><defs><linearGradient id="wl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eee6d6"/><stop offset="1" stop-color="#d3c8b3"/></linearGradient><linearGradient id="pl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffefa"/><stop offset="1" stop-color="#e6e2d7"/></linearGradient></defs><rect width="460" height="330" fill="url(#wl)"/><rect y="306" width="460" height="24" fill="#b4a98f"/><rect y="303" width="460" height="4" fill="#fff7"/>
<g id="kz"><rect x="174" y="60" width="112" height="182" rx="5" fill="#8d8575"/><rect x="180" y="66" width="100" height="170" rx="3" fill="#2a221a"/><circle cx="230" cy="44" r="4" fill="#3a3027"/><circle cx="230" cy="258" r="4" fill="#3a3027"/><path d="M230 66V124" stroke="#2f6fd0" stroke-width="15"/><path d="M226 66V120" stroke="#5b93e6" stroke-width="3"/>
<g id="kmini"><rect x="206" y="112" width="48" height="62" rx="4" fill="#fbfaf5" stroke="#bdb7a6"/><rect x="210" y="116" width="40" height="15" fill="#d6d2c4"/>${['#e06a12','#2c8a3a','#2f6fd0','#7a4a22'].map((c,i)=>`<rect x="${213+i*9.500}" y="116" width="5.500" height="15" fill="${c}"/>`).join('')}<rect x="211" y="138" width="38" height="16" fill="#fff" stroke="#bdb7a6"/>${['#2c8a3a','#e06a12','#2f6fd0','#7a4a22'].map((c,i)=>`<rect x="${214+i*8.500}" y="141" width="6" height="4" fill="${c}"/><rect x="${214+i*8.500}" y="147" width="6" height="4" fill="${['#e06a12','#2c8a3a','#2f6fd0','#7a4a22'][i]}"/>`).join('')}</g>
<g id="kpl"><rect x="146" y="26" width="178" height="254" rx="13" fill="#0003" transform="translate(6 8)"/><rect x="141" y="24" width="178" height="254" rx="13" fill="url(#pl)"/><rect x="141.800" y="24.800" width="176.400" height="252.400" rx="12.500" fill="none" stroke="#fff" stroke-width="1.600"/><rect x="182" y="60" width="96" height="29" rx="4" fill="#fff" stroke="#cfc8b8"/><text x="230" y="81" font-size="21" font-weight="700" text-anchor="middle" fill="#1f2a30">${jk(TJ)}</text><rect x="196" y="107" width="68" height="64" rx="6" fill="#c9c4b7"/><path d="M205 114h50v36h-10v11h-30v-11h-10z" fill="#101416"/>${[...Array(8)].map((_,i)=>`<rect x="${210.500+i*5}" y="115" width="2.600" height="13" fill="#d6a840"/>`).join('')}${scr(44)}${scr(258)}</g></g></svg>`; }
function kPlay(open){ U.kside=0; U.hold=null; if(kCalm()) return G.jackView();
  U.kanim=true; G.jackView(); U.kanim=false; const tok=U.kv,v=document.querySelector('svg.kscene'),T=2300,o={duration:T,fill:'both',direction:open?'normal':'reverse'},q=s=>v.querySelector(s), R='rotate(-900deg)';
  q('#kz').animate([{transform:'scale(1)'},{transform:'scale(1.32)',offset:.2},{transform:'scale(1.32)'}],o);
  v.querySelectorAll('.ksc').forEach((e,n)=>{ const a=.2+n*.06; e.animate([{transform:'rotate(0deg) scale(1)',opacity:1},{transform:'rotate(0deg) scale(1)',opacity:1,offset:a},{transform:R+' scale(1.9)',opacity:1,offset:a+.2},{transform:R+' scale(2.2)',opacity:0,offset:a+.24},{transform:R+' scale(2.2)',opacity:0}],o); });
  q('#kpl').animate([{transform:'translate(0px,0px) rotate(0deg)',opacity:1},{transform:'translate(0px,0px) rotate(0deg)',opacity:1,offset:.52},{transform:'translate(-150px,44px) rotate(-15deg)',opacity:1,offset:.7},{transform:'translate(-215px,70px) rotate(-21deg)',opacity:0,offset:.8},{transform:'translate(-215px,70px) rotate(-21deg)',opacity:0}],o);
  const a=q('#kmini').animate([{transform:'translate(0px,0px) scale(1)'},{transform:'translate(0px,0px) scale(1)',offset:.72},{transform:'translate(0px,10px) scale(2.5)'}],o);
  for(const [t,n] of [[480,'key'],[640,'key'],[780,'key'],[1250,'door'],[1750,'click']]) setTimeout(()=>{ if(U.kv===tok&&U.jackOpen) G.sound(n); },open?t:T-t);
  a.onfinish=()=>{ if(U.kv!==tok||!U.jackOpen||U.ov!=='card') return; G.jackView(); document.querySelector('.jackgrid svg.plate')?.animate([{opacity:.1},{opacity:1}],{duration:260}); }; }

/* ----- at the bench: all eight wires, four to a side ----- */
const BAPI={ live:()=>!!BN&&U.ov==='bench', redraw:()=>{ if(BAPI.live()) G.bdraw(); }, side:()=>{BN.msg='';}, say:m=>{BN.msg=m;G.bdraw();},
  hold:i=>{BN.hold=i;BN.msg='';BN.run=true;G.sound('key');G.bdraw();},
  lay(i,sl){ const b=BN; b.run=true; b.msg=''; if(sl===i){ b.wires[i]=1; b.hold=null; G.sound('click'); } else if(b.wires[sl]){ b.msg=`Pin ${sl+1} already has its wire.`; G.sound('bad'); } else { b.err++; if(b.timed)b.t+=3; b.msg=`The ${COD[b.c][i]} wire does not go on pin ${sl+1}.${b.timed?' 3 seconds added.':''}`; G.sound('bad'); } G.bdraw(); },
  punch(i){ const b=BN; b.run=true; b.msg=''; if(b.wires[i]===1) b.wires[i]=2; if(b.wires.some(x=>x<2)) return G.bdraw();
    b.run=false; G.sound('ok'); const L=store.get('learn',{}),was=L.A&&L.B; let t='';
    if(b.timed){ const k='punch.'+b.c,old=store.get(k,0),m=medal(b.t); if(!old||b.t<old) store.set(k,b.t); t=`<div class="big">${b.t.toFixed(1)} s</div><p><b>${m?m+' medal.':`No medal yet. Bronze is under ${MEDAL[2][0]} seconds.`}</b> ${!old?'First time on the board.':b.t<old?`New best, ${(old-b.t).toFixed(1)} s faster.`:`Your best is ${old.toFixed(1)} s.`}</p>`; }
    else { L[b.c]=1; store.set('learn',L); t=`<p>${b.err?`Done, with ${b.err} wrong ${b.err===1?'try':'tries'}.`:'Done without a single wrong slot.'}</p>${!was&&L.A&&L.B?'<p class="said">Achievement: both color codes. The speed tests are open.</p>':''}`; }
    G.open(`<div class="head"><h2>T568${b.c} jack finished</h2></div>${strip(b.c)}${t}<div class="row"><button class="go" data-a="bgo" data-c="${b.c}" ${b.timed?'data-t="1"':''}>Go again</button><button data-a="bench">Back to the bench</button></div>`); BN=null; } };
Object.assign(G,{
  bstart(c,timed){ BN={c,code:c,timed,order:[0,1,2,3,4,5,6,7].sort(()=>Math.random()-.5),wires:Array(8).fill(0),side:0,tool:true,hold:null,t:0,run:false,err:0,msg:''}; G.bdraw(); },
  bdraw(){ const b=BN,P=KS.side[b.side]; if(b.hold==null||b.wires[b.hold]!==0||!P.includes(b.hold)){ const n=b.order.find(i=>P.includes(i)&&b.wires[i]===0); b.hold=n===undefined?null:n; }
    const tip=b.msg||(P.some(i=>b.wires[i]===0)?`Drag each wire into its slot, or press its pin number. Follow the ${b.c} row on the label.`:P.some(i=>b.wires[i]===1)?'Now punch each wire down. Click its slot, or press its pin number.':'This side is done. Turning the jack around.');
    G.open(`<div class="head"><h2>T568${b.c}${b.timed?' speed test':''}</h2><div class="row">${b.timed?`<b class="btime" id="btime">${b.t.toFixed(1)}</b>`:''}<button data-a="bench">Stop</button></div></div><p class="tip2" aria-live="polite">${esc(tip)}</p><div class="kbench">${keySVG(b)}</div><div class="row"><button data-a="kturn">Turn the jack around</button></div>`,'wide'); U.ov='bench'; keyInput(b,BAPI); },
  /* a number key: lay the wire in your hand on that pin, or punch the wire lying there */
  bslot(i){ const b=BN; if(!b||U.punching||U.kturn) return; if(!KS.side[b.side].includes(i)){ b.msg=`Pin ${i+1} is on the other side of the jack.`; return G.bdraw(); }
    if(b.wires[i]===0){ if(b.hold!=null) BAPI.lay(b.hold,i); } else if(b.wires[i]===1) keyPunch(b,BAPI,i); else { b.msg=`Pin ${i+1} is already punched down.`; G.bdraw(); } }
});
MORE.kturn=()=>BN&&U.ov==='bench'?kTurn(BN,BAPI):FAPI.live()&&kTurn(U.K,FAPI);
