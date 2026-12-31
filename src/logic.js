/* ===== Mission rules: state, cable physics, tester, console. No drawing in this file. ===== */
const PATCH_LEN = 5;
let TJ = 7, RUN_LEN = 145, WANT_VLAN = 20; // the jack this ticket is about; set by useTicket()
const PEOPLE_A = { // by wall jack number
  1:['Marcus Bell',20,118],2:['Priya Nair',20,124],3:['Owen Tate',20,131],4:['Lucia Ferro',20,96],5:['Sam Okafor',20,102],
  6:['Office printer',30,88],7:['Dana Whitfield',20,145],8:['Hana Sato',20,152],10:['Empty desk',20,167],11:['Theo Grant',20,171],
  13:['Wi-Fi access point',40,74],14:['Ines Costa',20,183],16:['Front desk',20,61],18:['Victoria Harlan',20,109]};
/* Marlow Tower: one closet per floor, same jack numbers as IDF-A so every rack is laid out alike. n: twelve names, then the floor's VLAN */
const PT=n=>{ const v=n[12]||20; return {1:[n[0],v,112],2:[n[1],v,126],3:[n[2],v,134],4:[n[3],v,91],5:[n[4],v,105],6:[n[5],n[5]==='Office printer'?30:v,83],7:[n[6],v,148],8:[n[7],v,156],10:['Empty desk',v,163],11:[n[8],v,174],13:['Wi-Fi access point',40,71],14:[n[9],v,186],16:[n[10],v,64],18:[n[11],v,117]}; };
const PEOPLE_T1=PT(['Lobby desk','Security desk','Door controller','Mail room','Lobby kiosk','Office printer','Building manager','Loading dock','Lobby display','Parking gate','Intercom','Facilities office']);
const PEOPLE_T2=PT(['Cafe register 1','Cafe register 2','Kitchen screen','Menu board left','Menu board right','Dining room TV','Vending kiosk','Chef office','Catering desk','Coffee bar till','Time clock','Rosa Delgado',60]); for(const j of [3,4,5,6]) PEOPLE_T2[j][1]=50;
const PEOPLE_T3=PT(['Aiko Mori','Ben Adeyemi','Carla Reyes','Dev Malhotra','Elena Popov','Office printer','Farid Nasser','Grace Lin','Hugo Brandt','Isla Moreau','Front desk','Jonas Weber',70]);
const PEOPLE_T4=PT(['Kira Novak','Leo Tanaka','Mina Okoye','Noah Silva','Olga Ruiz','Office printer','Pavel Dvorak','Quinn Hart','Rhea Kapoor','Seth Coleman','Studio desk','Tess Lindgren',80]);
let PEOPLE=PEOPLE_A;
const SITES={A:{id:'A',idf:'IDF-A',sw:'ACC-SW01',pre:'A',area:'office',floor:'vct',people:PEOPLE_A},
  T1:{id:'T1',idf:'IDF-T1',sw:'TWR-SW01',pre:'T1',area:'t1',floor:'concrete',people:PEOPLE_T1},T2:{id:'T2',idf:'IDF-T2',sw:'TWR-SW02',pre:'T2',area:'t2',floor:'vct',people:PEOPLE_T2},
  T3:{id:'T3',idf:'IDF-T3',sw:'TWR-SW03',pre:'T3',area:'t3',floor:'carpet',people:PEOPLE_T3},T4:{id:'T4',idf:'IDF-T4',sw:'TWR-SW04',pre:'T4',area:'t4',floor:'carpet',people:PEOPLE_T4}};
const tkSite=()=>!S||S.errand||!TK[S.tk]?'A':TK[S.tk].site||'A', site=()=>SITES[S&&S.away?S.away.site:tkSite()];
/* most text was written for IDF-A; other closets swap in their own names */
const sx=t=>{ if(typeof t!=='string'||!S) return t; const s=site(); return s.id==='A'?t:t.replace(/IDF-A/g,s.idf).replace(/ACC-SW01/g,s.sw); };
const VLANS = {1:'default',10:'MGMT',20:'ACCOUNTING',30:'PRINTERS',40:'WIRELESS',50:'SIGNAGE',60:'POINT-OF-SALE',70:'TIDEWATER',80:'KESTREL',99:'PARKING'};
const CABLE_COLORS = ['#2f6fd0','#2f6fd0','#d9dde0','#e0b020','#2f6fd0','#4a9a4f','#8d959b'];
const CAUSES = {
  A:'Bad patch cable in the closet', B:'Broken connection behind the wall jack',
  C:'Switch port shut down', D:'Switch port in the wrong VLAN',
  E:'Failed network card in the device', F:'Dead switch hardware',
  P:'Loose cord at the wall jack', Q:'Laptop not seated in its dock', G:'Failed access point', W:'Patch cord on the wrong switch port'};
let S = null;
/* ===== Tickets ===== */
const NEWS={A:'A phone installer was in that closet yesterday afternoon.',C:'We did get a notice that somebody was tidying up the switch last night.'};
const TK={
  dana:{wo:'WO-1047',title:'Accounting is down',jack:7,open:480,due:1020,people:1,fast:240,good:360,sb:[40,20],db:40,who:'Dana Whitfield',first:'Dana',faults:['A','B','C','D'],causes:['B','E','D','A','F','C'],permit:true,base:180,full:6,
    pri:'Medium',why:'One person, payroll due at five',brief:'Dana has no network and cannot run payroll.',
    where:'She works at Harlan & Moss Accounting',device:"Dana's PC",cord:'PC cord',place:'glass office at the back',
    hello:"Oh good, you're here. My computer has no network at all, and I have payroll to run today.",late:'Payroll was due at five. I had to call the bank and ask for another day.',waiting:"Any luck? I'm still staring at this.",thanks:'Still working. Thank you!',
    ask1:"What's on your screen?",down:"It says the network cable is unplugged. But look, it's right there in the wall.",noaddr:"It says it's connected, then right under that, no internet. Payroll won't open at all.",
    only:'Just me, I think. Marcus and Priya are working away out there. I have payroll due at five.',
    news:{A:"Not at my desk. "+NEWS.A+" And I bumped the desk into the wall on Monday, but it kept working after that.",B:"I slid my desk back yesterday and it hit the wall plate. A phone installer was in the closet too, but I was still working when he left.",C:"I haven't touched anything. "+NEWS.C+" And the cleaners vacuumed in here, if that matters.",D:"This was a spare office. I only moved in this morning and it hasn't worked once. The last person here never had any trouble."},
    ok:"Payroll just opened. Everything's loading. You're a lifesaver!",nocord:"There's nothing plugged into my wall jack. The cord is just lying on the floor.",still:'Nope. It still says the network cable is unplugged.',stillAddr:"It says connected, but still no internet. Payroll won't open."},
  wifi:{wo:'WO-1052',title:'Office Wi-Fi is out',jack:13,open:480,due:720,people:22,fast:240,good:360,sb:[60,30],db:80,who:'Ines Costa',first:'Ines',faults:['A','B','C','D','G'],causes:['C','B','G','A','D','F'],permit:true,base:240,full:6,
    pri:'High',why:'Outage: 22 phones and tablets offline',brief:'Nobody in the building can use the Wi-Fi. Ines at the front desk called it in.',
    where:'Front desk, Harlan & Moss Accounting',device:'Wi-Fi access point',cord:'access point cord',place:'front desk',
    hello:"Thank goodness. The Wi-Fi is out for the whole floor. Card readers, tablets, everyone's phones. The access point is on the back wall.",late:"It's past noon and the Wi-Fi has been out all morning. We've been writing card numbers down by hand. The access point is on the back wall.",waiting:'Still no Wi-Fi. People keep asking me.',thanks:'Wi-Fi is still good. Thank you!',
    ask1:'What are people seeing?',down:"The network name is gone completely. And there's normally a blue light on that access point. It's off.",noaddr:"They can join the Wi-Fi, but nothing loads after that. The light on the access point went amber.",
    only:'Everyone on Wi-Fi. The people with a cable at their desk are fine.',
    news:{A:"Nothing out here. "+NEWS.A+" A painter was up against the back wall on Monday too, but Wi-Fi was fine after.",B:"A painter had a ladder against the back wall yesterday, right by the access point. A phone installer was in the closet as well, but Wi-Fi was up when he left.",C:"Not that I saw. "+NEWS.C+" And the painters finished on Monday, if that matters.",D:"Your company hung a brand new access point this morning. The old one worked fine. This one has never worked.",G:"The power blinked during the storm last night, for a second maybe. And the painters finished up back there on Monday."},
    ok:"There it is! The card reader is back, and my phone just joined. You saved the day.",nocord:"The cord is hanging off the access point. Shouldn't that go into the wall?",still:'No, the network name is still missing. The light is off.',stillAddr:'I can join, but nothing loads. The light is still amber.'},
  marcus:{wo:'WO-1061',title:"Marcus can't get online",jack:1,who:'Marcus Bell',first:'Marcus',faults:['A','B','C','D'],causes:['A','C','E','B','D','F'],permit:true,base:160,full:6,open:600,due:840,people:1,fast:240,good:360,sb:[40,20],db:40,
    pri:'Medium',why:'One person, client meeting at two',brief:'Marcus was working fine this morning, and then his network dropped.',
    where:'Open desks, Harlan & Moss Accounting',device:"Marcus's PC",cord:'PC cord',place:'open desks, by the back wall',
    hello:"Hey, over here. I was in the middle of a tax return and everything stopped. I have a client at two.",late:"My client meeting was at two. I did it with a paper notepad.",waiting:'Nothing yet on my end.',thanks:'All good here. Thanks!',
    ask1:"What's on your screen?",down:'Network cable unplugged, it says. I never touched it.',noaddr:"It says connected, no internet. I can't open a single file.",
    only:"Just me. Priya's right there and she's fine.",
    news:{A:"I heard somebody in the closet around ten, moving things around. And I moved my chair mat this morning, if that counts.",B:"My chair rolled back and hit the wall plate around ten. Somebody was in the closet about then too, but I was still online when they left.",C:"An email went out about cleaning up unused switch ports. I also got a new mouse today. That's about it.",D:"I got an email saying my desk was being moved to a new network group. I don't know what that means. I also got a new mouse."},
    ok:"I'm back in, and it saved my work. You're the best.",nocord:'My cord is just hanging there. Should it be plugged in?',still:'Still says the cable is unplugged.',stillAddr:'Connected, but still no internet.'},
  priya:{wo:'WO-1064',title:'Month-end close is stuck',jack:2,who:'Priya Nair',first:'Priya',faults:['A','B','C','D'],causes:['D','B','F','C','A','E'],permit:true,base:200,full:6,open:690,due:960,people:1,fast:240,good:360,sb:[50,25],db:60,
    pri:'High',why:'One person, but the books close at four',brief:'Priya is closing the books for the month, and her PC lost the network.',
    where:'Open desks, Harlan & Moss Accounting',device:"Priya's PC",cord:'PC cord',place:'open desks, near the hall',
    hello:"Please tell me this is quick. The books close at four and I can't reach the ledger.",late:'The books closed at four without us. We get to explain that one tomorrow.',waiting:'The ledger is still out of reach.',thanks:'Still connected. Thank you.',
    ask1:"What's on your screen?",down:"It says the network cable is unplugged. I checked, it's in.",noaddr:"It says I'm connected, but there's no internet and no ledger.",
    only:'Only me, as far as I can tell. Marcus is still typing.',
    news:{A:"The cleaning crew had the closet door open at lunch. They also vacuumed along this wall, but I was online after that.",B:"The vacuum caught the wall plate at lunch. It's been a little crooked since. The closet door was open for a while too.",C:"I got a message from the help desk saying my port looked unused and would be turned off. I ignored it. The cleaners came by at lunch as well.",D:"The help desk called about moving some desks to other networks. They had my desk number wrong, I think. The cleaners came by at lunch as well."},
    ok:"The ledger is open. We're going to make it.",nocord:"My cord isn't plugged into the wall.",still:'No, it still says unplugged.',stillAddr:'Connected, but no ledger.'},
  exec:{wo:'WO-1058',title:"Managing partner's laptop offline",jack:18,open:480,due:630,people:1,fast:120,good:210,sb:[50,25],db:50,who:'Victoria Harlan',first:'Ms. Harlan',faults:['P','Q'],causes:['D','P','E','C','Q','A'],permit:false,base:200,full:4,vip:true,
    pri:'VIP',why:'Managing partner, board call at 10:30',brief:'Victoria Harlan says her whole network is down. She has already phoned your manager.',
    where:'Corner office, Harlan & Moss Accounting',device:"Ms. Harlan's laptop",cord:'laptop dock cord',place:'corner office by the entrance',
    hello:'Finally. My whole network is down and I have a board call at ten-thirty.',late:'My board call was at ten-thirty. I took it on my phone, in the hallway.',waiting:'My call is coming up. Where are we?',thanks:'Everything is working. I can take it from here.',
    ask1:'What does your screen show?',down:'No internet. Nothing opens. I assume the entire building is down.',noaddr:'No internet. Nothing opens.',
    only:'I have no idea. I need mine working.',
    news:{P:'The cleaners moved the furniture in here last night. I expect my office back the way I left it.',Q:"No. I took the laptop to a meeting this morning, put it right back, and it hasn't worked since."},
    ok:"The board deck just opened. Good. What was it?",nocord:'There is a cord lying on my floor. Is that supposed to be there?',still:'Still nothing. I am watching the clock.',stillAddr:'Still nothing. I am watching the clock.'}
};
/* a walk with no ticket: meeting a vendor */
TK.cafe={wo:'WO-1066',site:'T2',pname:'DINING-TV',title:'Cafeteria TV has no picture',jack:6,open:570,due:720,people:60,fast:300,good:420,sb:[40,20],db:40,who:'Rosa Delgado',first:'Rosa',faults:['D','W'],causes:['D','W','A','B','E','C'],permit:true,base:200,full:7,
    pri:'Medium',why:'Lunch menu and announcements are dark',brief:'The big TV in the cafeteria dining room shows no picture. It gets its picture over the network.',
    where:'Cafeteria, floor 2 of Marlow Tower',device:'Dining room TV',cord:'TV receiver cord',place:'cafeteria on floor 2',
    hello:"Hi. The dining room TV has been blank since we opened. It normally shows the menu and the building announcements. The little box behind it plugs into the wall, not into a cable box.",late:'Lunch is over and that TV stayed dark the whole time. People kept asking what the special was.',waiting:'Still blank. The menu boards over the counter are fine, it is just that one.',thanks:'The TV is still up. Thank you!',
    ask1:'What does the TV show?',down:'It says no signal, and the little box behind it has no light at all.',noaddr:'It says the receiver is waiting for the network. The light on the little box is on, though.',
    only:'Just that TV. The two menu boards and the registers are all working.',
    news:{D:'Facilities told me the closet on this floor was tidied up last night and some unused ports were cleaned up. The TV was fine yesterday.',W:'A contractor was in the closet on this floor yesterday adding a line for the new coffee bar. The TV was fine before that.'},
    ok:'There is the menu! Right before the lunch rush too. Thank you.',nocord:'The cord from the little box is just hanging there. It is not in the wall.',still:'Still says no signal.',stillAddr:'Still says it is waiting for the network.'};
TK.lobby={wo:'WO-1061',site:'T1',pname:'LOBBY-KIOSK',title:'Lobby kiosk is offline',jack:5,open:510,due:690,people:1,fast:240,good:360,sb:[40,20],db:40,who:'Maya Ellis',first:'Maya',faults:['A','C','D'],causes:['C','A','D','B','E','F'],permit:true,base:180,full:6,
    pri:'Low',why:'Visitors cannot sign in on the kiosk',brief:'The visitor sign-in kiosk in the Marlow Tower lobby has no network.',
    where:'Reception, Marlow Tower lobby',device:'Lobby kiosk',cord:'kiosk cord',place:'lobby on floor 1',
    hello:'Hi there. The sign-in kiosk by the wall stopped working, so I am writing visitor badges by hand. Its cord goes into the wall behind it.',late:'It is nearly lunch and I have written forty badges by hand. The kiosk is still by the wall, still broken.',waiting:'Still down. I have a line of visitors.',thanks:'The kiosk is still working. Thank you!',
    ask1:'What does the kiosk show?',down:'It says the network cable is unplugged. It looks plugged in to me.',noaddr:'It says connected, and then no internet. The sign-in page never loads.',
    only:'Just the kiosk. My own computer is fine, and so is the security desk.',
    news:{A:"Nothing out here. "+NEWS.A+" The floor polishers were through the lobby on Monday, but the kiosk worked after.",C:"I have not touched it. "+NEWS.C+" And the polishers were here Monday, if that matters.",D:'Facilities swapped the kiosk for a new one this morning. The old one worked. This one never has.'},
    ok:'The sign-in page is back. No more handwriting. Thank you!',nocord:'The kiosk cord is lying on the floor. It is not in the wall.',still:'No, it still says the cable is unplugged.',stillAddr:'It says connected, but the sign-in page still will not load.'};
TK.aiko={wo:'WO-1073',site:'T3',pname:'A-MORI',title:'Tidewater dispatcher is offline',jack:1,open:630,due:840,people:1,fast:240,good:360,sb:[40,20],db:40,who:'Aiko Mori',first:'Aiko',faults:['A','B','C'],causes:['B','C','A','D','E','F'],permit:true,base:180,full:6,
    pri:'High',why:'Dispatcher cannot route trucks',brief:'Aiko at Tidewater Logistics on floor 3 has no network and cannot dispatch.',
    where:'Tidewater Logistics, floor 3 of Marlow Tower',device:"Aiko's PC",cord:'PC cord',place:'first desk on floor 3',
    hello:'Thanks for coming up. My PC dropped off the network and I have three trucks waiting on routes.',late:'Those trucks left without routes. I have been on the phone all afternoon fixing it.',waiting:'Anything yet? The drivers keep calling.',thanks:'Still connected. Thank you!',
    ask1:"What's on your screen?",down:'It says the network cable is unplugged. I can see it in the wall from here.',noaddr:'It says connected, then no internet. The dispatch board will not open.',
    only:'Only me. Ben next to me is fine.',
    news:{A:"Nothing at my desk. "+NEWS.A+" I did roll my chair over the cord last week, but it worked after that.",B:'I pulled my desk out from the wall yesterday to find a pen, and pushed it back hard. It was working when I went home, I think.',C:"I have not changed anything. "+NEWS.C+" And we had the carpets cleaned, if that matters."},
    ok:'The dispatch board is loading. You just saved my afternoon.',nocord:'There is nothing in my wall jack. The cord is on the floor.',still:'Still says the cable is unplugged.',stillAddr:'Connected, but still no internet.'};
TK.leo={wo:'WO-1079',site:'T4',pname:'L-TANAKA',title:'Kestrel designer has no network',jack:2,open:780,due:960,people:1,fast:240,good:360,sb:[40,20],db:40,who:'Leo Tanaka',first:'Leo',faults:['B','D','W'],causes:['D','W','B','A','E','C'],permit:true,base:180,full:7,
    pri:'Medium',why:'Client files due at four',brief:'Leo at Kestrel Design Studio on floor 4 cannot reach the file server.',
    where:'Kestrel Design Studio, floor 4 of Marlow Tower',device:"Leo's PC",cord:'PC cord',place:'second desk on floor 4',
    hello:'Hey. I cannot get to the file server and I have a client package due at four.',late:'The package went out late. The client was not happy.',waiting:'Any news? The clock is running on this file.',thanks:'Still up. Thanks again!',
    ask1:"What's on your screen?",down:'It says the network cable is unplugged, but the cord is in the wall.',noaddr:'It says connected, then no internet. The file server will not open.',
    only:'Just me. Kira and Mina are both working.',
    news:{B:'We rearranged the desks on Friday. Mine got shoved up against the wall plate. It worked for a while after that.',D:'I only moved to this desk this morning. It has not worked once. The person before me never had a problem.',W:'A contractor was in the closet on this floor yesterday putting in a line for the new plotter. I was fine before that.'},
    ok:'The server is back. I can send the package. Thank you!',nocord:'Nothing is plugged into my wall jack. The cord is on the floor.',still:'It still says the cable is unplugged.',stillAddr:'Connected, but still no internet.'};
const ERR={wo:'WO-1070',title:'Vendor visit',who:'Luis Ortega',first:'Luis',jack:7,due:1020,pri:'Medium',why:'Battery swap',brief:'',where:'Front door',device:"Dana's PC",cord:'PC cord',place:'front door',permit:true,fast:1,good:2,sb:[0,0]};
const tk=()=>S.errand?ERR:TK[S.tk];
/* a reopened ticket gets a new deadline, kept with the day */
/* everything is scored in points; speed and deadline bonuses sit on the same scale as the 1000-point quality score */
for(const k in TK){ TK[k].sb=TK[k].sb.map(x=>x*5); TK[k].db*=5; }
const LEVELS=[[0,'Trainee'],[5000,'Junior Engineer'],[15000,'Network Engineer'],[35000,'Senior Engineer'],[70000,'Lead Engineer'],[120000,'Network Architect']]; // placeholder tiers
const levelOf=p=>{ let i=0; while(LEVELS[i+1]&&p>=LEVELS[i+1][0]) i++; return {name:LEVELS[i][1],next:LEVELS[i+1]||null}; }, num=n=>Math.round(n).toLocaleString('en-US');
for(const k in TK){ const due=TK[k].due; Object.defineProperty(TK[k],'due',{get:()=>(typeof U!=='undefined'&&U.day&&U.day.due&&U.day.due[k])||due}); }
/* wiring code of each wall jack. The open desks were wired to T568A, the rest to T568B */
const JCODE={1:'A',2:'A',3:'A',4:'A'};
function useTicket(id){ PEOPLE=SITES[TK[id].site||'A'].people; TJ=TK[id].jack; RUN_LEN=PEOPLE[TJ][2]; WANT_VLAN=PEOPLE[TJ][1]; }
const PAIRS=['1-2','3-6','4-5','7-8'];
const WIRES=[['1-2',0,'white-orange'],['1-2',1,'orange'],['3-6',0,'white-green'],['4-5',1,'blue'],['4-5',0,'white-blue'],['3-6',1,'green'],['7-8',0,'white-brown'],['7-8',1,'brown']];
const swapA=t=>t.replace(/orange|green/,w=>w==='orange'?'green':'orange'), wname=i=>S.code==='A'?swapA(WIRES[i][2]):WIRES[i][2];
const pick = a => a[Math.floor(Math.random()*a.length)];

function newState(id, fault, lastFault){
  useTicket(id); const T0=TK[id];
  const pool = T0.faults.filter(f=>f!==lastFault);
  fault = fault || pick(pool);
  // choose 14 switch ports, roughly in jack order but swapped around so cables must be traced
  let ports;
  do {
    const all=[...Array(24)].map((_,i)=>i+1);
    while(all.length>14) all.splice(Math.floor(Math.random()*all.length),1);
    for(let i=0;i<all.length-1;i++) if(Math.random()<.55) [all[i],all[i+1]]=[all[i+1],all[i]];
    ports=all;
  } while(ports[Object.keys(PEOPLE).indexOf(String(TJ))]===TJ);
  const bp=pick([0,1,2]);
  const s={v:2,tk:id,fault,code:JCODE[TJ]||'B',dark:0,permit:T0.permit,manner:0,lead:false,tool:null,box:false,bpair:bp,wires:[...Array(8)].map((_,i)=>fault==='B'&&WIRES[i][0]===PAIRS[bp]?0:2),loose:fault==='P',apDead:fault==='G',ride:null,park:{scooter:[31.4,3.5],kart:[34.6,3.6]},calls:0,ladder:false,ladderUp:false,hand:null,undocked:fault==='Q',t:0,area:'campus',accepted:false,talked:false,pcSeen:false,jackSeen:false,verified:false,over:false,
    ports:{},startup:{},cables:{},runOpen:fault==='B',pcCord:true,plateOpen:false,remote:null,ev:{},blind:false,
    dropped:{},wrong:{},notes:[],visited:{campus:1},laptop:false,unlocked:false,bounced:0,on:{},pos:{}};
  for(let p=1;p<=24;p++) s.ports[p]={admin:false,vlan:99,name:''};
  Object.keys(PEOPLE).forEach((j,i)=>{
    const [who,vlan]=PEOPLE[j], p=ports[i];
    s.ports[p]={admin:true,vlan,name:who==='Office printer'?'PRINTER':who==='Wi-Fi access point'?'WIFI-AP':''};
    s.cables[j]={port:p,sw:true,pn:true,bad:null,color:pick(CABLE_COLORS)};
  });
  s.cables[TJ].color='#2f6fd0';
  const dp=s.ports[s.cables[TJ].port];
  if(fault==='A') s.cables[TJ].bad=pick(['open','short','cross']);
  if(fault==='C') dp.admin=false;
  if(fault==='D') dp.vlan=99;
  if(fault==='W'){ // the cord sits in the nearest spare port, not the port that was set up for this device
    const p0=s.cables[TJ].port, free=[...Array(24)].map((_,i)=>i+1).filter(p=>!Object.values(s.cables).some(c=>c.port===p)), q=free.sort((a,b)=>Math.abs(a-p0)-Math.abs(b-p0))[0];
    s.ports[p0].name=T0.pname||'TV'; s.ports[q]={admin:true,vlan:99,name:''}; s.cables[TJ].port=q; s.want=p0; s.base=JSON.parse(JSON.stringify(s.ports)); }
  s.startup=JSON.parse(JSON.stringify(s.ports));
  S=s; S.on=onlineMap();
  return s;
}
const tPort = () => S.cables[TJ].port;
/* wall jack slots 1 to 8, in order: pair and colour name */
const jackOfPort = p => { for(const j in S.cables) if(S.cables[j].port===+p) return +j; return null; };
const pathOK = j => { const c=S.cables[j]; return !!c && c.sw && c.pn && !c.bad && !(+j===TJ && S.runOpen); };
function linkUp(p){ if(S.dark>S.t) return false; // the switch is restarting
  const j=jackOfPort(p); if(!j||!S.ports[p].admin||!pathOK(j)) return false;
  if(j===10) return false;
  return j!==TJ || (S.pcCord&&!S.loose&&!S.undocked&&!S.apDead);
}
const online = j => linkUp(S.cables[j].port) && S.ports[S.cables[j].port].vlan===PEOPLE[j][1];
const svcOK = () => online(TJ);
function onlineMap(){ const m={}; for(const j in S.cables) if(+j!==TJ&&+j!==10) m[j]=online(j); return m; }
/* call after every change; returns the people who just lost service */
function recheck(){
  if(S.away) return {lost:[],back:[]}; // looking at a closet that is not on the ticket
  const now=onlineMap(), lost=[], back=[];
  for(const j in now){ if(S.on[j]&&!now[j]){lost.push(PEOPLE[j][0]);S.dropped[PEOPLE[j][0]]=1;} if(!S.on[j]&&now[j]) back.push(PEOPLE[j][0]); }
  S.on=now; if(!svcOK()) S.verified=false;
  return {lost,back};
}
const unsaved = () => JSON.stringify(S.ports)!==JSON.stringify(S.startup);
function note(t){ t=sx(t); if(!S.notes.includes(t)) S.notes.push(t); }
function markFix(kind){ if(S.away) return; if(S.fault===kind && !S.ev[kind]) S.blind=true; }

/* ----- physical actions ----- */
/* move a loose switch end to another port */
function movePlug(j,p){ const c=S.cables[j]; if(+j===TJ&&S.fault==='W'&&p===S.want) markFix('W'); note(`Moved the switch end of ${jk(j)} from port ${c.port} to port ${p}.`); c.port=p; return setPlug(j,'sw',true); }
function setPlug(j,end,on){ S.cables[j][end]=on; if(end==='pn'&&on&&+j===TJ&&S.remote==='panel') S.remote=null; return recheck(); }
function reseat(j){ // a reseat drops the link for a moment
  const c=S.cables[j],a=c.sw,b=c.pn; c.sw=c.pn=false; const r=recheck(); c.sw=a;c.pn=b; recheck(); return r; }
function replaceCable(j){
  const c=S.cables[j]; const live=c.sw||c.pn; let r={lost:[],back:[]};
  if(live){ const a=c.sw,b=c.pn; c.sw=c.pn=false; r=recheck(); c.sw=a;c.pn=b; }
  if(c.bad){ markFix('A'); c.bad=null; note(`Fitted a new patch cable on panel ${jk(j)}.`); }
  else { S.wrong['Replaced a good patch cable']=1; note(`Replaced the patch cable on panel ${jk(j)}.`); }
  c.sw=c.pn=true; c.color='#ef6a1f'; if(+j===TJ&&S.remote==='panel') S.remote=null; recheck(); return r; }
/* punch one slot; returns what happened */
function punchSlot(i){
  if(S.wires[i]===0) return 'empty';
  if(S.wires[i]===2){ if(S.fault!=='B'){ S.wrong['Re-punched a good wall jack']=1; note(`Re-punched wall jack ${jk(TJ)}.`); } return 'again'; }
  S.wires[i]=2;
  if(S.wires.every(w=>w===2)){ markFix('B'); S.runOpen=false; note(`Punched the loose pair back down on wall jack ${jk(TJ)}.`); recheck(); return 'done'; }
  return 'seated'; }
const jk = j => site().pre+'-'+String(j).padStart(2,'0');

/* ----- cable tester -----
   Pairs: 1-2 orange, 3-6 green, 4-5 blue, 7-8 brown */
function wireTest(from){
  const ok=len=>PAIRS.map(p=>({p,st:'ok',at:len}));
  if(from.k==='patch'){
    const c=S.cables[from.j], pairs=ok(PATCH_LEN);
    if(c.bad==='open') pairs[1]={p:'3-6',st:'open',at:PATCH_LEN};
    if(c.bad==='short') pairs[1]={p:'3-6',st:'short',at:PATCH_LEN};
    if(c.bad==='cross'){ pairs[1]={p:'3-6',st:'cross',at:PATCH_LEN}; pairs[2]={p:'4-5',st:'cross',at:PATCH_LEN}; }
    if(c.bad){ S.ev.A=1; note(`Tester: patch cable from panel ${jk(from.j)} FAILS its wire map.`); }
    else note(`Tester: patch cable from panel ${jk(from.j)} passes.`);
    return {pairs,len:PATCH_LEN,far:'loop',farText:'Loopback port on tester',
      verdict:c.bad?({open:`Open at ${PATCH_LEN} ft`,short:`Short at ${PATCH_LEN} ft`,cross:'Crossed pairs'})[c.bad]:'Pass',good:!c.bad,
      hint:c.bad?'This cord is bad. Replace it.':'This cord is good. That clears the cord only, not the whole path.'};
  }
  if(from.k==='jack'){
    const c=S.cables[TJ]; let len=RUN_LEN, far=S.remote==='panel'?'remote':'end', pairs;
    if(c.pn){ len+=PATCH_LEN; far=c.sw?'switch':'end'; }
    pairs=ok(len);
    if(c.pn&&c.bad==='open') pairs[1]={p:'3-6',st:'open',at:len};
    if(c.pn&&c.bad==='short') pairs[1]={p:'3-6',st:'short',at:len};
    if(S.runOpen) pairs[S.bpair]={p:PAIRS[S.bpair],st:'open',at:2};
    return finish(pairs,len,far,{switch:'Switch port',remote:'Remote on panel '+jk(TJ),end:'Loose end, no remote'}[far],'jack');
  }
  // from a patch panel port, looking out toward the wall
  const j=from.j;
  if(!PEOPLE[j]) return {pairs:PAIRS.map(p=>({p,st:'open',at:0})),len:0,far:'end',farText:'Nothing terminated',verdict:'No cable',good:null,hint:'This panel port has no cable run behind it.'};
  const len=PEOPLE[j][2]; let far=j===TJ?(S.remote==='jack'?'remote':S.pcCord?'pc':'end'):'pc';
  const pairs=ok(len); if(j===TJ&&S.runOpen) pairs[S.bpair]={p:PAIRS[S.bpair],st:'open',at:RUN_LEN-2};
  return finish(pairs,len,far,{remote:'Remote on wall jack '+jk(TJ),pc:'Device plugged in',end:'Loose end, no remote'}[far],'panel '+jk(j),j);
}
function finish(pairs,len,far,farText,where,j){
  const bad=pairs.find(p=>p.st!=='ok'); let verdict,good,hint;
  if(bad){ good=false; verdict=(bad.st==='open'?'Open':'Short')+` at ${bad.at} ft`;
    hint=bad.st==='open'?`Pair ${bad.p} stops ${bad.at} ft from where you are testing. The run is ${len} ft in all.`:`Pair ${bad.p} is touching itself ${bad.at} ft from where you are testing. The run is ${len} ft in all.`;
    note(`Tester from ${where}: pair ${bad.p} ${bad.st} at ${bad.at} ft.`);
    if(S.runOpen&&bad.p===PAIRS[S.bpair]) S.ev.B=1; else if(S.cables[TJ].bad) S.ev.A=1;
  } else if(far==='remote'){ good=true; verdict='Pass'; hint=`All four pairs reach the remote, ${len} ft. That clears this cable, not the switch port.`; note(`Tester from ${where}: passes to the remote, ${len} ft.`); }
  else { good=null; verdict=`${len} ft, no fault seen`; hint=far==='end'?'Nothing on the far end. Leave the remote there for a full wire map.':'Without the remote, crossed pairs cannot be ruled out.';
    note(`Tester from ${where}: ${len} ft, no open or short seen.`); }
  return {pairs,len,far,farText,verdict,good,hint,code:(j===undefined||j===TJ)?S.code:JCODE[j]||'B'};
}
function portCheck(from){ // from {k:'jack'} or {k:'sw',p}
  let p, path=true;
  if(from.k==='jack'){ p=tPort(); path=pathOK(TJ); }
  else if(from.k==='sw') p=from.p;
  else return {link:false,text:'No switch on this end. You are looking out toward the desk.'};
  const cfg=S.ports[p], at=from.k==='jack'?'wall jack '+jk(TJ):`switch port ${p}`;
  if(!path||!cfg.admin){
    note(`Port check at ${at}: no link.`);
    if(typeof stkAuto==='function') stkAuto('tester',`Tester at ${from.k==='jack'?jk(TJ):'port '+p}\nNo link, no PoE`);
    if(from.k==='sw'&&S.fault==='C'&&p===tPort()&&!cfg.admin) S.ev.C=1;
    return {link:false,text:from.k==='sw'?'No link straight from the switch port. No cable is involved here.':'No link pulse and no PoE. This could be cable, or the switch port itself.'};
  }
  if(S.fault==='D'&&p===tPort()&&cfg.vlan!==WANT_VLAN) S.ev.D=1;
  if(S.fault==='W'&&p===tPort()&&p!==S.want) S.ev.W=1;
  if(S.apDead&&p===tPort()&&from.k==='jack') S.ev.G=1;
  note(`Port check at ${at}: 1 Gb/s, VLAN ${cfg.vlan}, Gi1/0/${p}.`);
  if(typeof stkAuto==='function') stkAuto('tester',`Tester at ${from.k==='jack'?jk(TJ):'port '+p}\n${site().sw} Gi1/0/${p}${cfg.name?' ('+cfg.name+')':''}\nVLAN ${cfg.vlan} ${VLANS[cfg.vlan]||''}\nIP ${cfg.vlan===99||!VLANS[cfg.vlan]||cfg.vlan===1?'no reply':`10.20.${cfg.vlan}.${from.k==='jack'?50+TJ:199}`}`);
  return {link:true,rows:[['Link','1000 Mb/s, full duplex'],['VLAN',`${cfg.vlan} ${VLANS[cfg.vlan]||''}`],['Switch',site().sw],['Port',`Gi1/0/${p}`],['PoE','30 W, class 4'],
    ['Address',cfg.vlan===99||!VLANS[cfg.vlan]||cfg.vlan===1?'No reply to request':`10.20.${cfg.vlan}.${from.k==='jack'?50+TJ:199}`]]};
}

/* ===== Console ===== */
const CLI={mode:'user',iface:null,hist:[],
  set:'',host:'',prompt(){ return (this.host||site().sw)+({user:'>',priv:'#',config:'(config)#',if:'(config-if)#'})[this.mode]; },
  reset(){ this.mode='user'; this.iface=null; }};
const pad=(s,n)=>String(s).padEnd(n);
const LIVE=()=>{ // did the player just see Dana's port state?
  const p=S.ports[tPort()];
  if(S.fault==='C'&&!p.admin) S.ev.C=1;
  if(S.fault==='D'&&p.vlan!==WANT_VLAN) S.ev.D=1;
  if(S.fault==='W'&&tPort()!==S.want) S.ev.W=1; };
const macOf=j=>`5c2a.7e10.${(0x1a00+j*0x17).toString(16)}`;
const SHOW={
  ipint(){ if(S.fault==='C') LIVE(); note('Console: checked interface summary.');
    let o='Interface              IP-Address      OK? Method Status                Protocol\n';
    o+='Vlan1                  unassigned      YES NVRAM  administratively down down\nVlan10                 10.20.10.5      YES NVRAM  up                    up\n';
    for(let p=1;p<=24;p++){ const a=S.ports[p].admin,u=linkUp(p);
      o+=pad('GigabitEthernet1/0/'+p,23)+pad('unassigned',16)+'YES unset  '+pad(!a?'administratively down':u?'up':'down',22)+(u?'up':'down')+'\n'; }
    return o+pad('Te1/1/1',23)+pad('unassigned',16)+'YES unset  '+pad('up',22)+'up'; },
  status(){ LIVE(); note('Console: checked port status list.');
    let o='Port      Name               Status       Vlan       Duplex  Speed Type\n';
    for(let p=1;p<=24;p++){ const c=S.ports[p],u=linkUp(p);
      o+=pad('Gi1/0/'+p,10)+pad(c.name,19)+pad(!c.admin?'disabled':u?'connected':'notconnect',13)+pad(c.vlan,11)+(u?'a-full a-1000':'  auto   auto')+' 10/100/1000BaseTX\n'; }
    return o+'Te1/1/1   UPLINK-MDF         connected    trunk        full    10G SFP-10GBase-LR'; },
  vlan(){ if(S.fault==='D') LIVE(); note('Console: checked the VLAN list.');
    let o='VLAN Name                             Status    Ports\n---- -------------------------------- --------- -------------------------------\n';
    const ids=new Set(Object.keys(VLANS).map(Number)); 
    for(const v of [...ids].sort((a,b)=>a-b)){
      const ps=[];for(let p=1;p<=24;p++) if(S.ports[p].vlan===v) ps.push('Gi1/0/'+p);
      const lines=[];for(let i=0;i<ps.length;i+=3) lines.push(ps.slice(i,i+3).join(', ')+(i+3<ps.length?',':''));
      o+=pad(v,5)+pad(VLANS[v],33)+pad('active',10)+(lines[0]||'')+'\n'; for(const l of lines.slice(1)) o+=' '.repeat(48)+l+'\n'; }
    return o.trimEnd(); },
  mac(){ if(S.fault==='D') LIVE(); note('Console: checked the MAC address table.');
    let o='          Mac Address Table\n-------------------------------------------\n\nVlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n',n=1;
    o+='  10    5c2a.7e00.0001    DYNAMIC     Te1/1/1\n';
    for(let p=1;p<=24;p++) if(linkUp(p)){ n++; o+=pad(String(S.ports[p].vlan).padStart(4),8)+pad(macOf(jackOfPort(p)),18)+pad('DYNAMIC',12)+'Gi1/0/'+p+'\n'; }
    return o+'Total Mac Addresses for this criterion: '+n; },
  run(f){ if(f.p===tPort()) LIVE(); note(`Console: read the config of ${f.short}.`);
    if(!f.p) return `Building configuration...\n\nCurrent configuration : 68 bytes\n!\ninterface TenGigabitEthernet1/1/1\n description UPLINK-MDF\n switchport mode trunk\nend`;
    const c=S.ports[f.p], b=['interface '+f.long]; if(c.name) b.push(' description '+c.name);
    b.push(` switchport access vlan ${c.vlan}`,' switchport mode access'); if(!c.admin) b.push(' shutdown'); b.push('end');
    return `Building configuration...\n\nCurrent configuration : ${b.join('\n').length} bytes\n!\n`+b.join('\n'); }
};
function parseIface(t){
  let m=/^(g[a-z]*)(\d+)\/(\d+)\/(\d+)$/i.exec(t);
  if(m&&'gigabitethernet'.startsWith(m[1].toLowerCase())&&m[2]==='1'&&m[3]==='0'&&+m[4]>=1&&+m[4]<=24) return {p:+m[4],short:'Gi1/0/'+ +m[4],long:'GigabitEthernet1/0/'+ +m[4]};
  m=/^(te[a-z]*)1\/1\/1$/i.exec(t); if(m&&'tengigabitethernet'.startsWith(m[1].toLowerCase())) return {p:0,uplink:true,short:'Te1/1/1',long:'TenGigabitEthernet1/1/1'};
  m=/^(v[a-z]*)(\d+)$/i.exec(t); if(m&&'vlan'.startsWith(m[1].toLowerCase())&&['1','10'].includes(m[2])) return {p:0,vlan:+m[2],short:'Vl'+m[2],long:'Vlan'+m[2]};
  return null;
}
const DENY=()=>'Command authorization failed.\n(Permit '+tk().wo+' covers access ports Gi1/0/1 to Gi1/0/24 on this switch only.)';
function setCfg(fn){ const p=S.ports[CLI.iface.p]; const was=linkUp(CLI.iface.p); fn(p);
  const r=recheck(), is=linkUp(CLI.iface.p), n=CLI.iface.long; let o='';
  if(was!==is) o=`%LINK-${is?3:5}-${is?'UPDOWN':'CHANGED'}: Interface ${n}, changed state to ${is?'up':p.admin?'down':'administratively down'}\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${n}, changed state to ${is?'up':'down'}`;
  return {out:o,lost:r.lost}; }
const doPing=ip=>{ let ok=ip==='10.20.10.5'||ip==='10.20.20.1'||ip==='10.20.10.1';
  const m=/^10\.20\.(\d+)\.(\d+)$/.exec(ip); if(m&&+m[2]>50) for(const j in PEOPLE) if(50+ +j===+m[2]&&PEOPLE[j][1]===+m[1]) ok=online(j);
  if(/^10\.20\.[34]0\.1$/.test(ip)) ok=true;
  note(`Console: ping ${ip} ${ok?'worked':'failed'}.`);
  return `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:\n${ok?'!!!!!':'.....'}\nSuccess rate is ${ok?100:0} percent (${ok?5:0}/5)`+(ok?', round-trip min/avg/max = 1/2/4 ms':''); };
const save=()=>{ S.startup=JSON.parse(JSON.stringify(S.ports)); note('Console: saved the configuration.'); return 'Building configuration...\n[OK]'; };
/* Command tree. h: help text, r: run, k: next words, a: argument {t:type,h:help,r:run} */
const showTree=priv=>({h:'Show running system information',k:{
  interfaces:{h:'Interface status and configuration',k:{status:{h:'Show interface line status',r:SHOW.status}}},
  ip:{h:'IP information',k:{interface:{h:'IP interface status and configuration',k:{brief:{h:'Brief summary of IP status and configuration',r:SHOW.ipint}}}}},
  mac:{h:'MAC configuration',k:{'address-table':{h:'MAC forwarding table',r:SHOW.mac}}},
  ...(priv?{'running-config':{h:'Current operating configuration',k:{interface:{h:'Show interface configuration',a:{t:'iface',h:'GigabitEthernet1/0/1-24, TenGigabitEthernet1/1/1',r:f=>f.vlan?`interface ${f.long}\n${f.vlan===10?' ip address 10.20.10.5 255.255.255.0':' no ip address\n shutdown'}\nend`:SHOW.run(f)}}}}}:{}),
  vlan:{h:'VTP VLAN status',k:{brief:{h:'VTP all VLAN status in brief',r:SHOW.vlan}}}}});
const pingT={h:'Send echo messages',a:{t:'ip',h:'Ping destination address (A.B.C.D)',r:doPing}};
const ifaceCmd={h:'Select an interface to configure',a:{t:'iface',h:'GigabitEthernet1/0/1-24',r:f=>{ if(!f.p) return DENY(); CLI.mode='if';CLI.iface=f;return ''; }}};
const endMsg='%SYS-5-CONFIG_I: Configured from console by console';
const ends={end:{h:'Return to privileged EXEC mode',r:()=>{CLI.mode='priv';return endMsg;}}};
const TREE={
  user:()=>({enable:{h:'Turn on privileged commands',r:()=>{CLI.mode='priv';return '';}},exit:{h:'Exit from the EXEC',r:()=>({close:true})},ping:pingT,show:showTree(false)}),
  priv:()=>({configure:{h:'Enter configuration mode',k:{terminal:{h:'Configure from the terminal',r:()=>{CLI.mode='config';return 'Enter configuration commands, one per line.  End with CNTL/Z.';}}}},
    copy:{h:'Copy from one file to another',k:{'running-config':{h:'Copy from current system configuration',k:{'startup-config':{h:'Copy to startup configuration',r:save}}}}},
    disable:{h:'Turn off privileged commands',r:()=>{CLI.mode='user';return '';}},exit:{h:'Exit from the EXEC',r:()=>({close:true})},ping:pingT,show:showTree(true),
    write:{h:'Write running configuration to memory',r:save,k:{memory:{h:'Write to NV memory',r:save}}}}),
  config:()=>({do:{h:'To run exec commands in config mode',rest:1},...ends,exit:{h:'Exit from configure mode',r:ends.end.r},interface:ifaceCmd}),
  if:()=>({do:{h:'To run exec commands in config mode',rest:1},...ends,exit:{h:'Exit from interface configuration mode',r:()=>{CLI.mode='config';return '';}},interface:ifaceCmd,
    no:{h:'Negate a command or set its defaults',k:{shutdown:{h:'Shutdown the selected interface',r:()=>setCfg(p=>{ if(!p.admin&&CLI.iface.p===tPort()) markFix('C'); p.admin=true; })}}},
    shutdown:{h:'Shutdown the selected interface',r:()=>setCfg(p=>{p.admin=false;})},
    switchport:{h:'Set switching mode characteristics',k:{access:{h:'Set access mode characteristics of the interface',k:{vlan:{h:'Set VLAN when interface is in access mode',a:{t:'vlan',h:'<1-4094>  VLAN ID of the VLAN when this port is in access mode',
      r:v=>{ if(!VLANS[v]) return `% VLAN ${v} does not exist on this switch. Configuration not changed.`; return setCfg(p=>{ if(CLI.iface.p===tPort()&&v===WANT_VLAN&&p.vlan!==v){ markFix('D'); markFix('W'); } p.vlan=v; }); }}}}},
      mode:{h:'Set trunking mode of the interface',k:{access:{h:'Set trunking mode to ACCESS unconditionally',r:()=>''}}}}}})
};
function toks(line){ const out=[],re=/\S+/g;let m;while(m=re.exec(line)) out.push({w:m[0],i:m.index});return out; }
function resolve(line,mode){
  let node={k:TREE[CLI.set+mode]()}, ts=toks(line), i=0, arg;
  while(i<ts.length){
    const t=ts[i], w=t.w.toLowerCase();
    if(node.k){ const ks=Object.keys(node.k), hit=ks.includes(w)?[w]:ks.filter(k=>k.startsWith(w));
      if(hit.length>1) return {err:'amb'};
      if(hit.length){ node=node.k[hit[0]]; i++; if(node.rest) return {node,rest:ts[i]?line.slice(ts[i].i):'',off:ts[i]?ts[i].i:line.length}; continue; } }
    if(node.a&&arg===undefined){ const ty=node.a.t; let txt=t.w,used=1,val=null;
      if(ty==='iface'||ty==='riface'){ if(/^[a-z]+$/i.test(txt)){ if(!ts[i+1]) return {err:'inc'}; txt+=ts[i+1].w; used=2; } val=(ty==='iface'?parseIface:parseRs)(txt); }
      if(ty==='ipmask'){ if(!ts[i+1]) return {err:'inc'}; const q=/^(\d{1,3})(\.\d{1,3}){3}$/; used=2; val=q.test(txt)&&q.test(ts[i+1].w)&&(txt+'.'+ts[i+1].w).split('.').every(x=>+x<256)?[txt,ts[i+1].w]:null; }
      if(ty==='ip'){ const m=/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(txt); val=m&&m.slice(1).every(x=>+x<256)?txt:null; }
      if(ty==='vlan') val=/^\d+$/.test(txt)&&+txt>=1&&+txt<=4094?+txt:null;
      if(!val) return {err:'inv',at:ts[i+used-1].i};
      arg=val; i+=used; node={r:node.a.r}; continue; }
    return {err:'inv',at:t.i,first:i===0};
  }
  return {node,arg};
}
function runCli(line,modeOver,off=0){
  const mode=modeOver||CLI.mode; if(!line.trim()||line.trim()[0]==='!') return {out:''};
  const r=resolve(line,mode), plen=CLI.prompt().length+off;
  if(r.err==='amb') return {out:`% Ambiguous command:  "${line.trim()}"`};
  if(r.err==='inc') return {out:'% Incomplete command.'};
  if(r.err==='inv') return {out: r.first&&toks(line).length===1&&(mode==='user'||mode==='priv') ? '% Unknown command or computer name, or unable to find computer address' : ' '.repeat(plen+r.at)+"^\n% Invalid input detected at '^' marker."};
  if(r.node.rest) return r.rest.trim()?runCli(r.rest,'priv',off+r.off):{out:'% Incomplete command.'};
  if(!r.node.r) return {out:'% Incomplete command.'};
  if(modeOver&&/^(ex|di|en|con)/i.test(line.trim())) return {out:'% Invalid input detected.'};
  const o=r.node.r(r.arg); return typeof o==='string'?{out:o}:{out:'',...o};
}
function helpCli(line){ // what "?" prints for the text typed so far
  let mode=CLI.mode, m; if((mode==='config'||mode==='if')&&(m=/^\s*do\s+/.exec(line))){ line=line.slice(m[0].length); mode='priv'; }
  const sp=line===''||/\s$/.test(line), ts=toks(line), last=sp?'':ts.pop().w.toLowerCase();
  const r=resolve(sp?line:line.slice(0,line.length-last.length),mode);
  if(r.err) return '% Unrecognized command';
  const n=r.node, out=[];
  if(n.k) for(const k of Object.keys(n.k).sort()) if(k.startsWith(last)) out.push(sp?'  '+pad(k,18)+n.k[k].h:k);
  if(n.a) out.push('  '+n.a.h);
  if(sp&&n.r) out.push('  <cr>');
  return out.length?(sp?out.join('\n'):out.join('  ')):'% Unrecognized command';
}
function tabCli(line){ if(!line||/\s$/.test(line)) return line; let mode=CLI.mode,pre='',m;
  if((mode==='config'||mode==='if')&&(m=/^\s*do\s+/.exec(line))){pre=m[0];line=line.slice(m[0].length);mode='priv';}
  const ts=toks(line), last=ts.pop().w.toLowerCase(), base=line.slice(0,line.length-last.length), r=resolve(base,mode);
  if(r.err||!r.node.k) return pre+line; const hit=Object.keys(r.node.k).filter(k=>k.startsWith(last)); return pre+(hit.length===1?base+hit[0]+' ':line); }

/* ===== Score ===== */
function score(answer){
  const rows=[], n=Object.keys(S.dropped).length, wrong=Object.keys(S.wrong), right=answer===S.fault, min=S.t/60;
  // config drift on ports that had nothing to do with the ticket
  for(let p=1;p<=24;p++) if(p!==tPort()){ const j=jackOfPort(p), b=S.base&&S.base[p], v=b?b.vlan:j?PEOPLE[j][1]:99, a=b?b.admin:!!j; if(S.ports[p].vlan!==v||S.ports[p].admin!==a) wrong.push(`Left Gi1/0/${p} changed`); }
  for(const j in S.cables) if(+j!==TJ&&!(S.cables[j].sw&&S.cables[j].pn)) wrong.push(`Left panel ${jk(j)} unplugged`);
  rows.push(['Right cause on the ticket',right?300:0,300,right?CAUSES[S.fault]:'You wrote: '+CAUSES[answer]]);
  rows.push(['Proved it before fixing it',S.blind?0:200,200,S.blind?'You changed the right thing without evidence first.':'A test or command showed the fault before you touched it.']);
  rows.push(['Checked with the user',S.verified?150:0,150,S.verified?`${tk().first} confirmed it works.`:`You closed without asking ${tk().first}.`]);
  rows.push(['Kept everyone else online',Math.max(0,150-50*n),150,n?Object.keys(S.dropped).slice(0,4).join(', ')+(n>4?` and ${n-4} more`:'')+' lost service.':'Nobody else noticed.']);
  if(tk().vip) rows.push(['Handled the executive well',S.manner*50,100,['She felt brushed off.','Fine, but one answer landed badly.','She felt looked after.'][S.manner]]);
  else rows.push(['Switch config saved',unsaved()?0:100,100,unsaved()?'Your change is lost at the next reboot.':'Running and startup configs match.']);
  const tp=Math.round(Math.max(0,Math.min(1,(15-min)/(15-tk().full)))*100); rows.push(['Time on site',tp,100,`${Math.floor(min)} min ${String(Math.floor(S.t%60)).padStart(2,'0')} s. Full marks under ${tk().full} min on the job.`]);
  if(wrong.length) rows.push(['Unneeded work',-75*wrong.length,0,wrong.join('. ')+'.']);
  if(S.calls>1) rows.push(['Extra calls to Ray',-25*(S.calls-1),0,'The first call is free.']);
  if(S.bounced) rows.push(['Ticket bounced back',-100*S.bounced,0,`Closed while ${tk().first} was still down.`]);
  let total=Math.max(0,rows.reduce((a,r)=>a+r[1],0));
  // an insulted executive outweighs good technical work: the complaint cuts the whole quality score
  if(tk().vip&&S.talked&&S.manner<2){ const cut=total-Math.round(total*(S.manner?.5:.25)); rows.push(['Complaint from the executive',-cut,0,S.manner?'One remark insulted her. She reported it. Quality is halved.':'She felt talked down to throughout and reported it. Quality is cut to a quarter.']); total-=cut; }
  return {rows,total,complaint:!!(tk().vip&&S.talked&&S.manner<2),pay:total,grade:total>=930?'Outstanding':total>=800?'Solid work':total>=600?'Got there':'Needs a second look'};
}
const EXPLAIN={
  A:()=>`The patch cable between panel ${jk(TJ)} and switch port ${tPort()} was bad. The port light was off and the console said notconnect, which only tells you there is no link. The clue was the cord itself: unplugged and tested on its own, it failed. A test from the wall would show most of these faults at ${RUN_LEN+5} ft, 5 ft past the end of the ${RUN_LEN} ft run, which also puts it in the closet.`,
  B:()=>`One pair had come loose on the back of wall jack ${jk(TJ)}. The patch cable was good, so the closet was not to blame. The clue was distance: ${RUN_LEN-2} ft from the closet on a ${RUN_LEN} ft run, or 2 ft from the wall. Both put the break right behind the faceplate.`,
  C:()=>`Port Gi1/0/${tPort()} had been shut down in the config. The cable was good from end to end, but the light stayed off. The clue was the console: the port said disabled, not notconnect, while still sitting in VLAN ${WANT_VLAN}. Unused ports here are parked in VLAN 99.`,
  D:()=>`Port Gi1/0/${tPort()} was in VLAN 99, the parking VLAN, instead of VLAN ${WANT_VLAN}. The clue was the light: it was on. With a good link and no address, cable was never the problem. A port check at the wall or a look at the port status shows the wrong VLAN.`,
  P:()=>`The cord had been pulled half out of wall jack ${jk(TJ)} when the cleaners moved the furniture. The clue was at the wall: the clip was not latched. Nothing in the closet was wrong. The fix took seconds, but an executive ticket still gets a fast visit, a calm answer and a full check.`,
  W:()=>`The patch cord for ${jk(TJ)} was landed on the wrong switch port. Port Gi1/0/${S.want} carries the description for this device and sits in VLAN ${WANT_VLAN}, but the cord was in a spare port parked in VLAN 99. The clue was the port check: link was up, so the cable was fine, but the port number and VLAN did not match the one set up for the device. Moving the cord to the labelled port fixes it, and so does setting the port it is on to VLAN ${WANT_VLAN}. ${S.tk==='cafe'?" On a real network this port often leads on to a signage server, so the VLAN has to match the server's.":''}`,
  G:()=>`The access point itself had died. The clue was the tester's link light: plugged into wall jack ${jk(TJ)} it showed link, the right VLAN and full power, so the whole path from the switch was good. A device that stays dark on a good jack is the bad part.`,
  Q:()=>`The laptop was resting on its dock but not clicked in, so it had no wired network. The clue was the dock light: it was off. Nothing in the wall or the closet was wrong. The fix took seconds, but an executive ticket still gets a fast visit, a calm answer and a full check.`};

/* ===== The working day: 8 AM to 5 PM. One real second is 25 seconds on the clock. ===== */
/* ----- closets that are not on the current ticket: each keeps its own healthy rack, to look at but not to change ----- */
function genCloset(id){ const pe=SITES[id].people, all=[...Array(24)].map((_,i)=>i+1), o={ports:{},cables:{}}; while(all.length>14) all.splice(Math.floor(Math.random()*all.length),1);
  for(let i=0;i<all.length-1;i++) if(Math.random()<.55) [all[i],all[i+1]]=[all[i+1],all[i]];
  for(let p=1;p<=24;p++) o.ports[p]={admin:false,vlan:99,name:''};
  Object.keys(pe).forEach((j,i)=>{ o.ports[all[i]]={admin:true,vlan:pe[j][1],name:''}; o.cables[j]={port:all[i],sw:true,pn:true,bad:null,color:pick(CABLE_COLORS)}; }); o.startup=JSON.parse(JSON.stringify(o.ports)); return o; }
function siteLeave(){ const a=S&&S.away; if(!a) return; S.ports=a.ports;S.startup=a.startup;S.cables=a.cables;S.on=a.on; S.away=null; useTicket(S.tk); }
function siteEnter(id){ if(!SITES[id]) id=tkSite(); if(S.away) siteLeave(); S.closet=id; if(id===tkSite()) return;
  S.other=S.other||{}; const o=S.other[id]||(S.other[id]=genCloset(id)); S.away={site:id,ports:S.ports,startup:S.startup,cables:S.cables,on:S.on};
  S.ports=o.ports;S.startup=o.startup;S.cables=o.cables; PEOPLE=SITES[id].people; TJ=10; S.on=onlineMap(); }
const DAY_LEN=1296, END=1020, dayMin=t=>480+t*25/60;
const clockText=m=>{m=Math.floor(m+1e-6);const h=Math.floor(m/60);return ((h+11)%12+1)+':'+String(m%60).padStart(2,'0')+(h<12?' AM':' PM');};
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function newDay(n,last={}){ const f={}; for(const k in TK) f[k]=pick(TK[k].faults.filter(x=>x!==last[k])); return dayPlus({v:1,n,t:0,f,done:{},hold:{},over:false}); }
function payout(r,answer,now){ if(U.day.back[S.tk]) return {lines:[['Repeat visit',0,'The first fix was never saved to the switch']],onTime:now<=tk().due,tier:2,total:0};
  const t=tk(), right=answer===S.fault&&S.verified, tier=S.t<=t.fast?0:S.t<=t.good?1:2, onTime=now<=t.due;
  const lines=[['Quality of the work',r.pay,'Out of 1000']];
  if(tier<2) lines.push([tier?'Good speed bonus':'Fast work bonus',right?t.sb[tier]:0,right?`Done in ${mmss(S.t)}`:'Only given for the right cause, confirmed with the user']);
  else lines.push(['Speed bonus',0,`${mmss(S.t)} on the job. It counts under ${mmss(t.good)}`]);
  lines.push(onTime?['Beat the deadline',t.db,`Due ${clockText(t.due)}`]:['Missed the deadline',-t.db,`Due ${clockText(t.due)}`]);
  return {lines,onTime,tier,total:Math.max(0,lines.reduce((a,l)=>a+l[1],0))}; }
/* one question after each ticket, about using the clue somewhere else; the first answer is the right one */
const QUIZ={
  A:["A wall test shows an open at 205 ft. The run sheet says that run is 200 ft. Where do you look first?",["The patch cord in the closet","Behind the faceplate","Halfway along the wall"],"The break is past the end of the run, so it is in the cord on the closet side."],
  B:["You test from the closet. A 120 ft run shows an open at 118 ft. Where is the break?",["At the wall jack","At the patch panel","In the patch cord"],"Distance counts from where you stand. 118 of 120 ft is the far end, right at the jack."],
  C:["The switch lists a port as disabled. What does that tell you?",["Someone turned the port off in the config","The cable is unplugged","The PC is switched off"],"A bad cable or a PC that is off shows notconnect. Disabled is a setting."],
  D:["The link light is on but the PC gets no address. What do you check first?",["Which VLAN the port is in","The wires behind the jack","The patch cord"],"Link means the cable works. The next question is which network the port puts you on."],
  W:["A port check at the wall shows link on Gi1/0/9 in VLAN 99. The port described for that device is Gi1/0/8. What happened?",["The patch cord is in the wrong switch port","The wall jack is wired wrong","The device has failed"],"Link proves the cable. The port number tells you where the cord actually lands, and the description tells you where it should."],
  G:["At the wall you get link, the right VLAN and 30 W of PoE. The access point stays dark. What is bad?",["The access point","The patch cord","The switch port"],"Everything up to the wall is proven good. What is left is the device."],
  P:["Someone says the whole network is down. What is the cheapest first check?",["Both ends of their cord, and the lights","Restart the switch","Move their port to another VLAN"],"It takes ten seconds, breaks nothing and solves a surprising number of tickets."],
  Q:["A laptop shows no network adapter while it sits on a dock with no light. What do you try first?",["Reseat it in the dock","Replace the wall jack","Shut and reopen the switch port"],"The laptop cannot even see the adapter, so the problem is between it and the dock."]};
const GUIDE={
  triage:['Priority','Weigh three things: how many people are down, how soon it matters, and who is asking. An outage for 22 people usually beats one desk. A quick VIP visit can still be worth doing first.'],
  linklight:['Link light','On means a live switch port is answering at the other end. It splits the problem in half: lit, the cable is fine; dark, look at the cable, the jack or the port.'],
  wiremap:['Wire map','Checks the eight wires as four pairs. Open means a wire stops. Short means two are touching. Crossed means they land on the wrong pins. Crossed pairs only show up with the remote or loopback on the far end.'],
  distance:['Distance to fault','The tester measures from where you are standing. Compare it with the run sheet: near zero is your end, near the full length is the far end, and past it is the cord beyond.'],
  portcheck:['Port check','Asks the switch who it is: speed, VLAN, switch name, port number and power. One test tells you where a wall jack really goes.'],
  punch:['Punch-down','A keystone jack has eight metal slots, four on each side. The tool pushes a wire between the blades, which cut the coating to make contact, and trims the end. The label shows two color rows, A and B. Follow the row the building is wired to.'],
  patch:['Patch panel','Each wall jack ends on a numbered panel port in the closet. A short cord joins it to a switch port. Labels drift over the years, so trace the cord before you pull it.'],
  codes:['T568A and T568B','Two color orders for the same eight slots. They differ only in where the orange and green pairs go: T568B puts orange on 1 and 2, T568A puts green there. Either works, as long as both ends of the run match.'],
  ups:['Battery backup','A UPS carries the rack for the seconds between a power cut and the generator. With a dead battery, the switch drops and restarts from its saved config.'],
  escort:['Escorting a vendor','Check the badge and work order, walk them to the exact unit, and stay until they finish. A visitor should never be alone in a closet.'],
  rackunit:['Rack units','Rack height is counted in units, or U, from the bottom up. One U is 1.75 inches. Four screws through the ears hold a device to the rails.'],
  optic:['Optics (SFP)','A small module that turns the switch port into a fiber port. It has to match the fiber: LR for single-mode (yellow), SR for multimode (aqua). The wrong one may click in, but the link stays dark. Older, larger ones are called GBICs.'],
  aux:['Auxiliary port','A side door for managing a device over a separate network. When the main link is down, the architect can still get in through it.'],
  poe:['PoE','Power over Ethernet. The switch powers the access point through the same cable, so if the cable or port dies, the light goes out too.'],
  states:['Port states','connected: link is up. notconnect: the port is on but nothing answers. disabled: someone shut it in the config. Each one sends you to a different place.'],
  vlan:['VLAN','One switch split into separate networks. A port in the wrong VLAN has a perfect link and still gets no address, because the server it needs is on another network.'],
  save:['Running and startup config','Your changes run right away but live in memory. write memory copies them to the startup config. Without it, a power cut brings the old problem back.'],
  access:['Access levels','Level 1 covers user areas. Closets, consoles and config need a higher badge or a permit on the work order. The permit is only good for what it lists.']};
/* Ray only speaks when called. He looks at what you have done so far. */
function rayHint(){ if(S.errand) return 'Check his badge, take him to the battery unit at the bottom of the rack in IDF-A, and stay with him until he is done.'; const has=x=>S.notes.some(n=>n.includes(x)), t=tk(), h=S.fault;
  if(svcOK()) return S.verified?'She said it works? Then close it and get to the next one.'.replace('She',t.first):unsaved()?"I can see it's up. Did you save the config? If the power blinks tonight, this comes right back.":`Looks up from here. Go ask ${t.first}. It isn't fixed until the user says so.`;
  if(!S.talked) return `Go talk to ${t.first} first. People tell you what changed without knowing it matters.`;
  if(!S.pcSeen) return 'Start at the device. What does it say, and are the lights on?';
  if(t.vip) return h==='Q'?'Check the simple things before you touch the wall. Is that dock even lit?':S.jackSeen?'Look at that plug again. Is the clip latched?':"Follow the cord to the wall and look at both ends. And be nice, she signs our contract.";
  if(!S.jackSeen) return 'Follow the cord to the wall jack.';
  if(!S.pcCord&&h!=='B'&&S.ev.G===undefined&&!has('Port check at wall')) return "You've got the cord out. Plug the tester in and watch the link light.";
  if(!has('Port check at wall')) return 'Pull the cord and plug your tester into the wall. The link light cuts the problem in half.';
  if(h==='D') return S.ev.D?`You have link, so forget the cable. That port should be in VLAN ${WANT_VLAN}. Fix it from the console, and save it.`:'You have link. So what network did that port put you on?';
  if(h==='W') return S.ev.W?`You have link but the wrong network, and look which port answered. The port set up for that device is Gi1/0/${S.want}. Move the cord there, or make the port it is on match. Then save.`:'You have link. Which switch port answered, and is that the one labelled for this device?';
  if(h==='G') return S.ladder||S.drop?'Good link, right VLAN, full power, and the thing is still dark. Get up there and swap it.':"Everything up to the wall is good and it's still dark. What's left? You'll want a ladder.";
  if(!has('Tester from jack')&&!has('Tester from panel')) return 'No link at the wall. Run a wire map and read the distance.';
  if(h==='B') return "Two feet from the wall is right behind that plate. Open it up. You'll need the right tool.";
  if(!S.rackSeen) return "The run to the wall looks fine. The trouble is in the closet: the cord or the port. Go see.";
  if(h==='A') return S.ev.A&&has('FAILS')?'That cord is bad. Swap it.':'Trace the cord, take it out at both ends and test it by itself.';
  return S.ev.C?`Disabled means somebody shut it. Go into that port and give it a no shutdown. Then save.`:"If the cord tests good, stop looking at copper. Ask the switch what it thinks of that port."; }
