// AI Valley | city plan, travel, rendering and night festival. Three r128.
(function(T){
'use strict';
const pi=Math.PI, tau=pi*2, clamp=T.MathUtils.clamp;
const names=['OpenAI · Infinity','Anthropic · Claude Gardens','Google · Bay View','Billionaires’ Hills','Velocity Mountain','Innovation Boulevard','Quantum Downtown','Silicon Harbour','Neural Research Park','Festival Island'];
const themes=[0x7de9ff,0xd97757,0x62b4ff,0xe0bb83,0xff6646,0xffbb88,0x87e5fc,0x54efd8,0xa1a3ff,0xff82ba];
const zones=names.map((name,i)=>({i,name,x:-1000-(i%5)*600,z:i<5?-220:320,color:themes[i],lots:[],walls:[]}));
const roads=[], blocks=[], water=[], landmarks=[], homes=['Studio','Penthouse','Hillside villa','Glass mansion','Summit estate','Pool villa','Panorama loft','Highland club'],prices=[150000,450000,850000,1500000,3500000,5000000,8000000,20000000];
const X=i=>-700-i*600,Z=i=>-490+i*540;
for(let i=0;i<=5;i++)roads.push([X(i),50,32,1112]);
for(let j=0;j<=2;j++)roads.push([-2200,Z(j),3032,32]);
roads.push([-580,-126,240,21]);
function wall(d,x,z,w,l,carOnly=false){d.walls.push([x+d.x,z+d.z,w/2,l/2,carOnly]);}
function hall(d,x,z,w,l,id){
 const slot={x,z,w,l,id};d.lots.push(slot);
 const a=w/2,b=l/2;
 wall(d,x,z-b,w,.6);
 for(const s of [-1,1]){
  wall(d,x+s*a,z,.6,l);
  wall(d,x+s*(a+3)/2,z+b,a-3,.6);
  wall(d,x+s*w*.27,z,w*.21,l*.32);
 }
 wall(d,x,z+b,6,.6,true);
 landmarks.push([d.x+x,d.z+z+b+5,id]);
}
// Street-front fitouts are grouped by building and only drawn within walking distance.
const tenantNames=[
 'Mercantile Bank','Arcade Mall','The Regent Hotel','Memorial Hospital','Police HQ','Fire Station',
 'Atelier 08','Aurum Jewellers','Vanguard Armory','Panorama Cinema','Forma Fitness',
 'Alta Restaurant','Circuit Electronics','Harbour Market','Metro Central','Nocturne Club'
];
// Side rooms on the terracotta court. Keep the middle aisle clear.
function salon(d,o,group){
 const g=cluster(o.x,o.z,group),b=batch(g),F=o.l/2;
 (group.userData.fitouts ||= []).push(g);
 const idx=d.lots.indexOf(o)-1,colors=[0xda8966,0x657364,0xa94f36,0xbf8236],color=colors[idx];
 const title=['STUDIO   /   01','THE STACKS','FORM + LIGHT','COPPER CAFÉ'][idx];
 b(0,4.95,-F+1.52,59.4,9.8,.37,bronze);
 for(let k=-3;k<=3;k++){
  const x=k*8.24;
  arcade(b,x,-F+1.92,.15,3.93,5.1,.41,bisque);
  arcade(b,x,-F+2.16,.15,3.66,5.1,.14,color);
  if(!k)continue;
  if(idx===1){
   for(let j=0;j<7;j++){
    b(x,.47+j*.86,-F+2.4,6.9,.1,.85,wood);
    for(let m=-8;m<=8;m++){
     const h=.42+Math.abs(Math.sin(j*5+k*14+m))*.3;
     b(x+m*.395,.52+h/2+j*.86,-F+2.46,.36,h,.61,[bisque,rust,0x405848,0xbdb0a2,0x7e522d][(m+30+j+k)%5]);
    }
   }
  }else if(idx===2){
   b(x,3.99,-F+1.92,5.06,6.25,.14,cream);
   for(let j=0;j<9;j++){
    const t=j*.66+k;
    b(x+1.25*Math.cos(t),4+1.62*Math.sin(t),-F+2.07+.075*j,.62,2.37,.11,[bronze,color,clay,bisque][j%4],'solid','box',t);
   }
  }else if(idx===0){
   for(let j=-2;j<=2;j++)for(let m=-2;m<=2;m++)
    b(x+j*1.12,4+m*1.12,-F+2,1.04,1.04,.33,[ink,cream,clay,bronze,color,bisque][Math.abs(j+2*m+k)%6],'solid','box',j*.038);
  }else{
   b(x,3.9,-F+2.01,5.4,5.3,.19,0x302f29);
   for(let j=0;j<6;j++){
    b(x-.61,5.89-j*.75,-F+2.14,2.3+Math.cos(k+j),.045,.05,cream,'light');
    b(x+1.95,5.89-j*.75,-F+2.14,.61,.045,.05,cream,'light');
   }
  }
 }
 panel(g,title,0,4.8,-F+2.35,6.9,1.63,'#ffe1b7');
 // Suspended oak ribs, cast terra-cotta floor borders and spun copper pendants.
 for(let k=-12;k<=12;k++)b(k*2.32,9.13,0,.42,.64,o.l-.6,k%2?bronze:wood);
 for(const s of [-1,1]){
  for(let j=0;j<2;j++)b(s*(4.2+j*.33),.128,0,.11,.009,o.l-.3,j?bronze:color);
  for(let j=0;j<7;j++){
   const X=s*(6.2+j*3.15),y=5.4+.83*Math.sin(j*.93+idx);
   for(const Z of [-8.8,8.8]){
    b(X,(y+9.51)/2,Z,.039,9.51-y,.039,bronze);
    b(X,y,Z,.98,.57,.98,clay,'metal','round');
    b(X,y-.31,Z,.92,.14,.92,cream,'light','round');
   }
  }
  for(const r of [2.9,3.34,3.73]){
   b(s*6,5.7,0,r,r,4.3,cream,'light','ring',0,0,pi*.5);
  }
  if(idx===3){
   for(let j=-2;j<=2;j++){
    const x=s*16.2+j*2.27;
    b(x,1.39,2.97,.39,.21,.39,cream,'solid','round');
    b(x,1.50,2.97,.33,.016,.33,bronze,'solid','round');
    b(x+.194,1.405,2.97,.16,.16,.97,cream,'solid','ring');
    b(x,1.54,-1.9,1.46,.52,.9,ink);
    b(x,1.88,-1.87,1.53,.13,1,bisque,'metal');
    for(let m=-2;m<=2;m++)b(x+m*.25,1.62,-1.43,.12,.13,.05,cream,'light');
   }
  }
 }
 b.flush();
}
function fitout(d,o,group){
 const {w,l,x,z,id}=o,F=l/2,A=w/2;
 const g=cluster(x,z,group),b=batch(g),n=tenantNames.indexOf(id);
 (group.userData.fitouts ||= []).push(g);
 const dark=0x172126,oak=0x895a3d,paper=0xf0e8d7;
 const hue=n===8?0xe9af58:n===15?0xc598ff:n===3?0x59e9d8:d.i===3?0xe9bb83:d.color;
 const accent='#'+hue.toString(16).padStart(6,'0');
 const wet=d.i===3;
 if(wet){
  const tier=homes.indexOf(id),tone=[0x8b684c,0x315669,0x697446,0x786458,0x212537,0x467b89,0x5c505a,0x2c4132][tier];
  b(0,.14,0,11,.033,14,tone);
  b(0,4.1,-F+1.5,13,7.7,1.5,bronze);
  for(let j=-14;j<=14;j++)b(j*.43,4.1,-F+2.33,.16,7.5,.3,oak);
  b(0,4.8,-F+2.6,9.2,4.9,.19,dark);
  panel(g,'WORLD TOUR    /    '+(tier+1),0,4.8,-F+2.73,8.7,3.6,accent);
  b(0,1,-F+2.82,12,.91,1.2,tone);
  for(let k=0;k<5+tier;k++){
   const t=k*tau/(5+tier);
   b(3*Math.sin(t),7,3*Math.cos(t),.065,4.86,.065,bronze);
   b(3*Math.sin(t),4.63,3*Math.cos(t),.61,.55,.61,0xffda98,'light','ball')
  }
 }
 const cabinet=(X,Z,j)=>{
  b(X,2.45,Z,4.65,4.8,.66,dark);
  for(let k=0;k<5;k++){
   const y=.53+.86*k;
   b(X,y,Z+.37,4.62,.07,.63,oak);
   b(X,y-.045,Z+.7,4.5,.03,.04,hue,'light');
   for(let a=-3;a<=3;a++){
    const size=.34+.27*Math.abs(Math.sin(a+4*k+j));
    b(X+.57*a,y+size/2,Z+.5,.42,size,.31,[hue,oak,steel,clay,paper][(j+k+a+30)%5]);
   }
  }
 };
 const lounge=(X,Z)=>{
  for(const side of [-1,1]){
   b(X,.42,Z+side*2,5.3,.59,1.55,bronze);
   b(X,.94,Z+side*2.68,5.3,1.24,.23,oak);
   for(let k=-2;k<=2;k++){
    b(X+1.03*k,.76,Z+side*2,1.01,.24,1.3,paper);
    b(X+1.03*k,1.19,Z+side*2.49,.99,.78,.28,stone,'solid','box',0,0,side*.11);
   }
  }
  b(X,.39,Z,3.6,.58,1.1,dark);b(X,.7,Z,3.9,.12,1.36,stone);
  b(X+.65,.98,Z,.33,.47,.33,hue,'metal','round');
 };
 for(let j=-5;j<=5;j++){
  b(j*A/6,9.45,0,.34,.58,l-.5,wet?oak:dark);
  b(j*A/6,9.14,0,.082,.05,l-.76,hue,'light');
 }
 for(const s of [-1,1]){
  for(let j=0;j<12;j++)b(s*(A-1.2-j*.25),4.5,-F+.61,.135,8.8,.8,oak);
  const X=s*w*.27;
  if(wet){
   lounge(X,10);
   b(X,.47,-10,5,.77,5.7,oak);
   b(X,.99,-10,4.91,.37,5.6,paper);
   b(X,1.31,-9,5,.34,3.7,hue);
   b(X,1.34,-12.9,6,2.4,.37,oak);
   for(const t of [-1,1])b(X+t*1.17,1.41,-11.9,1.9,.45,1,hue,'solid','leaf');
  }else if(n===9||n===15||d.i===2){
   for(let j=0;j<4;j++)for(let k=-3;k<=3;k++){
    const px=X+k*1.28,pz=5+j*1.72;
    b(px,.59,pz,1.06,.59,1,n===9?rust:ink);
    b(px,1.08,pz+.46,1.06,1.31,.27,n===9?clay:steel);
   }
  }else if(n===10){
   for(let j=-2;j<=2;j++){
    b(X+j*2.7,.31,8,1.8,.4,4,dark);b(X+j*2.7,1.1,6,.2,1.7,.2,steel);
    b(X+j*2.7,1.96,6,1.61,.7,.26,ink);b(X+j*2.7,1.96,6.14,1.38,.53,.02,hue,'light');
   }
  }else if([1,6,7,8,12,13].includes(n)){
   for(let j=-1;j<=1;j++)cabinet(X+j*5,-F+1.8,j);
   b(X,2.4,0,w*.21,2.45,l*.32,0xaad5df,'glass');
   b(X,3.65,0,w*.21,.1,l*.32,dark);
   for(let j=-3;j<=3;j++){
    b(X+j*1.33,1.45,0,1,.54,1.5,dark);
    b(X+j*1.33,1.87,0,.66,.33,.77,hue,'metal','leaf');
   }
  }else{
   lounge(X,10);lounge(X,-10);
   for(let k=-4;k<=4;k++){
    b(X+k*1.28,1.76,0,1,.77,.19,ink);
    b(X+k*1.28,1.76,.1,.9,.59,.03,hue,'light');
   }
  }
  for(let k=0;k<6;k++){
   b(s*(A-1-k*.28),4.9,F+.3,.13,9,.6,dark);
   b(s*(A-1-k*.28),4.9,F+.62,.037,8.4,.07,hue,'light');
  }
 }
 if(n===8){
  // Display the same props used by the inventory, sharing GPU buffers.
  g.userData.place=()=>Vanguard.load().then(lib=>{
    if(!g.parent?.parent)return;
    for(let j=1;j<=12;j++){
     const model=lib.getObjectByName('VG'+String(j).padStart(2,'0')).clone();
     model.scale.setScalar(1.65);model.position.set((j%2?1:-1)*w*.27,2.47,-7.5+Math.floor((j-1)/2)*3);
     model.rotation.y=pi/2;g.add(model)
    }
  }).catch(()=>{});

  b(0,4,-F+1.4,19,7.7,.46,0x151718);
  for(let j=-18;j<=18;j++)b(j*.5,4,-F+1.7,.11,7.7,.18,0x563b2c);
  panel(g,'V A N G U A R D',0,5.3,-F+2,14,2.2,'#ffc582');
  panel(g,'EQUIPMENT   /   09',0,2.9,-F+2,6,.88);
 }
 if(n===9||n===15||d.i===2){
  b(0,5,-F+1.55,26,8,.45,dark);
  panel(g,n===9?'CINEMA   /   01':n===15?'NOCTURNE':id.toUpperCase(),0,5,-F+1.8,23,5,accent);
 }
 // Store identities use the existing counter footprints to keep the exits open.
 if(d.i===6 || d.i===2){
  const bay=d.i===2,lot=d.lots.indexOf(o);
  const palette=[0xdfb970,0xffac9b,0xe1b78f,0x64ecdb,0x80adfc,0xff7664,0xf0cba3,0xf4d484,0xedb66b,0xff8c7a,0xe7f384,0xffaf6a,0x99d2ff,0x95cf91,0x96bff7,0xce91ff];
  const col=bay?[0x5594ff,0xf6634c,0xffc138,0x4fc490,0xff9858][lot]:palette[n],back=-F+2.65;
  const shade='#'+col.toString(16);
  for(const s of [-1,1]){
   const X=s*w*.27;
   b(s*3.55,.135,0,.09,.012,l-.8,col,'metal');
   b(s*3.82,.135,0,.027,.012,l-.8,dark);
   // Offset illuminated hanging signs at the near end of the counters.
   const label=bay?['FORUM','EXHIBITS','LABS','PLAY','BAY DINING'][lot]:
    ['TELLER','CONCIERGE','RECEPTION','TRIAGE','FRONT DESK','ENGINE CO.','FITTING','COLLECTION','GEAR','TICKETS','TRAINING','DINING','DEVICES','PRODUCE','PLATFORMS','SOUND'][n];
   const u=s*(w*.165+3.5),v=l*.16;
   for(const k of [-1,1])b(u+k*2.1,7.25,v,.048,4.7,.048,steel);
   b(u,4.98,v,6.65,1.27,.24,dark);
   panel(g,label,u,4.98,v+.135,6.51,1.21,shade);
   for(let j=-2;j<=2;j++){
    const px=X+j*1.81;
    if(n===3){
     b(px,2.17,2,.25,1.37,.24,col,'light');b(px,2.17,2,1.38,.25,.24,col,'light');
    }else if(n===6){
     b(px,2.17,2,.32,1.79,.32,oak,'metal','round');
     b(px,3,2,1.21,1.66,.63,j%2?clay:paper,'solid','leaf');
     b(px,3.89,2,.32,.38,.32,gold,'metal','round');
    }else if(n===11||bay&&lot===4){
     for(let k=0;k<3;k++){
      b(px,1.35,2+k,.7,.055,.7,paper,'solid','round');
      b(px,1.47,2+k,.39,.21,.39,[0xb45a3e,0x689c4f,0xffc162][k],'solid','leaf');
     }
    }else if(n===13){
     for(let k=0;k<6;k++)b(px+.24*(k%3-1),2.15,1.8+.27*Math.floor(k/3),.27,.3,.27,[clay,0x96bd62,gold][(j+5)%3],'solid','ball');
    }else if(n===5){
     b(px,1.88,1.5,.77,1.2,.77,0xc34330,'metal','round');
     b(px,2.58,1.5,.22,.24,.22,steel,'metal','round');
     b(px,2.78,1.5,.54,.1,.14,dark);
    }else if(n===7){
     b(px,2.55,2,1,1,5,col,'metal','ring');
     b(px,2.08,2,.32,.42,.31,0x40ae97,'metal','leaf');
    }
   }
   if(n===15||bay){
    for(let k=0;k<10;k++){
     const yy=2.4+1.4*Math.cos(k*.5+lot);
     b(s*(14+k*1.04),yy+1,back,.6,yy*2,.24,k%2?col:steel,'light');
    }
   }
  }
  if(![8,9,15].includes(n)&&!bay){
   b(0,4.59,back,18,8.97,.44,dark);
   for(let k=-13;k<=13;k++){
    const h=3+Math.cos(.61*k+lot)*1.33;
    b(k*.63,4.61,back+.31,.43,h*1.93,.21,k%3===1?col:bronze,'metal');
   }
   panel(g,id.toUpperCase(),0,5.2,back+.52,15,2.54,shade);
   if(n===0){
    for(const k of [5,5.72])b(0,4.6,back+.48,k,k,4,col,'metal','ring');
   }
   if(n===14)for(let k=0;k<4;k++){
    b(0,1.27+k*.53,back+.31,15,.21,.06,[0xf47e6c,0x6ec4b1,0x96bff7,0xfeb953][k],'light');
    for(let m=-4;m<=4;m++)b(m*1.67,1.27+k*.53,back+.39,.34,.34,.13,ice,'light','ball');
   }
  }
  if(n===15||n===9||bay){
   for(let k=-7;k<=7;k++){
    b(k*1.72,8.31,back+2,.51,.78,.88,dark);
    b(k*1.72,8.17,back+2.45,.45,.26,.12,k%2?col:cream,'light');
   }
  }
 }
 b.flush();
}
function storefront(d,o,b,g,detail){
 const {x,z,w,l,id}=o,F=z+l/2,h=10;
 const tint=id==='Vanguard Armory'?0xe7aa52:d.i===3?0xffd9a2:d.color;
 b(x,.104,z,w,.02,l,0x958e87,'pave');
 b(x,h,z,w+2,.59,l+2,ink);
 b(x,5,z-l/2,w,10,.48,ink);
 for(const s of [-1,1]){
  b(x+s*w/2,5,z,.4,10,l,0x568db3,'glass');
  b(x+s*(w/2+3)/2,5,F,w/2-3,10,.2,0x5286a3,'glass');
  for(let j=0;j<=8;j++){
   b(x+s*(3+j*(w/2-3)/8),5,F,.28,10,.5,ink);
   b(x+s*w/2,5,z-l/2+j*l/8,.45,10,.26,ink);
  }
  b(x+s*w*.27,.65,z,w*.21,1.1,l*.32,bronze);
  b(x+s*w*.27,1.23,z,w*.21+.13,.09,l*.32+.13,tint,'light');
 }
 b(x,5.65,F+2,w*.83,.42,5,ink);
 b(x,5.46,F+4.55,w*.83,.09,.13,tint,'light');
 b(x,7.66,F+.22,w,3.5,.48,ink);
 if(detail){
  panel(g,id.toUpperCase(),x,7.66,F+.49,Math.min(w*.81,25),2.8,'#'+tint.toString(16).padStart(6,'0'));
  fitout(d,o,g);
 }
}

const annexes=[],villaStamps=[];
function solid(d,x,z,w,l,h,k){
 const villa=d.i===3&&z===-55&&Math.abs(x)<=92;
 const shop=(d.i===6&&w>40)||villa;
 if(shop){
  hall(d,x,z,w,l,villa?homes[d.lots.length]:tenantNames[d.lots.length]);
  d.lots.at(-1).store=true;
  (villa?villaStamps:annexes).push(landmarks.pop()); // Keep all previous save indexes stable.
 }else wall(d,x,z,w,l);
 blocks.push({d,x,z,w,l,h,k,shop});
}
// Suite, plan centre, dimensions, crown height, wayfinding colour, form.
const suites=[
 ['Infinity Tower',0,74,108,54,320,0x7de9ff],
 ['Intelligence Tower',-40,-181,55,64,207,0x81adff,'spire'],
 ['AGI Research Centre',-120,-181,55,64,91,0xb79aff,'terrace'],
 ['Robotics Laboratory',-200,-181,55,64,52,0xff905a,'frame'],
 ['GPT Innovation Centre',120,-181,55,64,111,0x54f5bc,'twist'],
 ['Quantum Computing Centre',40,-181,55,64,146,0xe28aff,'drum'],
 ['OpenAI Auditorium',-194,62,60,42,31,0xff637a,'shell'],
 ['Executive Headquarters',200,-181,55,64,128,0xffd78a,'split'],
 ['Developer Campus',194,62,60,42,44,0x9ae868,'terrace'],
 ['AI Experience Museum',-194,184,60,42,34,0x4fe0ff,'twist'],
 ['Computing Infrastructure Centre',-219,-54,36,63,67,0x76c5ac,'frame'],
 ['OpenAI Grand Hotel',194,184,60,42,88,0xffabc8,'drum']
];
function campusPlan(d){
 // Keep the original five stamp indices stable for existing saves.
 for(const i of [0,6,9,8,11,1,2,3,4,5,7,10]){
  const [name,x,z,w,l,h,c,form]=suites[i];
  hall(d,x,z,w,l,i?name:d.name);
  Object.assign(d.lots.at(-1),{i,h,c,form});
 }
 for(const s of [-1,1])solid(d,s*69,-40,91,94,s<0?320:265,0);
 solid(d,219,-54,36,63,57,6);
}
// Entrance lighting and local exhibits for each of the eleven satellite lobbies.
function exhibition(room,o,a){
 const {w,l,c,i}=o,r=l/2,floor=0x2c3943,brass=0xe7af67;
 const mount=cluster(0,-r+6,room);mount.position.y=4.8;
 const q=batch(mount);
 for(const s of [-1,1]){
  for(let j=0;j<8;j++){
   const x=s*(4+j*(w/2-5)/8);
   a(x,7.3,r-.4,.22,5,.17,brass,'metal');
   a(x,2.5,r-.45,.048,5,.09,steel);
   a(x,1.5,r-.44,(w/2-5)/8,.12,.035,ice);
  }
  for(let k=0;k<4;k++){
   const z=-r+5+k*(l-10)/3;
   a(s*(w/2-1.55),.7,z,1.7,1.1,1.7,floor,'solid','round');
   for(let t=-3;t<=3;t++)a(s*(w/2-1.55)+Math.sin(t)*.43,1.99,z+.6*Math.cos(t),.46,2.28,.65,t%2?0x476f48:0x749960,'solid','leaf',.43*Math.sin(t),t);
  }
 }
 for(let j=-3;j<=3;j++){
  a(j*1.61,9.6,0,.34,.38,l-.62,floor);
  a(j*1.61,9.39,0,.08,.05,l-.66,0xfde7bc,'light');
 }
 a(0,8.94,-r+6,.052,2.1,.052,steel);
 if(i===11||i===7){
  for(let j=0;j<35;j++){
   const t=j*tau/35,s=1+Math.sin(t*4)*.6;
   q(2*Math.cos(t),1.8-s*.5,2*Math.sin(t),.095,s,.095,brass,'metal','round');
   q(2*Math.cos(t),1.74-s,2*Math.sin(t),.22,.25,.22,0xffddae,'light','ball');
  }
  for(let k=-2;k<=2;k++){
   const x=k*2;
   a(x,.58,-r+5,1.95,.93,2.8,0x484038);
   a(x,1.08,-r+5,1.96,.14,2.91,0xac7952);
   a(x,1.41,-r+5,.5,.54,.5,brass,'metal','round');
  }
 }else if(i===3){
  for(const s of [-1,1]){
   q(s*1.27,0,0,2.2,.62,.67,steel,'metal');
   q(s*2.18,0,0,.89,.89,.89,c,'light','ball');
   q(s*2.18,-.84,0,.39,1.69,.42,floor);
   for(const k of [-1,1])q(s*2.18+k*.24,-1.83,0,.11,.59,.17,brass,'metal','box',k*.25);
  }
  q(0,1.2,0,.8,2.55,.78,steel,'metal','round');
 }else if(i===6){
  a(0,.28,-r+6,w*.47,.41,7,floor);
  for(let j=-4;j<=4;j++){
   a(j*2.66,8.2,-r+7,.64,.7,1.34,ink,'metal');
   a(j*2.66,7.9,-r+7.6,.42,.32,.12,0xffcd88,'light');
  }
  q(0,-1.1,0,.16,3,.16,steel);
  q(0,.12,0,1.02,.48,.46,ink,'metal');
 }else{
  const count=[0,12,28,0,11,9,0,0,16,7,19][i];
  for(let j=0;j<count;j++){
   const t=tau*j/count,rad=2.28+.4*Math.cos(t*3);
   if(i===5||i===9)q(0,0,0,4+Math.sin(t),4.5,3,j%3?brass:c,j%3?'metal':'light','ring',t,t*.51,.23);
   else q(rad*Math.cos(t),1.26*Math.sin(t*(i===2?3:2)),rad*Math.sin(t),.34,.8+Math.cos(t*3)*.58,.5,j%2?steel:c,j%2?'metal':'light','box',t,t);
  }
 }
 q.flush();room.userData.art=mount;
}

function campusRoom(d,q,o,detail,parent,deckOnly){
 if(deckOnly)return pavilion(d,q,o,detail,parent,true);
 const {x,z,w,l,h,c,form,i,id}=o;
 const campus=parent.parent, b=campus.userData.skin ||= batch(campus);
 const room=cluster(x,z,campus),a=batch(room);
 room.name=id;
 const hex='#'+c.toString(16).padStart(6,'0'),front=l/2,metal=0xc2cbd3,dark=0x172536;
 const wing=new T.Color(c).lerp(new T.Color(0x132d47),.68).getHex();
 const slices=Math.round((h-11)/7);
 // Stack floors about the core, keeping the ground-floor passage clear.
 for(let n=0;n<slices;n++){
  const t=n/slices,dy=(h-11)/slices,y=11+(n+.5)*dy;
  const span=form==='terrace'?1-.12*Math.floor(t*4):form==='spire'?1-.48*t*t:form==='shell'?Math.sqrt(1-t*t):form==='drum'?.87+.1*Math.cos(t*6.28):.89;
  const rot=form==='twist'?(t-.5)*.69:0;
  const g=form==='drum'||form==='shell'?'round':'box';
  const twin=form==='split';
  for(const s of twin?[-1,1]:[0]){
   const X=x+s*w*.234,W=w*span*(twin?.45:1),L=l*span*(s===1?.73:.91);
   b(X,y,z,W,dy,L,wing,'face',g,0,rot);
   b(X,y+dy/2,z,W+1.2,.44,L+1.2,metal,'metal',g,0,rot);
   if(n%3===0||n===slices-1)b(X,y+dy/2-.34,z,W+1.24,.18,L+1.24,c,'light',g,0,rot);
   if(form==='frame')for(const sign of [-1,1])b(X,y,z+sign*(L/2+.36),.84,Math.hypot(W,dy),.65,metal,'metal','box',(n%2?1:-1)*Math.atan(W/dy));
   if(form==='terrace'&&n%2===1)for(let j=-3;j<=3;j++)b(X+j*W/8,y+dy/2+.48,z+L/2,.85+W/13,1.1,1.5,0x558763,'solid','leaf');
  }
 }
 if(['terrace','frame','twist'].includes(form)){
  for(const sign of [-1,1])for(let row=-2;row<=2;row++){
   const X=x+sign*w*.09,Z=z+row*l*.059;
   b(X,h+.55,Z,w*.15,.48,1.92,0x485362,'metal');
   for(let j=-2;j<=2;j++)b(X+j*w*.029,h+.9,Z,w*.027,.15,1.73,0x163b57,'metal','box',0,0,.15);
  }
 }
 if(form==='spire')for(let j=-2;j<=2;j++)b(x+j*3,h+6,z,.52,39-Math.abs(j)*12,.52,c,'light','round');
 if(form==='split')for(const y of [40,86])b(x,y,z,18,5,10,c,'face');
 if(form==='drum')for(let j=0;j<3;j++)b(x,h+2+j*2,z,w*.73-j*6,w*.73-j*6,3,c,'light','ring',0,0,pi/2);
 b(x,10.5,z,w+1,1,l+1,dark,'metal');
 b(x,9.92,z,w+1.1,.15,l+1.1,c,'light');
 b(x,5,z-front,w,10,.55,dark,'solid');
 b(x,.108,z,w,.023,l,0xc5bfb6,'pave');
 b(x,7.1,z+front,w*.79,3.8,.6,dark);
 b(x,5.1,z+front+2,w*.7,.35,5,metal,'metal');
 b(x,4.91,z+front+4.5,w*.7,.14,.12,c,'light');
 panel(parent,String(i+1).padStart(2,'0')+'   /   '+id,x,7.1,z+front+.34,Math.min(w*.69,22),2.65,hex);
 for(const s of [-1,1]){
  b(x+s*w/2,5,z,.42,10,l,wing,'glass');
  b(x+s*(w/2+3)/2,5,z+front,w/2-3,10,.32,wing,'glass');
  b(x+s*3.1,2.5,z+front,.18,5,.59,c,'light');
  for(let j=0;j<=8;j++){
   b(x+s*w/2,5,z-front+l*j/8,.53,10,.4,metal,'metal');
   b(x+s*(3.4+(w/2-3.4)*j/8),5,z+front,.18,10,.44,metal,'metal');
  }
  const X=s*w*.27;
  a(X,.63,0,w*.21,1,l*.32,dark,'metal');
  a(X,1.16,0,w*.21+.2,.11,l*.32+.2,c,'light');
  for(let j=0;j<10;j++){
   a(s*2.4,.128,front-j*2,.09,.014,1.65,c,'light');
   a(s*(3+j*(w/2-4)/10),5,-front+.5,.22,9,.44,metal,'metal');
   a(X,9.7,(j-4.5)*l*.085,w*.28,.09,.13,0xffedcd,'light');
  }
  for(let j=-2;j<=2;j++){
   const u=X+j*w*.038;
   if(i===3){
    a(u,1.65,0,.8,.9,.8,metal,'metal','round');
    a(u,2.85,0,.45,2,.45,c,'metal','box',.45*s);
    a(u-.45*s,3.72,0,.76,.76,.76,dark,'metal','ball');
    a(u-.45*s,3.74,.94,.41,.41,2,metal,'metal');
    for(const k of [-1,1])a(u-.45*s+k*.24,3.74,2,.11,.32,.67,c);
   }else if(i===10){
    a(u,3.3,0,1.27,4.2,3,dark,'metal');
    for(let n=0;n<16;n++){
     a(u,1.4+n*.24,1.51,1.16,.16,.1,0x445566);
     a(u+.43,1.4+n*.24,1.58,.1,.07,.04,n%4?c:0xffbb43,'light');
    }
   }else if(i===6){
    for(let n=0;n<5;n++){
     a(u,1.6+n*.39,4-n*2,1.67,.39+n*.78,1.51,0x81263a);
     a(u,2.1+n*.78,3.3-n*2,1.67,1.2,.25,0xcb4655);
    }
   }else if(i===5||i===9||i===1){
    for(let n=0;n<4;n++)a(u,3.7,0,1.9,3.8,2.2,n%2?c:metal,n%2?'light':'metal','ring',j*.52,n*.68,i*.17);
    a(u,3.7,0,.68,.68,.68,c,'light','ball');
   }else if(i===11||i===7){
    a(u,1.84,0,1.8,1.25,1.6,0x926144);
    a(u,2.5,0,1.84,.12,1.65,0xffe5b3);
    a(u,2.9,0,.12,.8,.12,metal,'metal');
    a(u,3.4,0,.8,.72,.8,0xffcf91,'light','round');
    for(let n=-3;n<=3;n++)a(u+n*.22,1.8,.81,.05,1.15,.05,0xd39e61);
   }else{
    a(u,1.71,1,.14,.98,.18,metal);
    a(u,2.2,1,1.68,1,.12,dark);
    a(u,2.2,1.07,1.55,.88,.03,wing,'light');
    for(let n=0;n<5;n++)a(u-.28+n*.07,2.5-n*.15,1.1,.69+.32*Math.sin(j+n),.044,.018,c,'light');
    a(u,1.25,1.83,1.24,.07,.46,dark);
   }
  }
 }
 exhibition(room,o,a);
 panel(room,['','COGNITION','NEURAL SYSTEMS','ASSEMBLY','PROMPT STUDIO','QUBIT ARRAY','MAIN STAGE','BOARDROOM','BUILD LAB','IMMERSION','SERVER HALL','CONCIERGE'][i],0,5,-front+.52,w*.48,3,hex);
 a.flush();
 (campus.userData.rooms ||= []).push(room);
}
function openCampus(d){
 const campus=window.InfinityCampus.build(d,{cluster,batch,M,G,U,wall,pavilion:campusRoom,blocks,tower,panel});

 const {skin:b,rooms,tick}=campus.userData;
 // Northern promenade and two access paths outside the tower footprints.
 b(0,.095,-119,500,.04,51,0x9b9b97,'pave');
 for(const s of [-1,1]){
  b(s*182,.094,4,28,.04,222,0xb6afa1,'pave');
  for(let j=0;j<14;j++)tree(b,s*(12+17*j),-99,j);
  for(let j=0;j<18;j++)b(s*(8+13*j),.123,-131,10,.012,.16,0xffdfac,'light');
 }
 // Inlaid paths, timber seating and illuminated planting beds.
 for(const o of d.lots){
  if(!o.i)continue;
  const z=o.z+o.l/2;
  b(o.x,.116,z+5,11,.012,10,0x847d74,'metal');
  for(const s of [-1,1]){
   const x=o.x+s*o.w*.31;
   b(o.x+s*4,.125,z+5,.08,.019,10,o.c,'light');
   b(x,.46,z+5,5.7,.71,2,0x48525b);
   b(x,.86,z+5,5.65,.1,2.04,o.c,'light');
   wall(d,x,z+5.5,5.7,3.4);
   for(let j=0;j<7;j++){
    b(x+(j-3)*.72,1.17,z+5,.98,.9+Math.sin(j)*.24,1.5,0x377652,'solid','leaf');
    b(x+(j-3)*.72,1.56,z+5.15,.29,.25,.34,o.c,'solid','leaf');
    b(x,.61,z+6.14+j*.135,5.5,.125,.11,0x945e39);
   }
   for(const r of [-1,1])b(x+r*2,.33,z+6.5,.21,.52,.85,0x304157,'metal');
  }
 }
 b.flush();
 campus.userData.tick=(dist,actor,t,camera)=>{
  tick(dist,actor,t,camera);
  for(const room of rooms){
   room.visible=Math.hypot(actor.x-d.x-room.position.x,actor.z-d.z-room.position.z)<(small?65:94);
   if(room.visible&&room.userData.art)room.userData.art.rotation.y=Math.sin(t*.66)*.43;
  }
 };
 return campus;
}

for(const d of zones){
 const i=d.i;
 if(!i){campusPlan(d);continue}
 hall(d,0,74,108,54,d.name);
 for(const s of [-1,1])for(let j=0;j<2;j++)
  hall(d,194*s,62+j*122,60,42,i===3?homes[(s+1)+j]:['Design studio','Library','Gallery','Café'][(s+1)+j]);
 const ids={
  1:['Claude Reading Hall','Design Studio','Library','Gallery','Café'],
  2:['Bay View Hall','Exhibition','Research Centre','Recreation','Bay Restaurant'],
  3:[homes[4],...homes.slice(0,4)],6:tenantNames};
 if(ids[i])d.lots.forEach((o,k)=>{o.id=ids[i][k];landmarks[landmarks.length-5+k][2]=o.id});
 if(i===0){solid(d,-69,-40,91,94,320,0);solid(d,69,-40,91,94,265,0);}
 if(i===1)for(let j=-1;j<2;j++)solid(d,j*105,-50,91,96,j?110:210,1);
 if(i===1)for(const s of [-1,1]){
  for(let j=0;j<3;j++)wall(d,s*10,61+j*12,6.5,5);
  wall(d,s*58,159,65,77);
  for(let j=0;j<7;j++)wall(d,s*16,132+j*11,4,7);
  for(let j=0;j<4;j++)wall(d,s*(7.5+j*15),105,1.4,6.7);
 }
 if(i===2)for(let j=-1;j<2;j++)solid(d,j*128,-49,115,98,38,2);
 if(i===7||i===9){
  water.push([d.x,d.z-105,435,222]);wall(d,0,-105,435,222);
 }else{
  for(let j=0;j<6;j++){
   const x=(j-2.5)*80;
   solid(d,x,-181,55,64,i===6?[235,330,430,385,310,290][j]:i<3?42+j*6:i===3||i===4?12+j%3*4:65+(j*43+i*9)%158,i===3||i===4?3:4+j%4);
  }
  if(i>=3)for(let j=0;j<5;j++)solid(d,(j-2)*92,-55,65,70,i===3||i===4?16:78+(j*37+i*11)%140,i===3||i===4?3:j+4);
 }
 if(i!==7&&i!==9)for(const s of [-1,1])solid(d,s*219,-54,36,63,i===3||i===4?12:57,i===3||i===4?3:6);
}
landmarks.push(...landmarks.splice(5,7),...annexes,...villaStamps);
water.push([-2200,-350,270,30]);wall(zones[2],0,-130,270,30);
// Rising west approach, with level intersections and campus pads.
const bends=[-3150,-3120,-3080,-3050,-2550,-2520,-2480,-2450];
function height(x){
 let h=0;
 for(const a of [-2500,-3100])h+=5*(clamp((a+50-x)/30,0,1)+clamp((a-20-x)/30,0,1));
 return h;
}
function district(x,z){return zones[clamp(Math.floor((-700-x)/600),0,4)+(z>50?5:0)]}
function label(x,z){return 'AI VALLEY  /  '+district(x,z).name}
let deck=null,lower=false,bridgeY=0;
function skywalk(y){
 ground();if(y!==48&&y!==112)return;
 deck=zones[0];bridgeY=y-2.85;return bridgeY;
}
function parking(d){
 if(deck)ground();else {deck=d;lower=true}
 return height(d.x)+(lower?-8:.115);
}
function ground(){bridgeY=0;deck=null;lower=false}
function elevator(d){
 if(deck)ground();else deck=d;
 return height(d.x)+(deck?24.1:.115);
}
function resolve(x,z,r){
 if(bridgeY&&r<1){
  const a=clamp(x,deck.x-18,deck.x+18),b=clamp(z,deck.z-45,deck.z-35);
  return {x:a,z:b,hit:x!==a||z!==b};
 }
 if(deck&&r<1&&Math.abs(x-deck.x)<75&&Math.abs(z-deck.z-74)<55){
   const a=clamp(x,deck.x-43,deck.x+43),b=clamp(z,deck.z+54,deck.z+94);
   return {x:a,z:b,hit:a!==x||b!==z};
 }
 const d=district(x,z);let hit=false;
 for(const [cx,cz,w,l,car] of d.walls){
  if(car&&r<1)continue;
  const dx=x-cx,dz=z-cz,X=w+r-Math.abs(dx),Z=l+r-Math.abs(dz);
  if(X<=0||Z<=0)continue;
  if(X<Z)x+=dx>=0?X:-X;else z+=dz>=0?Z:-Z;
  hit=true;
 }
 return {x,z,hit};
}
// Sampled centreline of la_ornate_bridge, mirrored at its crown.
const arch=[3.36,3.33,3.27,3.16,2.98,2.77,2.55,2.25,1.85,1.49,.96,.48,0];
function floor(x,z){
 if(bridgeY&&Math.abs(x-deck.x)<23&&Math.abs(z-deck.z+40)<9)return bridgeY;
 const base=height(x);
 if(deck&&Math.abs(x-deck.x)<48&&Math.abs(z-deck.z-74)<26)return base+(lower?-8:24.1);
 if(window.InfinityCampus&&Math.abs(z-zones[0].z-192)<3.7){
  const u=Math.abs(Math.abs(x-zones[0].x)-40)/2.17,i=Math.floor(u);
  if(i<12)return base+.115+.64*T.MathUtils.lerp(arch[i],arch[i+1],u-i);
 }
 return base+.115;
}
function map(c,X,Z,k){
 c.fillStyle='#173836';c.fillRect(X(-3730),Z(-535),3080*k,1170*k);
 for(const [x,z,w,h] of roads){c.fillStyle='#8196a5';c.fillRect(X(x-w/2),Z(z-h/2),w*k,h*k)}
 c.fillStyle='#078faf';for(const [x,z,w,h] of water)c.fillRect(X(x-w/2),Z(z-h/2),w*k,h*k);
 c.fillStyle='#536578';for(const {d,x,z,w,l} of blocks)c.fillRect(X(x+d.x-w/2),Z(z+d.z-l/2),w*k,l*k);
 for(const d of zones){
  if(!d.i&&window.InfinityCampus){
   for(const side of [-1,1]){
    c.fillStyle='#536578';c.fillRect(X(d.x+side*110-54),Z(d.z),108*k,92*k);
    c.fillStyle='#078faf';
    for(const z of [148,196])c.fillRect(X(d.x+side*40-25),Z(d.z+z),50*k,40*k);
    c.fillStyle='#8196a5';c.fillRect(X(d.x+side*88-7),Z(d.z+140),14*k,120*k);
   }
   c.fillStyle='#8196a5';c.fillRect(X(d.x-89),Z(d.z+129),178*k,14*k);
  }
  for(const {x,z,w,l,c:color} of d.lots){c.fillStyle=color?'#'+color.toString(16).padStart(6,'0'):'#efe2bc';c.fillRect(X(d.x+x-w/2),Z(d.z+z-l/2),w*k,l*k)}
  c.fillStyle='#fff';c.font='bold 8px sans-serif';c.textAlign='center';c.fillText(d.name.split(' ·')[0],X(d.x),Z(d.z+161));
 }
}
let world,root,night=0,elapsed=0,show=-1,lastHour=-1,manual=false,live=false;
function install(w,r){
 world=w;
 for(const d of zones)w.state.fastTravelSpots.push({id:'av'+d.i,label:d.name,x:d.x+(d.i?0:88),z:d.z+(d.i?267:242),yaw:Math.PI,driveYaw:d.i?Math.PI:0,walkX:d.x,walkZ:d.z+174});
 if(!r||r.CIRCUITS.ai0)return;
 const routes=[
 [[0,1],[0,0],[4,0],[4,2],[1,2],[1,1]],
 [[2,1],[2,0],[3,0],[3,2],[2,2]],
 [[0,1],[0,0],[2,0],[2,1]],
 [[3,1],[3,0],[5,0],[5,2],[4,2],[4,1]],
 [[1,2],[1,1],[5,1],[5,2]]];
 routes.forEach((route,i)=>{
 const id='ai'+i,title=['AI Valley Grand Prix','Google Bay Circuit','Infinity Tower Sprint','Velocity Ridge','Midnight Fireworks GP'][i];
 const zhTitle=['人工智能谷大獎賽','谷歌灣環道','無限大樓衝刺','山脊高速賽','午夜煙花大獎賽'][i];
 const controlPts=[],corners=[];let len=0;
 route.forEach(([a,b],j)=>{
  const [u,v]=route[(j+1)%route.length],x=X(a),z=Z(b),dx=X(u)-x,dz=Z(v)-z;
  const dist=Math.hypot(dx,dz),steps=Math.ceil(dist/75);len+=dist;
  for(let n=0;n<steps;n++)controlPts.push([x+dx*n/steps,z+dz*n/steps]);
  const [p,q]=route[(j+route.length-1)%route.length];
  if((a-p)*(v-b)!==(b-q)*(u-a))corners.push({x,z,dirX:dx/dist,dirZ:dz/dist,turn:(x-X(p))*dz-(z-Z(q))*dx>0?'RIGHT':'LEFT'});
 });
 const laps=i===4?2:1,goldTime=Math.ceil(len*laps/50);
 r.CIRCUITS[id]={id,name:title,zhName:zhTitle,lengthKm:len/1000,controlPts,corners};
 r.LEVELS.push({...r.LEVELS[0],id:'valley_'+i,num:7+i,tier:'AI VALLEY',title,zhTitle,circuit:id,laps,weather:['golden','noon','noon','golden','night'][i],
  aiPace:.78+i*.035,goldTime,silverTime:goldTime*1.23,bronzeTime:goldTime*1.5,prizes:[80000,42000,24000,9000],
  challenges:[r.LEVELS[0].challenges[0],{id:'gold',text:goldTime+' 秒內完成',check:s=>s.totalTime<=goldTime},r.LEVELS[0].challenges[2]]});
 });
}
// Shared finishes. Procedural window bays use local metre coordinates so
// floor heights stay consistent on buildings of different sizes.
const U={time:{value:0},night:{value:0},rain:{value:0},flash:{value:0}},M={},G={},signs=new Map();
const ice=0xe8f3f5,ink=0x1c3345,steel=0x87a0af,gold=0xc89354,stone=0xd5ceba,wood=0x9c603f;
let seed=1973;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;
}
function materials(){
 G.box=new T.BoxGeometry();G.round=new T.CylinderGeometry(.5,.5,1,24);
 G.ball=new T.SphereGeometry(.5,22,14);G.leaf=new T.IcosahedronGeometry(.5,1);
 G.ring=new T.TorusGeometry(.5,.015,8,52);G.plane=new T.PlaneGeometry(1,1,20,6);
 M.solid=new T.MeshStandardMaterial({roughness:.67});
 M.metal=new T.MeshStandardMaterial({roughness:.29,metalness:.38});
 M.light=new T.MeshBasicMaterial({toneMapped:false});
 M.glass=new T.MeshStandardMaterial({transparent:true,opacity:.27,depthWrite:false,roughness:.12,side:T.DoubleSide});
 const tile=texture(256,256,(c,w,h)=>{
  c.fillStyle='#f6f6f6';c.fillRect(0,0,w,h);
  for(let j=0;j<7800;j++){c.fillStyle='rgba(38,34,28,'+rand()*.13+')';c.fillRect(rand()*w,rand()*h,rand()*2+1,1)}
  c.strokeStyle='#aaa';c.strokeRect(0,0,w,h);
 });
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(28,28);
 M.pave=new T.MeshStandardMaterial({map:tile,bumpMap:tile,bumpScale:.024,roughness:.66});
 M.face=new T.MeshStandardMaterial({roughness:.28,metalness:.22});
 M.face.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.vertexShader='varying vec2 bay;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vec3 scaleB=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  bay=uv*vec2(abs(normal.x)>.5?scaleB.z:scaleB.x,scaleB.y)/vec2(2.25,3.85);`);
  s.fragmentShader='varying vec2 bay; uniform float night,flash;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   vec2 f=fract(bay); vec2 cell=floor(bay);
   float lit=fract(sin(dot(cell,vec2(39.13,73.73)))*4177.13);
   float glass=step(.038,f.x)*step(.16,f.y)*step(f.y,.97);
   float shade=.5+.43*smoothstep(.2,.97,f.y)+.12*sin(bay.x*.46+bay.y*.09);
   float mullion=step(.976,f.x)+step(.974,f.y);
   float blind=step(.84,lit)*step(.7,f.y)*.25;
   diffuseColor.rgb*=mix(.24,shade,glass)+blind;
   diffuseColor.rgb+=mullion*.18;
   totalEmissiveRadiance+=glass*(night*step(.54,lit)*mix(vec3(.25,.49,.64),vec3(1.,.64,.28),lit)*(.21+.6*f.y)+vec3(flash*.21)+vec3(.06,.09,.12)*(1.-night));`);
 };
 M.water=new T.MeshStandardMaterial({roughness:.12,metalness:.23});
 M.water.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.fragmentShader='uniform float time,night,flash;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float w=sin(vViewPosition.x*3.+sin(vViewPosition.z*5.+time)+time*.8);
    float l=pow(abs(w),10.);
    totalEmissiveRadiance+=vec3(.36,.66,.8)*(.05+l*(.09+flash*.62+night*.1));`);
 };
}
const dummy=new T.Object3D(),tone=new T.Color();
function batch(parent){
 const lists=new Map();
 function add(x,y,z,w,h,l,c,m='solid',g='box',rz=0,ry=0,rx=0,shear=0){
  const k=m+'|'+g;if(!lists.has(k))lists.set(k,[]);
  dummy.position.set(x,y,z);dummy.scale.set(w,h,l);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
  if(shear)dummy.matrix.elements[1]+=shear;
  lists.get(k).push([dummy.matrix.clone(),c]);
 }
 add.flush=()=>{
  for(const [key,list] of lists){
   const [m,g]=key.split('|'),mesh=new T.InstancedMesh(G[g],M[m],list.length);
   list.forEach(([p,c],j)=>{mesh.setMatrixAt(j,p);mesh.setColorAt(j,tone.setHex(c).convertSRGBToLinear())});
   mesh.frustumCulled=false;parent.add(mesh);
  }
  lists.clear();
 };
 return add;
}
function panel(group,text,x,y,z,w,h,color='#eafcff',flag=false){
 const key=text+color+flag;
 if(!signs.has(key)){
  const map=texture(1024,192,(c,w,h)=>{
   c.fillStyle=flag?color:'#0b1a29';c.fillRect(0,0,w,h);
   c.fillStyle=flag?'#101820':color;c.fillRect(19,13,w-38,3);c.fillRect(19,h-16,w-38,3);
   c.font='bold 112px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
   if(text==='Google'){
    [...text].forEach((a,j)=>{c.fillStyle=['#4689ff','#ff6353','#ffca36','#4689ff','#55be73','#ff6353'][j];c.fillText(a,314+79*j,99)});
   }else c.fillText(text,w/2,98,w-90);
   if(!flag){c.fillStyle='#04152226';for(let i=0;i<h;i+=4)c.fillRect(0,i,w,1)}
  });
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false});
  if(flag)mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,U);s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    transformed.z+=uv.x*(sin(uv.x*8.-time*4.+position.y)*.12+.06*sin(uv.x*14.-time*5.));
    transformed.y-=uv.x*.12;`);
  };
  signs.set(key,mat);
 }
 const p=new T.Mesh(G.plane,signs.get(key));p.scale.set(w,h,w);p.position.set(x,y,z);group.add(p);return p;
}
function cluster(x=0,z=0,parent=root){const g=new T.Group();g.position.set(x,0,z);parent.add(g);return g}
function tree(b,x,z,j){
 const h=4+(j%5)*.71;
 b(x,h*.42,z,.36,h*.84,.36,0x584337,'solid','round');
 for(let a=0;a<3;a++)b(x+Math.cos(a*2.1)*.95,h+a*.58,z+Math.sin(a*2.1),3.2+a*.42,4.4,3.4,[0x32654b,0x518454,0x719857,0xb66638][(j+a)%4],'solid','leaf',.3*a);
 b(x,.135,z,4.7,.042,4.7,0x416749,'solid','round');
}
function tower(b,o,detail){
 const {x,z,w,l,k,d}=o,accent=d.color,base=o.shop?10:0,h=o.h-base;
 const n=k===0?16:k===1?8:k===3?2:k===2?1:4+(k%3);
 const trim=k===1?0xb57b53:k===3?wood:k%2?steel:ice;
 for(let j=0;j<n;j++){
  const t=j/n,y=base+h*(j+.5)/n,ang=k===0?t*.81*Math.sign(x):k===5?t*.45:0;
  const width=w*(k===1?1-t*.54:k===0?.82-.17*t:k===3?.95:1-t*.045*(k%5));
  const depth=l*(k===1?1-t*.54:k===0?.8-.13*t:1);
  b(x,y,z,width,h/n,depth,[0x65879c,0xb3977e,0x547889,0x76969c,0x628aa3,0x516a82,0x526878,0x8e9aa2,0x60748c][k],'face','box',0,ang);
  b(x,y+h/(2*n),z,width+1.7,k===3?.48:1.08,depth+1.7,trim,'metal','box',0,ang);
  b(x,y+h/(2*n)-.78,z,width+1.82,.25,depth+1.82,accent,'light','box',0,ang);
  if(k===1||k===3)b(x,y+h/(2*n)+1,z+depth*.5,width*.96,1.9,2.6,0x45714c);
  if(detail){
   for(let p=-4;p<=4;p++){
    const a=p*width/8,c=depth/2+.23;
    b(x+a*Math.cos(ang)+c*Math.sin(ang),y,z-a*Math.sin(ang)+c*Math.cos(ang),k===1?1.3:.4,h/n,.65,trim,'metal','box',0,ang);
   }
   for(const side of [-1,1]){
    const a=side*width*.5;
    b(x+a*Math.cos(ang),y,z-a*Math.sin(ang),.8,h/n,depth+1,trim,'metal','box',0,ang);
   }
  }
 }
 if(k===2){
  for(let j=-14;j<=14;j++){
   const a=j/14,roof=h+23*Math.cos(a*pi*.5);
   b(x+a*4,roof,z,5.7,1.3,l+6,0x335773,'metal','box',-Math.atan(.63*Math.sin(a*pi*.5)));
   b(x+a*4,roof+.76,z,.24,.34,l+6,steel);
   if(detail)for(let q=-6;q<=6;q++)b(x+a*4,roof+.71,z+q*8,5.6,.12,.1,ice,'metal','box',-Math.atan(.63*Math.sin(a*pi*.5)));
  }
 }else{
  b(x,base+h+1.9,z,w*.38,3.4,l*.34,ink);
  if(detail)for(let j=-2;j<=2;j++)b(x+j*w*.08,base+h+4,z,3,1,3,steel,'metal','round');
  if(h>200){b(x,base+h+11,z,.6,22,.6,steel);b(x,base+h+22,z,1.6,1.6,1.6,0xff4832,'light','ball')}
 }
}
function pavilion(d,b,slot,detail,group,deckOnly=false){
 const {x,z,w,l,id}=slot,a=w/2,m=l/2,h=x?10:23,c=d.color,trim=d.i===1?rust:ice;
 if(!deckOnly){
 b(x,h,z,w+3,.68,l+3,trim,'metal');
 b(x,h-.55,z,w+3.2,.22,l+3.2,c,'light');
 b(x,h/2,z-m,w,h,.55,ink,'face');
 for(const s of [-1,1]){
  b(x+s*a,h/2,z,.55,h,l,0x6494a0,'glass');
  b(x+s*(a+3)/2,h*.5,z+m,a-3,h,.32,0x76c3d6,'glass');
  b(x+s*3.2,h/2,z+m,.36,h,.7,gold,'metal');
  for(let j=0;j<=6;j++)b(x+s*a,h/2,z-m+j*l/6,.39,h,.6,steel,'metal');
  for(let j=1;j<=8;j++)b(x+s*(3+(a-3)*j/8),h*.5,z+m,.23,h,.44,trim,'metal');
 }
 b(x,h*.76,z+m,7,h*.46,.54,ink);
 b(x,h*.52,z+m+3,w*.53,.58,8,trim,'metal');
 b(x,h*.52-.31,z+m+7,w*.53,.12,.15,c,'light');
 if((d.i!==1||x)&&(!x||detail))panel(group,id.split(' ·')[0],x,h*.76,z+m+.65,x?17:39,x?3:7,'#'+c.toString(16).padStart(6,'0'));
 if(!detail)return;
 b(x,.101,z,w,.016,l,0xddd7cd,'pave');
 for(let j=-3;j<=3;j++){
  b(x+j*w/8,h-.45,z,.11,.18,l*.84,0xffedcc,'light');
  b(x+j*w/8,h*.64,z-m+.48,1.4,h*.56,.7,wood);
 }
 for(const s of [-1,1]){
  const xx=x+s*w*.27;
  b(xx,.63,z,w*.21,1.1,l*.32,wood);
  b(xx,1.23,z,w*.21+.24,.13,l*.32+.24,stone);
  if(id==='Café'||d.i===3){
   for(let j=-2;j<=2;j++){
    const px=xx+j*1.9;
    b(px,.62,z+4,.28,1.12,.28,gold,'metal','round');
    b(px,1.17,z+4,1.36,.11,1.36,wood,'solid','round');
    b(px,1.33,z+4,.17,.23,.17,ice,'solid','round');
    b(px,3.3,z,.56,.32,.56,0xffbc73,'light','round');
    b(px,(h+3.5)/2,z,.028,h-3.5,.028,ink);
   }
   b(xx,1.56,z,2.5,.66,1.7,steel,'metal');
   b(xx,1.99,z+.84,2.3,.17,.17,ink);
   b(xx,.54,z-6,9,.8,2.1,d.i===3?0xbeb3a6:0x79543c);
   b(xx,1.14,z-7,9,.93,.36,wood);
  }else if(id==='Library'||id==='Gallery'){
   for(let j=-3;j<=3;j++){
    const px=xx+j*1.54;
    if(id==='Library'){
     b(px,2.32,z,1.5,4.42,1.1,wood);
     for(let y=0;y<6;y++)for(let k=-2;k<=2;k++)
      b(px+k*.27,.54+y*.68,z+.59,.23,.42+rand()*.15,.21,[c,ink,gold,wood,stone][k+2]);
    }else{
     b(px,1.95,z,.87,1.38,.87,j%2?gold:c,'metal','leaf',j*.83);
     b(px,3,z,.66,.66,.66,ice,'light','ring',0,j*.53);
    }
   }
  }else for(let j=-2;j<=2;j++){
   const tx=xx+j*w*.034;
   b(tx,1.67,z+2,.13,.85,.16,ink);b(tx,2,z+2,1.55,.88,.13,ink);
   b(tx,2,z+2.08,1.41,.71,.02,c,'light');
   b(tx,1.34,z+2.6,1,.07,.34,ink);
   b(tx,.62,z-3,1,.19,1,ink);b(tx,.97,z-3.42,1,.9,.16,ink);
   b(tx,.36,z-3,.12,.52,.12,steel);
   b(xx+j*1.7,1.55,z-m+1,1.65,3,.55,wood);
   for(let q=0;q<4;q++)b(xx+j*1.7, .58+q*.62,z-m+1.32,1.5,.44,.17,[c,stone,steel,gold][(q+j+4)%4]);
  }
  for(let j=0;j<3;j++){
   const px=x+s*(a-2.6),pz=z+(j-1)*l*.29;
   b(px,.7,pz,1.6,1.25,1.6,stone,'solid','round');b(px,2,pz,2.3,2.6,2.3,0x457f52,'solid','leaf');
  }
 }
 }
 if(!x){
  if(d.i<6){
   b(x,-8.21,z,106,.4,54,steel,'pave');
   b(x,-.54,z,106,.68,54,ink);
   for(const s of [-1,1]){
    b(x+s*52,-4,z,1,8,54,ink);
    b(x,-4,z+s*26,105,8,1,ink);
    b(x,-6,z+s*25,103,.31,.3,c,'light');
    for(let j=-5;j<=5;j++){
     const px=x+j*8;
     b(px,-4,z+s*23,1,8,1,stone);
     b(px,-6,z+s*23,1.02,.88,1.02,c,'light');
     b(px,-7.98,z+s*16,.13,.014,9,ice);
     b(px,-1.05,z+s*14,5,.17,.41,0xffefd6,'light');
     if(j!==0&&j%3!==1){
      b(px+3.6,-7.34,z+s*16,2.9,1,5.6,j%2?ice:steel,'metal');
      b(px+3.6,-6.63,z+s*16,2.5,.81,3.5,ink,'metal','leaf');
     }
    }
   }
   panel(group,'B1   /   PARKING',0,-4,z-24,18,3);
  }
  b(x,23.72,z,90,.74,44,stone,'pave');
  for(const side of [-1,1]){
   b(x+side*44,24.8,z,.12,1.42,42,0x6da3ae,'glass');
   b(x,24.8,z+side*21,88,1.42,.12,0x6da3ae,'glass');
   b(x,25.54,z+side*21,88,.11,.14,steel);
   b(x+side*44,25.54,z,.14,.11,42,steel);
   for(let j=-4;j<=4;j++){
    b(x+j*9,24.8,z+side*21,.085,1.46,.085,steel);
    b(x+j*9,24.5,z+side*17,5,.8,1.1,wood);
   }
  }
  if(deckOnly||d.i===1)return;
  for(let j=0;j<6;j++)b(0,10,z,8,8,8,c,'light','ring',j*pi/6,j*.57,.4);
  panel(group,'RESEARCH   /   01',0,5,z-m+.95,18,3);
 }
}
// Clay rainscreen, glazed recessed bays and copper soffits. All dimensions in metres.
const rust=0x863e2b,clay=0xac5539,bronze=0x512d24,bisque=0xe0ac81,cream=0xffe1a6;
function arcade(b,x,z,y,r,h,depth,color,N=20){
 for(const s of [-1,1])b(x+s*r,y+h/2,z,.15*r,h,depth,color);
 for(let k=0;k<N;k++){
  const theta=pi*(k+.5)/N;
  b(x+r*Math.cos(theta),y+h+r*Math.sin(theta),z,r*.15,2*r*Math.tan(pi/(2*N))*1.09,depth,color,'solid','box',theta);
 }
}
function clayTower(b,o,detail){
 const {x,z,h}=o,tiers=x?3:5;
 const tones=[0x8c3b2b,0x9e5037,0xb65b3d,0x9b452e,0x854332];
 for(let k=0;k<tiers;k++){
  const y=k*h/tiers,H=h/tiers,r=44-k*3.15;
  b(x,y+H/2,z,r*2,H,r*2,0x493836,'face');
  for(let j=0;j<4;j++){
   const angle=j*pi/2,dx=Math.sin(angle),dz=Math.cos(angle);
   function piece(u,v,f,w,l,t,col,m='solid'){
    b(x+u*dz+dx*(r+f),y+v,z-u*dx+dz*(r+f),w,l,t,col,m,'box',0,angle)
   }
   const n=detail?22:11;
   for(let p=0;p<=n;p++){
    const u=(p*2/n-1)*r;
    piece(u,H/2,.92,p%2?1.12:1.64,H,2.24,tones[(p+k+j)%5]);
    if(detail)piece(u-.36,H/2,2.08,.09,H,.12,bisque,'metal');
   }
   for(let p=1;p<5;p++)piece(0,H*p/5,.47,2*r,.58,1.16,bronze);
   piece(0,H-1.7,1.22,2*r+4.6,2.8,2.28,rust);
   piece(0,H-.21,1.5,2*r+5,.35,2.5,bisque,'metal');
   piece(0,H-2.93,2.35,2*r+4.6,.12,.22,cream,'light');
   if(detail&&k<tiers-1)for(let p=-6;p<=6;p++){
    const u=r*p/7;
    piece(u,H+.47,-1,r*.3,.9,2.6,bronze);
    b(x+u*dz+dx*(r-1),y+H+1.52,z-u*dx+dz*(r-1),r*.32,1.9+Math.cos(k+p),3.4,0x536344,'solid','leaf');
   }
  }
 }
 const r=44-(tiers-1)*3.15;
 b(x,h+.14,z,2*r+.5,.38,2*r+.5,bronze);
 b(x,h+3,z,r*1.6,6,r*1.6,clay);
 for(let j=-8;j<=8;j++)b(x+j*r/11,h+6.8,z,2.25,.45,r*1.4,0x263d48,'metal','box',0,0,.1);
}
function grove(b,g){
 for(const s of [-1,1]){
  // Existing pools become water courts, with an open pedestrian spine.
  for(let n=0;n<18;n++){
   const x=s*(100+n%2*23),z=118+6*n;
   b(x,3,z,.55,6,.55,bronze,'solid','round');
   for(let k=0;k<9;k++){
    const t=k*2.4,h=6+Math.sin(k*9+n)*1.3;
    b(x+Math.cos(t)*2,h,z+Math.sin(t)*2,4.4,2.6,4.7,
     [0x862e1d,0xb95228,0xdd832d,0x962e27,0x782016][(k+n)%5],'solid','leaf',.19*Math.sin(k));
   }
  }
  for(let j=0;j<55;j++){
   const t=j*2.4,px=s*(58+Math.cos(t)*24),pz=159+Math.sin(t)*28;
   b(px,.206,pz,1.14,.05,1.1,0x618751,'solid','round');
   if(j%3===0)b(px,.31,pz,.52,.35,.56,0xffb2b5,'solid','leaf');
  }
  for(let n=0;n<3;n++){
   const x=s*58,z=159;
   b(x,.51+n*.57,z,14-n*4,.6,14-n*4,bronze,'solid','round');
   b(x,.86+n*.57,z,14.1-n*4,.16,14.1-n*4,cream,'light','round');
  }
  const spray=cluster(s*58,159,g);(g.userData.sprays ||= []).push(spray);
  const q=batch(spray);
  for(let k=0;k<16;k++)for(let j=0;j<16;j++){
   const t=k*tau/16,v=j/16,r=2+6*v;
   q(r*Math.cos(t),2+11*v-13*v*v,r*Math.sin(t),.12,.17,.13,0xace9f6,'light','leaf');
  }
  q.flush();
  for(let j=0;j<7;j++){
   const x=s*16,z=132+j*11;
   b(x,.41,z,4,.64,7,bronze);b(x,.73,z,4.1,.11,7.1,bisque);
   for(let k=-5;k<=5;k++){
    b(x,1.07,z+k*.56,3.7,.75,1,0x425336,'solid','leaf');
    b(x+s*Math.sin(k),1.54,z+k*.56,.47,.6,.46,k%2?0xa89bd1:0xf1a497,'solid','leaf');
   }
  }
 }
}
function forum(b,g,detail){
 // Tall double order and recessed metal archivolts.
 for(let p=-3;p<=3;p++){
  const X=p*15;
  arcade(b,X,105,.12,7.3,13.6,6.5,rust);
  arcade(b,X,108.3,.12,7.08,13.6,.5,clay);
  if(detail){
   arcade(b,X,108.54,.12,6.79,13.6,.14,bisque);
   for(const s of [-1,1])for(let j=0;j<7;j++)
    b(X+s*7.33,1+j*1.89,108.43,1.2,.055,.15,bronze);
  }
 }
 b(0,22.1,105,107,2.1,9,bronze);
 b(0,23.25,105,108,.31,10,bisque,'metal');
 b(0,21.15,109.56,107,.11,.13,cream,'light');
 // Copper radial sculpture supported by dark travertine.
 b(0,45,-.5,44,44,6,0x53291f);
 for(let k=0;k<24;k++){
  const t=k*tau/24,r=9.6;
  b(r*Math.sin(t),45+r*Math.cos(t),3.2,1.4,13+Math.sin(k*41)*2,1.9,k%3?0xff9663:cream,'light','box',-t);
 }
 panel(g,'ANTHROPIC',0,22,109.62,24,2.6,'#ffe1b2');
 if(!detail)return;
 // Suspended concentric timber ceiling, bronze pendant drops.
 for(let j=-17;j<=17;j++)b(j*3,22.38,74,1.27,.79,52,bronze);
 for(let j=0;j<4;j++)b(0,15+j,74,16+4*j,16+4*j,6,cream,'light','ring',0,0,pi/2);
 for(let j=0;j<32;j++){
  const t=j*tau/32,Y=11+Math.cos(3*t)*2,X=10*Math.cos(t),Z=74+10*Math.sin(t);
  b(X,(Y+22)/2,Z,.044,22-Y,.044,bronze);
  b(X,Y,Z,.44,1.74,.44,cream,'light','round');
 }
 for(let j=-7;j<=7;j++){
  const X=j*6;
  b(X,9.3,48,5.9,18.4,.8,j%2?rust:clay);
  arcade(b,X,49,0,2.76,13.4,1,bronze);
  for(let k=0;k<14;k++){
   b(X,.48+k*.88,49,5.1,.13,1,bronze);
   b(X,.43+k*.88,49.56,5,.04,.05,cream,'light');
   for(let p=-5;p<=5;p++)b(X+p*.428,.84+k*.88,49,.39,.53+.18*Math.sin(k+p+j),.85,[wood,bisque,ink,rust,stone][(p+5+k)%5]);
  }
 }
 // Walnut reading desks and shaded pendants sit inside the accessible aisles.
 b(0,.125,74,9,.015,48,0x682e25);
 for(const s of [-1,1]){
  for(const x of [4,4.25])b(x*s,.14,74,.063,.014,48,bisque);
  for(let j=0;j<3;j++){
   const x=s*10,z=61+j*12;
   b(x,.13,z,8.5,.035,7,0x814b37);
   b(x,1,z,6.6,.16,2.3,bronze);
   for(const side of [-1,1]){
    b(x+side*2.88,.58,z,.27,.92,1.9,clay);
    for(let k=-1;k<=1;k++){
     const px=x+2*k;
     b(px,.59,z+side*1.8,1,.72,.88,bronze);
     b(px,1.06,z+side*2.23,1,1.09,.13,clay);
     b(px,1.102,z+side*.65,.76,.044,.51,0xded1ad,'solid','box',0,k*.24);
     b(px,1.45,z,.047,.82,.048,gold,'metal');
     b(px,1.83,z,.84,.19,.37,0x2f5645);
     b(px,1.74,z,.8,.04,.32,cream,'light');
    }
   }
  }
 }
 panel(g,'CLAUDE   /   READING HALL',0,6.7,50,21,2.6,'#ffdbab');
}

function precinct(d,detail){
 const group=cluster(d.x,d.z),b=batch(group),i=d.i,c=d.color;
 group.position.y=height(d.x);
 for(const o of blocks)if(o.d===d){if(i===1&&o.k===1)clayTower(b,o,detail);else tower(b,o,detail)}
 for(const lot of d.lots){
  if(lot.store||([2,3,6].includes(i)&&lot.x))storefront(d,lot,b,group,detail);
  else if(detail||!lot.x){
   pavilion(d,b,lot,detail,group);
   if(detail&&i===1&&lot.x)salon(d,lot,group);
   if(detail&&[2,3,6].includes(i))fitout(d,lot,group);
  }
  else {b(lot.x,5,lot.z,lot.w,10,lot.l,steel,'face');b(lot.x,10,lot.z,lot.w+3,.7,lot.l+3,ice)}
 }
 b(0,.049,0,500,.076,494,0x98a986,'pave');
 b(0,.089,103,500,.009,226,0xc5c7bf,'pave');
 b(0,.084,-86,500,.006,278,i===3?0x839a68:0xa6b2ab,'pave');
 if(i===0){
  for(const y of [44,98,164,209,242]){
   b(0,y,-40,122,8,22,0x739bae,'face');
   for(const side of [-1,1]){
    b(0,y,-40+side*11.4,118,.2,.42,ice,'metal');
    for(let j=-6;j<=6;j++){
     b(j*8,y,-40+side*11.5,.58,11.2,.6,ice,'metal','box',j%2?.785:-.785);
     b(j*8,y-4,-40+side*11.56,.52,.44,.51,c,'light');
    }
   }b(0,y-4,-40,100,.7,23,ice);b(0,y+4,-40,100,.54,23,c,'light');
  }
  for(const side of [-1,1]){
   for(let n=0;n<4;n++){
    const px=side*(40+n*1.9);
    b(px,132,4,1.13,264,1.54,ice,'metal','box',-side*.046);
    b(px+.55*side,132,4.8,.24,264,.26,c,'light','box',-side*.046);
    b(side*(99+n*1.7),158,3,1,316,1.4,ice,'metal','box',side*.062);
   }
   for(let j=0;j<8;j++)b(side*72,19.75+j*39.5,6,1.8,62,1.9,ice,'metal','box',side*(j%2?.875:-.875));
  }
  for(let n=0;n<6;n++)b(10*Math.cos(n*pi/3),141+10*Math.sin(n*pi/3),22,28,28,28,ice,'light','ring',0,.22,n*.14);
  panel(group,'OpenAI',0,104,21,62,12);
  b(0,98,-4,62,1.3,52,ice,'metal');
  for(const s of [-1,1])b(s*18,121,18,.32,44,.32,steel);
  for(const s of [-1,1])b(s*26,141,-4,.54,.54,54,steel);
  b(0,141,22,55,.48,.46,steel);
  for(const s of [-1,1])for(let q=0;q<4;q++)b(s*(64+q*2),21,50,1.6,50,2,ice,'metal','box',s*.45);
 }
 if(i===1){
  forum(b,group,detail);
  for(const side of [-1,1])for(let j=0;j<12;j++)tree(b,side*(78+j%4*12),24+Math.floor(j/4)*12,j);
 }
 if(i===1&&detail)grove(b,group);
 if(i===2){
  for(const s of [-1,1])for(let k=-5;k<=5;k++){
   const x=s*194,z=184+k*4.4;
   for(let j=-8;j<=8;j++){
    const y=12+6*Math.cos(j*pi/17);
    b(x+j*3.82,y,z,3.99,.26,4.32,0x224154,'metal','box',-.287*Math.sin(j*pi/17));
    b(x+j*3.82,y-.23,z,4,.24,.12,ice);
   }
  }
  for(const s of [-1,1]){
   b(s*23,23,7,4,49,5,steel,'metal','box',s*.31);
   for(let k=0;k<17;k++){
    const px=s*(60+k*7);
    b(px,20,5,1.3,43,1.5,ice,'metal','box',k%2?.174:-.174);
   }
  }
  b(0,74,8,95,95,95,0x243955,'metal','ball');
  const orb=cluster(0,8,group);orb.position.y=74;group.userData.orb=orb;const bands=batch(orb);
  for(let j=-12;j<=12;j++){
   const r=Math.sqrt(48*48-j*j*12.25);
   bands(0,j*3.5,0,r*2,r*2,8,[0x4285ff,0xfe5d50,0xffcf47,0x43c986][Math.floor((j+12)/7)],'light','ring',0,0,pi/2);
  }
  bands.flush();panel(group,'Google',0,74,57,58,12);
 }
 if(i===7||i===9){
  for(let j=0;j<5;j++){
   const x=(j-2)*78;
   b(x,.43,-58,6,.7,125,wood);
   for(const s of [-1,1]){
    b(x+s*12,1,-65,11,2.1,33,ice,'metal','leaf');
    b(x+s*12,2.6,-65,7,3,16,ice);b(x+s*12,4,-65,6,1,14,ink);
    b(x+s*12,10,-65,.18,16,.18,steel);
   }
  }
  if(i===9){
   const wheel=cluster(-91,20,group);wheel.position.y=57;group.userData.wheel=wheel;
   const q=batch(wheel);q(0,0,0,104,104,68,c,'light','ring');
   for(let n=0;n<24;n++){
    const a=n*tau/24;q(0,0,0,.24,102,.24,ice,'metal','box',a);
    q(52*Math.cos(a),52*Math.sin(a),0,6,5,4,n%2?0x5fffee:c,'light','leaf');
   }
   q.flush();
   for(const s of [-1,1])b(-91+s*11,28,23,2,61,2,ice,'metal','box',s*.37);
  }
 }
 if(i===6||i===5||i===8){
  // Suspended tram gallery and low brass arcade along the primary promenade.
  for(const side of [-1,1]){
   for(let k=-5;k<=5;k++){
    b(side*147,6.4,115+k*18,1.2,12.8,1.2,steel,'metal');
    b(side*149,11.8,115+k*18,7,.28,16,ice);
    b(side*149,11.58,115+k*18,.27,.18,12,c,'light');
   }
   b(side*147,13,115,9,.8,206,stone);
  }
 }
 if(i===4||i===3)for(let j=0;j<11;j++)b((j-5)*65,3,-397,156,155+108*rand(),155,0x546e5c,'solid','leaf',rand()*.32);
 for(const s of [-1,1]){
  b(s*110,18,74,116,5,9,i===1?bronze:0x5694ab,'face');b(s*110,15,74,116,.65,10,c,'light');
  for(const x of [56,149,165])b(s*x,9,74,1.7,18,3,ice);
  b(s*58,i===1?.156:.10,159,65,.013,77,0x307890,'water');
  for(const side of [-1,1]){
   b(s*58,.22,159+side*38.5,65,.26,.45,stone);
   b(s*58+side*32.5,.22,159,.45,.26,77,stone);
  }
  for(let j=0;j<14;j++)tree(b,s*(113+j%2*19),-11+j*16,j+i);
  for(let j=0;j<10;j++)tree(b,s*246,-178+j*39,2*j+i);
  if(detail&&i<3)for(let j=0;j<(i===1?6:8);j++){
   const x=s*(12+j*10),z=111+j*.8;
   b(x,6,z,.12,12,.12,steel,'metal','round');b(x,12,z,.31,.31,.31,gold,'metal','ball');
   panel(group,d.name.split(' ·')[0],x+2.5,10.4,z,5,2.7,'#'+c.toString(16).padStart(6,'0'),true);
  }
  if(detail){
   for(let j=0;j<10;j++){
    const x=s*23,z=115+j*9;
    b(x,.43,z,.85,.75,.85,ink);b(x,.88,z,.89,.17,.89,c,'light');
    b(x+s*3, .32,z,1,.53,5,stone);
    for(let q=0;q<5;q++)b(x+s*(2.62+q*.19),.63,z,.15,.08,5,wood);
   }
   for(let j=0;j<36;j++){
    b(s*19,.11,104+j*3.7,.09,.023,3,0xffdb9d,'light');
    b(s*72,.126,103+j*3.7,97,.045,.044,steel);
   }
   for(let j=0;j<8;j++){
    const px=s*(152+j*12);b(px,.12,234,.18,.03,13,ice);
    if(j%2===0){
     b(px+s*5,1.15,228,1.15,2.2,.67,ink);
     b(px+s*5,1.4,228.36,.8,.8,.12,c,'light');
    }
   }
  }
 }
 if(detail&&i!==1){
  // Programmable ribbon and animated kinetic sculpture.
  const ribbon=panel(group,'01   /   FUTURE IN MOTION      •      AI VALLEY',0,11,108,47,1.8);
  ribbon.material.map.wrapS=T.RepeatWrapping;ribbon.material.map.needsUpdate=true;group.userData.ribbon=ribbon.material.map;
  const core=cluster(0,74,group);core.position.y=10;group.userData.core=core;
  const q=batch(core);for(let j=0;j<160;j++){
   const a=j*2.4,r=Math.sqrt(1-(j/80-1)**2)*5;
   q(r*Math.sin(a),j/16-5,r*Math.cos(a),.19,.19,.19,c,'light','leaf');
  }q.flush();
 }
 b.flush();return group;
}
function streets(){
 const raw=batch(root);
 // Split strips on grade changes. Shear keeps the top of each mesh exactly
 // on the same height field used by vehicles, avatars and race markers.
 function b(x,y,z,w,h,l,c,m){
  const end=x+w/2;let start=x-w/2;
  for(const stop of [...bends,end]){
   if(stop<=start||stop>end)continue;
   const low=height(start),high=height(stop);
   raw((start+stop)/2,y+(low+high)*.5,z,stop-start,h,l,c,m,'box',0,0,0,high-low);
   start=stop;
  }
 }
 b.flush=raw.flush;
 b(-2190,-.39,50,3195,.79,1310,0x6b9061,'pave');
 for(const [x,z,w,l] of water)b(x,.107,z,w,.024,l,0x257a91,'water');
 for(const [x,z,w,l] of roads){
  const wide=w>l,length=Math.max(w,l),width=Math.min(w,l);
  function strip(u,v,y,len,span,h,col,m){
   b(wide?x+u:x+v,y,wide?z+v:z+u,wide?len:span,h,wide?span:len,col,m);
  }
  strip(0,0,wide?.047:.05,length,width,.07,0x384551);
  for(let n=-length/2+5;n<length/2;n+=10){
   const t=wide?x+n:z+n;
   if(wide?Math.abs(t+700-Math.round((t+700)/600)*600)<20:Math.abs(t-50-Math.round((t-50)/540)*540)<21)continue;
   strip(n,0,.092,10,.23,.012,0xffbd54);
   for(const s of [-1,1]){
    strip(n,s*width/4,.092,4,.15,.012,ice);
    strip(n,s*(width/2-.65),.093,10,.19,.012,ice);
    if(length>300){
     strip(n,s*(width/2+3),.051,10,6,.1,stone);
     if(Math.round((n+length*.5+5)/10)%5===0){
      strip(n,s*18,4.5,.16,.16,9,steel);strip(n,s*16.8,9,.39,2.65,.19,ink);
      strip(n,s*16,8.86,.4,1.4,.15,0xffedc6,'light');
     }
    }
   }
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<6;i++)for(const s of [-1,1]){
  for(let k=-5;k<=5;k++){
   b(X(i)+k*2.6,.097,Z(j)+s*19,1.24,.01,3.4,ice);
   b(X(i)+s*19,.097,Z(j)+k*2.6,3.4,.01,1.24,ice);
  }
 }
 b.flush();
}
// Ballistic light trails. A single points draw call, no per-spark JS updates.
let audioState,sparks,drones,shuttles,fountains,sound,lastBurst=-1;
const small=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
function pointCloud(n,code,colors,trail=1){
 const geo=new T.BufferGeometry(),a=new Float32Array(n*3),p=new Float32Array(n*3);
 for(let j=0;j<n;j++){
  const id=Math.floor(j/trail);
  a.set([id,j%trail,Math.sin(id*77.7)],3*j);
 }
 geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('dataV',new T.BufferAttribute(a,3));
 const mat=new T.ShaderMaterial({uniforms:{clock:{value:0},...U},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`attribute vec3 dataV;uniform float clock,time,night; varying vec4 tint;
 float rnd(float n){return fract(sin(n*3.137)*4375.73);}
 void main(){
 float id=dataV.x;float tail=dataV.y;float t=clock;vec3 pos=vec3(0.);float size=1.;float alpha=1.;
 vec3 col=vec3(1.); ${code}
 vec4 mv=modelViewMatrix*vec4(pos,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(size*470./max(1.,-mv.z),1.,24.);tint=vec4(col,alpha);
 }`,
 fragmentShader:`varying vec4 tint;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
 gl_FragColor=vec4(tint.rgb+vec3(.44)*pow(1.-r,6.),tint.a*pow(1.-r,1.7));}`});
 const points=new T.Points(geo,mat);points.frustumCulled=false;points.visible=false;root.add(points);return points;
}
function festival(){
 sparks=pointCloud(small?36000:100000,`
 float groupId=mod(id,20.);
 float tick=t*.67+max(t-100.,0.)*.46+max(t-155.,0.)*.92;
 float phase=fract(tick+groupId/20.);
 float shell=floor(tick+groupId/20.)*20.-groupId;
 float age=phase*5.5-tail*.034;
 float shape=mod(floor(rnd(shell+17.)*12.),12.);
 float a=rnd(id+9.)*6.283185;float b=rnd(id+23.)*2.-1.;
 float rad=sqrt(1.-b*b);
 vec3 dir=vec3(rad*cos(a),b,rad*sin(a));
 float u=rnd(shell+9.);
 float reach=24.+u*38.;
 if(shape==1.||shape==2.)dir=vec3(cos(a),sin(a),.23*sin(a))*(shape==2.?.55+.45*step(.5,b):1.);
 if(shape==3.)dir=vec3(pow(abs(sin(a)),3.)*sign(sin(a)),.8*cos(a)-.32*cos(2.*a)-.12*cos(3.*a)-.07*cos(4.*a),b*.09);
 if(shape==4.)dir*=.4+.6*rnd(id);
 if(shape==5.)dir.y=abs(dir.y);
 if(shape==6.)dir=vec3(cos(a),abs(b)*.3,sin(a));
 if(shape==7.)dir=vec3(cos(a)*.45,.92,sin(a)*.45);
 if(shape==8.)dir=vec3(cos(a),sin(a),b*.1)*(.6+.4*step(.15,b));
 if(shape==9.)dir.y*=.45;
 if(shape==10.)dir.y=abs(dir.y)*.75;
 vec3 base=vec3((mod(shell,6.)-2.5)*68.,1.,-rnd(shell+6.)*85.);
 float h=82.+90.*rnd(shell+41.);
 float s=max(0.,age-1.24);
 pos=base+vec3(0.,h*min(1.,age/1.24),0.)+dir*reach*(1.-exp(-s*1.6));
 pos.y-=s*s*(shape==5.?10.:6.8);pos.x+=s*s*.97;
 col=mix(vec3(1.,.38,.05),vec3(1.,.94,.63),u);
 if(t>20.&&t<45.)col=vec3(.14,.69,1.);
 if(t>45.&&t<70.)col=vec3(1.,.29,.09);
 if(t>70.&&t<130.)col=.5+.5*cos(vec3(0.,2.,4.)+shell*1.7);
 if(t>155.)col=mix(col,vec3(.79,.94,1.),step(.52,u));
 alpha=(1.-smoothstep(1.55,3.8,s))*(1.-tail*.096)*step(0.,age)*step(0.,shell);
 if(s==0.)alpha*=step(.97,rnd(id));
 if(shape==11.||shape==8.)alpha*=.36+.64*step(.44,rnd(id+floor(s*14.)));
 size=(4.5+2.*rnd(id))*(1.-.047*tail);
 if(t<155.&&mod(shell,4.)>1.)alpha=0.;
 if(t<100.&&mod(shell,4.)>0.)alpha=0.;
 `,null,10);
 drones=pointCloud(2000,`
 float a=id*2.39996;float b=id*.001*2.-1.;float r=sqrt(1.-b*b);
 vec3 globe=vec3(64.*r*cos(a+t*.4),64.*b,64.*r*sin(a+t*.4));
 float u=id*.00314159;vec3 loop=vec3(108.*cos(u),46.*sin(2.*u),28.*sin(u));
 float arc=mod(id,6.)*1.0472;
 vec3 knot=vec3(35.*cos(arc)+38.*cos(u*3.),35.*sin(arc)+38.*sin(u*3.),17.*cos(u*6.));
 pos=mix(globe,loop,smoothstep(-.6,.6,sin(t*.19)));
 pos=mix(pos,knot,smoothstep(.25,.75,cos(t*.15)));
 pos.y+=106.;col=.58+.42*cos(vec3(0.,2.,4.)+u*2.+t*.6);size=4.6;
 `);
 fountains=pointCloud(1400,`
 float a=floor(id/50.)*6.283185/28.;float f=fract(id*.02+time*.54);
 pos=vec3(cos(a)*(3.+f*9.),f*(1.-f)*(24.+10.*sin(a*3.+time*2.)),sin(a)*(3.+f*9.));
 col=.65+.35*cos(vec3(0.,2.,4.)+a+time*.9);size=.55;alpha=.65;
 `);
}
function unlock(sfx){
 audioState=sfx; if(sfx?.ctx){sound=sfx.ctx;return}
 if(!window.AudioContext)return;
 try{sound=sound||new AudioContext();sound.resume().catch(()=>{})}catch{}
}
function boom(distance){
 if(audioState?.muted||!audioState?.enabled||!sound||sound.state!=='running'||distance>940)return;
 const t=sound.currentTime+distance/343,osc=sound.createOscillator(),g=sound.createGain();
 osc.frequency.setValueAtTime(101,t);osc.frequency.exponentialRampToValueAtTime(29,t+.38);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.18/(1+distance/300),t+.019);
 g.gain.exponentialRampToValueAtTime(.001,t+1.3);osc.connect(g);g.connect(sound.destination);osc.start(t);osc.stop(t+1.32);
}
function startShow(){show=0;lastBurst=-1;manual=true}
function nightScene(actor,dt,hour,race){
 const d=district(actor.x,actor.z),dist=Math.hypot(actor.x-d.x,actor.z-d.z+100);
 const slot=Math.floor(hour*2);
 if(slot!==lastHour){
  if([42,44,0].includes(slot)&&show<0){show=0;lastBurst=-1}
  lastHour=slot;
 }
 if(race&&world.skyWeather.state.preset==='night'&&show<0)show=0;
 if(show>=0)show+=dt;
 if(show>180||(!manual&&night<.1&&!race)){show=-1;manual=false}
 sparks.visible=show>=0&&dist<900;drones.visible=(slot===41||show>=0&&show<20)&&dist<850;
 for(const p of [sparks,drones])if(p.visible){
  p.position.set(d.x,height(d.x),d.z-112);p.material.uniforms.clock.value=show>=0?show:elapsed;
 }
 const n=Math.floor(show*(show>=155?4:1.5));
 if(sparks.visible&&n!==lastBurst){lastBurst=n;boom(dist);U.flash.value=.8}
 U.flash.value*=Math.exp(-5*dt);
 fountains.visible=dist<470;
 fountains.position.set(d.x+58,height(d.x)+.32,d.z+159);
}
// Merge moving parts across the whole fleet into one draw per finish.
const pools=[];
function combine(objects){
 const bins=new Map();
 for(const obj of objects){
  root.remove(obj);
  obj.traverse(mesh=>{
   if(!mesh.isInstancedMesh)return;
   const k=mesh.geometry.uuid+mesh.material.uuid;
   if(!bins.has(k))bins.set(k,[]);
   const list=bins.get(k);
   for(let j=0;j<mesh.count;j++){
    const m=new T.Matrix4(),c=new T.Color();
    mesh.getMatrixAt(j,m);mesh.getColorAt(j,c);list.push({mesh,m,c});
   }
  });
 }
 for(const list of bins.values()){
  const a=list[0].mesh,out=new T.InstancedMesh(a.geometry,a.material,list.length);
  out.frustumCulled=false;out.instanceMatrix.setUsage(T.DynamicDrawUsage);
  list.forEach(({c},i)=>out.setColorAt(i,c));root.add(out);pools.push({out,list});
 }
}
// AI Valley pedestrians. The compact mesh is a 1,349-triangle reduction
// of the supplied Fan rig, with a dominant joint per vertex for GPU walking.
function pedestrianGeometry(){
 const bytes=Uint8Array.from(atob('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FQAWABcAGAAYABcAGQAaABsAHAAdAB4AHwAfAB4AIAAgAB4ADAAhACIAIwAiACEAIAAUACQAJQAmACcAKAApACoAKwAiACwALQAiAC4ALAAvADAAMQAyADMANAA0ADMANQA1ADYANwAIADgAOQA5ADgACQAJADgAOgA7ADwAPQA9ADwAPgA+ADwABgAGADwAOwAGADsAGgAGABoABwA/AEAAQQBBAEAAQgBDAEQARQBDAEUAEgASAEUARgASAEYAEABHAEgASQBKAEsATABNACwATgBPAFAACQAiACwAUQBRACwAUgAsAFMALQAtAFQAVQBWAC0AVwBYAAwAWQBZAAwAWgBbAFwADABdAF4AXABeAF0AXwBfAF0AYABfAGAAYQAtAGIADAAtAGMAZABkAGMAZQBmAGcAaABpAAwAagBrAAwAbABtAG4AbwBwAHEAcgBzAHQADAB1AHYAdwB4AHkAegB7AHwAXAB9AH4AfwAtAIAAYwBjAIAAOgCBAIIAgwCCAIEAhABSAIUAUQBRAIUAhgCHAIgALQCHAC0AVgCJAIoAiwCJAIsAjABhAI0AjgCPAJAAkQCSAJMAlACVAJYAlwCYAJkAmgCbAGMAnACdAFwAngANAJ0AnwANAJ8ADwAPAJ8AoACgAJ8AoQCiAKMAnQCkAKUApgCnAKgAqQCqAKsArACdAJ8ArQCuAK8AnwCfALAAsQCyALMAtAC0ALMAtQC2ALcAuAC5ALoAuwC8AL0AvgCgAL0AvACgALwADgC/AMAAwQC9AKAAOgAOAMIAwwDEAMUAowCgAA4ADwDGAMcAyADIAMcAyQDKAMsAzADNAM4AzwDQANEA0gBjANMA1ACpAJ0AngCdAKkA1QDWANcAYwBjANcA2ADXANYAsQCxAKEAnwDZANoA1QCxANsA3ADdAN4AsQCxAN8A4ADhAOIA4wDhAOMA5ADlAOYA5wA6AOgA6QDoADoA6gChANYAoADrAOwA7QDuAO8A8ADvAO4A1QDxAPIA8wD0APUA9gA6AAEA9wD4AAEAOgD5APoA+wD8AP0A/gD/AAABAQH+AAIB/AADAQQBBQEGAQcBCAEJAQoBCwELAQwBCQEJAQ0BDgENAQkBDAEPAQwBEAEQAQwBCwERARIBEwELARQBFQEWARcBGAEYARcBGQEaARsBHAELAR0BEAEeAR0BCwEfARABHQEdASABIQEdASABIgEjASEBHQEkASUBJgEQAREBJwEQAScBCwEoASkBKgEQASoBKQEpASsBEAErASwBKAEQAS0BEQEuAS8BMAExAS4BMgEvAS4BMAEwAS4BMQEzATQBMQE1ATQBMwE1ATMBNgE2ATcBNQE4AS4BMQEwATQBLgE0ATkBLgE6ATsBOQEyATkBPAE5ATIBLgE8ATkBPQE5AT4BPQEwATEBNAEzAT8BNgFAAUEBQgFDAUIBQQFDAUEBRAFEAUUBRgFHAUYBRQFHAUUBSAFGAUkBSgFLAUwBTQFLAU0BTgFPAVABSQFJAVABUQFRAUoBSQFGAVIBSQEqARABUwFUAVUBVgFXAVQBWAFZAVoBVgFaAVgBVAFWAVoBVAFbAVwBXQFcAV4BXQFfATUBOQE5ATUBYAFgATUBYQFiATUBYwFkAWUBZgFmAWUBZwFoAWYBaQFqAWsBbAFtAW4BbwFvAXABbQFtAXABcQFtAXEBcgFqAXIBcwFqAXMBdAFXASoBUwEqAXUBdgF3AXgBVwF3AVcBeQF3AXkBegF3AXoBewF3AXsBfAF3AXUBeAF9AX4BfwF9AX8BgAF9AYABgQF9AYEBggF9AYIBgwF9AYMBhAF9AYUBfgGGAVcBCgGHAYYBCgGHAQoBiAFOAYcBiAGJAYoBdAGLAWsBigGMAYsBigGNAYoBjgGEAWsBjwGPAWsBiwF1AZABfAGRAZIBawFqAWwBkwGUAWwBkgGSAWwBawGVAZIBlgF2AXUBlwF8AZgBmQGZAZgBmgGaAZgBfAGaAXwBmwGbAZwBmgGZAZoBnAGZAZoBnQGZAZ4BmgGaAZ4BfAF8AZ4BnwF8AZsBmgGgAaEBogGgAaIBowF7AVoBpAGkAaUBWwGmAaQBpwFyAW4BbQFuAXIBkwGTAXIBagGTAagBbwGTAW8BbgGpAaoBaAGrAawBrQGoAa4BrwGwAagBkwGrAbABlAGrAa0BsAGwAa0BqAGtAa4BqAGxAZQBsgGxAbMBlAG0AZQBswGzAbEBtQG1AbEBtgGUAbcBuAG5AboBuwG6AbwBuwG7Ab0BvgG7Ab8BvQG9Ab8BwAG/AbsBvAHAAb8BwQHCAbsBwwHEAcIBwwHEAbkBwgHCAbkBuwHEAcUBxgHHAb8BvAHHAcgBvwG/AcgBwQHJAbwBygHJAccBvAHLAcwBzQHOAc0BzAHPAc0BzgHQAc8BzgHQAc4B0QHPAdAB0gHPAdIB0wHPAdMB1AHUAdMB1QHVAdMB1gHVAdYB1wG6AcYB2AG6AdkB2gHbAdoB3AHdAdoB3gHYAd8B4AHYAcYBxQHhAcUBvAHFAcoBvAHVAdcB4gHVAeIB4wHkAeUB4wHmAdQB1QHUAecB6AHpAecB6gHPAdQB6AHoAecB6QHoAesB7AHsAc8B6AHtAecB7gHVAe8B5gHwAeYB7wHwAfEB5gHyAfAB8wHvAfMB8AHzAe8B9AHzAfQB9QHnAdQB7gH2AfcB+AH4AfcB+QH6AfsB/AH8AfsB/QH+Af8BAAIBAugB6QECAgMC7AEEAgMCAgICAgUCBAIGAgcCCAIJAgoCCwIMAgcCDQLpAQ0CDgIOAugB6QHpAQ8CDQLpAeoBDwINAhACDAIQAg0CEQINAg8CEgLqARMCFAIVAhQCFgIUAhUC6gHqARUCEgLqARcCGAIYAhcCGQIaAgICGwIbAgIC7AEcAh0CHgIeAh0CHwIgAiECIgIjAiQCJQIlAiQCJgIlAiYCJwInAiYCKAIpAigCJgIpAioCKwIrAioCLAItAiwCFgIsAi0CKwIrAi4CKAIrAigCKQIvAuUBMALlATECMAIyAjMC8wH5ATQCNQITAvkB8wETAvMBFgLzAS0CFgLqAfkBEwI2AjcCyQE4AjcCNgI5AjoCOwI3AjkCOwI8AgICEAI8Aj0CPgI8Aj4CPwICAjwCPwI/AgUCAgIQAgICQAJBAkICQwJEAkUCPQJGAhACEQJGAkcCEAJIAkcCSQJJAkcCRgJJAkYCSgJKAkYCSwJIAhECDQIQAkcCTAJNAjcCTgI3Ak8CUAJQAk8CUQJDAhACTAJDAkwCTQJDAk0CTgJSAlMCPgI+Aj0CQwJMAkcCUAJUAlUCVgJVAlQCVwJYAlkCWgIAAFsCDgAOAFsCXAJdAgEBAAFeAl8CSAFdAuoAYAJhAmICYwJhAmMCZAJgAvcAAQBlAkgBZgJhAmcCaAJpAmoCKAFpAigBKgFrAmoCbAJqAm0CKAFqAm4CbwJpAnACcQJqAmkCcQJyAmoCcwJ0AnMCdQJ1AnMCagJxAnYCdwJxAnACdgJxAngCdAJ5AngCcQJMAXoCXgFMAV4BTQF7AkwBSwF8AkwBewJpAn0CcAJ2AnACfgJ7AnYCfAJ/Ap0BmgGAAn8CmgGBAoACmwF2AoICgwJ2AYICdgKCAnYBhAKEAnYBlwF2AXYCaQKDAnwCdgKZAXwCfAF8AXwCdQGXAXUBfAJ7AoUCdgI/AYYChwI/ATMBMgGIAjYBPwGJAokBigKJAYkCiwKLAokCjAKLAowCjAGMAYwCiwFpAioBdgGNApcBgwKDApcBfAKOAo8CdAGJAooCgAGQApECkgKTApQClQKWApcCmAKZApoCmwKcAp0CngKfAqACjgKgAp8CcgGhAo4CogKOAqECowKiAo4CoAKiAqwBpAKhAqICpQKhAqYCowKhAqUCpwKmAqECpwJxAaACcgGoAqkBcQGgAqkCqgKqAqkCrAGsAakCrQGrAqwCqQKrAqkCrQKiAqQCpQKuAq8CsAKuArACsQKyAgMCBAKxArMCsgKyAgQCsQKuArECtAK1ArYCtwK4ArkCugK6ArkCuwIEAgUCvAK8AgUCvQK9Ar4CvwLAAsECvwK/AsECvQLCAsMCxALEAsMCxQLEAsUCxgLGAsUCxwLGAscCyALJAsoCvQIEArwCywK8Ar0CwQLLAswCBALNAgQCzAK4As0CuQLNArgCtwLNArcCBALOAs8C0AKxAgQCtgK2AgQCtwLRArYC0gK2AtECtAK1AtICtgLTAtQC1QLTAtUC1gLWAtUCuALWArgCugLTAtcC2ALZAlMC2gJTAj8CPgJTAtkC2wJTAtsC3ALdAt4CvgLfAuAC4QLgAt8C4gLjAuQC5QLmAucC4QLmAuEC6ALoAuEC6QLFAsEC6gLrAuwC7QLuAu8C8ALxAvICtALzArQC9AL1AvYCywLLAvYCzALMAvYCuwLSAroC0QK0AtEC9AL3ArQC9AL4AvkC+gL6AvkC+wL6AvsC/AL8AvsC/QL+Av8C9wL3Av8CAAP3AgADtAK0AgADAQMCAwMDBAMCAwQD/gL0AgUDBgMEA/QCugIDAwcDCAMHAwMDCQMKAwsDDAMKAwwDDQMOAw8DAwPWAroC0gIQAxEDEgOuAhEDEwOuAhIDEQO2ArQCsQIUAxUDFgMXAxQDGAMUAxYDGAMYAxYDGQMXAxgDGQMaAxsDHAMcAxsDHQMdAxsDHgMfAx4DGwMbAyADHwMhAyIDIwMfAyQDJQMkAx8DIAMeAyYDJwMoAykDKgMpAygDKwMpAysDLAMtAy4DLwMuAy0DMAMuAzADHAMxAzIDMwMzAzIDNAM1AzYDNwM4AzkDOgM7AzoDHAM8Az0DPgM/A0ADPgM+A0ADPAM8A0ADQQNCA0MDRANFA0YDRwNIA0kDSgNLA0wDTQNOA08DUANRA1IDUwNSA1QDVQNSA1YDVwNSA1gDVQNZA1oDVQNbA0IDXAMcA10DOwM7A10DXgNfA2ADYQM6A2IDYwM7A2EDZAM7A2QDOgNlA2EDZgNnA2gDaQNqA2cDawMtA2wDbQNsAy0DbgNvA3ADcQNvA3EDcgNzAy0DdAN1AzADdgN1A3YDdwN1A3cDeAN4A3cDeQN4A3kDegN7A28DfAN8A28DfQN+A38DJAOAA4EDggODA4QDhQOFA4QDIAOFAyADhgOHA4gDiQOHA4kDbAOKA4sDjAONA44DMwOPA5ADjAMwA5EDkgMwA5IDkwOUA5UDMAOWA5cDmAOZA5oDmwOcA50DngOeA50DnwOfA50DeQOgA6EDMAMwA6IDowMwA6QDpQOmA6cDqAOpA6oDqwOsA60DrgOtA6wDrwOwA60DsQOyA7MDtAO0A7MDtQO2A7cDuAO4A7kDugO7A7kDvAO7A7wDbwO8A7kDvQO8A70DvgNvA7wDvwO/A7wDNQPAA8EDwgPDA4wDxAPFA8YDxwOlA8gDMAPIA6UDyQPKA8sDzAPNA84DzwPPA84D0APRA9ID0wPUA9UD1gPXA3gDegOJA9gD2QNsA9oDMwPDA9sDiQPDA9wD3QN5A94DIAOdA94DeQPfA+AD4QN5A+IDegMgA+IDeQPjA74DvQO+A+MD5AO+A+QD5QO9A+YD4wN6A+cDOwPoA+kD6gNdA+sDXgPsA+0D7gPsA+8D8AN6A/ED8gN6A/MD9ANhAzsD5wP1A/YD9wP4A/kD+gP7A+ID/AP7AxcD4gP9A/4D/wP9AwAEAQT9A/8DAgQDBAQEBQQEBAMEBgQHBOIDCAQVA/sD/AMJBAoECwQKBAkEDAQNBA4EDwTfAxAE4AMRBBIEEwQUBBUEFgQXBBgEGQQaBBcEGQR6AhsEXgEcBBsEHQQeBB8EGgQgBBoEHwQaBCEEIgQjBBUEGgQjBBoEIgQkBCUEEQQmBCQEEQQnBCYEKAQpBCoEKwQsBCoELQQqBCkELgQvBCoEMAQpBKcBMQQpBCsEpwEyBDMENAQ0BDMEKwQrBDUENAQ1BCsEKgQ2BDcEOAQ5BDgEOgQ4BDsEOgQ8BD0EOgQ6BD4EPwQ6BD8EKgQ+BDoELwQ6BEAELwRBBCsEMwRCBD4ELwQvBEMEKwQrBEMERAQpBFsBXQFFBEYERwRIBEkESgRLBEgETARNBEcERgRLBE0ERgRKBE4ESARNBEsESARIBEsETARLBEYERQRPBFAETQRQBFEETQRNBFIEUwRFBE0EUwRUBFMEUgSkAVoBpQFVBFYEVwSVAZYBWARZBFoEWwRcBFsEXQReBF8EYAS1AV8EYQRiBFgEYwRjBFgEZARjBGQEkQFJBGUEZgRJBGYESgRJBEgESwRnBGgEaQRqBJQBawRsBJQBbQRuBJQBtAFvBHAEwwFvBMMBuwFwBHEEwwFxBHAEcgRzBHEEcgR0BHIEdQRyBHQEcwQ4AnMEdARzBMQBdgR2BHEEcwR3BMQBeAS5AcQBeQR6BMQBewTEAXMExQF8BH0EfgR/BH4EfQSABIEEKQIpAoIEgwSEBCkChQQWAoYENwKHBIgEfwSJBIoEiwSMBI0EjgSPBJAEkQSSBJMEFgLqARICFwIPAhcCEgISApQEDQKUBBYCDQKVBJYElwSXBJYEmASZBJoEmwSZBJsEnASdBJ4EnwSgBKEEogRQAkcCowRQAqMEpASlBKYEpwSnBKYEqASpBKoESAJIAqoEqwSrBKoErAStBKkESAKtBEgCNwKuBKYEpQSvBK4EpgRIAg0CFgIWAjcCSAI3ArAETgI3AlACpAQ4ArEENwI3ArEEsgR1BLMEsQSxBLMEsgS0BLUEtgS0BLYEOAPnA7cEuAS3BOcDBwS5BLoEuwS8BBYEvQS8BL0EvgQ4AxcDGQO/BBYEwATABBYEwQREBMIEmwHDBMQExQTGBIECwgSAAscEfwLHBIACyASAAskEyASbAYACmgHCBIECmwF6Ap0BfwKZAZ0BfALKBMIEywSbAXwBpgHMBIABjgKjAqYCzQRjBM0EpgJjBKYCYgTOBGIEpgJbBM8E0ATRBNIE0wTTBNIETQTUBKUCtAGnAqUC1ATUBLQB1QTUBNUEtQHUBNYEpwLUBGAE1gQTA9cE2AQTA9gErgJyBNkE2gTbBNkE3ATZBNsE2gTdBH0E3gR/BH0E3QQTA98EfwSwBN8E4AThBN8EEgMSA98EEAPiBOgC4wTkBOUEvgLkBL4C2gLaAr4C5gTaAuYE5wQ+AugE6QS/Aj4CwAI+Ak4CwAI+Ar8C6gQ+AuoE6wTBAuwE7QTtBOwE7gTsBMECwALBAu8E8ATxBPIE8wT0BPUE9gTgBPcEBAP4BE4C+QTAAuAE+gT7BPoE4ASwBH8E3wT8BBIDAQMSA/wE/QT9BPwEBAMEA/cE/QT9BPcEEgP+BP8EAAX/BP4EAQX/BAEFAgUTAwMFEAMQA98EEwMEBeAEBAMEBQUF4AQGBfUCBQX1AgYFugK6AgYFBAMHBQQFCAUJBQoFCwUMBQ0FDgUOBQ0FDwUQBf4EEQUSBRMFFAX8BP4EFQX+AgQD/AQWBRcFGAX6BBkFGgUaBRkFGwX6BBoFHAX6BBwFHQUeBR8FIAUhBSIFIwXgBN8E9wT3BOEEEgMTAxEDAwUXACQFJQUXACUFJgUnBSgFKQUZABcAKgUqBRcAKwUkBSwFLQVWAC4FLwAuBVYALwUvAC0AVgAwBTEFRQAsADIFMwUsACIAUQA0BTUFCgA0BQoACQA2BTcFhACEADcFggAmBTgFOQU6BTkFOwUmBTwFhAAmBYQAggA9BT4FPwVABUEFhABWAC0AhwCHAC0AiABCBUMFRAVCBUQFRQWOADMARgUzAI4ANQCOAEYFYQA1AEcFRgU1AEYFMwBIBUkFSgUtACwASwUsAFEAUgCjAKIAnQBMBU0FTgVPBaMAUAXJAMcAUQVSBWYCSAHKAFMFVAVVBVYFVwVYBeIA4QBmAlkFWgVaBVsFZgJcBV0FWwVdBVwFXgVfBWAF+QBfBfkAYQX7AGEF+QDHAMkAUQVRBckAYgVRBWIFYwViBckAZAVRBWQFyQBlBWYFZwVmBWgFaQVqBWsFbAUSAW0FbgVvBW0FEQERAW0FEgFwBREBEwFwBRMBcQVyBREBcwV0BQsBdQV2BTEBLgExAXcFMwGHAU4BTQF4BXkFiAGIAXkFTgFFAXoFewVFAXsFSAFIAXsFZwJ7BXoFZwJAAXwFRQF6BUUBfAV6BXwFfQVKAX4FfwWABU4BgQVLAU4BggWCBYMFSwFLAYMFewIQAQsBCgGoAYQFbwFrAYQBkQGRAYUFkgGEAYMBhgWpAW8BhwWEBaoBbwGIBcABiQW9AYoFvgGLBYwFjQWOBboBuQGPBXcEeAS6AdgBvAGQBZEFzAGSBc8BkwWPBcYBugHhAbwB2AGUBfYBlQWWBfYB+AGXBZgFmQWZBZgFmgWbBZwFnQWbBZ0FngWfBaAF9wGfBfcBoQWfBaEFogXqAecB+QEHAqMFDQIbAgwCEAL3AaQFpQWmBacFJgImAqcFqAWpBaoFqwWsBakFrQWpBa4FLgIuAq4FKAI9Aq8FsAWxBbIFPQKxBT0CswVDAjwCEALBALQFvwC0BcEA6gC1BbYFyQBhAl4CtwW4BWECuQW6BbsFvAVhAkgBZwJdBWICYQK9BV0FYQK9BWECaAJ6Bb4FvwVoAsAFwQXBBcAFfQVSAWgCSQHCBcMFaALEBcMFwgXFBXkCewLGBccFegLHBcYFfALIBYMCyQWsAq4BygXKBa4BrQE/AcsFzAWpAasCrQJ0AYoCiQHNBc4FjgLPBdAFgwLQBc8FaQLQBWkC0QXRBWkClwGXAWkCdgGAAc0FjgLSBdMF1AXVBYABzAR0AZ8CjgJxAakBoALWBcEB1wXWBdcF2AXXBdkF2gXaBdkFyAHcBNsF3AXbBN0F3gXfBd4F3QXgBTkC4QXhBeIF2gXiBeEFOQLjBeQF5QXjBeUF3ALmBcMCwgLnBegFzwLpBeoF5wTnBOsF7AXnBOwF7QXuBe8FwQLuBcECxQLwBfEF8gXyBfEF8wXzBfEF9AX0BfEF9QX0BfUF9gXLAsQC9QL1AsQCxgLRAroCBgP0AgYDugL3BfgF+QX3BfkF+gX3BfoF+wX3BfsF/AX8BfsF/QUSA64CAQP+Bf8FAAb/Bf4FAQYBBv4FAgYBBgIGAwYEBgEGBQYGBgcGCAYABQkGAQYABQEGCgYABQoGCwYABQsGAAOuArQCAQMMBg0GDgYMBg4GDwYQBg8GEQY6AxoDHAMSBiIDEwYTBiIDFAYPBBUGDQQJBBYGFwYYBigDGQYzAxoGMQM3A78DNQO/AxsGHAa/AxwGbwM6AxkDFgMdBh4GHwYeBiAGIQZEA0MDQgMgBh4GQwMgBkMDRANAA0EDeQNBA0ADeQMiBiMGJAYlBsEEJgYlBiYGFQS5BCcGKAYnBrkEuwQjBCgGFQQpBioGZwMrBg4ECQQsBi0GLgYsBi4GLwYrAygDMAYrAzAGMQYoAysDLgYoAy4GMgYzBjQGbANsAzQGLgYiAzUGNgY3Bi0GEgY4BjADOQY4BjkGOgY7BjwGPQY7Bj0GPgY7Bj4GIAPfAz8GQAZBBi4G3wPfAy4GQgbhA0MGRAbhA0QG3wNFBiADRgZHBi4GbANHBmwDiQNHBokDSAZHBkgGIAMJBEkGSgZLBkwGvQO9A0wGvgNNBk4GTwZNBk8GUAZRBlIGUwZPA1QGVQZbA1YGVwZCA1gGVQNbA1cGegNZBloGWwZcBl0G8ANeBl8G9wNgBmEGYgZjBmQG/QNlBmYG/QP9A2cGaAYUBBcEaQYUBGkGFQQRBBQEFgQWBGoGJwQWBCcEKAQmBCcEawZrBicEagZsBl4BbQZtBm4GbAYSBG8GcAZvBhIEEQRxBnIGcwYRBCUEbwYpBF0BdAZ1BjcEOAQ6BD0EdgZZAVwBWwGnAaQBMQRHBE0EdwZYBLYBsQFJBEsERQRFBFMEZwR4BnkGbwS7Ab4BeAa7AXgGbwR/BHoGewZ/BHwGfQZ/BH4GfwaABoEGfwSCBoMGfwR/BIQGhQauBYYGhwaIBokGigaIBooGiwaMBooGiQaKBowGjQaOBo8GkAaRBo4GiAaSBhMCFgKTBpQGFgKVBpYGlwaYBpkGjgaYBo4GmgabBhUCFgKUBJwGFgINAp0GngafBg0CoAahBqIGowajBqIGpAZHAqUGpgakBqcGqAapBqoGqAarBqwGrQarBq0GrgavBrAGsQaoBLIGswaoBLMGtAa1BrYGfwS3BrUGfwS3BrgGtQZ/BIgEtwaGBH8ENwK5BrcEZgO6BrsGOgO+BLwGvAS6BLwEvQa8BLoEuQS5BL4GIQRrBrkEIQS/BiEEwAbABsEGvwZrBmoGuQTCBmsGwwbEBsUGxgbEBhoExQYaBMQGIQQhBCQEwga/BiQEIQSnASsERATHBsgGwAanAUQEpgFEBJsBpgHJBs0EYwTNBMkGzATMBMkG1QVOBFYEVQTKBs4E1gRSBMsGzAbNBlIEzgbPBnAE0AZNAtEG0gZDAk4CPgLTBtQG1QbUBtMG1gawBDcCfwTXBtgGTgLYBtcG2QbYBtkG2gbbBtwG3QbbBt0G3gb+BPwE3wbgBuEGCgX9BeIG4wb9BeMG5AbjBuIG5QYcBeYG5wbmBhwF6Ab+BOkG6gbrBgAD7AbrBuwG7QbuBu8G8AbvBu4G8QbyBvMG9Ab1BvYG9wb1BvcG+Ab5BvoG+wY='),c=>c.charCodeAt(0)),view=new DataView(bytes.buffer);
 const n=view.getUint16(0,true),pos=new Float32Array(n*3),joint=new Float32Array(n);
 for(let i=0;i<n;i++){
  for(let k=0;k<3;k++)pos[3*i+k]=view.getInt16(2+i*7+2*k,true)/16000;
  joint[i]=bytes[8+i*7];
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('jointID',new T.BufferAttribute(joint,1));
 geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,2+n*7),1));geo.computeVertexNormals();
 return geo;
}
const jobs=['Architect','Curator','Engineer','Researcher','Technician','Guide','Designer','Developer','Concierge','Producer','Archivist','Analyst','Student','Photographer','Planner','Coordinator'];
const fabrics=[0x124a55,0xf3f2e9,0x385596,0x394354,0xb1692f,0x10a891,0x813946,0x556e42,0x263358,0x914d88,0x408eb1,0x536575,0x60459c,0x242932,0x146e72,0xb44337];
const hairs=[0x1d1919,0x322421,0x5b3a28,0x392a23,0x7c5031,0xb18a5b,0x1b202e,0x544c45,0x8c8d96,0x421d24,0x221a18,0x4e322e];
const trousers=[0x272c39,0x3b475c,0x635949,0x243c46,0x282934];
const soles=[0xecede6,0x1d2731,0x814030,0x414655,0xc9baa7];
const gaits=[[1.29,.38,.28,.11],[1.04,.28,.19,.2],[1.56,.44,.36,.3],[1.18,.33,.23,.18],[1.4,.41,.27,.44],[1.26,.39,.19,.35],[1.5,.45,.33,.25],[.98,.26,.15,.15],[1.35,.4,.22,.52],[1.58,.45,.38,.48]];
function population(){
 const people=[];
 // Rounded walking circuits keep each walker on a continuous path.
 function lane(d,x,z,u,v,n,r=.9,role=-1){
  const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len,L=2*(len+pi*r);
  for(let i=0;i<n;i++){
   const id=people.length,k=(id*97+37)%283,job=role<0?k%16:role,style=Math.floor(k/16)%5;
   people.push({id,d,x,z,dx,dz,r,len,L,speed:1.16+(Math.abs(x+u+v)%9)*.036,offset:(i+.29)*L/n,job:jobs[job],
    outfit:style*16+job,style,shirt:fabrics[job],pant:trousers[style],hair:hairs[Math.floor(k/7)%12],
    cut:k%24,shoe:(k*3)%20,body:(id*5+Math.floor(id/12))%12,face:k%20,gear:(id*13)%35,
    gait:gaits[(k*3+Math.floor(id/10))%10],model:Math.floor((k%20)/5)});
  }
 }
 const d=zones[0];
 lane(d,0,147,0,232,14,2.1);lane(d,0,107,0,125,5,2.1);lane(d,0,147,0,221,11,4.55);lane(d,0,113,0,126,3,4.55);
 lane(d,0,76,0,96,5,1.8,5);
 lane(d,-231,-114,231,-114,46,2.2);
 for(const s of [-1,1]){
  lane(d,s*182,-105,s*182,32,17,1.65);
  lane(d,s*235,118,s*142,118,15,1.9);
  lane(d,s*152,130,s*152,231,11,1.25);
  lane(d,s*225,222,s*164,222,7,1.6);
 }
 for(const o of d.lots)if(o.i)lane(d,o.x,o.z-5,o.x,o.z+o.l/2-3,2,1.5,[5,0,3,4,2,11,9,15,7,1,4,8][o.i]);
 for(const zone of zones.slice(1))lane(zone,0,111,0,224,8,4.3);
 return people;
}
function advance(p){
 const {x,z,dx,dz,r,len,L,gait}=p;
 let s=(p.offset+elapsed*p.speed)%L,theta=0;
 if(s>len+pi*r){theta=pi;s-=len+pi*r}
 if(s>len){theta+=Math.min(pi,(s-len)/r);s=len}
 if((p.offset+elapsed*p.speed)%L>len+pi*r)s=len-s;
 const f=s+(theta>pi?-1:1)*r*Math.abs(Math.sin(theta)),b=r*Math.cos(theta);
 p.X=p.d.x+x+dx*f+dz*b;p.Z=p.d.z+z+dz*f-dx*b;
 p.yaw=Math.atan2(dx,dz)-theta;
 p.phase=elapsed*p.speed*pi/(1.61*Math.sin(gait[1]))+p.id;
 p.height=.92+.044*(p.body%4);p.width=.91+.094*Math.floor(p.body/4);
 p.Y=height(p.d.x)+.116;
}
function makeCitizens(){
 const people=population(),visible=[],pool=[],group=cluster(),geometry=pedestrianGeometry();
 group.name='AI Valley • residents';
 const capacity=people.length;
 const cloth=new T.MeshStandardMaterial({roughness:.82,side:T.DoubleSide});
 const stride=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
 const palette=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
 geometry.setAttribute('stride',stride);geometry.setAttribute('palette',palette);
 const mesh=new T.InstancedMesh(geometry,cloth,capacity);mesh.frustumCulled=false;group.add(mesh);
 cloth.onBeforeCompile=s=>{
  s.vertexShader=`attribute float jointID; attribute vec4 stride,palette;
  vec3 rgb24(float x){vec3 c=mod(floor(x/vec3(65536.,256.,1.)),256.)/255.;return c*c;}
  vec2 swing(vec2 pos,vec2 pivot,float a){
   vec2 v=pos-pivot;return pivot+mat2(cos(a),sin(a),-sin(a),cos(a))*v;
  }
  `+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float j=jointID,ph=stride.x;
  bool leg=j>13.5,arm=j>6.5&&j<13.5&&j!=10.;
  float side=(leg?j<16.5:j<10.)?1.:-1.;
  float a=sin(ph)*side;
  if(leg){
   if(j!=14.&&j!=17.)transformed.yz=swing(transformed.yz,vec2(.46,.0),.66*max(0.,-cos(ph)*side));
   transformed.yz=swing(transformed.yz,vec2(.85,0.),stride.y*a);
  }
  if(arm){
   if(j!=7.&&j!=11.)transformed.yz=swing(transformed.yz,vec2(1.16,0.),-stride.w);
   transformed.yz=swing(transformed.yz,vec2(1.42,0.),-stride.z*a);
  }
  vec3 tint=vec3(.59,.34,.22);
  if(position.y>1.694+position.z*.33)tint=rgb24(palette.z);
  else if(position.y<.14)tint=rgb24(palette.w);
  else if(leg||(!arm&&position.y<.91))tint=rgb24(palette.y);
  else if(position.y<1.465&&(!arm||position.y>1.16))tint=rgb24(palette.x);
  vColor=tint;`);
 };
 // r128 enables vColor using instanceColor.
 mesh.setColorAt(0,new T.Color(0xffffff));
 const disk=new T.CircleGeometry(1,14);disk.rotateX(-pi/2);
 const shadows=new T.InstancedMesh(disk,new T.MeshBasicMaterial({color:0x182533,transparent:true,opacity:.32,depthWrite:false}),capacity);
 shadows.material.onBeforeCompile=s=>{
  s.vertexShader='varying float radius;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nradius=length(position.xz);');
  s.fragmentShader='varying float radius;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a*=1.-smoothstep(.0,1.,radius);');
 };
 shadows.frustumCulled=false;group.add(shadows);
 const dummy=new T.Object3D(),frustum=new T.Frustum(),vp=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),1.4);
 const sources=[['fan','Fan zhendong 2-optimized.glb'],['felix','Felix Lebrun-optimized.glb'],['hugo','Hugo calderano-optimized.glb'],['harimoto','Harimoto-optimized 2.glb']];
 const started=new Set(),assets=[];
 function load(i){
  if(started.has(i)||!window.WTTCourtAssets||!T.GLTFLoader)return;
  started.add(i);
  const [key,file]=sources[i];
  window.WTTCourtAssets.load(new T.GLTFLoader(),key,encodeURI('./'+file)).then(({scene})=>{
   scene.updateMatrixWorld(true);
   scene.traverse(o=>{if(o.isSkinnedMesh)assets[i]={scene,src:o}});
  }).catch(e=>console.warn('Pedestrian detail unavailable',key,e));
 }
 function createRig(i){
  const {scene,src}=assets[i],g=scene.clone(true),bones={};let dst;
  g.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh)dst=o});
  dst.bind(new T.Skeleton(src.skeleton.bones.map(o=>bones[o.name]),src.skeleton.boneInverses),src.bindMatrix);
  dst.frustumCulled=false;g.visible=false;group.add(g);
  const mat=dst.material=src.material.clone();
  const uniforms={top:{value:new T.Color()},pants:{value:new T.Color()},hairTint:{value:new T.Color()},shoeTint:{value:new T.Color()},look:{value:new T.Vector4()}};
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms);
   s.vertexShader='varying vec3 restPos;varying float limb; uniform vec4 look;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    restPos=position;
    limb=dot(step(vec4(6.5),skinIndex)*step(skinIndex,vec4(13.5)),skinWeight);
    float faceMask=smoothstep(1.53,1.61,position.y);
    transformed.x*=1.+faceMask*(look.y-2.)*.034;
    transformed.z+=faceMask*(look.y-2.)*.005;
    if(position.y<.17)transformed.z*=1.+.032*look.z;
   `);
   s.fragmentShader='varying vec3 restPos;varying float limb;uniform vec3 top,pants,hairTint,shoeTint;uniform vec4 look;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float y=restPos.y,x=abs(restPos.x),z=restPos.z;
    float shade=.78+.19*dot(diffuseColor.rgb,vec3(.299,.587,.114));
    bool arm=limb>.44&&y<1.37;
    if(y>1.699+z*.39){diffuseColor.rgb=hairTint*shade;}
    else if(y<.152){
     diffuseColor.rgb=(y<.027||abs(y-.06-.011*look.z)<.007?vec3(.77):shoeTint)*shade;
    }else if(y<.915&&!arm){
     diffuseColor.rgb=pants*shade;
     if(y>.861)diffuseColor.rgb*=.55;
     if(look.x==3.&&abs(x-.185)<.014)diffuseColor.rgb+=.07;
    }else if(y<1.465&&(!arm||y>1.185||((look.x==1.||look.x==2.)&&y>.985))){
     vec3 fabric=top;
     if(look.x==1.||look.x==4.){
      if(z>.016&&x<.023+max(0.,y-1.13)*.24)fabric=vec3(.88,.86,.79);
      if(look.x==1.&&z>.016&&x<.014&&y>1.13)fabric=pants;
     }
     if(look.x==2.&&abs(y-1.23)<.033)fabric=mix(top,vec3(.93),.75);
     if(look.x==3.&&mod(y,.085)<.014)fabric=top*.51;
     if(y>1.432||abs(y-.941)<.009)fabric*=.55;
     if(z>.015&&restPos.x>.064&&restPos.x<.126&&y>1.296&&y<1.34)fabric=mix(vec3(.9),pants,step(y,1.31));
     diffuseColor.rgb=fabric*shade;
    }
   `);
  };
  const offset=new T.Vector3();bones.Head.getWorldPosition(offset);
  const rig={i,g,bones,uniforms,offset,owner:null};pool.push(rig);return rig;
 }
 // Shared shapes for fitted hair, eyewear, headphones, bags and badges.
 const pieces=new Map();
 function accessory(key,shape){
  if(pieces.has(key))return pieces.get(key);
  const inst=new T.InstancedMesh(shape,new T.MeshStandardMaterial({roughness:.63}),256);
  inst.setColorAt(0,new T.Color(0xffffff));inst.frustumCulled=false;inst.count=0;pieces.set(key,inst);group.add(inst);return inst;
 }
 const round=accessory('round',new T.SphereGeometry(.5,12,9)),rect=accessory('panel',G.box);
 const partMatrix=new T.Matrix4(),boneMatrix=new T.Matrix4(),color=new T.Color();
 function part(mesh,x,y,z,w,h,l,c,rz=0,rx=0,ry=0){
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,l);dummy.updateMatrix();
  mesh.setMatrixAt(mesh.count,partMatrix.multiplyMatrices(boneMatrix,dummy.matrix));
  mesh.setColorAt(mesh.count++,color.setHex(c).convertSRGBToLinear());
 }
 function dress(m,p){
  const {bones,i,g,offset}=m,cut=p.cut,family=Math.floor(cut/4),v=cut%4,C=p.hair;
  g.updateMatrixWorld(true);
  boneMatrix.copy(bones.Head.matrixWorld).multiply(partMatrix.makeTranslation(-offset.x,-offset.y,-offset.z));
  const z=[-.012,.004,.019,-.033][i],w=[.225,.216,.204,.238][i],front=z+.126;
  part(round,0,1.723,z,w,.136+.011*v,.254,C);
  if(family===0||family===1){
   const dir=family===0?1:-1;
   for(let n=0;n<5;n++)part(round,dir*(n-2)*.035,1.755+.025*Math.sin(n*.89)+v*.007,z+.032,w*.47,.077,.187,C,dir*.26,.14*n,dir*.33);
  }else if(family===2){
   part(round,0,1.666,z-.102,.188,.21,.12,C);
   part(round,0,1.725+.024*v,z-.107,.117+.01*v,.135,.129,C);
  }else if(family===3){
   for(let n=0;n<12;n++)part(round,Math.sin(n*pi/6)*w*.42,1.733+.012*Math.sin(n*4),z+.098*Math.cos(n*pi/6),.068+v*.004,.067+v*.005,.074,C);
  }else if(family===4){
   part(round,0,1.62-v*.025,z-.109,.205,.33+.046*v,.125,C);
   for(const s of [-1,1])part(round,s*w*.42,1.635-v*.018,z-.02,.069,.244+v*.04,.156,C,.12*s);
  }else{
   for(let n=0;n<6;n++)part(round,0,1.777+.023*Math.sin(n*.6),z+(n-2)*.04,.066+v*.029,.087,.07,C);
  }
  const kind=p.gear%7,tone=[0x23272b,0x975237,0x1f4b6c,0x498774,0xd4a341][Math.floor(p.gear/7)];
  if(kind===0||kind===1){
   for(const s of [-1,1]){
    part(round,s*.048,1.638,front,.084,.049,.014,kind===0?0x203748:tone);
    part(rect,s*.095,1.646,front-.065,.007,.009,.127,tone);
   }
   part(rect,0,1.645,front,.045,.009,.012,tone);
  }
  if(kind===2){
   for(const s of [-1,1]){
    part(round,s*w*.49,1.629,z,.067,.123,.114,tone);
    part(round,s*w*.44,1.712,z,.039,.18,.034,tone,s*.28);
   }
   part(round,0,1.795,z,w,.026,.039,tone);
  }
  boneMatrix.copy(g.matrixWorld);
  if(kind===3||kind===4){
   part(round,0,1.2,-.173,.35,.503,.218,tone);
   part(rect,0,1.13,-.264,.257,.175,.04,tone);
   for(const s of [-1,1])part(round,s*.126,1.33,-.028,.045,.344,.32,tone,s*.075);
  }
  if(kind===5){
   part(round,0,1.473,0,.263,.088,.248,tone);
   part(rect,.073,1.34,.111,.074,.242,.019,tone,.18);
  }
  if(kind===6){
   boneMatrix.copy(bones.RHand.matrixWorld);
   part(rect,0,-.194,.02,.117,.29,.414,tone);
   part(rect,0,-.042,.02,.05,.081,.15,0x302828);
  }
 }
 function pose(m,p){
  const {g,bones,uniforms:u}=m,{phase:a,gait:t}=p;
  if(m.owner!==p){
   m.owner=p;g.name=p.job+' '+p.id;
   u.top.value.setHex(p.shirt).convertSRGBToLinear();u.pants.value.setHex(p.pant).convertSRGBToLinear();
   u.hairTint.value.setHex(p.hair).convertSRGBToLinear();u.shoeTint.value.setHex(soles[p.shoe%5]).convertSRGBToLinear();
   u.look.value.set(p.style,p.face%5,Math.floor(p.shoe/5),0);
  }
  g.visible=true;g.rotation.y=p.yaw;g.scale.set(p.width,p.height,p.height);
  g.position.set(p.X,p.Y+.039*Math.cos(2*a),p.Z);
  for(const side of ['L','R']){
   const phase=a+(side==='L'?0:pi),s=Math.sin(phase),lift=Math.max(0,-Math.cos(phase));
   bones[side+'Thigh'].rotation.x=t[1]*s;
   bones[side+'Shin'].rotation.x=.72*lift;
   bones[side+'Foot'].rotation.x=-.28*s-.32*lift;
   bones[side+'UpperArm'].rotation.x=-t[2]*s;
   bones[side+'ForeArm'].rotation.x=-t[3]-.1*(1+s);
  }
  bones.Spine.rotation.y=.085*Math.sin(a);bones.Head.rotation.y=.21*Math.sin(elapsed*.66+p.id);
  dress(m,p);
 }
 const target=new Set(),quota=[0,0,0,0];
 function tick(actor,race,camera){
  group.visible=!race;
  if(race)return;
  visible.length=0;target.clear();quota.fill(0);
  for(const obj of pieces.values())obj.count=0;
  if(camera)frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const p of people){
   if(Math.abs(actor.x-p.d.x)>440||Math.abs(actor.z-p.d.z)>430)continue;
   advance(p);
   p.dist=Math.hypot(p.X-actor.x,p.Z-actor.z);
   if(p.dist>(small?94:158))continue;
   // Yield space to the player, without changing the saved walking route.
   if(p.dist<2.2&&p.dist>.001){
    const dx=p.X-actor.x,dz=p.Z-actor.z;
    const spacing=.82*(1-p.dist/2.2)/p.dist;
    p.X+=dx*spacing;p.Z+=dz*spacing;
    if(p.dist<1.35)p.yaw=Math.atan2(-dx,-dz);
   }
   if(camera){
    sphere.center.set(p.X,p.Y+.9,p.Z);
    if(!frustum.intersectsSphere(sphere))continue;
    p.dist=Math.min(p.dist,camera.position.distanceTo(sphere.center));
   }
   visible.push(p);
  }
  visible.sort((a,b)=>a.dist-b.dist);
  for(const p of visible){
   if(p.dist>40)break;
   load(p.model);
   if(assets[p.model]&&p.dist<(small?16:25)&&target.size<(small?4:8)&&quota[p.model]<(small?2:4)){
    target.add(p);quota[p.model]++;
   }
  }
  for(const m of pool){m.g.visible=false;if(!target.has(m.owner))m.owner=null}
  let count=0,shadowCount=0;
  for(const p of visible){
   dummy.rotation.set(0,p.yaw,0);dummy.position.set(p.X,p.Y+.02,p.Z);dummy.scale.set(.38,1,.51);dummy.updateMatrix();
   shadows.setMatrixAt(shadowCount++,dummy.matrix);
   if(target.has(p)){
    const m=pool.find(m=>m.owner===p)||pool.find(m=>m.i===p.model&&!m.owner)||createRig(p.model);
    pose(m,p);continue;
   }
   dummy.rotation.set(0,p.yaw,0);dummy.position.set(p.X,p.Y+.025*Math.cos(p.phase*2),p.Z);
   dummy.scale.set(p.width,p.height,p.height);dummy.updateMatrix();
   mesh.setMatrixAt(count,dummy.matrix);
   stride.setXYZW(count,p.phase,...p.gait.slice(1));palette.setXYZW(count,p.shirt,p.pant,p.hair,soles[p.shoe%5]);count++;
  }
  mesh.count=count;shadows.count=shadowCount;
  mesh.instanceMatrix.needsUpdate=shadows.instanceMatrix.needsUpdate=stride.needsUpdate=palette.needsUpdate=true;
  for(const obj of pieces.values())if(obj.count)obj.instanceColor.needsUpdate=obj.instanceMatrix.needsUpdate=true;
  group.userData.counts={detailed:target.size,compact:count,total:people.length};
 }
 tick.nearest=(x,z)=>{
  let limit=8,person;
  for(const p of people){
   if(p.d!==district(x,z))continue;
   advance(p);
   const distance=Math.hypot(x-p.X,z-p.Z);
   if(distance<limit){limit=distance;person=p}
  }
  return person&&{name:person.job,building:[7,9,4,2,10,0,4,8,11,6,9,5,8,0,1,3][jobs.indexOf(person.job)]};
 };
 return tick;
}

let crowd;
function motion(){
 crowd=makeCitizens();
 shuttles=Array.from({length:12},(_,j)=>{
  const p=cluster(),b=batch(p);
  b(0,.95,0,2.4,1.42,5.4,ice);b(0,1.75,0,2.34,1.37,5.32,ink,'metal');
  b(0,2.49,0,2.47,.23,5.5,ice);b(0,.89,0,2.45,.12,5.44,themes[j%10],'light');
  for(const s of [-1,1]){
   b(s*.82,1,2.75,.5,.15,.1,0xffe6aa,'light');
   b(s*.82,1,-2.75,.5,.15,.1,0xff3939,'light');
   for(const a of [-1,1])b(s*1.1,.56,a*1.75,.92,.29,.92,ink,'solid','round',pi/2);
  }b.flush();return p;
 });
}
const dynM=new T.Matrix4();
function animate(actor,race){
 for(const b of pools)b.out.visible=!race;
 if(race)return;
 shuttles.forEach((p,j)=>{
  const side=j%2?1:-1;
  p.visible=!race;p.rotation.y=side*pi/2;p.position.set(-2200+side*((j*379+elapsed*13)%2900-1450),.1,Z(j%3)+side*9);p.position.y+=height(p.position.x);
 });
}
function refresh(){

 for(const o of shuttles)o.updateMatrixWorld(true);
 for(const {out,list} of pools){
  list.forEach(({mesh,m},j)=>out.setMatrixAt(j,dynM.multiplyMatrices(mesh.matrixWorld,m)));
  out.instanceMatrix.needsUpdate=true;
 }
}
function dispose(g){
 g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.parent.remove(g);
}
function update(actor,dt,t,wx,race,camera){
 if(actor.x>-165){if(root)root.visible=false;return}
 if(!root){
  root=cluster(0,0,world.root);root.name='AI Valley';materials();streets();festival();motion();combine(shuttles);
 }
 root.visible=true;elapsed+=dt;night=wx.nightFactor||0;
 U.time.value=t;U.night.value=night;U.rain.value=wx.wetness||0;
 M.pave.roughness=.79-.53*U.rain.value;
 M.solid.roughness=.67-.3*U.rain.value;
 M.light.color.setScalar(.78+night*.55);M.water.color.setScalar(1-.48*night);
 const current=district(actor.x,actor.z);
 let budget=1;
 for(const d of [current,...zones.filter(q=>q!==current)]){
  const dist=Math.hypot(actor.x-d.x,actor.z-d.z);
  const near=dist<(d.close?425:404);
  const range=small?775:1100;
  if(!d.i&&window.InfinityCampus){
   if(!d.group&&dist<range+50)d.group=openCampus(d);
   if(d.group)d.group.userData.tick(dist,actor,t,camera);
   continue;
  }
  if(dist>range+220){if(d.group){dispose(d.group);d.group=null}continue}
  if((!d.group||near!==d.close)&&budget>0&&dist<range+50){
   if(d.group)dispose(d.group);seed=1973+d.i;d.group=precinct(d,near);d.close=near;budget--;
  }
  if(!d.group)continue;
  d.group.visible=dist<range;
  if(camera&&dist>455){
   const aim=camera.getWorldDirection(dummy.position);
   if((d.x-camera.position.x)*aim.x+(d.z-camera.position.z)*aim.z < -395)d.group.visible=false;
  }
  const a=d.group.userData;
  if(a.fitouts)for(const f of a.fitouts){
   f.visible=Math.hypot(actor.x-d.x-f.position.x,actor.z-d.z-f.position.z)<(small?52:81);
   if(f.visible&&f.userData.place){f.userData.place();delete f.userData.place}
  }
  if(a.sprays)for(const p of a.sprays)p.rotation.y=elapsed*.26;
  if(a.orb)a.orb.rotation.z=.41*Math.sin(elapsed*.51);
  if(a.wheel)a.wheel.rotation.z=elapsed*.074;
  if(a.ribbon)a.ribbon.offset.x=elapsed*.07;
  if(a.core)a.core.rotation.y=elapsed*.55;
 }
 crowd(actor,race,camera);
 animate(actor,race);if(!race)refresh();nightScene(actor,dt,wx.hour??world.skyWeather.state.hour,race);
}
function leave(){ground();if(root)root.visible=false;show=-1;manual=false;lastHour=-1}
window.AIValley={nearby:(x,z)=>crowd?.nearest(x,z),skywalk,get bridge(){return bridgeY},zones,landmarks,homes,prices,install,update,leave,label,resolve,map,startShow,unlock,height,floor,
 elevator,ground,parking,get below(){return lower},get above(){return !!deck},get activeShow(){return show>=0},get rooms(){return zones.flatMap(d=>d.lots)}};
})(window.THREE);
