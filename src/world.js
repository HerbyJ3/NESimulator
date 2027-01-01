/* ===== 3D world: art, areas, camera, walking. All shapes are built here in code. ===== */
const W={areas:{},cur:null,view:'walk',sel:null,t:0,keys:{},path:null,goal:null,near:null,player:null,pan:0,mx:0,my:0};
const mats={};
function mat(c,r=.8,m=0,o){ const k=c+'|'+r+'|'+m; if(o) return new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}); return mats[k]||(mats[k]=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m})); }
function add(p,geo,m,x=0,y=0,z=0,o={}){ const e=new THREE.Mesh(geo,typeof m==='string'?mat(m):m); e.position.set(x,y,z); if(o.ry)e.rotation.y=o.ry; if(o.rx)e.rotation.x=o.rx; if(o.rz)e.rotation.z=o.rz; e.castShadow=o.cast!==false; e.receiveShadow=o.recv!==false; p.add(e); return e; }
const box=(p,w,h,d,m,x,y,z,o)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z,o);
const cyl=(p,r1,r2,h,m,x,y,z,o={})=>add(p,new THREE.CylinderGeometry(r1,r2,h,o.seg||20),m,x,y,z,o);
const ball=(p,r,m,x,y,z,o={})=>add(p,new THREE.SphereGeometry(r,o.seg||18,12),m,x,y,z,o);
function rgeo(w,h,d,r=.05,b=.012){ // rounded slab, centred
  const s=new THREE.Shape(),x=-w/2+b,y=-h/2+b,W2=w-2*b,H=h-2*b; r=Math.min(r,W2/2,H/2);
  s.moveTo(x+r,y);s.lineTo(x+W2-r,y);s.quadraticCurveTo(x+W2,y,x+W2,y+r);s.lineTo(x+W2,y+H-r);s.quadraticCurveTo(x+W2,y+H,x+W2-r,y+H);s.lineTo(x+r,y+H);s.quadraticCurveTo(x,y+H,x,y+H-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:5}); g.translate(0,0,-(d-2*b)/2); return g; }
const rbox=(p,w,h,d,m,x,y,z,o={})=>add(p,rgeo(w,h,d,o.r,o.b),m,x,y,z,o);
function tex(w,h,draw,rep){ const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t; }
function sign(p,w,h,x,y,z,bg,fg,lines,o={}){ const S2=o.res||300; const t=tex(w*S2,h*S2,(g,W2,H)=>{g.fillStyle=bg;g.fillRect(0,0,W2,H);g.fillStyle=fg;g.textBaseline='middle';g.textAlign=o.align||'center';
    const n=lines.length;lines.forEach((l,i)=>{let s=(l[1]||.5)*H;g.font=`700 ${s}px "Barlow SC",Arial,sans-serif`;const mw=W2*.9,tw=g.measureText(l[0]).width;if(tw>mw){s*=mw/tw;g.font=`700 ${s}px "Barlow SC",Arial,sans-serif`;}g.fillText(l[0],o.align==='left'?W2*.06:W2/2,H*(l[2]||(i+1)/(n+1)));});});
  const m=new THREE.MeshStandardMaterial({map:t,roughness:.6,...(o.glow?{emissive:0xffffff,emissiveMap:t,emissiveIntensity:o.glow}:{})});
  return add(p,new THREE.PlaneGeometry(w,h),m,x,y,z,{cast:false,rx:o.rx,ry:o.ry}); }
const noise=(g,w,h,cols,n,s)=>{for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.globalAlpha=.1+Math.random()*.25;g.fillRect(Math.random()*w,Math.random()*h,s*Math.random()+1,s*Math.random()+1);}g.globalAlpha=1;};

let R,CAM,ENV,RAY=new THREE.Raycaster();
function initGL(canvas){
  R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.86;
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
  CAM=new THREE.PerspectiveCamera(30,1,.05,220);
  const es=new THREE.Scene(), t=tex(64,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#7fb0dd');q.addColorStop(.42,'#e6eef2');q.addColorStop(.52,'#f3dcb8');q.addColorStop(.56,'#7c7a62');q.addColorStop(1,'#3b3d33');g.fillStyle=q;g.fillRect(0,0,w,h);});
  es.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({map:t,color:0x707070,side:THREE.BackSide})));
  for(const [x,y,z] of [[8,8,6],[-9,6,2],[0,9,-7]]){const l=new THREE.Mesh(new THREE.BoxGeometry(5,.4,3),new THREE.MeshBasicMaterial({color:new THREE.Color(4,4,3.7)}));l.position.set(x,y,z);l.lookAt(0,0,0);es.add(l);}
  const pm=new THREE.PMREMGenerator(R);ENV=pm.fromScene(es,.03).texture;pm.dispose(); fxInit();
}
function area(name,o){ const sc=new THREE.Scene(); sc.environment=o.indoor&&ENV_IN||ENV; if(o.envI) sc.environmentIntensity=o.envI; sc.background=new THREE.Color(o.bg); if(o.fog) sc.fog=new THREE.Fog(o.bg,o.fog[0],o.fog[1]);
  const hemi=new THREE.HemisphereLight(o.sky||0xcfe4ff,o.gnd||0x6b6a55,(o.hemi||.35)*Math.PI); sc.add(hemi);
  const sun=new THREE.DirectionalLight(o.sunc||0xffe2b8,(o.sun||2.6)*Math.PI); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0004; sun.shadow.normalBias=.03; sun.shadow.radius=o.soft||4;
  const b=o.shadow; Object.assign(sun.shadow.camera,{left:-b,right:b,top:b,bottom:-b,near:1,far:90}); sc.add(sun,sun.target);
  const A={name,sc,sun,sunDir:new THREE.Vector3(...o.dir),blocks:[],things:[],npcs:[],tick:[],...o.cfg}; W.areas[name]=A; return A; }
const block=(A,x,z,w,d)=>A.blocks.push([x-w/2,z-d/2,x+w/2,z+d/2]);
/* something the player can use: stand point sx,sz; pin at; hit box size */
function thing(A,o){ const h=new THREE.Mesh(new THREE.BoxGeometry(...o.hit),new THREE.MeshBasicMaterial({visible:false})); h.position.set(...o.at); h.userData.thing=o; A.sc.add(h); o.hitMesh=h; A.things.push(o); return o; }

function person(o={}){ const g=new THREE.Group(), skin=mat(o.skin||'#8a5a3c',.7), top=mat(o.top||'#2f5d8a',.85), leg=mat(o.leg||'#2b3440',.9), shoe=mat('#1b1d20',.6), hair=mat(o.hair||'#1d1713',.95);
  // legs bend at the knee and arms at the elbow: l1/l2 are the hips, k1/k2 the knees, a1/a2 the shoulders, e1/e2 the elbows
  const parts={}; const limb=(x,k)=>{ const hip=new THREE.Group();hip.position.set(x,.86,0);add(hip,new THREE.CapsuleGeometry(.088,.26,4,10),leg,0,-.164,0);
    const knee=new THREE.Group();knee.position.set(0,-.37,0);add(knee,new THREE.CapsuleGeometry(.076,.26,4,10),leg,0,-.16,0);rbox(knee,.18,.09,.27,shoe,0,-.373,.045,{r:.03});hip.add(knee);g.add(hip);parts[k]=knee;return hip; };
  parts.l1=limb(-.1,'k1');parts.l2=limb(.1,'k2');
  const body=new THREE.Group();g.add(body);
  add(body,new THREE.CapsuleGeometry(.19,.32,6,14),top,0,1.14,0).scale.set(1.08,1,.78);
  if(o.vest){ const v=mat('#f0661c',.75);add(body,new THREE.CylinderGeometry(.215,.225,.44,18),v,0,1.15,0).scale.set(1.04,1,.8);for(const y of[1.06,1.22])add(body,new THREE.CylinderGeometry(.226,.228,.045,18),mat('#e9efe0',.35,.2),0,y,0).scale.set(1.04,1,.81);
    rbox(body,.3,.26,.15,mat('#2c3036',.8),0,1.17,-.24,{r:.05});rbox(body,.09,.13,.02,mat('#f4f4ef',.5),.1,1.12,.19,{r:.01,b:.004}); }
  add(body,new THREE.CylinderGeometry(.06,.07,.1,12),skin,0,1.45,0);
  const head=new THREE.Group();head.position.y=1.6;g.add(head);ball(head,.135,skin,0,0,0).scale.set(.95,1.1,1);
  const hr=add(head,new THREE.SphereGeometry(o.vest?.139:.148,18,12,0,6.29,0,o.longHair?1.95:1.6),hair,0,.02,-.015);hr.scale.set(1,1.08,1.02); if(o.longHair) hr.rotation.x=-.5;
  if(o.vest){ add(head,new THREE.SphereGeometry(.155,20,10,0,6.29,0,1.5),mat('#26313d',.7),0,.035,0); rbox(head,.2,.02,.14,mat('#26313d',.7),0,.05,.17,{r:.05,b:.005}); }
  const arm=(x,k)=>{const p=new THREE.Group();p.position.set(x,1.36,0);add(p,new THREE.CapsuleGeometry(.058,.2,4,8),top,0,-.12,0);const e=new THREE.Group();e.position.set(0,-.25,0);add(e,new THREE.CapsuleGeometry(.047,.2,4,8),skin,0,-.11,.02);p.add(e);g.add(p);parts[k]=e;return p;};
  parts.a1=arm(-.255,'e1');parts.a2=arm(.255,'e2');parts.a1.rotation.z=-.1;parts.a2.rotation.z=.1;
  g.userData={parts,phase:0,head,body};
  if(o.sit){parts.l1.rotation.x=parts.l2.rotation.x=-1.5;parts.k1.rotation.x=parts.k2.rotation.x=1.45;parts.a1.rotation.x=parts.a2.rotation.x=-.55;parts.e1.rotation.x=parts.e2.rotation.x=-.75;g.position.y=-.34;}
  return g; }
/* walk cycle. The step is driven by the distance actually covered, so feet plant instead of sliding; knees lift on the swing,
   the body bobs and turns a little, elbows bend, and above a brisk walk it opens into a run. amt 0..1 blends in and out of standing. */
function stride(g,amt,dt){ const u=g.userData,p=u.parts,q=g.position, d=u.px===undefined?0:Math.min(.5,Math.hypot(q.x-u.px,q.z-u.pz)); u.px=q.x;u.pz=q.z;
  u.sp=(u.sp||0)+((dt>0?Math.min(6,d/dt):0)-(u.sp||0))*Math.min(1,dt*8);
  const run=Math.min(1,Math.max(0,(u.sp-1.8)/1.6)), sw=.44+.3*run, A=sw*amt, step=1.48*Math.sin(sw)*(1+.8*run);
  if(d>1e-4) u.phase+=Math.PI*d/step; const f=u.phase, s=Math.sin(f), c=Math.cos(f), bend=.95+.75*run;
  p.l1.rotation.x=A*s-.06*amt; p.l2.rotation.x=-A*s-.06*amt;
  p.k1.rotation.x=amt*(.1+bend*Math.pow(Math.max(0,-c),1.15)); p.k2.rotation.x=amt*(.1+bend*Math.pow(Math.max(0,c),1.15));
  p.a1.rotation.x=-A*.72*s; p.a2.rotation.x=A*.72*s; p.e1.rotation.x=-amt*(.22+.95*run+.28*Math.max(0,s)); p.e2.rotation.x=-amt*(.22+.95*run+.28*Math.max(0,-s));
  const bob=amt*(.02+.035*run)*Math.cos(2*f); p.l1.position.y=p.l2.position.y=.86+bob; p.a1.position.y=p.a2.position.y=1.36+bob; u.head.position.y=1.6+bob;
  /* the torso leans and sways about the hips, not the feet, and the shoulders and head go with it, so nothing slides off the legs */
  const H=.86, rx=amt*(.03+.13*run), rz=amt*.025*s, fx=Math.sin(rx), fz=Math.sin(rz);
  if(u.body){ u.body.rotation.set(rx,amt*.1*s,rz); u.body.position.set(H*fz,bob+H*(1-Math.cos(rx)),-H*fx); }
  p.a1.position.z=p.a2.position.z=.5*fx; u.head.position.z=.74*fx; u.head.position.x=-.74*fz; u.head.rotation.x=amt*.08*run; }

const LEAF={}, leafMat=c=>LEAF[c]||(LEAF[c]=new THREE.MeshStandardMaterial({color:c,roughness:.88,vertexColors:true}));
function tree(p,x,z,s=1,c='#5f8a3d'){ const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);cyl(g,.12,.2,1.8,mat('#6b4e36',.95),0,.9,0,{seg:9});cyl(g,.2,.3,.22,mat('#5e4430',.95),0,.11,0,{seg:9}); (W.trees=W.trees||[]).push(g);
  const cs=[c,new THREE.Color(c).offsetHSL(.015,.03,.045).getHexString(),new THREE.Color(c).offsetHSL(-.01,0,-.04).getHexString()].map((q,i)=>leafMat(i?'#'+q:q));
  [[0,2.6,0,1.15],[.65,2.25,.35,.75],[-.7,2.3,.2,.8],[.1,2.3,-.7,.8],[.15,3.35,.05,.75],[-.35,2.1,.65,.6],[.55,2.9,-.35,.55],[-.5,3,-.3,.6],[.2,1.95,.75,.5]].forEach((b,i)=>{const m=add(g,new THREE.SphereGeometry(b[3],22,16),cs[i%3],b[0],b[1],b[2]);const q=m.geometry.attributes.position,v=new THREE.Vector3();for(let k=0;k<q.count;k++){v.fromBufferAttribute(q,k);const n=1+.075*Math.sin(v.x*8/b[3]+v.y*6/b[3]+i)*Math.cos(v.z*7/b[3]);q.setXYZ(k,v.x*n,v.y*n,v.z*n);}m.geometry.computeVertexNormals();
    { const col=new Float32Array(q.count*3); for(let k=0;k<q.count;k++){ const y=q.getY(k)/b[3], sh=Math.min(1.12,Math.max(.5,.8+.34*y+.06*Math.sin(q.getX(k)*9+i))); col[k*3]=sh*1.02;col[k*3+1]=sh;col[k*3+2]=sh*.92; } m.geometry.setAttribute('color',new THREE.BufferAttribute(col,3)); } });
  g.rotation.y=x*3;p.add(g);return g; }
const shrub=(p,x,z,s=.5,c='#54793a')=>{const m=add(p,new THREE.SphereGeometry(s,14,10),mat(c,.95),x,s*.55,z);m.scale.y=.8;};
function car(p,x,z,ry,c){ const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry; const paint=mat(c,.28,.35),gl=mat('#1b2630',.08,.5),blk=mat('#17191b',.8);
  rbox(g,4.2,.62,1.75,paint,0,.62,0,{r:.2,b:.07}); const cab=rbox(g,2.3,.58,1.5,gl,-.15,1.14,0,{r:.25,b:.08}); rbox(g,1.75,.08,1.38,paint,-.15,1.42,0,{r:.03,b:.03});
  for(const a of[-1.3,1.3])for(const b of[-.8,.8]){cyl(g,.33,.33,.22,blk,a,.33,b,{rx:Math.PI/2});cyl(g,.18,.18,.24,mat('#b9bec2',.35,.8),a,.33,b,{rx:Math.PI/2});}
  for(const b of[-.55,.55]){box(g,.05,.13,.34,mat('#fbf6e2',.2,.1),2.1,.68,b);box(g,.05,.13,.34,mat('#a3231b',.3),-2.1,.68,b);} p.add(g);return g; }
function scooter(p){ const g=new THREE.Group();p.add(g);const d=mat('#22282b',.5,.4),o=mat('#1fa697',.45,.2);rbox(g,.2,.06,.75,d,0,.16,-.05,{r:.02});for(const z of[-.45,.45])cyl(g,.11,.11,.06,mat('#15181a',.8),0,.11,z,{rz:Math.PI/2});cyl(g,.025,.025,1,o,0,.65,.42,{rx:-.12});cyl(g,.022,.022,.5,d,0,1.14,.36,{rz:Math.PI/2});for(const x of[-.2,.2])cyl(g,.032,.032,.12,o,x,1.14,.36,{rz:Math.PI/2});box(g,.08,.08,.06,mat('#fff7dc',.3,.1,{emissive:0xffe9a8,emissiveIntensity:.8}),0,1.03,.42);return g; }
function kart(p){ const g=new THREE.Group();p.add(g);const w=mat('#f3f2ec',.35,.1),o=mat('#f0661c',.5),d=mat('#22282b',.7);rbox(g,1.15,.26,2.3,d,0,.32,0,{r:.08});rbox(g,1.1,.42,.62,w,0,.56,.86,{r:.14,b:.06});box(g,1.0,.09,.05,o,0,.6,1.19);for(const x of[-.35,.35])ball(g,.075,mat('#fff7dc',.3,.1,{emissive:0xffe9a8,emissiveIntensity:.7}),x,.72,1.15);
  rbox(g,.95,.16,.46,d,0,.56,.02,{r:.06});rbox(g,.95,.42,.12,d,0,.84,-.26,{r:.06});rbox(g,1.15,.32,.8,o,0,.6,-.78,{r:.05});box(g,.98,.03,.66,mat('#3a4247',.8),0,.77,-.78);cyl(g,.02,.02,.45,d,.0,.86,.5,{rx:-.7});add(g,new THREE.TorusGeometry(.15,.02,8,20),d,0,1.02,.4,{rx:-.7});
  for(const x of[-.55,.55])for(const z of[-.72,.75]){cyl(g,.24,.24,.18,mat('#15181a',.8),x,.24,z,{rz:Math.PI/2});cyl(g,.12,.12,.2,mat('#b9bec2',.35,.8),x,.24,z,{rz:Math.PI/2});}
  sign(g,.8,.2,.582,.6,-.78,'#f0661c','#fff',[['Network Services',.6]],{ry:Math.PI/2});return g; }
function ladderMesh(p,h=1.9){ const g=new THREE.Group();p.add(g);const y=mat('#f0b429',.45,.2);for(const x of[-.2,.2])box(g,.05,h,.05,y,x,h/2,0);for(let k=.22;k<h;k+=.28)box(g,.4,.035,.05,mat('#c9cfd1',.35,.7),0,k,0);return g; }
function facade(p,cx,z1,w,d,h,wall,accent,doorX,name,sub){ // front face at z1, building goes back (north)
  const zc=z1-d/2; rbox(p,w,h,d,mat(wall,.9),cx,h/2,zc,{r:.02,b:.02}); box(p,w+.3,.35,d+.3,mat('#e9e4d8',.8),cx,h+.05,zc); box(p,w-.3,.06,d-.3,mat('#8f8c84',.95),cx,h+.24,zc);
  for(const s of[-1,1]){box(p,.22,.4,d+.3,mat('#ded8ca',.8),cx+s*(w/2+.04),h+.4,zc);} box(p,w+.3,.4,.22,mat('#ded8ca',.8),cx,h+.4,z1+.04);box(p,w+.3,.4,.22,mat('#ded8ca',.8),cx,h+.4,z1-d-.04);
  box(p,w+.1,.5,.1,mat('#6d675d',.95),cx,.25,z1+.04);
  const glass=mat('#2b4a5c',.06,.75), fr=mat('#efece3',.6);
  for(let x=cx-w/2+1.35;x<cx+w/2-1;x+=2.3){ for(const y of h>4.5?[1.55,3.65]:[1.75]){ if(y<2&&Math.abs(x-doorX)<1.9) continue; if(h<=4.5&&Math.abs(x-doorX)<1.9) continue;
      box(p,1.62,1.32,.12,fr,x,y,z1+.03);box(p,1.46,1.16,.08,glass,x,y,z1+.07,{cast:false});box(p,.06,1.16,.05,fr,x,y,z1+.12);box(p,1.8,.08,.26,fr,x,y-.7,z1+.12); } }
  for(let i=0;i<2;i++){const x=cx-w/4+i*w/2;rbox(p,1.7,.9,1.3,mat('#c6c9c8',.5,.4),x,h+.75,zc-.5,{r:.05});cyl(p,.42,.42,.08,mat('#3b3f42',.6),x,h+1.22,zc-.5);for(let k=0;k<5;k++)box(p,1.5,.04,.03,mat('#8b8f90',.5,.4),x,h+.5+k*.13,zc+.17);}
  // entry
  box(p,2.5,2.6,.16,mat(accent,.6),doorX,1.3,z1+.05); box(p,1.9,2.25,.1,glass,doorX,1.13,z1+.12); box(p,.06,2.25,.08,fr,doorX,1.13,z1+.17);box(p,1.9,.07,.08,fr,doorX,2.2,z1+.17);
  for(const s of[-1,1])cyl(p,.02,.02,.6,mat('#d9dcdc',.25,.9),doorX+s*.13,1.1,z1+.22);
  rbox(p,3.3,.16,1.5,mat(accent,.6),doorX,2.75,z1+.75,{r:.03}); for(const s of[-1,1])cyl(p,.05,.05,2.7,mat('#d9dcdc',.35,.8),doorX+s*1.5,1.35,z1+1.35);
  const sw=Math.min(w*.62,8); sign(p,sw,.72,h>4.5?cx:cx+1.6,h>4.5?h-.42:3.35,z1+.09,accent,'#fffaf0',[[name,.62]]);
  box(p,3,.1,1.7,mat('#cfc9ba',.95),doorX,.05,z1+.85,{cast:false});
}
function buildCampus(){
  const A=area('campus',{bg:0xdfe6e0,fog:[46,105],shadow:24,dir:[-14,19,13],cfg:{dist:35,pitch:.78,off:-3.4,bounds:[-21,-3.4,39,15.5],look:[-11,-6,31,6],title:'Marlow Creek Business Park'}}), s=A.sc;
  const gt=tex(512,512,(g,w,h)=>{g.fillStyle='#86a35a';g.fillRect(0,0,w,h);noise(g,w,h,['#6f8f48','#98b468','#7b9a50','#a3b86f'],5200,5);},[16,14]);
  A.grass=add(s,new THREE.PlaneGeometry(190,130),new THREE.MeshStandardMaterial({map:gt,roughness:1}),0,0,0,{rx:-Math.PI/2,cast:false}); A.paved=[]; A.pav=null;
  const asp=new THREE.MeshStandardMaterial({roughness:.95,map:tex(512,512,(g,w,h)=>{g.fillStyle='#5b5e60';g.fillRect(0,0,w,h);noise(g,w,h,['#4d5052','#6b6e70','#74777a'],5000,3);},[8,3])});
  const pav=new THREE.MeshStandardMaterial({roughness:.95,map:tex(256,256,(g,w,h)=>{g.fillStyle='#d6cdb9';g.fillRect(0,0,w,h);noise(g,w,h,['#c5bba5','#e2dac8'],900,4);g.strokeStyle='#b3a992';g.lineWidth=3;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);g.strokeRect(0,128,128,128);g.strokeRect(128,0,128,128);},[1,1])});
  const slab=(x,z,w,d,y,m)=>{A.paved.push([x-w/2,z-d/2,x+w/2,z+d/2]);const q=box(s,w,.12,d,m,x,y-.06,z,{cast:false});if(m===pav||m===asp){const uv=q.geometry.attributes.uv,k=m===pav?.5:.03;for(let i=8;i<12;i++)uv.setXY(i,uv.getX(i)*w*k,uv.getY(i)*d*k);}return q;};
  A.asp=asp;A.pav=pav;A.slab=slab; slab(0,11,31,8.6,.03,asp); slab(5,22,130,7,.03,asp); slab(13,17,5,5,.028,asp);
  for(let i=-24;i<30;i++) box(s,1.1,.02,.13,mat('#e9d9a0',.9),i*2.2,.035,22,{cast:false}); 
  slab(11,1.1,56,2.6,.07,pav); slab(28,-2,3.2,4.2,.07,pav); slab(33.2,3.7,7.2,3,.075,mat('#8d9293',.95)); for(const x of[31.4,34.6])for(const k of[-.95,.95])box(s,.08,.02,2.4,mat('#f0efe8',.9),x+k,.085,3.8,{cast:false}); slab(-11,-1.9,3.2,4,.07,pav); slab(9,-2.7,3.2,5.6,.07,pav); slab(2.5,4.6,3,5,.07,pav); slab(0,6.55,31,.5,.1,mat('#d9d5ca',.95));
  add(s,new THREE.CylinderGeometry(3.1,3.1,.13,40),mat('#d6cdb9',.95),-1.5,.02,1.1,{cast:false});
  // round planter
  cyl(s,1.35,1.45,.55,mat('#b9ad96',.95),-1.5,.27,1.1,{seg:36});cyl(s,1.2,1.2,.06,mat('#5a4632',1),-1.5,.55,1.1);tree(s,-1.5,1.1,.9,'#c98a2e');for(let i=0;i<9;i++){const a=i*.7;ball(s,.15,mat(['#e7b63b','#f2efe2','#d9632f'][i%3],.9),-1.5+Math.cos(a)*.95,.66,1.1+Math.sin(a)*.95,{seg:8});} block(A,-1.5,1.1,2.8,2.8);
  // parking bays and cars
  for(let i=0;i<=10;i++) if(i<4||i>5) box(s,.1,.02,4.2,mat('#f0efe8',.9),-14.5+i*2.9,.04,12.8,{cast:false});
  [[-13.05,12.9,'#a8372c'],[-7.25,12.7,'#e4e2da'],[4.35,12.8,'#38607a'],[10.15,12.9,'#54605a']].forEach(([x,z,c],i)=>{car(s,x,z,(i%2?1:-1)*Math.PI/2,c);block(A,x,z,2,4.4);});
  car(s,7.25,12.8,-Math.PI/2,'#7a8c94');block(A,7.25,12.8,2,4.4);
  // buildings
  facade(s,-11,-4,17,8.5,5.4,'#c96f4a','#26433f',-11,'Harlan & Moss Accounting'); block(A,-11,-8.2,17.3,8.6);
  facade(s,10.5,-5.4,12.5,7,4,'#d8cfbd','#355d78',9,'Operations Center'); block(A,10.5,-8.8,12.8,7);
  facade(s,31,-4.2,14,7,4,'#e3dccb','#1d7f73',28,'Network Services'); block(A,31,-7.6,14.3,7);for(const k of[-1.5,1.5])block(A,28+k,-2.85,.2,.2);for(let x=34.9;x<38;x+=.95)shrub(s,x,-3.55,.4,'#6a8a45');block(A,36.4,-3.5,3.8,.9);
  A.rides={scooter:scooter(s),kart:kart(s)};A.ladder=ladderMesh(s,2.2);A.ladder.position.set(32.2,.05,-3.95);A.ladder.rotation.x=-.1;
  for(const s2 of[-1,1]){block(A,-11+s2*1.5,-2.65,.2,.2);block(A,9+s2*1.5,-4.05,.2,.2);}
  // MDF door dressing
  rbox(s,.24,.36,.08,mat('#22272b',.4),10.75,1.3,-5.3,{r:.03});A.mdfLed=box(s,.12,.05,.03,mat('#ff3b2f',.4,0,{emissive:0xff2a1e,emissiveIntensity:2.5}),10.75,1.41,-5.25,{cast:false});
  sign(s,1.15,.62,7.15,1.75,-5.28,'#a3231b','#fff',[['MDF',.42,.32],['Level 3 badge',.3,.72]]);
  // greenery and street furniture
  for(let x=-18.7;x<-2.6;x+=.95) if(Math.abs(x+11)>2) shrub(s,x,-3.35,.42); for(let x=4.9;x<16.7;x+=.95) if(Math.abs(x-9)>2.2) shrub(s,x,-4.75,.4,'#6a8a45');
  block(A,-15.9,-3.4,6,.9);block(A,-5.9,-3.4,6.4,.9);block(A,5.5,-4.7,2.6,.9);block(A,14.2,-4.7,5.6,.9);
  [[-19.4,3.9,1.05],[-14.2,4.6,.9],[-6.5,4.4,1],[14.8,4.2,1.05],[20.5,4.2,1.1],[24.5,4.6,.95],[38.6,4.9,1.05],[22.4,-4.6,1],[7.2,4.5,.85],[1.2,-4.3,.95],[-20.8,-2,1],[18.9,-5,1.1]].forEach(([x,z,k],i)=>{tree(s,x,z,k,['#5f8a3d','#6d8f3a','#4e7d45'][i%3]);block(A,x,z,.7,.7);});
  for(let i=0;i<25;i++) tree(s,-38+i*4+Math.sin(i*5),-17-Math.abs(Math.cos(i*3))*7,1.2+.3*Math.sin(i),['#5f8a3d','#6d8f3a','#4e7d45','#7b8f3f'][i%4]);
  for(let i=0;i<8;i++) tree(s,(i<4?-26:86)+Math.sin(i*4)*2.5,-10+((i%4)*8),1.2,'#5b8440');
  for(let x=-30;x<82;x+=1.1) if(Math.abs(x-13)>3.3&&Math.abs(x-44)>3.3) shrub(s,x,17.3,.55,'#4c7136');
  for(const [x,z] of[[-8,3],[-15.5,3],[4.9,3],[12,3]]){rbox(s,1.7,.08,.5,mat('#a8743f',.8),x,.48,z,{r:.03});rbox(s,1.7,.4,.07,mat('#a8743f',.8),x,.8,z+.25,{r:.03});for(const a of[-.65,.65])box(s,.07,.48,.45,mat('#33383b',.5,.5),x+a,.24,z);block(A,x,z,1.8,.7);}
  for(const [x,z] of[[-17.5,-.7],[-4.6,-.7],[5.2,-.7],[15.8,-.7],[24.6,-.7],[37,-.7],[-10,6.4],[14.9,6.4]]){cyl(s,.05,.08,3.4,mat('#2d3338',.5,.5),x,1.7,z);cyl(s,.24,.12,.3,mat('#fdf3d4',.4,0,{emissive:0xffe3a0,emissiveIntensity:.6}),x,3.5,z);cyl(s,.3,.3,.05,mat('#2d3338',.5,.5),x,3.68,z);block(A,x,z,.3,.3);}
  // site sign
  box(s,3.4,1.15,.18,mat('#26433f',.7),-17.2,1,5.9);sign(s,3.3,1.05,-17.2,1,6,'#26433f','#f6efdd',[['Marlow Creek',.42,.34],['Business Park',.3,.72]]);for(const a of[-1.4,1.4])box(s,.14,1,.14,mat('#8f7a5a',.9),-17.2+a,.4,5.9);block(A,-17.2,5.9,3.5,.4);
  // people out for a walk
  [[{top:'#8c3b58',leg:'#3b4656',skin:'#e0b08c',hair:'#6b3f22',longHair:1},-18,.55,16,1.15],[{top:'#d9cfae',leg:'#4c4a42',skin:'#a87650'},15,1.75,-17,1.0]].forEach(([o,x0,z,x1,v])=>{const g=person(o);g.position.set(x0,.07,z);s.add(g);let d=Math.sign(x1-x0);A.tick.push(dt=>{let hold=W.player&&W.cur===A&&Math.hypot(W.player.position.x-g.position.x,W.player.position.z-g.position.z)<.9;const nearP=Math.hypot(g.position.x+1.5,g.position.z-1.1)<2.3;if(!hold)g.position.x+=d*v*dt;const tz=nearP?(z<1?-.75:2.95):z;g.position.z+=(tz-g.position.z)*Math.min(1,dt*2.4);if((d>0&&g.position.x>Math.max(x0,x1))||(d<0&&g.position.x<Math.min(x0,x1)))d=-d;g.rotation.y=d>0?Math.PI/2:-Math.PI/2;stride(g,hold?0:.55,dt);});});
  thing(A,{id:'acc',label:'Harlan & Moss Accounting',at:[-11,1.2,-3.9],hit:[3,2.6,1],sx:-11,sz:-2.7,pin:2.3,act:()=>G.enter('office')});
  thing(A,{id:'mdf',label:'MDF, Operations Center',at:[9,1.2,-5.2],hit:[3,2.6,1],sx:9,sz:-4.1,pin:2.3,act:()=>G.mdf()});
  thing(A,{id:'base',label:'Your office',at:[28,1.2,-4],hit:[3,2.6,1],sx:28,sz:-2.9,pin:2.3,act:()=>G.enter('base')});
  A.ladderT=thing(A,{id:'ladder',label:'Ladder',at:[32.2,1.1,-3.9],hit:[.9,2.2,.5],sx:32.2,sz:-3.1,pin:2.3,hide:()=>S.ladder||S.drop||S.ride,act:()=>G.takeLadder()});
  A.rideT={}; for(const k of['scooter','kart']) A.rideT[k]=thing(A,{id:'ride',k,label:k==='kart'?'Campus cart':'Scooter',at:[0,.8,0],hit:k==='kart'?[1.6,1.4,2.6]:[.9,1.4,1.2],sx:0,sz:0,pin:1.35,hide:()=>!!S.ride,act:()=>G.mount(k)});
  A.spawn={base:[28,-2.3],start:[28.9,-1.1],office:[-11,-2.3],idf:[-11,-2.3]};
}

const WALL='#eee8dc', CAP='#46535a';
function wall(A,x1,z1,x2,z2,h=1.55,c=WALL,t=.18){ const w=Math.abs(x2-x1)+t,d=Math.abs(z2-z1)+t,x=(x1+x2)/2,z=(z1+z2)/2; box(A.sc,w,h,d,mat(c,.92),x,h/2,z);box(A.sc,w+.02,.05,d+.02,mat(CAP,.7),x,h+.02,z);box(A.sc,w+.03,.12,d+.03,mat('#b9b2a3',.8),x,.06,z);block(A,x,z,w,d); }
function plant(p,x,z,s=1){cyl(p,.2*s,.15*s,.38*s,mat('#d9d4c7',.7),x,.19*s,z);for(let i=0;i<9;i++){const a=i*2.4,l=add(p,new THREE.SphereGeometry(.2*s,8,6),mat(i%2?'#3f7a45':'#5a9150',.85),x+Math.cos(a)*.17*s,(.6+.07*i)*s,z+Math.sin(a)*.17*s);l.scale.set(.45,1.3,.9);l.rotation.set(Math.sin(a)*.6,a,Math.cos(a)*.6);}}
function desk(A,x,z,o={}){ const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=o.ry||0;A.sc.add(g);rbox(g,1.7,.06,.8,mat(o.wood||'#c79a63',.55),0,.74,0,{r:.03});for(const a of[-.75,.75])rbox(g,.06,.72,.7,mat('#e7e5df',.6),a,.36,0,{r:.01});
  const scr=o.screen||'#2f6f8f';rbox(g,.62,.38,.035,mat('#23282c',.5),-.2,1.09,.02,{r:.02,b:.006,ry:0});const sm=new THREE.MeshStandardMaterial({color:0x05080a,emissive:scr,emissiveIntensity:.9,roughness:.3});add(g,new THREE.PlaneGeometry(.57,.33),sm,-.2,1.09,-.001,{ry:Math.PI,cast:false});box(g,.05,.2,.05,mat('#23282c',.5),-.2,.86,.04);rbox(g,.26,.02,.18,mat('#23282c',.5),-.2,.78,.04,{r:.02,b:.004});
  rbox(g,.44,.025,.15,mat('#d9dbd8',.6),-.2,.785,-.2,{r:.02,b:.005});rbox(g,.07,.03,.11,mat('#d9dbd8',.6),.14,.785,-.2,{r:.03,b:.005});cyl(g,.045,.04,.1,mat(o.mug||'#b8472f',.5),.5,.82,.1);box(g,.24,.03,.3,mat('#f6f4ec',.9),.52,.785,-.18,{ry:.2});
  block(A,x,z,o.ry?.9:1.8,o.ry?1.8:.9);return {g,sm}; }
function chair(p,x,z,ry=0,c='#39474f'){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;p.add(g);rbox(g,.5,.09,.48,mat(c,.9),0,.47,0,{r:.08,b:.03});rbox(g,.48,.55,.08,mat(c,.9),0,.83,-.24,{r:.1,b:.03});cyl(g,.03,.03,.4,mat('#22272b',.4,.6),0,.25,0);for(let i=0;i<5;i++){const a=i*1.257;box(g,.28,.04,.05,mat('#22272b',.4,.6),Math.cos(a)*.14,.06,Math.sin(a)*.14,{ry:-a});}}
function buildOffice(){
  const A=area('office',{bg:0x24343b,shadow:12,dir:[-7,15,9],sun:2.1,sunc:0xfff0d8,hemi:.4,soft:5,cfg:{dist:22.5,pitch:.9,off:-1.2,bounds:[-8.7,-5.7,8.7,5.7],look:[-3.6,-2.6,3.6,1.4],title:'Harlan & Moss Accounting'}}), s=A.sc;
  const carpet=new THREE.MeshStandardMaterial({roughness:1,map:tex(512,512,(g,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#8a9a9b':'#829394';g.fillRect(i*128,j*128,128,128);}noise(g,w,h,['#74878a','#9aa8a8'],4500,3);},[4.5,3])});
  add(s,new THREE.PlaneGeometry(18,12),carpet,0,.001,0,{rx:-Math.PI/2,cast:false}); box(s,18.4,.4,12.4,mat('#3a4a50',.9),0,-.21,0,{cast:false});
  const wood=new THREE.MeshStandardMaterial({roughness:.6,map:tex(512,512,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=['#c69a68','#bd9060','#cda271','#b98a59'][i%4];g.fillRect(0,i*64,w,64);g.fillStyle='#8f6a41';g.fillRect(0,i*64,w,2);g.fillRect((i*197)%512,i*64,2,64);}noise(g,w,h,['#a97c4c','#d9b283'],900,9);},[2.5,2.2])});
  add(s,new THREE.PlaneGeometry(6,6),wood,6,.012,-3,{rx:-Math.PI/2,cast:false});
  const tile=new THREE.MeshStandardMaterial({roughness:.5,map:tex(256,256,(g,w,h)=>{g.fillStyle='#d8d3c6';g.fillRect(0,0,w,h);g.strokeStyle='#bdb6a5';g.lineWidth=4;g.strokeRect(0,0,w,h);},[4,12])});
  add(s,new THREE.PlaneGeometry(2.6,12),tile,1.5,.01,0,{rx:-Math.PI/2,cast:false});
  // outer walls (tall at the back so signs can be read)
  wall(A,-9,-6,1,-6,2.5);wall(A,2,-6,9,-6,2.5); wall(A,-9,-6,-9,6);wall(A,9,-6,9,6);wall(A,-9,6,.4,6,.9);wall(A,2.6,6,9,6,.9);
  // Dana's office walls with glass
  const glassWall=(x1,z1,x2,z2)=>{wall(A,x1,z1,x2,z2,.7,'#dfe3df',.12);const w=Math.abs(x2-x1)||.03,d=Math.abs(z2-z1)||.03;add(s,new THREE.BoxGeometry(w,.85,d),new THREE.MeshStandardMaterial({color:0xbfe0e6,transparent:true,opacity:.22,roughness:.05,metalness:.2}),(x1+x2)/2,1.14,(z1+z2)/2,{cast:false});box(s,w+.06,.05,d+.06,mat(CAP,.6),(x1+x2)/2,1.58,(z1+z2)/2);};
  glassWall(3,-6,3,-2.6);glassWall(3,-1.2,3,0);glassWall(3,0,9,0);
  // IDF door in the north wall
  box(s,1.24,2.3,.16,mat('#59666c',.5,.3),1.5,1.15,-6.02);rbox(s,1.04,2.12,.1,mat('#8b979c',.4,.45),1.5,1.06,-5.94,{r:.01});cyl(s,.025,.025,.16,mat('#e0e4e4',.25,.9),1.86,1.05,-5.85,{rz:Math.PI/2});box(s,.7,.35,.02,mat('#6b777c',.5,.4),1.5,.4,-5.88);
  sign(s,.72,.44,1.5,1.72,-5.88,'#f0b429','#22272b',[['IDF-A',.46,.33],['Level 2 badge',.27,.74]]);block(A,1.5,-6,1.2,.3);
  rbox(s,.18,.3,.07,mat('#22272b',.4),2.42,1.2,-5.87,{r:.03});A.led=new THREE.MeshStandardMaterial({color:0x330000,emissive:0xff2a1e,emissiveIntensity:3});box(s,.1,.045,.03,A.led,2.42,1.29,-5.82,{cast:false});
  // open plan
  const D=[[-6.6,-3,'Marcus Bell',1],[-3,-3,'Priya Nair',2],[-6.6,1.1,'Owen Tate',3],[-3,1.1,'Lucia Ferro',4]], looks=[{top:'#4a6b8a',skin:'#6b4329',hair:'#15110e'},{top:'#a8513f',skin:'#b98058',hair:'#201612',longHair:1},{top:'#5d7a55',skin:'#e3b594',hair:'#8a5a30'},{top:'#c9b27a',skin:'#c98f69',hair:'#2a1b14',longHair:1}];
  A.crew={}; D.forEach(([x,z,n,j],i)=>{const d=desk(A,x,z,{mug:['#b8472f','#3f7a8a','#e0b020','#6a8a45'][i]});chair(s,x-.2,z-.75);const g=person({...looks[i],sit:1});g.position.x=x-.2;g.position.z=z-.72;s.add(g);block(A,x-.2,z-.8,.6,.6);A.crew[j]={g,sm:d.sm};
    thing(A,{id:'crew'+j,label:n,at:[x,.9,z-.4],hit:[1.8,1.8,1.6],sx:x+1.3,sz:z-.5,pin:1.55,quiet:1,ntk:j===1?'marcus':j===2?'priya':undefined,act:()=>G.crew(j)});});
  for(const z of[-3,1.1]){rbox(s,.05,.55,1,mat('#6f8c8f',.95),-4.8,.95,z,{r:.03});}
  // Dana
  const dd=desk(A,6.1,-3.2,{mug:'#e8e4da'});A.danaScreen=dd.sm;chair(s,5.9,-3.98,0,'#7c4a35');const dana=person({top:'#7a3f6d',leg:'#2d2a33',skin:'#8f5b3b',hair:'#1a1310',longHair:1,sit:1});dana.position.x=5.9;dana.position.z=-3.95;s.add(dana);A.dana=dana;block(A,5.9,-4,.6,.6);
  A.tg={};A.scr={7:dd.sm};
  const who=(id,j,label,o)=>{thing(A,{id:'contact',tk:id,label,...o,act:()=>G.contact()});thing(A,{id:'crew'+j,ntk:id,quiet:1,label,...o,act:()=>G.crew(j)});};
  who('dana',7,'Dana Whitfield',{at:[5.9,.9,-3.95],hit:[.9,1.9,.8],sx:4.55,sz:-3.6,pin:1.62});
  thing(A,{id:'pc',tk:'dana',label:"Dana's PC",at:[6.85,.9,-3.05],hit:[1.3,.9,.6],sx:6.1,sz:-2.35,pin:.98,act:()=>G.pc()});
  // wall jacks: one per ticket, each with its cord plugged in and lying loose
  const V3=v=>new THREE.Vector3(...v), wallJack=(id,label,x,y,z,sx,sz,cord,loose,col,o={})=>{ rbox(s,.2,.3,.03,mat('#fbfaf5',.4),x,y,z,{r:.02,b:.006});box(s,.07,.06,.02,mat('#15181a',.6),x,y,z+.02,{cast:false});
    const ring=add(s,new THREE.RingGeometry(.24,.29,32),new THREE.MeshBasicMaterial({color:0xf0661c,transparent:true}),x,y,z+.03,{cast:false}), tube=p=>add(s,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(V3)),50,.022,8),mat(col,.6));
    A.tg[id]={ring,cord:tube(cord),loose:tube(loose)}; thing(A,{id:'jack',tk:id,label:'Wall jack '+label,at:[x,y+.08,z+.18],hit:[1,1.1,.7],sx,sz,pin:y+.33,act:()=>G.jack()}); };
  wallJack('dana','A-07',7.7,.62,-5.88,7.95,-5.0,[[7.7,.62,-5.84],[7.72,.4,-5.6],[7.6,.03,-5.1],[7.25,.03,-4.2],[6.9,.05,-3.5],[6.6,.5,-3.05],[6.5,.75,-3.0]],[[7.95,.03,-5.3],[7.6,.03,-5.1],[7.25,.03,-4.2],[6.9,.05,-3.5],[6.6,.5,-3.05],[6.5,.75,-3.0]],'#e8b92e');
  // furniture
  rbox(s,1.1,1.2,.45,mat('#b88a55',.6),4,.6,-5.6,{r:.02});block(A,4,-5.6,1.2,.55);for(let i=0;i<7;i++)box(s,.08,.26+.03*(i%3),.2,mat(['#a8372c','#38607a','#e0b020','#4e7d45'][i%4],.8),3.65+i*.1,1.35,-5.6);plant(s,8.4,-.7,1.15);block(A,8.4,-.7,.5,.5);
  sign(s,1.5,.8,5.9,1.75,-5.88,'#f6efdd','#7a3f6d',[['Harlan & Moss',.34,.35],['Payroll and books',.2,.68]]);
  // corner office of the managing partner
  add(s,new THREE.PlaneGeometry(6,6),new THREE.MeshStandardMaterial({roughness:.5,map:tex(512,512,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=['#7a5236','#70492f','#83593b','#6c462d'][i%4];g.fillRect(0,i*64,w,64);g.fillStyle='#4e311e';g.fillRect(0,i*64,w,2);g.fillRect((i*197)%512,i*64,2,64);}noise(g,w,h,['#5f3e28','#8f6444'],900,9);},[2.5,2.2])}),6,.012,3,{rx:-Math.PI/2,cast:false});
  glassWall(3,0,3,2.5);glassWall(3,4.1,3,6);
  add(s,new THREE.BoxGeometry(4.4,.02,3),mat('#2f5661',1),6.2,.02,2.5,{cast:false});
  const ed=desk(A,6.2,2.5,{mug:'#c9a44a',wood:'#4f3122'});A.scr[18]=ed.sm;chair(s,6,1.72,0,'#1f2428');const vh=person({top:'#22304a',leg:'#22304a',skin:'#d9a583',hair:'#b9bcbd',longHair:1,sit:1});vh.position.x=6;vh.position.z=1.75;s.add(vh);block(A,6,1.7,.6,.6);
  who('exec',18,'Victoria Harlan',{at:[6,.9,1.75],hit:[.9,1.9,.8],sx:4.6,sz:2.1,pin:1.62});
  thing(A,{id:'pc',tk:'exec',label:"Ms. Harlan's laptop",at:[6.9,.9,2.6],hit:[1.3,.9,.6],sx:6.2,sz:3.35,pin:.98,act:()=>G.pc()});
  wallJack('exec','A-18',7.9,.42,.09,7.95,.95,[[7.9,.42,.13],[7.92,.22,.3],[7.8,.03,.7],[7.4,.03,1.6],[7,.05,2.2],[6.75,.5,2.6],[6.6,.75,2.65]],[[8.1,.03,.6],[7.8,.03,.8],[7.4,.03,1.6],[7,.05,2.2],[6.75,.5,2.6],[6.6,.75,2.65]],'#d9dde0');
  rbox(s,2.6,.5,.9,mat('#7c4a35',.7),6.2,.36,5.05,{r:.15,b:.06});rbox(s,2.6,.7,.28,mat('#6e402d',.7),6.2,.65,5.5,{r:.12,b:.06});block(A,6.2,5.2,2.7,1.1);plant(s,8.4,5.3,1.2);plant(s,3.5,.55,1);block(A,3.5,.55,.4,.4);block(A,8.4,5.3,.5,.5);
  rbox(s,.5,1.1,1.5,mat('#4f3122',.6),8.6,.55,3.3,{r:.02});block(A,8.6,3.3,.6,1.6);cyl(s,.05,.09,.3,mat('#c9a44a',.3,.8),8.55,1.25,3);ball(s,.09,mat('#c9a44a',.3,.8),8.55,1.45,3);
  // jacks for the two open desks on the back wall
  for(const [id,j,name,dx,jx,ex,col] of [['marcus',1,'Marcus Bell',-6.6,-7.7,-7.25,'#2f6fd0'],['priya',2,'Priya Nair',-3,-2.05,-2.35,'#d9632f']]){
    thing(A,{id:'contact',tk:id,label:name,at:[dx-.3,.9,-3.7],hit:[1,1.9,.8],sx:dx+1.3,sz:-3.5,pin:1.6,act:()=>G.contact()});
    thing(A,{id:'pc',tk:id,label:name.split(' ')[0]+"'s PC",at:[dx+.35,.9,-2.95],hit:[1.3,.9,.6],sx:dx,sz:-2.1,pin:.98,act:()=>G.pc()});
    wallJack(id,'A-0'+j,jx,.62,-5.88,jx+.3,-5.0,[[jx,.62,-5.84],[jx,.35,-5.62],[jx+.05,.03,-5.2],[(jx+ex)/2,.03,-4.4],[ex,.04,-3.6],[ex,.45,-3.42],[ex+.1,.75,-3.2]],[[jx-.25,.03,-5.4],[jx+.05,.03,-5.1],[(jx+ex)/2,.03,-4.4],[ex,.04,-3.6],[ex,.45,-3.42],[ex+.1,.75,-3.2]],col); }
  // front desk person
  const ic=person({top:'#2f8a7f',leg:'#2d2a33',skin:'#c98f69',hair:'#2a1b14',longHair:1});ic.position.set(-1.6,0,3.72);s.add(ic);block(A,-1.6,3.7,.6,.5);
  who('wifi',14,'Ines Costa',{at:[-1.6,1,3.9],hit:[1.6,2,1],sx:.05,sz:4.05,pin:1.95});
  // access point on the back wall, its cord and jack
  rbox(s,.46,.46,.08,mat('#f7f7f3',.35),-3.75,1.95,-5.86,{r:.12,b:.02});A.apLed=new THREE.MeshStandardMaterial({color:0x111417,emissive:0x2f8fff,emissiveIntensity:2});box(s,.12,.03,.02,A.apLed,-3.75,1.95,-5.81,{cast:false});
  thing(A,{id:'pc',tk:'wifi',label:'Wi-Fi access point',at:[-3.75,1.95,-5.8],hit:[.8,.8,.4],sx:-4.4,sz:-5.0,pin:2.3,act:()=>G.pc()});
  A.apLadder=ladderMesh(s,1.7);A.apLadder.position.set(-4.35,.02,-5.62);A.apLadder.rotation.x=-.13;
  wallJack('wifi','A-13',-3.75,.62,-5.88,-3.1,-5.0,[[-3.75,.62,-5.84],[-3.7,.42,-5.72],[-3.5,.5,-5.72],[-3.45,1,-5.82],[-3.6,1.5,-5.82],[-3.7,1.74,-5.83]],[[-3.95,.25,-5.75],[-3.8,.6,-5.76],[-3.5,1,-5.82],[-3.6,1.5,-5.82],[-3.7,1.74,-5.83]],'#4a9a4f');
  rbox(s,.9,1,.7,mat('#e2e4e1',.5),-8.3,.5,4.6,{r:.04});rbox(s,.86,.28,.66,mat('#3a4247',.5),-8.3,1.13,4.6,{r:.05});box(s,.5,.02,.3,mat('#fff',.8),-8,1.29,4.6);block(A,-8.3,4.6,1,.9);
  thing(A,{id:'printer',label:'Office printer',at:[-8.3,.8,4.6],hit:[1,1.6,.9],sx:-7.3,sz:4.6,pin:1.6,quiet:1,act:()=>G.printer()});
  rbox(s,3,1,.7,mat('#c79a63',.6),-1.9,.5,4.4,{r:.03});rbox(s,3.1,.06,.8,mat('#ece8dd',.4),-1.9,1.03,4.4,{r:.03});block(A,-1.9,4.4,3.1,.9);sign(s,1.6,.42,-1.9,.6,4.77,'#26433f','#f6efdd',[['Front desk',.6]]);plant(s,-8.4,-5.3,1.2);block(A,-8.4,-5.3,.5,.5);plant(s,-5,5.2,1);block(A,-5,5.2,.4,.4);
  for(const x of[-7.2,-5.4,-1.6])  {box(s,1.3,1,.05,mat('#f3f0e7',.6),x,1.6,-5.88);box(s,1.18,.88,.03,mat('#9cc7d8',.15,.3,{emissive:0x9cc7d8,emissiveIntensity:.45}),x,1.6,-5.85,{cast:false});}
  box(s,2.1,.03,.9,mat('#4d3b2c',1),1.5,.02,5.4,{cast:false});
  thing(A,{id:'idfdoor',label:'Closet IDF-A',at:[1.5,1.1,-5.9],hit:[1.3,2.4,.5],sx:1.5,sz:-5.2,pin:2.25,act:()=>G.idfDoor()});
  thing(A,{id:'out',label:'Way out',at:[1.5,.8,6.1],hit:[2.2,1.7,.6],sx:1.5,sz:5.3,pin:.5,act:()=>G.enter('campus')});
  A.spawn={campus:[1.5,4.8],idf:[1.5,-4.8],map:[1.5,-1]};
}

/* ----- closet and rack ----- */
const RK={x:0,z:-1.15,zf:-.8,py:1.47,sy:1.315,pX:j=>-.2005+(j-1)*.01655+Math.floor((j-1)/6)*.0075,sX:p=>-.128+Math.floor((p-1)/2)*.0258+(Math.floor((p-1)/2)>5?.008:0),sY:p=>p%2?.0125:-.0095};
function buildIdf(){
  const A=area('idf',{bg:0x1c2529,indoor:1,envI:.42,shadow:4.4,dir:[-2.4,7,4.6],sun:1.75,sunc:0xfff1dc,sky:0xf3ead8,gnd:0x6b6558,hemi:.15,soft:3,cfg:{dist:11.6,pitch:.76,off:0,bounds:[-2.3,-1.75,2.3,2],look:[0,-.3,0,.2],title:'Closet IDF-A'}}), s=A.sc;
  // sealed vinyl tile: speckle, scuffed sheen, a soft mirror underneath for the polish
  const scuff=tex(512,512,(g,w,h)=>{g.fillStyle='rgb(0,120,0)';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.strokeStyle=`rgba(0,${170+Math.random()*80|0},0,${.1+Math.random()*.25})`;g.lineWidth=1+Math.random()*7;g.beginPath();const x=Math.random()*w,y=Math.random()*h,a=Math.random()*6.3,l=20+Math.random()*120;g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}},[2,1.7]); scuff.colorSpace=THREE.NoColorSpace;
  const fl=pmat({roughness:1,roughnessMap:scuff,clearcoat:.12,clearcoatRoughness:.3,normalMap:nmap(256,10,10,1.1,[10,8.5]),normalScale:new THREE.Vector2(.12,.12),map:tex(256,256,(g,w,h)=>{g.fillStyle='#b9b5a6';g.fillRect(0,0,w,h);noise(g,w,h,['#a39f90','#cbc7b8','#7d796c','#d6d2c4'],1700,3);g.strokeStyle='#8f8b7e';g.lineWidth=2;g.strokeRect(0,0,w,h);},[8,7])});
  add(s,new THREE.PlaneGeometry(5,4.2),fl,0,.004,.1,{rx:-Math.PI/2,cast:false});
  const mir=new THREE.Reflector(new THREE.PlaneGeometry(5,4.2),{textureWidth:384,textureHeight:384,clipBias:.004,color:0x8f8c84});mir.rotation.x=-Math.PI/2;mir.position.set(0,.001,.1);mir.visible=false;s.add(mir);
  // strip light on the back wall above the rack
  const tube=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff4e0,emissiveIntensity:1.3});
  box(s,1.3,.07,.11,mat('#e9ecea',.5,.2),0,2.47,-1.86,{cast:false});box(s,1.22,.035,.05,tube,0,2.425,-1.83,{cast:false});
  const strip=new THREE.RectAreaLight(0xfff3dc,7,1.25,.16);strip.position.set(0,2.4,-1.78);strip.lookAt(0,0,.9);s.add(strip);
  A.fx={mirror:mir,floor:fl,tube,sys:[]};box(s,5.4,.3,4.6,mat('#2f3b40',.9),0,-.16,.1,{cast:false});
  wall(A,-2.5,-2,2.5,-2,2.6,'#dfe2dc');wall(A,-2.5,-2,-2.5,2.2,1.7,'#dfe2dc');wall(A,2.5,-2,2.5,2.2,1.7,'#dfe2dc');wall(A,-2.5,2.2,-.7,2.2,.5,'#dfe2dc');wall(A,.7,2.2,2.5,2.2,.5,'#dfe2dc');
  box(s,1.5,1.3,.05,mat('#b98d58',.85),-1.55,1.5,-1.87);rbox(s,.5,.62,.1,mat('#d3d8d8',.45,.3),-1.8,1.6,-1.8,{r:.02});for(let i=0;i<6;i++)box(s,.42,.02,.02,mat('#8f999a',.5),-1.8,1.4+i*.075,-1.74);cyl(s,.05,.05,.9,mat('#b7bfbf',.4,.5),-1.75,2.4,-1.8);
  rbox(s,.3,.5,.14,mat('#a3231b',.5),2,1.35,-1.8,{r:.03});cyl(s,.09,.09,.42,mat('#c22a1e',.35),1.5,.9,-1.75);cyl(s,.03,.03,.1,mat('#22272b',.5),1.5,1.16,-1.75);
  // run sheet on the wall
  box(s,.4,.54,.02,mat('#8f6a41',.8),1.05,1.5,-1.88);sign(s,.35,.48,1.05,1.49,-1.865,'#fbfaf3','#2c3440',[['Run sheet',.13,.1],['A-01  118  A-08  152',.06,.26],['A-02  124  A-10  167',.06,.36],['A-03  131  A-11  171',.06,.46],['A-04   96  A-13   74',.06,.56],['A-05  102  A-14  183',.06,.66],['A-06   88  A-16   61',.06,.76],['A-07  145  A-18  109',.06,.86]],{res:900});
  thing(A,{id:'sheet',label:'Run sheet',at:[1.05,1.5,-1.8],hit:[.6,.8,.3],sx:1.05,sz:-1.1,pin:1.95,act:()=>G.sheet()});
  // spare cables on hooks, cart, ladder
  for(let i=0;i<4;i++){const c=['#2f6fd0','#ef6a1f','#d9dde0','#4a9a4f'][i];box(s,.03,.03,.1,mat('#8f999a',.4,.6),-2.36,1.45,-.9+i*.3);for(let k=0;k<3;k++)add(s,new THREE.TorusGeometry(.1+.008*k,.007,6,24),mat(c,.6),-2.33+k*.012,1.32,-.9+i*.3,{ry:Math.PI/2});}
  rbox(s,.8,.04,.5,mat('#c9cfcf',.4,.5),1.55,.78,-.5,{r:.03,rx:0});for(const a of[-.36,.36])for(const b of[-.2,.2])cyl(s,.015,.015,.76,mat('#8f999a',.4,.6),1.55+a,.4,-.5+b);box(s,.76,.02,.46,mat('#aab1b1',.5,.4),1.55,.25,-.5);block(A,1.55,-.5,.85,.55);rbox(s,.36,.2,.24,mat('#f0661c',.6),1.5,.36,-.5,{r:.03});
  A.lap=new THREE.Group();A.lap.position.set(1.5,.8,-.5);A.lap.rotation.y=-.35;s.add(A.lap);rbox(A.lap,.38,.02,.26,mat('#3a4247',.4,.4),0,.01,0,{r:.02,b:.004});const ls=rbox(A.lap,.38,.25,.012,mat('#3a4247',.4,.4),0,.14,-.14,{r:.02,b:.004});ls.rotation.x=-.2;const lsc=add(A.lap,new THREE.PlaneGeometry(.35,.22),new THREE.MeshStandardMaterial({color:0x000000,emissive:0x1f5a55,emissiveIntensity:.9}),0,.143,-.13,{cast:false});lsc.rotation.x=-.2;A.fx.screen=lsc.material;
  // ladder tray overhead
  for(const z of[-1.45,-1.2])box(s,2,.05,.03,mat('#c7a43a',.5,.4),-1.45,2.22,z);for(let i=0;i<8;i++)box(s,.03,.03,.25,mat('#c7a43a',.5,.4),-2.3+i*.25,2.22,-1.325);for(let i=0;i<9;i++){const c=new THREE.CatmullRomCurve3([[-2.4,2.26,-1.43+i*.026],[-.6,2.26,-1.43+i*.026],[-.25,2.18,-1.4],[-.19,1.9,-1.4],[-.19,1.5,-1.35]].map(v=>new THREE.Vector3(...v)));add(s,new THREE.TubeGeometry(c,24,.012,6),mat(i%3?'#4d82c4':'#6b9bd4',.7));}
  buildRack(A);
  { const paint=pmat({color:'#e3dac3',roughness:.86,normalMap:nmap(256,5,5,1.4,[6,6]),normalScale:new THREE.Vector2(.22,.22)}), old=mat('#dfe2dc',.92), base=mat('#b9b2a3',.8), cove=mat('#2c2b29',.6); s.traverse(o=>{ if(o.material===old) o.material=paint; else if(o.material===base) o.material=cove; });
    // conduit and a junction box, as in most converted closets
    const zinc=mat('#aeb3b3',.35,.85); cyl(s,.014,.014,1.5,zinc,2.36,1.75,.6);rbox(s,.12,.12,.06,zinc,2.38,1.0,.6,{r:.01,ry:Math.PI/2});cyl(s,.014,.014,1.2,zinc,2.36,1.0,1.2,{rx:Math.PI/2});rbox(s,.08,.13,.02,mat('#ece9df',.5),2.4,.42,1.8,{r:.01,ry:Math.PI/2}); }
  block(A,0,-1.2,.75,.95);
  A.ladder=ladderMesh(s,1.7);A.ladder.position.set(-2.18,.02,1.15);A.ladder.rotation.set(0,Math.PI/2,0);
  thing(A,{id:'ladder',label:'Ladder',at:[-2.15,.9,1.15],hit:[.4,1.8,.8],sx:-1.6,sz:1.15,pin:1.85,hide:()=>S.ladder||S.drop,act:()=>G.takeLadder()});
  thing(A,{id:'rack',label:'Network rack',at:[0,1.05,-1.1],hit:[.75,2.1,.9],sx:0,sz:-.35,pin:2.2,act:()=>G.rack()});
  thing(A,{id:'out',label:'Leave the closet',at:[0,.6,2.25],hit:[1.4,1.3,.5],sx:0,sz:1.7,pin:.4,act:()=>G.enter((SITES[S.closet]||SITES[tkSite()]).area)});
  A.spawn={office:[0,1.3]};
}
function faceTex(w,h,draw,m={}){ const t=tex(2048,Math.round(2048*h/w),(g,W2,H)=>draw(g,k=>k/w*W2,W2,H)); return new THREE.MeshStandardMaterial({map:t,roughness:.55,metalness:.15,...m}); }
function buildRack(A){
  const s=A.sc, grain=nmap(128,3,3,1.6,[14,14]), blk=pmat({color:'#17191b',roughness:.62,metalness:.2,clearcoat:.12,clearcoatRoughness:.6,envMapIntensity:.6,normalMap:grain,normalScale:new THREE.Vector2(.25,.25)}), brush=nmap(256,90,2,1.2,[2,6]), zf=RK.zf, w=.4826;
  const sheet=c=>pmat({color:c,roughness:.36,metalness:.75,normalMap:brush,normalScale:new THREE.Vector2(.16,.16)});
  A.rack={ports:[],leds:{}}; const K=A.rack;
  for(const x of[-.27,.27])for(const z of[zf-.03,zf-.72])box(s,.05,2.05,.05,blk,x,1.025,z);
  for(const y of[.03,2.05])for(const z of[zf-.03,zf-.72])box(s,.59,.05,.05,blk,0,y,z);for(const x of[-.27,.27])for(const y of[.03,2.05])box(s,.05,.05,.7,blk,x,y,zf-.37);
  box(s,.56,1.95,.01,mat('#30393d',.8),0,1.03,zf-.74);for(const x of[-.298,.298])box(s,.008,2.0,.74,mat('#2a3135',.7,.3),x,1.03,zf-.375);
  // square mounting holes
  const hole=mat('#0c0e0f',.9);for(const x of[-.2565,.2565])for(let y=.95;y<1.78;y+=.0222)box(s,.009,.009,.004,hole,x,y,zf-.004,{cast:false});
  const dev=(y,h,front,dep=.4,top='#d7dadb')=>{box(s,w-.03,h,dep,sheet(top),0,y,zf-dep/2-.002);const f=box(s,w,h,.006,front,0,y,zf);for(const x of[-.232,.232])for(const q of[-.3,.3])cyl(s,.0036,.0036,.004,mat('#c9cdce',.25,.9),x,y+h*q,zf+.004,{rx:Math.PI/2,seg:12});return f;};
  const txt=(g,t,x,y,s2,c,al='center',wt=600)=>{g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.font=`${wt} ${s2}px "Barlow SC",Arial,sans-serif`;g.fillText(t,x,y);};
  // fibre shelf (uplink to the MDF)
  dev(1.62,.05,faceTex(w,.05,(g,u,W2,H)=>{g.fillStyle='#30363a';g.fillRect(0,0,W2,H);txt(g,'Fibre to MDF, Operations Center',W2*.5,H*.24,46,'#dfe5e6');}),.25,'#30363a');
  for(let i=0;i<6;i++){box(s,.018,.013,.01,mat(i<1?'#e8b92e':'#4f94b8',.5),-.09+i*.036,1.609,zf+.007,{cast:false});}
  // patch panel
  dev(RK.py,.058,faceTex(w,.058,(g,u,W2,H)=>{g.fillStyle='#1f2326';g.fillRect(0,0,W2,H);for(let j=1;j<=24;j++){const x=W2/2+u(RK.pX(j));g.fillStyle='#f4f2ea';g.fillRect(x-u(.0073),H*.08,u(.0146),H*.2);txt(g,jk(j),x,H*.185,30,'#1f2326','center',700);}txt(g,'Patch panel A',W2/2+u(.165),H*.9,30,'#9aa5a9');}),.06,'#1f2326');
  // horizontal cable manager
  dev(1.4,.04,mat('#1b1f21',.6,.3),.05,'#1b1f21');for(const x of[-.2,-.1,0,.1,.2]){box(s,.006,.034,.03,mat('#2c3235',.6,.3),x,1.4,zf+.018,{cast:false});}
  // the access switch
  dev(RK.sy,.08,faceTex(w,.08,(g,u,W2,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#eef0ef');q.addColorStop(1,'#cfd4d4');g.fillStyle=q;g.fillRect(0,0,W2,H);g.fillStyle='#17645f';g.fillRect(0,0,W2,H*.07);
     txt(g,'NORDVANE',u(.018),H*.2,46,'#17645f','left',700);txt(g,'NV-2400X',u(.018),H*.34,32,'#515c60','left');
     txt(g,'CONSOLE',u(.0415),H*.86,27,'#2c3440');txt(g,'SYS',u(.066),H*.44,24,'#2c3440');txt(g,'PWR',u(.066),H*.66,24,'#2c3440');
     g.fillStyle='#d7dddc';for(let p=1;p<=24;p+=2){const x=W2/2+u(RK.sX(p));txt(g,p+'',x-u(.0062),H*.855,31,'#2c3440');txt(g,(p+1)+'',x+u(.0062),H*.855,31,'#2c3440');}
     txt(g,'Te1/1/1',W2/2+u(.2),H*.2,29,'#2c3440');txt(g,'ACC-SW01',W2/2+u(.2),H*.86,33,'#17645f','center',700);},{roughness:.4,metalness:.25}),.42,'#d3d8d8');
  const portGeo=new THREE.BoxGeometry(.0132,.0118,.012), rim=mat('#aeb5b6',.3,.8), dark=mat('#0b0d0e',.8), gold=mat('#d6a840',.3,.9);
  const port=(x,y,kind,n)=>{box(s,.0148,.0134,.003,kind==='sw'?rim:mat('#343a3e',.6),x,y,zf+.0035,{cast:false});const m=add(s,new THREE.BoxGeometry(.0116,.0098,.002),dark,x,y,zf+.0048,{cast:false});box(s,.008,.0016,.001,gold,x,y+.0036,zf+.0062,{cast:false});
    const h=new THREE.Mesh(new THREE.BoxGeometry(.0165,.024,.02),new THREE.MeshBasicMaterial({visible:false}));h.position.set(x,y,zf+.01);h.userData={kind,n};s.add(h);K.ports.push(h);};
  for(let j=1;j<=24;j++) port(RK.pX(j),RK.py-.004,'pn',j);
  for(let p=1;p<=24;p++){ port(RK.sX(p),RK.sy+RK.sY(p),'sw',p); const m=new THREE.MeshStandardMaterial({color:0x26302a,emissive:0x0fd64a,emissiveIntensity:0,roughness:.35});K.leds[p]=m;box(s,.0062,.0042,.003,m,RK.sX(p)+(p%2?-.0062:.0062),RK.sy-.0215,zf+.004,{cast:false}); }
  // console port + sfp + system lights
  box(s,.0148,.0134,.003,mat('#4fa3c4',.4,.3),-.2,RK.sy-.009,zf+.0035,{cast:false});box(s,.0116,.0098,.002,dark,-.2,RK.sy-.009,zf+.0048,{cast:false});const ch=new THREE.Mesh(new THREE.BoxGeometry(.03,.034,.02),new THREE.MeshBasicMaterial({visible:false}));ch.position.set(-.2,RK.sy-.01,zf+.01);ch.userData={kind:'con'};s.add(ch);K.ports.push(ch);
  for(const y of[.0075,-.0085])A.fx.sys.push(box(s,.005,.005,.003,mat('#1e8f49',.4,0,{emissive:0x0fd64a,emissiveIntensity:1.1}),-.1625,RK.sy+y,zf+.004,{cast:false}).material);
  box(s,.02,.013,.004,rim,.2,RK.sy-.004,zf+.003,{cast:false});box(s,.016,.01,.022,mat('#3a4247',.4,.5),.2,RK.sy-.004,zf+.012);
  const fib=new THREE.CatmullRomCurve3([[.2,RK.sy-.004,zf+.02],[.21,RK.sy-.01,zf+.06],[.243,1.4,zf+.07],[.225,1.57,zf+.06],[-.02,1.585,zf+.055],[-.09,1.609,zf+.015]].map(v=>new THREE.Vector3(...v)));add(s,new THREE.TubeGeometry(fib,50,.0018,6),mat('#e8c93a',.5));
  // blanks, UPS
  for(const y of[1.215,1.165])dev(y,.044,blk,.02,'#24282b');dev(.35,.17,faceTex(w,.17,(g,u,W2,H)=>{g.fillStyle='#2a2f32';g.fillRect(0,0,W2,H);txt(g,'Harbor UPS 1500',W2*.3,H*.3,90,'#dfe5e6');g.fillStyle='#123f38';g.fillRect(W2*.62,H*.2,W2*.26,H*.4);txt(g,'98%  On line',W2*.75,H*.4,64,'#7ff0c8');}),.5,'#2a2f32');A.upsBad=sign(s,.127,.07,.1206,.367,zf+.006,'#5a1f12','#ffc27a',[['Replace battery',.4]],{res:3000,glow:.7});box(s,.5,.02,.55,mat('#3a4247',.5,.4),0,.8,zf-.28);
  // console cable
  const cc=new THREE.CatmullRomCurve3([[-.2,RK.sy-.009,zf+.008],[-.2,RK.sy-.011,zf+.05],[-.19,1.23,zf+.09],[0,1.16,zf+.12],[.4,1.02,zf+.18],[.95,.95,zf+.25],[1.32,.83,-.5]].map(v=>new THREE.Vector3(...v)));A.conCable=new THREE.Group();s.add(A.conCable);add(A.conCable,new THREE.TubeGeometry(cc,70,.0028,8),mat('#6fc7e6',.5));box(A.conCable,.0112,.0092,.022,mat('#6fc7e6',.4),-.2,RK.sy-.009,zf+.014);
  A.cables=new THREE.Group();s.add(A.cables);K.pick=[];
}
function syncCables(){
  const A=W.areas.idf, g=A.cables, zf=RK.zf; g.traverse(o=>o.geometry&&o.geometry.dispose()); g.clear(); A.rack.pick=[]; const V=(...a)=>new THREE.Vector3(...a);
  for(const j in S.cables){ const c=S.cables[j], h=Math.sin(j*12.9), px=RK.pX(+j), py=RK.py-.004, sx=RK.sX(c.port), sy=RK.sy+RK.sY(c.port), out=.052+.016*Math.abs(h)+(c.port%2?0:.012), sel=!!W.sel&&+W.sel.j===+j, dim=!!(W.sel&&W.sel.j&&!sel);
    const m=pmat({color:c.color,roughness:.48,clearcoat:.3,clearcoatRoughness:.35,transparent:dim,opacity:dim?.3:1,emissive:c.color,emissiveIntensity:sel?.3:0,depthWrite:!dim});
    const pm=new THREE.MeshStandardMaterial({color:'#dfe8ec',roughness:.2,transparent:true,opacity:dim?.2:.75});
    let pts; const mid=(py+sy)/2;
    if(c.pn&&c.sw) pts=[V(px,py,zf+.018),V(px,py-.006,zf+.034),V(px*.75+sx*.25,mid+.03+.008*h,zf+out),V(px*.3+sx*.7,mid-.012,zf+out+.005),V(sx,sy+.012,zf+.04+(c.port%2?0:.008)),V(sx,sy,zf+.018)];
    else if(c.pn) pts=[V(px,py,zf+.018),V(px,py-.006,zf+.034),V(px+.004,1.4,zf+.075),V(px+.012*h,1.25,zf+.082),V(px+.014*h,1.17,zf+.08)];
    else if(c.sw) pts=[V(sx,sy,zf+.018),V(sx,sy-.004,zf+.04),V(sx+.006,1.24,zf+.075),V(sx+.02*h,1.15,zf+.082),V(sx+.024*h,1.09,zf+.08)];
    const e=new THREE.Group(); e.userData.j=+j;
    if(pts){ const cur=new THREE.CatmullRomCurve3(pts); add(e,new THREE.TubeGeometry(cur,40,.00285,9),m,0,0,0,{cast:!dim}); const fat=new THREE.Mesh(new THREE.TubeGeometry(cur,20,.0055,5),new THREE.MeshBasicMaterial({visible:false}));fat.userData={kind:'cable',j:+j};e.add(fat);A.rack.pick.push(fat);
      const plug=(x,y)=>{box(e,.0112,.0092,.016,pm,x,y,zf+.012,{cast:false});box(e,.0098,.0084,.014,m,x,y,zf+.024,{cast:!dim});};
      if(c.pn)plug(px,py);if(c.sw)plug(sx,sy); if(!(c.pn&&c.sw)){const q=pts[pts.length-1];box(e,.0112,.018,.0092,pm,q.x,q.y-.012,q.z,{cast:false});box(e,.0098,.014,.0084,m,q.x,q.y,q.z);} }
    else { for(let k=0;k<3;k++)add(e,new THREE.TorusGeometry(.03+.0045*k,.00285,8,32),m,.0+(.075*((+j%5)-2)),1.1,zf+.05+.005*k,{cast:!dim}); }
    g.add(e); }
  const L=U.scr&&U.scr.lead; if(L){ // the tester's own cable, running off toward the tester panel
    const m=mat('#1fc2ac',.45), pm=mat('#e9f1f4',.2), wide=innerWidth>820, end=wide?[[.2,1.33,zf+.16],[.36,1.3,zf+.2]]:[[.06,1.2,zf+.12],[.08,.95,zf+.16]];
    const run=pts=>add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v=>V(...v))),60,.0034,9),m), plug=(x,y)=>{box(g,.0112,.0092,.016,pm,x,y,zf+.012,{cast:false});box(g,.0116,.01,.018,m,x,y,zf+.026);};
    if(L.k==='patch'){ const c=mat(S.cables[L.n].color,.5); add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3((wide?[[.36,1.4,zf+.18],[.16,1.385,zf+.15],[-.02,1.36,zf+.13],[-.02,1.32,zf+.13],[.16,1.295,zf+.15],[.36,1.28,zf+.18]]:[[-.05,.95,zf+.16],[-.05,1.15,zf+.13],[0,1.22,zf+.12],[.05,1.15,zf+.13],[.05,.95,zf+.16]]).map(v=>V(...v))),60,.0034,9),c); }
    else { const x=L.k==='pn'?RK.pX(L.n):RK.sX(L.n), y=L.k==='pn'?RK.py-.004:RK.sy+RK.sY(L.n); plug(x,y); run([[x,y,zf+.03],[x+.004,y-.006,zf+.06],[x+(end[0][0]-x)*.4,y-.035,zf+.12],...end]); } }
  A.conCable.visible=S.laptop;
}
function initWorld(canvas){ initGL(canvas); buildCampus();buildOffice();buildIdf();buildTower();buildBase();buildVendor(); W.player=person({vest:1,top:'#33506b',leg:'#3a4048'});
  // things the engineer can carry
  const h=W.hold={},P=W.player,g=k=>{const q=new THREE.Group();P.add(q);q.visible=false;return h[k]=q;};
  let q=g('toolbox');rbox(q,.16,.22,.42,mat('#c94a0a',.5),-.34,.72,.05,{r:.03});box(q,.03,.04,.2,mat('#22282b',.6),-.34,.87,.05);
  q=g('tester');rbox(q,.15,.26,.06,mat('#17645f',.45),-.3,1.0,.24,{r:.03});box(q,.11,.1,.01,mat('#bfe6c9',.3,0,{emissive:0x9fe0b0,emissiveIntensity:.5}),-.3,1.05,.275);
  q=g('cords');for(let i=0;i<3;i++)add(q,new THREE.TorusGeometry(.12,.014,8,24),mat(['#2f6fd0','#ef6a1f','#4a9a4f'][i],.6),-.3+i*.02,.82,.08+i*.025);
  q=g('laptop');rbox(q,.05,.26,.36,mat('#3a4247',.4,.4),-.33,.8,.05,{r:.02});
  /* carried on edge at the right side, clear of the body: its length runs front to back, one rail above the other */
  q=g('ladder');q.rotation.z=Math.PI/2;q.position.set(.47,.98,-.95);const l=ladderMesh(q);l.rotation.x=Math.PI/2; }
/* a ladder left standing somewhere: one mesh that moves to wherever it was put down, and a pick-up spot in every room */
function dropSync(){ if(!W.dropL){ W.dropL=ladderMesh(new THREE.Group(),1.9); W.dropT={}; for(const n in W.areas){ const A=W.areas[n]; W.dropT[n]=thing(A,{id:'ladder',label:'Ladder',at:[0,1,0],hit:[.7,2,.7],sx:0,sz:0,pin:2.15,hide:()=>!S.drop||S.drop.a!==n||(n==='idf'&&S.drop.site!==S.closet)||S.ladder||S.ride,act:()=>G.takeLadder()}); } }
  const d=S.drop, A=d&&W.areas[d.a], L=W.dropL, here=!!A&&W.cur===A&&(d.a!=='idf'||d.site===S.closet); L.visible=here; if(!here) return; if(L.parent!==A.sc) A.sc.add(L);
  L.position.set(d.x,.02,d.z); L.rotation.set(d.lean?-.13:-.1,d.lean?0:d.r,0,'YXZ'); const t=W.dropT[d.a]; t.at=[d.x,1,d.z]; t.hitMesh.position.set(d.x,1,d.z); t.sx=d.px; t.sz=d.pz; }

/* ----- moving around ----- */
const SPEED={scooter:8.5,kart:10};
function solid(A,x,z){ const RAD=S&&S.ride==='kart'?.72:.27; const b=A.bounds; if(x<b[0]||x>b[2]||z<b[1]||z>b[3]) return true; for(const q of A.blocks) if(x>q[0]-RAD&&x<q[2]+RAD&&z>q[1]-RAD&&z<q[3]+RAD) return true; return false; }
function clearLine(A,x0,z0,x1,z1){ const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.1); for(let i=1;i<=n;i++) if(solid(A,x0+(x1-x0)*i/n,z0+(z1-z0)*i/n)) return false; return true; }
function findPath(A,x0,z0,x1,z1){ // flood out on a small grid, then straighten
  if(clearLine(A,x0,z0,x1,z1)) return [[x1,z1]];
  const c=.2,b=A.bounds,nx=Math.ceil((b[2]-b[0])/c)+1,nz=Math.ceil((b[3]-b[1])/c)+1,id=(i,k)=>k*nx+i,prev=new Int32Array(nx*nz).fill(-1),seen=new Uint8Array(nx*nz);
  const P=n=>[b[0]+(n%nx)*c,b[1]+Math.floor(n/nx)*c]; const snap=(x,z)=>{const i=Math.round((x-b[0])/c),k=Math.round((z-b[1])/c);for(let r=0;r<14;r++)for(let a=-r;a<=r;a++)for(let d=-r;d<=r;d++){if(Math.max(Math.abs(a),Math.abs(d))!==r)continue;const u=i+a,v=k+d;if(u<0||v<0||u>=nx||v>=nz)continue;const p=P(id(u,v));if(!solid(A,p[0],p[1]))return id(u,v);}return -1;};
  const s=snap(x0,z0),e=snap(x1,z1); if(s<0||e<0) return null; const q=[s];seen[s]=1;
  for(let h=0;h<q.length&&!seen[e];h++){const n=q[h],i=n%nx,k=Math.floor(n/nx);for(const [a,d] of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=k+d;if(u<0||v<0||u>=nx||v>=nz)continue;const m=id(u,v);if(seen[m])continue;const p=P(m);if(solid(A,p[0],p[1]))continue;if(a&&d){const f=P(id(u,k)),g=P(id(i,v));if(solid(A,...f)||solid(A,...g))continue;}seen[m]=1;prev[m]=n;q.push(m);}}
  if(!seen[e]) return null; const raw=[];for(let n=e;n>=0;n=prev[n])raw.unshift(P(n)); if(!solid(A,x1,z1)) raw.push([x1,z1]);
  const out=[];let at=[x0,z0],i=0; while(i<raw.length){let j=raw.length-1;while(j>i&&!clearLine(A,at[0],at[1],raw[j][0],raw[j][1]))j--;out.push(raw[j]);at=raw[j];i=j+1;} return out; }
function goTo(x,z,th){ const p=W.player.position,A=W.cur; W.path=findPath(A,p.x,p.z,x,z); W.goal=W.path?th||null:null; }
function placePlayer(name,from){ const A=W.areas[name]; W.cur=A; A.sc.add(W.player); const q=Array.isArray(from)?from:A.spawn[from]||Object.values(A.spawn)[0]; W.player.position.set(q[0],name==='campus'?.07:0,q[1]); W.player.rotation.y=name==='campus'&&from==='start'?-2.4:from==='campus'||name==='idf'?Math.PI:0; W.path=null;W.goal=null;W.near=null;stride(W.player,0,0); W.camPos=null; pose(); }
function stepWalk(dt,free){
  const A=W.cur,p=W.player.position,k=W.keys; let dx=0,dz=0;
  if(free){ dx=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0); dz=(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0); }
  if(dx||dz){ W.path=null;W.goal=null; }
  else if(W.path&&free){ const t=W.path[0],l=Math.hypot(t[0]-p.x,t[1]-p.z); if(l<.09){W.path.shift(); if(!W.path.length){const g=W.goal;W.path=null;W.goal=null;if(g){face(g);G.use(g);}}} else {dx=t[0]-p.x;dz=t[1]-p.z;} }
  const l=Math.hypot(dx,dz), sp=A.name==='campus'?SPEED[S.ride]||4.3:A.name==='idf'?2.4:3.4; let moved=0;
  if(l>.001){ let st=Math.min(sp*dt,W.path?l:9),ux=dx/l,uz=dz/l,ox=p.x,oz=p.z; if(!solid(A,p.x+ux*st,p.z))p.x+=ux*st; if(!solid(A,p.x,p.z+uz*st))p.z+=uz*st; moved=Math.hypot(p.x-ox,p.z-oz)/Math.max(st,1e-6);
    if(W.path&&moved<.05){ W.stuck=(W.stuck||0)+dt; if(W.stuck>.4){W.path=null;W.goal=null;W.stuck=0;} } else W.stuck=0;
    let a=Math.atan2(ux,uz)-W.player.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); W.player.rotation.y+=a*Math.min(1,dt*14); }
  W.vel=(W.vel||0)+((moved>.05?1:0)-(W.vel||0))*Math.min(1,dt*8);
  if(S.ride){ ride(dt); } else { W.amt=(W.amt||0)+((moved>.05?1:0)-(W.amt||0))*Math.min(1,dt*14); stride(W.player,W.amt,dt); }
  if(moved>.05&&!S.ride){W.foot=(W.foot||0)+dt;if(W.foot>.3){W.foot=0;G.sound('step');}}
  let best=null,bd=S.ride?2.1:1.35; for(const t of live(A)){const d=Math.hypot(t.sx-p.x,t.sz-p.z);if(d<bd){bd=d;best=t;}} W.near=best;
}
const live=A=>{ const o=waiting(); return A.things.filter(t=>!(t.hide&&t.hide())&&(!t.tk||t.tk===S.tk&&!S.errand||o.includes(t.tk))&&(!t.ntk||(t.ntk!==S.tk||S.errand)&&!o.includes(t.ntk))); };
function pose(){ // sitting in the cart, standing on the scooter, or walking
  const u=W.player.userData.parts,b=W.areas.campus,k=S.ride,y=W.cur.name==='campus'?.07:0; W.player.position.y=y+(k==='kart'?-.18:k==='scooter'?.17:0);
  for(const q of['l1','l2','a1','a2','k1','k2','e1','e2'])u[q].rotation.x=0; { const d=W.player.userData; if(d.body){ d.body.rotation.set(0,0,0); d.body.position.set(0,0,0); } d.head.position.x=d.head.position.z=0; d.head.rotation.x=0; u.a1.position.z=u.a2.position.z=0; }
  if(k==='kart'){u.l1.rotation.x=u.l2.rotation.x=-1.45;u.k1.rotation.x=u.k2.rotation.x=1.2;u.a1.rotation.x=u.a2.rotation.x=-.8;u.e1.rotation.x=u.e2.rotation.x=-.5;} if(k==='scooter'){u.a1.rotation.x=u.a2.rotation.x=-.75;u.e1.rotation.x=u.e2.rotation.x=-.45;u.k1.rotation.x=.12;u.l1.rotation.x=-.06;}
  for(const n of['scooter','kart']) if(n!==k){const m=b.rides[n],q=S.park[n],t=b.rideT[n];m.position.set(q[0],.07,q[1]);m.rotation.set(0,q[2]||0,0);t.at=[q[0],.8,q[1]];t.sx=q[0]+(n==='kart'?-1.05:-.55);t.sz=q[1];t.hitMesh.position.set(q[0],.8,q[1]);} }
function ride(dt){ const m=W.areas.campus.rides[S.ride],p=W.player; pose(); m.position.set(p.position.x,.07+Math.abs(Math.sin(W.t*16))*.008*W.vel,p.position.z); m.rotation.y=p.rotation.y; if(S.ride==='kart'){const a=p.rotation.y;m.position.x+=Math.sin(a)*.05;m.position.z+=Math.cos(a)*.05;} }
function face(t){ const p=W.player.position; W.player.rotation.y=Math.atan2(t.at[0]-p.x,t.at[2]-p.z); }
function setCam(dt){
  const A=W.cur,w=innerWidth,h=innerHeight,asp=w/h; CAM.aspect=asp;
  if(W.view==='rack'){
    const side=G.sideW(), low=G.sideH(), vw=(w-side)/w, vh=(h-low)/h; CAM.fov=30; const t=Math.tan(CAM.fov*Math.PI/360); const need=.545;
    const d=Math.max(need/(2*t*asp*vw),.40/(2*t*vh)); const cx=0,cy=1.385;
    W.px=(W.px||0)+(W.mx-(W.px||0))*Math.min(1,dt*4);W.py=(W.py||0)+(W.my-(W.py||0))*Math.min(1,dt*4);
    const P=new THREE.Vector3(cx+.07+W.px*.07,cy+.075-W.py*.05,RK.zf+d),T=new THREE.Vector3(cx,cy,RK.zf); let k=1;
    if(W.fly){ W.fly.t+=dt/1.2; if(W.fly.t>=1) W.fly=null; else { k=W.fly.t*W.fly.t*(3-2*W.fly.t); P.lerpVectors(W.fly.p,P,k);T.lerpVectors(W.fly.at,T,k); } }
    CAM.position.copy(P);CAM.lookAt(T);
    CAM.setViewOffset(w,h,side/2*k,(low/2-10)*k,w,h); if(W.fly){ A.sun.target.position.set(0,0,-.3);A.sun.position.copy(A.sun.target.position).addScaledVector(A.sunDir,1.4); const c=A.sun.shadow.camera;c.left=c.bottom=-4.4;c.right=c.top=4.4;A.sun.shadow.normalBias=.012;A.sun.shadow.bias=-.0004;c.updateProjectionMatrix(); } else A.sun.position.set(-1.3,3.1,1.9).add(new THREE.Vector3(0,1.3,RK.zf));A.sun.target.position.set(0,1.3,RK.zf); const c=A.sun.shadow.camera;c.left=c.bottom=-.55;c.right=c.top=.55;A.sun.shadow.normalBias=.0012;A.sun.shadow.bias=-.0006;c.updateProjectionMatrix();
  } else {
    CAM.clearViewOffset(); CAM.fov=30; const p=W.player.position,b=A.look; const f=Math.min(2,Math.max(1,1.5/asp)), spread=Math.max(0,f-1)*8;
    const tx=Math.max(b[0]-spread,Math.min(b[2]+spread,p.x)),tz=Math.max(b[1]-spread*.3,Math.min(b[3]+spread*.3,p.z+(A.off||0))); const d=A.dist*(f>1?Math.min(f,1.5):1);
    const want=new THREE.Vector3(tx,.6,tz); if(!W.camPos) W.camPos=want.clone(); W.camPos.lerp(want,1-Math.exp(-dt*5));
    CAM.position.set(W.camPos.x+d*.035,W.camPos.y+Math.sin(A.pitch)*d,W.camPos.z+Math.cos(A.pitch)*d);CAM.lookAt(W.camPos);
    A.sun.target.position.set(W.camPos.x,0,W.camPos.z);A.sun.position.copy(A.sun.target.position).addScaledVector(A.sunDir,1.4);
    if(A.name==='idf'){const c=A.sun.shadow.camera;c.left=c.bottom=-4.4;c.right=c.top=4.4;A.sun.shadow.normalBias=.012;A.sun.shadow.bias=-.0004;c.updateProjectionMatrix();}
  }
  CAM.updateProjectionMatrix(); CAM.updateMatrixWorld();
}
function toScreen(x,y,z){ const v=new THREE.Vector3(x,y,z).project(CAM); return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,v.z<1]; }
function rayAt(cx,cy,objs){ RAY.setFromCamera({x:cx/innerWidth*2-1,y:1-cy/innerHeight*2},CAM); return RAY.intersectObjects(objs,false); }
function groundAt(cx,cy){ RAY.setFromCamera({x:cx/innerWidth*2-1,y:1-cy/innerHeight*2},CAM); const v=new THREE.Vector3(); return RAY.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),v); }
function syncWorld(dt){ // lights and props follow the game state
  if(!S) return; const hd=S.ride?null:S.hand; for(const k in W.hold) W.hold[k].visible=k===hd; W.areas.campus.ladder.visible=W.areas.idf.ladder.visible=!S.ladder&&!S.drop; W.areas.office.apLadder.visible=false; dropSync(); const o=W.areas.office,i=W.areas.idf,on=.5+.5*Math.sin(W.t*3);
  o.led.emissive.set(0x2bff6a); const hA=tkSite()==='A'&&!S.away, onA=j=>!hA||online(j); towerSync(on); for(const id in o.tg){const g=o.tg[id],me=id===S.tk&&!S.errand;g.cord.visible=!me||(S.pcCord&&!S.loose);g.loose.visible=!g.cord.visible;g.ring.visible=me;g.ring.material.opacity=S.jackSeen?0:.35+.5*on;}
  for(const j in o.scr) o.scr[j].emissive.set(onA(j)?0x2f6f8f:0x9a3028);
  { const u=!hA||linkUp(S.cables[13].port);o.apLed.emissive.set(onA(13)?0x2f8fff:0xffa21e);o.apLed.emissiveIntensity=u?2:0; }
  for(const j in o.crew) o.crew[j].sm.emissive.set(onA(j)?0x2f6f8f:0x9a3028);
  for(let p=1;p<=24;p++){ const u=linkUp(p),j=jackOfPort(p); let v=0; const lk=FX.on?9:1; if(u){ v=1.25*lk; const n=Math.sin(W.t*(7+p*1.3)+p*p); if(n>.72&&!(j===TJ&&S.ports[p].vlan===99)) v=.25*lk; } i.rack.leds[p].emissiveIntensity=v; i.rack.leds[p].color.set(u?0x0c5c2a:0x20282a); }
  i.lap.visible=has('laptop'); i.upsBad.visible=upsBad(); { const g=W.areas.base.gear; for(const k in g) g[k].visible=k==='cords'?(kitGet().cords||0)<CORDS:!has(k); }
}
function renderWorld(dt){ W.t+=dt; for(const f of W.cur.tick) f(dt); syncWorld(dt); setCam(dt); W.player.visible=W.view!=='rack'; FX.pace(dt); fxSync(); if(FX.on) FX.comp.render(dt); else R.render(W.cur.sc,CAM); }
function sizeGL(){ const m=innerWidth<800?1.75:2; R.setPixelRatio(Math.min(devicePixelRatio||1,W.lowRes?1:m)*({low:.5,med:.75}[store.get('res','high')]||1)); R.setSize(innerWidth,innerHeight,false); fxSize(); }
