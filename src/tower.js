/* ===== Marlow Tower (four floors, an elevator, a closet on every floor, cafeteria on 2) and Brightwell Insurance ===== */
const FLOORS=[null,'Lobby','Cafeteria','Tidewater Logistics','Kestrel Design Studio'];
function chat(A,name,line,x,z,sx,sz,o={}){ return thing(A,{id:'chat',label:name,at:[x,.9,z],hit:[.9,1.9,.9],sx,sz,pin:o.pin||1.62,quiet:1,...o,act:()=>G.say(name,line,[['Thanks',null,1]])}); }
function floorRoom(name,title,o){ const A=area(name,{bg:0x24343b,shadow:12,dir:[-7,15,9],sun:2.1,sunc:0xfff0d8,hemi:.4,soft:5,cfg:{dist:22.5,pitch:.9,off:-1.2,bounds:[-8.7,-5.7,8.7,5.7],look:[-3.6,-2.6,3.6,1.4],title}}), s=A.sc, wc=o.wallc||WALL;
  add(s,new THREE.PlaneGeometry(18,12),o.floor,0,.001,0,{rx:-Math.PI/2,cast:false}); box(s,18.4,.4,12.4,mat('#3a4a50',.9),0,-.21,0,{cast:false});
  wall(A,-9,-6,9,-6,2.5,wc);wall(A,-9,-6,-9,6,1.55,wc);wall(A,9,-6,9,6,1.55,wc);
  if(o.exit){ wall(A,-9,6,.4,6,.9,wc);wall(A,2.6,6,9,6,.9,wc); box(s,2.1,.03,.9,mat('#4d3b2c',1),1.5,.02,5.4,{cast:false}); thing(A,{id:'out',label:'Way out',at:[1.5,.8,6.1],hit:[2.2,1.7,.6],sx:1.5,sz:5.3,pin:.5,act:()=>G.enter('campus')}); }
  else wall(A,-9,6,9,6,.9,wc);
  A.spawn={campus:[1.5,4.8],lift:[-5.5,-4.6],idf:[5.6,-4.7],map:[0,1.5]};
  if(o.n){ // elevator
    box(s,2.1,2.4,.16,mat('#59666c',.5,.3),-5.5,1.2,-6.02); for(const k of[-.47,.47]) rbox(s,.9,2.14,.08,mat('#b4bdc0',.28,.75),-5.5+k,1.08,-5.93,{r:.01}); box(s,.02,2.14,.1,mat('#3a4247',.5),-5.5,1.08,-5.9);
    rbox(s,.14,.26,.05,mat('#d9dedf',.3,.6),-4.2,1.15,-5.88,{r:.02}); box(s,.05,.05,.02,mat('#ffab1f',.4,0,{emissive:0xffab1f,emissiveIntensity:1.5}),-4.2,1.2,-5.85,{cast:false});
    sign(s,.62,.34,-5.5,2.56,-5.88,'#15191c','#ffab1f',[[String(o.n),.8]]); block(A,-5.5,-6,2.1,.3);
    thing(A,{id:'lift',label:'Elevator',at:[-5.5,1.1,-5.9],hit:[2.2,2.4,.5],sx:-5.5,sz:-5.1,pin:2.25,act:()=>G.lift(o.n)}); }
  if(o.site){ const st=SITES[o.site]; // closet door, same build as IDF-A
    box(s,1.24,2.3,.16,mat('#59666c',.5,.3),5.6,1.15,-6.02);rbox(s,1.04,2.12,.1,mat('#8b979c',.4,.45),5.6,1.06,-5.94,{r:.01});cyl(s,.025,.025,.16,mat('#e0e4e4',.25,.9),5.96,1.05,-5.85,{rz:Math.PI/2});box(s,.7,.35,.02,mat('#6b777c',.5,.4),5.6,.4,-5.88);
    sign(s,.72,.44,5.6,1.72,-5.88,'#f0b429','#22272b',[[st.idf,.42,.33],['Level 2 badge',.27,.74]]);block(A,5.6,-6,1.2,.3);
    rbox(s,.18,.3,.07,mat('#22272b',.4),6.52,1.2,-5.87,{r:.03});A.led=new THREE.MeshStandardMaterial({color:0x330000,emissive:0xff2a1e,emissiveIntensity:3});box(s,.1,.045,.03,A.led,6.52,1.29,-5.82,{cast:false});
    thing(A,{id:'idfdoor',label:'Closet '+st.idf,at:[5.6,1.1,-5.9],hit:[1.3,2.4,.5],sx:5.6,sz:-5.2,pin:2.25,act:()=>G.idfDoor(o.site)}); }
  return A; }
/* a ticket's wall jack: plate, orange ring, the cord plugged in and the cord lying loose */
function jackAt(A,id,label,x,cord,loose,col,sx){ const s=A.sc,y=.62,z=-5.88,V=v=>new THREE.Vector3(...v),tube=p=>add(s,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(V)),50,.022,8),mat(col,.6)); A.tg=A.tg||{};
  rbox(s,.2,.3,.03,mat('#fbfaf5',.4),x,y,z,{r:.02,b:.006});box(s,.07,.06,.02,mat('#15181a',.6),x,y,z+.02,{cast:false});
  const ring=add(s,new THREE.RingGeometry(.24,.29,32),new THREE.MeshBasicMaterial({color:0xf0661c,transparent:true}),x,y,z+.03,{cast:false}); A.tg[id]={ring,cord:tube(cord),loose:tube(loose)};
  thing(A,{id:'jack',tk:id,label:'Wall jack '+label,at:[x,y+.08,z+.18],hit:[1,1.1,.7],sx:sx===undefined?x+.3:sx,sz:-5.0,pin:y+.33,act:()=>G.jack()}); }
function officeFloor(A,names,lines,cols,T){ const s=A.sc, D=[[-6.4,-2.4],[-2.8,-2.4],[-6.4,1.8],[-2.8,1.8]], skins=['#6b4329','#e3b594','#b98058','#8f5b3b'], hairs=['#15110e','#8a5a30','#201612','#b9bcbd'];
  D.forEach(([x,z],i)=>{ const dk=desk(A,x,z,{mug:cols[i]}); if(T&&T.i===i) T.sm=dk.sm;chair(s,x-.2,z-.75);const g=person({top:cols[i],skin:skins[i],hair:hairs[i],longHair:i%2,sit:1});g.position.x=x-.2;g.position.z=z-.72;s.add(g);block(A,x-.2,z-.8,.6,.6); chat(A,names[i],lines[i],x,z-.4,x+1.3,z-.5,{at:[x,.9,z-.4],hit:[1.8,1.8,1.6],pin:1.55,ntk:T&&T.i===i?T.id:undefined}); });
  if(T){ const [x,z]=D[T.i], jx=T.jx, ex=x+(jx<x?-.65:.65); A.scr=A.scr||{}; A.scr[T.id]=T.sm;
    thing(A,{id:'contact',tk:T.id,label:names[T.i],at:[x-.3,.9,z-.7],hit:[1,1.9,.8],sx:x+1.3,sz:z-.5,pin:1.6,act:()=>G.contact()});
    thing(A,{id:'pc',tk:T.id,label:names[T.i].split(' ')[0]+"'s PC",at:[x+.35,.9,z+.05],hit:[1.3,.9,.6],sx:x,sz:z+.9,pin:.98,act:()=>G.pc()});
    jackAt(A,T.id,T.label,jx,[[jx,.62,-5.84],[jx,.35,-5.62],[jx+.05,.03,-5.2],[(jx+ex)/2,.03,-4.2],[ex,.04,z-.6],[ex,.45,z-.42],[ex+.1,.75,z-.2]],[[jx-.25,.03,-5.4],[jx+.05,.03,-5.1],[(jx+ex)/2,.03,-4.2],[ex,.04,z-.6],[ex,.45,z-.42],[ex+.1,.75,z-.2]],T.col); }
  rbox(s,3,.08,1.4,mat('#c79a63',.55),4.6,.74,1.6,{r:.04});for(const a of[-1.2,1.2])cyl(s,.05,.05,.72,mat('#33383b',.5,.5),4.6+a,.36,1.6);block(A,4.6,1.6,3.1,1.5);for(const [x,z,r] of[[3.8,.6,0],[5.4,.6,0],[3.8,2.6,Math.PI],[5.4,2.6,Math.PI]])chair(s,x,z,r);
  plant(s,8.3,-5.2,1.2);block(A,8.3,-5.2,.5,.5);plant(s,-8.3,5.2,1.1);block(A,-8.3,5.2,.5,.5);
  for(const x of[-7.2,-2.4,1.6])  {box(s,1.3,1,.05,mat('#f3f0e7',.6),x,1.6,-5.88);box(s,1.18,.88,.03,mat('#9cc7d8',.15,.3,{emissive:0x9cc7d8,emissiveIntensity:.45}),x,1.6,-5.85,{cast:false});} }
function buildTower(){
  // ----- outside -----
  const C=W.areas.campus, cs=C.sc, pv=mat('#d6cdb9',.95); C.bounds[2]=77; C.look[2]=60;
  box(cs,40,.12,2.6,pv,58.9,.01,1.1,{cast:false}); for(const x of[50,68]) box(cs,3.2,.12,4.2,pv,x,.01,-2,{cast:false});
  // campus drive from the main lot past the cart pad to the tower, a link to the street, and a second parking lot
  C.slab(46.4,9,62.2,5,.03,C.asp); C.slab(33.2,5.9,7.2,1.5,.03,C.asp); C.slab(44,15,5,7.3,.028,C.asp); C.slab(60,13.4,26,4.1,.03,C.asp);
  for(let x=18;x<77;x+=2.4) box(cs,1.1,.02,.12,mat('#e9d9a0',.9),x,.035,9,{cast:false});
  for(let i=0;i<=8;i++) box(cs,.1,.02,3.6,mat('#f0efe8',.9),48.4+i*2.9,.04,13.6,{cast:false});
  [[49.85,13.6,'#7a8c94'],[55.65,13.5,'#a8372c'],[64.35,13.6,'#e4e2da'],[70.15,13.5,'#38607a']].forEach(([x,z,c],i)=>{car(cs,x,z,(i%2?1:-1)*Math.PI/2,c);block(C,x,z,2,4.4);});
  facade(cs,50,-4.2,14,8,4,'#cfd6d8','#33506b',50,'Marlow Tower'); block(C,50,-8.3,14.3,8); 
  { const body=mat('#cfd6d8',.9), glass=mat('#26394a',.22,.55); box(cs,13.6,10,7.6,body,50,9.6,-8.2); for(let f=0;f<3;f++){ box(cs,12.2,1.5,.08,glass,50,6.3+f*3.3,-4.37,{cast:false}); for(let i=-3;i<=3;i++) box(cs,.12,1.5,.1,body,50+i*1.74,6.3+f*3.3,-4.36,{cast:false}); }
    box(cs,14.1,.32,8.1,mat('#e9e4d8',.8),50,14.75,-8.2); box(cs,2.2,.9,1.6,mat('#b9bcbd',.6,.3),47,15.3,-8.6); }
  facade(cs,68,-4.2,13,7,4,'#d9c7a8','#8a4b2d',68,'Brightwell Insurance'); block(C,68,-7.6,13.3,7);
  for(const x of[50,68]) for(const k of[-1.5,1.5]) block(C,x+k,-2.85,.2,.2);
  for(const [x,z,k] of[[42.5,4.4,1],[58.6,4.6,1.05],[76,4.3,.95],[59.2,-5,1.1],[41.4,-4.8,1]]){ tree(cs,x,z,k,['#5f8a3d','#6d8f3a','#4e7d45'][Math.round(x)%3]); block(C,x,z,.7,.7); }
  for(let x=53.2;x<56.4;x+=.95) shrub(cs,x,-3.6,.4,'#6a8a45'); for(let x=62.6;x<65.4;x+=.95) shrub(cs,x,-3.6,.4); block(C,54.7,-3.6,3.6,.9);block(C,63.9,-3.6,3.4,.9);
  for(const x of[45,56,63,73]){cyl(cs,.05,.08,3.4,mat('#2d3338',.5,.5),x,1.7,-.7);cyl(cs,.24,.12,.3,mat('#fdf3d4',.4,0,{emissive:0xffe3a0,emissiveIntensity:.6}),x,3.5,-.7);cyl(cs,.3,.3,.05,mat('#2d3338',.5,.5),x,3.68,-.7);block(C,x,-.7,.3,.3);}
  thing(C,{id:'tower',label:'Marlow Tower',at:[50,1.2,-4],hit:[3,2.6,1],sx:50,sz:-2.9,pin:2.3,act:()=>G.enter('t1')});
  thing(C,{id:'b3',label:'Brightwell Insurance',at:[68,1.2,-4],hit:[3,2.6,1],sx:68,sz:-2.9,pin:2.3,act:()=>G.enter('b3')});
  C.spawn.t1=[50,-2.3]; C.spawn.b3=[68,-2.3];
  // ----- floors -----
  const tile=c=>new THREE.MeshStandardMaterial({roughness:.5,map:tex(256,256,(g,w,h)=>{g.fillStyle=c[0];g.fillRect(0,0,w,h);g.fillStyle=c[1];g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);noise(g,w,h,[c[0],c[1]],500,3);g.strokeStyle=c[2];g.lineWidth=2;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);},[9,6])});
  const carp=c=>new THREE.MeshStandardMaterial({roughness:1,map:tex(512,512,(g,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?c[0]:c[1];g.fillRect(i*128,j*128,128,128);}noise(g,w,h,[c[2],c[3]],4500,3);},[4.5,3])});
  // 1: lobby
  { const A=floorRoom('t1','Marlow Tower, lobby',{n:1,site:'T1',exit:1,floor:tile(['#d8d3c6','#cfc9ba','#bdb6a5'])}), s=A.sc;
    rbox(s,3.2,1,.75,mat('#33506b',.6),0,.5,-2.6,{r:.04});rbox(s,3.3,.06,.85,mat('#ece8dd',.4),0,1.03,-2.6,{r:.03});block(A,0,-2.6,3.3,.9);sign(s,1.8,.42,0,.6,-2.21,'#33506b','#f6efdd',[['Reception',.6]]);
    const r=person({top:'#33506b',leg:'#2d2a33',skin:'#c98f69',hair:'#2a1b14',longHair:1});r.position.set(0,0,-3.3);s.add(r);block(A,0,-3.3,.6,.5); chat(A,'Maya Ellis, reception','Morning. The cafeteria is on 2, Tidewater is on 3 and Kestrel is on 4. Each floor has its own network closet next to the elevator.',0,-3.1,1.9,-1.8,{pin:1.95,hit:[1.6,2,1],ntk:'lobby'});
    thing(A,{id:'contact',tk:'lobby',label:'Maya Ellis',at:[0,.9,-3.1],hit:[1.6,2,1],sx:1.9,sz:-1.8,pin:1.95,act:()=>G.contact()});
    rbox(s,.5,1.05,.36,mat('#e2e4e1',.5),2.3,.52,-4.7,{r:.04});A.scr={lobby:new THREE.MeshStandardMaterial({color:0x06080a,emissive:0x2f6f8f,emissiveIntensity:.9,roughness:.3})};{const q=box(s,.44,.34,.03,A.scr.lobby,2.3,1.22,-4.62,{cast:false});q.rotation.x=-.5;}rbox(s,.5,.4,.06,mat('#2b3237',.5),2.3,1.2,-4.66,{r:.02}).rotation.x=-.5;block(A,2.3,-4.7,.6,.5);sign(s,.5,.16,2.3,.8,-4.515,'#33506b','#f6efdd',[['Visitor sign-in',.5]]);
    thing(A,{id:'pc',tk:'lobby',label:'Lobby kiosk',at:[2.3,1,-4.6],hit:[.8,1.5,.6],sx:2.3,sz:-3.8,pin:1.7,act:()=>G.pc()});
    jackAt(A,'lobby','T1-05',1.4,[[1.4,.62,-5.84],[1.42,.3,-5.62],[1.7,.03,-5.25],[2.1,.04,-4.95],[2.25,.25,-4.88]],[[1.2,.03,-5.35],[1.5,.03,-5.2],[1.8,.03,-5.1],[2.1,.04,-4.95],[2.25,.25,-4.88]],'#4a9a4f',1.3);
    sign(s,2.6,1.3,0,1.9,-5.88,'#f6efdd','#26433f',[['Marlow Tower',.36,.2],['4  Kestrel Design Studio',.2,.44],['3  Tidewater Logistics',.2,.6],['2  Cafeteria',.2,.76],['1  Lobby',.2,.92]]);
    for(const z of[1,3.4]){rbox(s,2.4,.45,.85,mat('#7c4a35',.7),-6.4,.33,z,{r:.14,b:.05});rbox(s,2.4,.6,.26,mat('#6e402d',.7),-6.4,.62,z-.4,{r:.1,b:.05});block(A,-6.4,z-.1,2.5,1);} plant(s,-8.3,-5.2,1.3);block(A,-8.3,-5.2,.5,.5);plant(s,8.3,5.2,1.2);block(A,8.3,5.2,.5,.5);plant(s,3.2,-5.3,1);block(A,3.2,-5.3,.4,.4);
    const g=person({top:'#22304a',leg:'#22304a',skin:'#6b4329',hair:'#15110e'});g.position.set(7.4,0,3.6);g.rotation.y=-Math.PI/2;s.add(g);block(A,7.4,3.6,.6,.6); chat(A,'Security','All quiet. If you need a closet, your work order has to list it.',7.4,3.6,6.4,3.6,{pin:1.95}); }
  // 2: cafeteria
  { const A=floorRoom('t2','Marlow Tower, cafeteria',{n:2,site:'T2',floor:tile(['#e6e1d4','#c9d6d2','#b3bdb8'])}), s=A.sc; A.tg={};
    rbox(s,4.8,1,.8,mat('#c79a63',.6),-1.2,.5,-4.2,{r:.03});rbox(s,4.9,.06,.9,mat('#dfe3e3',.3,.5),-1.2,1.03,-4.2,{r:.03});block(A,-1.2,-4.6,4.9,1.9);
    add(s,new THREE.BoxGeometry(4.6,.5,.04),new THREE.MeshStandardMaterial({color:0xbfe0e6,transparent:true,opacity:.25,roughness:.05}),-1.2,1.33,-3.85,{cast:false});
    for(let i=0;i<6;i++) cyl(s,.2,.16,.09,mat(['#d9632f','#e7b63b','#6a8a45','#b8472f','#f2efe2','#8a5a3b'][i],.7),-3.1+i*.75,1.1,-4.3,{seg:16});
    for(const x of[.6]){rbox(s,.34,.3,.3,mat('#2b3237',.5),x,1.22,-4.2,{r:.03});box(s,.3,.2,.02,mat('#bfe6c9',.3,0,{emissive:0x9fe0b0,emissiveIntensity:.6}),x,1.34,-4.02,{cast:false});}
    [['#f2efe2','#b98058','#201612'],['#f2efe2','#6b4329','#15110e']].forEach(([t,k,h],i)=>{const g=person({top:t,leg:'#2d2a33',skin:k,hair:h,longHair:i});g.position.set(-2.5+i*2.2,0,-5.15);s.add(g);});
    // menu boards: the dining logo, then what is on today
    const logo=(g,x,y,k=1)=>{ g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='#ffb54a';g.beginPath();g.arc(40,40,40,0,7);g.fill();g.strokeStyle='#143a36';g.lineWidth=5;g.lineCap='round';
        g.beginPath();g.moveTo(28,18);g.lineTo(28,62);g.moveTo(20,18);g.lineTo(20,32);g.quadraticCurveTo(28,42,36,32);g.lineTo(36,18);g.stroke(); g.beginPath();g.ellipse(54,27,8,11,0,0,7);g.moveTo(54,38);g.lineTo(54,62);g.stroke();
        g.fillStyle='#f6efdd';g.font='700 34px Barlow, Arial, sans-serif';g.fillText('The Marlow Table',96,38);g.font='500 19px Barlow, Arial, sans-serif';g.fillStyle='#9fd3c9';g.fillText('Tower dining, floor 2',97,64);g.restore(); };
    const menu=(head,rows,foot)=>{ const t=tex(640,340,(g,w,h)=>{ g.fillStyle='#143a36';g.fillRect(0,0,w,h);g.fillStyle='#0f2e2b';g.fillRect(0,96,w,h-96);logo(g,22,10);
        g.fillStyle='#ffb54a';g.font='700 27px Barlow, Arial, sans-serif';g.fillText(head,26,134); rows.forEach(([n,pr],i)=>{ const y=172+i*36;g.font='500 24px Barlow, Arial, sans-serif';g.fillStyle='#eef5f2';g.textAlign='left';g.fillText(n,26,y);g.fillStyle='#ffd58f';g.textAlign='right';g.fillText(pr,w-26,y);g.textAlign='left'; });
        if(foot){g.fillStyle='#9fd3c9';g.font='500 18px Barlow, Arial, sans-serif';g.fillText(foot,26,h-14);} }); return new THREE.MeshStandardMaterial({color:0x111111,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.85,roughness:.35}); };
    [[-2.5,menu("Today's specials",[['Roast chicken with rice','8.50'],['Vegetable chili','6.75'],['Tomato basil soup','4.25'],['Garden salad bar','7.00']],'Lunch 11:30 to 2:00')],[-.3,menu('Grill and drinks',[['Cheeseburger','7.25'],['Grilled cheese','5.50'],['Fries','2.75'],['Coffee or tea','1.90']],'Breakfast 7:00 to 10:00')]].forEach(([x,m])=>{box(s,1.6,.85,.06,mat('#15191c',.5),x,2.05,-5.88);box(s,1.48,.73,.03,m,x,2.05,-5.84,{cast:false});});
    A.tvOn=menu('In the dining room today',[['Roast chicken with rice',''],['Vegetable chili',''],['Soup: tomato basil','']],'Fire drill Thursday at 2:00 PM');
    // the ticket's TV, its receiver cord and wall jack T2-06
    box(s,1.7,.95,.07,mat('#15191c',.5),2.6,1.9,-5.87);A.tv=new THREE.MeshStandardMaterial({color:0x06080a,emissive:0x000000,emissiveIntensity:.35,roughness:.3});A.tvMesh=box(s,1.58,.83,.03,A.tvOn,2.6,1.9,-5.83,{cast:false});rbox(s,.16,.1,.05,mat('#2b3237',.5),3.1,1.38,-5.86,{r:.01});
    thing(A,{id:'pc',tk:'cafe',label:'Dining room TV',at:[2.6,1.9,-5.8],hit:[1.8,1,.4],sx:2.2,sz:-4.9,pin:2.5,act:()=>G.pc()});
    thing(A,{id:'tvlook',ntk:'cafe',quiet:1,label:'Dining room TV',at:[2.6,1.9,-5.8],hit:[1.8,1,.4],sx:2.2,sz:-4.9,pin:2.5,act:()=>G.say('Dining room TV',"Today's specials and the building announcements. The picture comes over the network from a signage player.",[['OK',null,1]])});
    { const x=3.7,y=.62,z=-5.88,V=v=>new THREE.Vector3(...v),tube=p=>add(s,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(V)),40,.02,8),mat('#7a5cc0',.6));
      rbox(s,.2,.3,.03,mat('#fbfaf5',.4),x,y,z,{r:.02,b:.006});box(s,.07,.06,.02,mat('#15181a',.6),x,y,z+.02,{cast:false});
      const ring=add(s,new THREE.RingGeometry(.24,.29,32),new THREE.MeshBasicMaterial({color:0xf0661c,transparent:true}),x,y,z+.03,{cast:false});
      A.tg.cafe={ring,cord:tube([[x,y,z+.04],[x+.02,.85,z+.1],[3.4,1.2,z+.05],[3.15,1.36,z+.04]]),loose:tube([[x+.3,.05,z+.5],[x+.1,.5,z+.14],[3.4,1.2,z+.05],[3.15,1.36,z+.04]])};
      thing(A,{id:'jack',tk:'cafe',label:'Wall jack T2-06',at:[x,y+.08,z+.18],hit:[1,1.1,.7],sx:x+.1,sz:-5.0,pin:y+.33,act:()=>G.jack()}); }
    const rosa=person({top:'#8c3b58',leg:'#2d2a33',skin:'#b98058',hair:'#201612',longHair:1});rosa.position.set(1.7,0,-3.2);rosa.rotation.y=.5;s.add(rosa);block(A,1.7,-3.2,.6,.6);
    thing(A,{id:'contact',tk:'cafe',label:'Rosa Delgado',at:[1.7,.9,-3.2],hit:[.9,1.9,.8],sx:2.2,sz:-2.2,pin:1.95,act:()=>G.contact()});
    chat(A,'Rosa Delgado, cafeteria manager','Lunch rush starts at 11:30. The specials are up on the boards.',1.7,-3.2,2.2,-2.2,{ntk:'cafe',pin:1.95});
    // tables, and people at lunch
    const eat=[], looks=[['#4a6b8a','#6b4329','#15110e'],['#a8513f','#b98058','#201612'],['#5d7a55','#e3b594','#8a5a30'],['#c9b27a','#c98f69','#2a1b14'],['#5b4a7a','#8f5b3b','#1a1310'],['#e2e0d6','#d9a583','#b9bcbd'],['#2f8a7f','#a87650','#6b3f22']];
    [[-6.3,-.9,3],[-2.9,-.9,2],[.6,-.5,3],[4.2,-.9,2],[7,1.2,1],[-6.3,2.9,2],[-2.9,2.9,3],[.6,3.1,1],[4.2,2.9,3]].forEach(([x,z,n],ti)=>{
      cyl(s,.62,.62,.05,mat('#ece8dd',.45),x,.74,z,{seg:28});cyl(s,.06,.06,.72,mat('#8b979c',.4,.6),x,.37,z);cyl(s,.3,.34,.04,mat('#8b979c',.4,.6),x,.02,z,{seg:18});block(A,x,z,1.3,1.3);
      for(let i=0;i<4;i++){ const a=i*Math.PI/2+ti*.4, px=x+Math.cos(a)*.95, pz=z+Math.sin(a)*.95, ry=Math.atan2(-Math.cos(a),-Math.sin(a)); chair(s,px,pz,ry,'#b5562f');
        if(i<n){ const L=looks[(ti*3+i)%looks.length], g=person({top:L[0],skin:L[1],hair:L[2],longHair:(ti+i)%2,sit:1}); g.position.set(px,-.34,pz);g.rotation.y=ry;s.add(g); eat.push([g,ti*1.7+i*2.3]);
          const tx=x+Math.cos(a)*.34,tz=z+Math.sin(a)*.34; rbox(s,.36,.02,.26,mat('#7a8c94',.6),tx,.775,tz,{r:.02,ry});cyl(s,.1,.08,.02,mat('#f7f7f3',.4),tx,.795,tz,{seg:14});ball(s,.045,mat(['#d9632f','#e7b63b','#6a8a45'][i%3],.8),tx,.82,tz,{seg:8}); } } });
    A.tick.push(()=>{ for(const [g,ph] of eat){ const u=g.userData.parts, k=Math.max(0,Math.sin(W.t*1.6+ph)); if(u&&u.a2){ u.a2.rotation.x=-.55-.35*k; u.e2.rotation.x=-.75-1.1*k; u.a2.rotation.z=-.2*k; } } });
    plant(s,8.3,-5.2,1.2);block(A,8.3,-5.2,.5,.5);plant(s,-8.3,5.2,1.1);block(A,-8.3,5.2,.5,.5);
    rbox(s,.9,1.9,.75,mat('#a8372c',.5),8.35,.95,4.2,{r:.04});box(s,.02,1.2,.5,mat('#f2efe2',.3,0,{emissive:0xfff0d0,emissiveIntensity:.5}),7.89,1.1,4.2,{cast:false});block(A,8.35,4.2,1,.9); }
  // 3 and 4: offices
  { const A=floorRoom('t3','Tidewater Logistics, floor 3',{n:3,site:'T3',floor:carp(['#7f8f9a','#778894','#6b7c88','#93a2ac'])});
    officeFloor(A,['Aiko Mori','Ben Adeyemi','Carla Reyes','Dev Malhotra'],['Three trucks are late and the tracking board is fine, so for once it is not the network.','If you are here about the closet, it is the door by the elevator.','We moved in last spring. Half these wall jacks have never been used.','Everything is working today. Please do not jinx it.'],['#38607a','#b5562f','#4e6d5a','#5b4a7a'],{i:0,id:'aiko',label:'T3-01',jx:-7.7,col:'#2f6fd0'}); }
  { const A=floorRoom('t4','Kestrel Design Studio, floor 4',{n:4,site:'T4',floor:carp(['#8f8a80','#88837a','#7b766d','#a29d92'])});
    officeFloor(A,['Kira Novak','Leo Tanaka','Mina Okoye','Noah Silva'],['Big files all day up here. If the uplink ever goes, you will hear about it from all of us.','The plotter is on its own jack. Nobody is allowed to touch that cord.','Nice vest. Are you the one who fixes the Wi-Fi?','All good on my end, thanks for checking.'],['#c9a227','#3f7f73','#a8513f','#33506b'],{i:1,id:'leo',label:'T4-02',jx:-2.05,col:'#d9632f'}); }
  { const A=floorRoom('b3','Brightwell Insurance',{exit:1,floor:carp(['#86958a','#7e8e83','#718176','#9aa89d']),wallc:'#ece4d2'});
    officeFloor(A,['Farah Aziz','Gus Lindqvist','Helen Park','Ivan Petrov'],['Claims are slow today, so the network is not my problem right now.','Our line comes over from the tower, I think. Somebody told me that once.','If the phones drop again I will open a ticket, I promise.','Coffee is by the printer if you want one.'],['#8a4b2d','#4a6b8a','#6a8a45','#7a3f6d']);
    sign(A.sc,2.4,.6,4.6,1.9,-5.88,'#f6efdd','#8a4b2d',[['Brightwell Insurance',.34]]); }
  campusLook();
}
/* direction arrows: one for each accepted ticket whose building you are not in. On the campus they point at that building's door;
   indoors they point at the way out. Inside the right building there is no arrow: you are where you need to be. */
const BLD={office:'acc',t1:'tower',t2:'tower',t3:'tower',t4:'tower',base:'home',b3:'b3'};
function navSync(on){ if(!W.navs){ const sh=new THREE.Shape(); [[0,.55],[.34,.08],[.13,.08],[.13,-.4],[-.13,-.4],[-.13,.08],[-.34,.08]].forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}), rim=new THREE.MeshBasicMaterial({color:0xffffff});
    W.navs=[0,1,2,3,4,5].map(()=>{ const g=new THREE.Group(), mt=new THREE.MeshStandardMaterial({color:0xf0661c,emissive:0xf0661c,emissiveIntensity:.12,roughness:.7}), m=new THREE.Mesh(geo,mt), o=new THREE.Mesh(geo,rim);
      m.rotation.x=o.rotation.x=Math.PI/2; m.position.y=.05; o.position.y=.03; o.scale.set(1.22,1.14,1); o.position.z=-.01; g.add(o,m); g.userData.mt=mt; g.visible=false; return g; }); W.nav=W.navs[0]; }
  for(const g of W.navs){ g.visible=false; g.userData.tk=null; } const ob=$('obj'), wk=working(); ob.classList.toggle('tk',!!wk); if(wk) ob.style.setProperty('--tkc',tkc(wk));
  if(!S.accepted||S.over||S.practice||W.view!=='walk') return;
  const a=W.cur.name, here=a==='idf'?BLD[(SITES[S.closet]||SITES[tkSite()]).area]:BLD[a], L=live(W.cur), p=W.player.position, jobs=[];
  for(const k of mine()){ const b=BLD[SITES[TK[k].site||'A'].area]; if(b===here) continue;
    const id=a==='campus'?b:/^t[234]$/.test(a)?'lift':'out', t=L.find(x=>x.id===id); if(!t) continue;
    const far=Math.hypot(t.sx-p.x,t.sz-p.z); if(far<1.5) continue; jobs.push({k,t,far}); }
  let n=0; for(const j of jobs){ if(n>=W.navs.length) break; const same=jobs.filter(x=>x.t===j.t), i=same.indexOf(j), t=j.t, tx=j.far>9?t.at[0]:t.sx, tz=j.far>9?t.at[2]:t.sz, dx=tx-p.x, dz=tz-p.z, d=Math.hypot(dx,dz); if(d<.01) continue;
    /* tickets for the same building sit side by side, both pointing the same way */
    const g=W.navs[n++], ang=Math.atan2(dx,dz), off=(i-(same.length-1)/2)*.62*(a==='campus'?1.5:1), r=1.15+.18*on; if(g.parent!==W.cur.sc) W.cur.sc.add(g);
    g.visible=true; g.userData.tk=j.k; g.userData.mt.color.set(tkc(j.k)); g.userData.mt.emissive.set(tkc(j.k));
    g.position.set(p.x+dx/d*r+Math.cos(ang)*off,.12,p.z+dz/d*r-Math.sin(ang)*off); g.rotation.y=ang; g.scale.setScalar(a==='campus'?1.5:1); } }
/* per-frame state of the new places */
/* background sound indoors: a low murmur of people talking, now and then a keyboard, a far-off phone, or cutlery in the cafeteria.
   Everything is made from filtered noise and tones, no sound files. Levels per place: [room air, murmur, how often something happens] */
const AMB={ mix:{base:[.5,.18,.5],office:[.5,.7,1],t1:[.55,.4,.6],t2:[.45,1,1.2],t3:[.5,.5,1],t4:[.5,.45,1],b3:[.5,.5,1]},
  build(ac){ const buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),q=buf.getChannelData(0); let b=0; for(let i=0;i<q.length;i++){ b=(b+.02*(Math.random()*2-1))/1.02; q[i]=b*3.2+.25*(Math.random()*2-1); }
    const out=ac.createGain(); out.gain.value=0; out.connect(ac.destination); const src=()=>{ const s=ac.createBufferSource(); s.buffer=buf; s.loop=true; s.start(0,Math.random()*3); return s; };
    const room=ac.createGain(); room.gain.value=0; /* the air-handling hum was removed: nothing feeds this any more */
    const mur=ac.createGain(), mlp=ac.createBiquadFilter(); mlp.type='lowpass'; mlp.frequency.value=1700; mur.gain.value=0; mlp.connect(mur); mur.connect(out);
    /* each "voice" is a band of noise that swells and fades at the pace of speech */
    for(const [f,r,r2,lv] of [[310,2.7,.11,.9],[430,3.4,.07,.8],[560,2.2,.16,.7],[760,3.9,.09,.5],[240,1.9,.05,.8]]){ const bp=ac.createBiquadFilter(), g=ac.createGain(), o=ac.createOscillator(), og=ac.createGain(), o2=ac.createOscillator(), og2=ac.createGain();
      bp.type='bandpass'; bp.frequency.value=f; bp.Q.value=1.6; g.gain.value=lv*.5; o.frequency.value=r; og.gain.value=lv*.3; o2.frequency.value=r2; og2.gain.value=lv*.2; o.connect(og); og.connect(g.gain); o2.connect(og2); og2.connect(g.gain); o.start(); o2.start(); src().connect(bp); bp.connect(g); g.connect(mlp); }
    /* people talking: each talker is a buzzing voice pushed through two moving vowel filters, in syllables, with pauses between phrases. No words, just the sound of talk across a room */
    const talk=ac.createGain(), tlp=ac.createBiquadFilter(); tlp.type='lowpass'; tlp.frequency.value=2400; talk.gain.value=0; tlp.connect(talk); talk.connect(out);
    const lfo=(f,amt,to)=>{ const o=ac.createOscillator(),g=ac.createGain(); o.frequency.value=f; g.gain.value=amt; o.connect(g); g.connect(to); o.start(ac.currentTime+Math.random()*.01); return o; };
    for(const [f0,f1,f2,syl,phr,lv] of [[112,560,1180,3.3,.13,1],[205,690,1450,4.1,.09,.8],[138,500,1050,2.8,.17,.9],[228,740,1600,3.8,.11,.7],[98,470,980,3.1,.07,.85],[176,620,1320,4.4,.15,.75],[150,540,1240,3.6,.19,.7]]){
      const o=ac.createOscillator(), syg=ac.createGain(), phg=ac.createGain(); o.type='sawtooth'; o.frequency.value=f0; lfo(.31+Math.random()*.5,f0*.09,o.frequency); lfo(syl*.5,f0*.04,o.frequency);
      for(const [f,q,g0] of [[f1,5,1],[f2,7,.6]]){ const bp=ac.createBiquadFilter(), g=ac.createGain(); bp.type='bandpass'; bp.frequency.value=f; bp.Q.value=q; g.gain.value=g0; lfo(syl*.43+Math.random()*.3,f*.28,bp.frequency); o.connect(bp); bp.connect(g); g.connect(syg); }
      syg.gain.value=.5; lfo(syl,.5,syg.gain); phg.gain.value=lv*.42; lfo(phr,lv*.58,phg.gain); syg.connect(phg); phg.connect(tlp); o.start(); }
    return {ac,out,room,mur,talk,buf,next:0,area:''}; },
  /* a desk phone with a real bell: two bell tones fluttering about twenty times a second, ring, pause, ring */
  bell(A,at,len,vol){ const ac=A.ac,g=ac.createGain(),tr=ac.createGain(),m=ac.createOscillator(),mg=ac.createGain(); g.gain.setValueAtTime(0,at); g.gain.linearRampToValueAtTime(vol,at+.02); g.gain.setValueAtTime(vol,at+len-.05); g.gain.exponentialRampToValueAtTime(.0001,at+len+.5);
    tr.gain.value=.55; m.type='square'; m.frequency.value=21; mg.gain.value=.45; m.connect(mg); mg.connect(tr.gain); for(const f of[1360,1710,2740]){ const o=ac.createOscillator(); o.frequency.value=f*(1+(Math.random()-.5)*.004); o.connect(tr); o.start(at); o.stop(at+len+.6); } tr.connect(g); g.connect(A.out); m.start(at); m.stop(at+len+.6); },
  blip(A,f,at,len,vol,type){ const ac=A.ac,o=ac.createOscillator(),g=ac.createGain(); o.type=type||'sine'; o.frequency.value=f; g.gain.setValueAtTime(0,at); g.gain.linearRampToValueAtTime(vol,at+.008); g.gain.exponentialRampToValueAtTime(.0001,at+len); o.connect(g); g.connect(A.out); o.start(at); o.stop(at+len+.05); },
  tick(A,at,vol){ const ac=A.ac,s=ac.createBufferSource(),bp=ac.createBiquadFilter(),g=ac.createGain(); s.buffer=A.buf; bp.type='bandpass'; bp.frequency.value=2200+Math.random()*1800; bp.Q.value=2; g.gain.setValueAtTime(vol,at); g.gain.exponentialRampToValueAtTime(.0001,at+.035); s.connect(bp); bp.connect(g); g.connect(A.out); s.start(at,Math.random()*3,.05); },
  event(A,a){ const t=A.ac.currentTime+.05, r=Math.random();
    if(a==='t2'){ const n=1+Math.floor(Math.random()*3); for(let i=0;i<n;i++) AMB.blip(A,2600+Math.random()*2600,t+i*(.09+Math.random()*.2),.18,.035); if(r<.25) AMB.tick(A,t+.4,.12); }
    else if(r<.34){ const n=4+Math.floor(Math.random()*14); let x=t; for(let i=0;i<n;i++){ x+=.07+Math.random()*.16; AMB.tick(A,x,.05+Math.random()*.05); } }
    else if(r<.8){ const n=1+Math.floor(Math.random()*3), v=.006+Math.random()*.012; for(let i=0;i<n;i++) AMB.bell(A,t+i*3,1.15,v); }
    else if(r<.9){ AMB.blip(A,140,t,.12,.05,'triangle'); AMB.tick(A,t+.02,.1); }
    else { let x=t; for(let i=0;i<3;i++){ x+=.32+Math.random()*.1; AMB.blip(A,95,x,.07,.05,'triangle'); } } },
  sync(){ if(!U.ac||!S) return; const A=U.amb||(U.amb=AMB.build(U.ac)), ac=A.ac, t=ac.currentTime, a=W.cur?W.cur.name:'', m=!U.mute&&!document.hidden&&!U.menu&&S.accepted&&AMB.mix[a]||null;
    A.out.gain.setTargetAtTime(m?.5:0,t,m?.5:.15); if(!m){ A.area=''; return; }
    if(A.area!==a){ A.area=a; A.mur.gain.setTargetAtTime(m[1]*.05,t,.4); A.talk.gain.setTargetAtTime(m[1]*.12,t,.4); A.next=t+2+Math.random()*4; }
    if(t>A.next){ A.next=t+(3.5+Math.random()*7)/m[2]; AMB.event(A,a); } } };
function towerSync(on){ navSync(on); AMB.sync(); const me=tkSite(), t2=W.areas.t2;
  for(const n of[1,2,3,4]){ const a=W.areas['t'+n]; a.led.emissive.set(0x2bff6a); }
  for(const n of[1,2,3,4]){ const a=W.areas['t'+n]; for(const id in a.tg){ const g=a.tg[id], my=id===S.tk&&!S.errand; g.cord.visible=!my||(S.pcCord&&!S.loose); g.loose.visible=!g.cord.visible; g.ring.visible=my; g.ring.material.opacity=S.jackSeen?0:.35+.5*on;
    if(a.scr&&a.scr[id]&&!(my&&S.away)) a.scr[id].emissive.set(!my||svcOK()?0x2f6f8f:0x9a3028); } }
  const mine=S.tk==='cafe'&&!S.errand, l=mine&&!S.away?linkUp(tPort()):true, ok=mine&&!S.away?svcOK():true;
  if(!(mine&&S.away)){ t2.tvMesh.material=ok?t2.tvOn:t2.tv; t2.tv.emissive.set(l?0x30363a:0x000000); } }
/* the one closet room is dressed for whichever closet you walked into */
function closetDress(){ const A=W.areas.idf, st=SITES[S.closet]||SITES[tkSite()], f=A.fx.floor; A.title='Closet '+st.idf;
  if(!A.fx.maps){ A.fx.scuff=f.roughnessMap; A.fx.maps={vct:f.map,
    carpet:tex(512,512,(g,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#6f7a80':'#687379';g.fillRect(i*128,j*128,128,128);}noise(g,w,h,['#5b666c','#828d93'],5200,3);},[2.5,2.1]),
    concrete:tex(512,512,(g,w,h)=>{g.fillStyle='#9a9c98';g.fillRect(0,0,w,h);noise(g,w,h,['#8a8c88','#a8aaa6','#7d7f7b'],3800,6);g.strokeStyle='#7d7f7b';g.lineWidth=2;g.beginPath();g.moveTo(0,256);g.lineTo(512,256);g.stroke();},[2,1.7])}; }
  A.fx.carpet=st.floor!=='vct'; f.map=A.fx.maps[st.floor]; f.roughnessMap=A.fx.carpet?null:A.fx.scuff; f.roughness=1; f.clearcoat=A.fx.carpet?0:.12; f.needsUpdate=true; FX.was=null; }
Object.assign(G,{ lift(n){ G.sound('click'); G.open(`<div class="head"><h2>Elevator</h2><button data-a="x">Step out</button></div><p>You are on floor ${n}. Every floor has its own network closet by the elevator.</p>${[4,3,2,1].map(f=>`<button data-a="lift" data-n="${f}" ${f===n?'disabled':''}>${f}  ${FLOORS[f]}${f===n?' (you are here)':''}</button>`).join('')}`); } });
