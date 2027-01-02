// AI Valley | city plan, travel, rendering and night festival. Three r128.
(function(T){
'use strict';
const pi=Math.PI, tau=pi*2, clamp=T.MathUtils.clamp;
const names=['OpenAI · Infinity','Anthropic · Claude Gardens','Google · Bay View','Billionaires’ Hills','Velocity Mountain','Innovation Boulevard','Quantum Downtown','Silicon Harbour','Neural Research Park','Festival Island'];
const themes=[0x7de9ff,0xff9462,0x62b4ff,0xe0bb83,0xff6646,0xffbb88,0x87e5fc,0x54efd8,0xa1a3ff,0xff82ba];
const zones=names.map((name,i)=>({i,name,x:-1000-(i%5)*600,z:i<5?-220:320,color:themes[i],lots:[],walls:[]}));
const roads=[], blocks=[], water=[], landmarks=[], homes=['Studio','Penthouse','Hillside villa','Glass mansion','Summit estate'],prices=[150000,450000,850000,1500000,3500000];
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
function solid(d,x,z,w,l,h,k){
 wall(d,x,z,w,l); blocks.push({d,x,z,w,l,h,k});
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
 panel(room,['','COGNITION','NEURAL SYSTEMS','ASSEMBLY','PROMPT STUDIO','QUBIT ARRAY','MAIN STAGE','BOARDROOM','BUILD LAB','IMMERSION','SERVER HALL','CONCIERGE'][i],0,5,-front+.52,w*.48,3,hex);
 a.flush();
 (campus.userData.rooms ||= []).push(room);
}
function openCampus(d){
 const campus=window.InfinityCampus.build(d,{cluster,batch,M,G,U,wall,pavilion:campusRoom,blocks,tower,panel});
 campusCrowd=makeCrowd(campus,d);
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
  for(const room of rooms)room.visible=Math.hypot(actor.x-d.x-room.position.x,actor.z-d.z-room.position.z)<(small?65:94);
 };
 return campus;
}

for(const d of zones){
 const i=d.i;
 if(!i){campusPlan(d);continue}
 hall(d,0,74,108,54,d.name);
 for(const s of [-1,1])for(let j=0;j<2;j++)
  hall(d,194*s,62+j*122,60,42,i===3?homes[(s+1)+j]:['Design studio','Library','Gallery','Café'][(s+1)+j]);
 if(i===0){solid(d,-69,-40,91,94,320,0);solid(d,69,-40,91,94,265,0);}
 if(i===1)for(let j=-1;j<2;j++)solid(d,j*105,-50,91,96,j?110:210,1);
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
landmarks.push(...landmarks.splice(5,7));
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
let deck=null,lower=false;
function parking(d){
 if(deck)ground();else {deck=d;lower=true}
 return height(d.x)+(lower?-8:.115);
}
function ground(){deck=null;lower=false}
function elevator(d){
 if(deck)ground();else deck=d;
 return height(d.x)+(deck?24.1:.115);
}
function resolve(x,z,r){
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
 const {x,z,w,l,h,k,d}=o,accent=d.color;
 const n=k===0?16:k===1?8:k===3?2:k===2?1:4+(k%3);
 const trim=k===1?0xb57b53:k===3?wood:k%2?steel:ice;
 for(let j=0;j<n;j++){
  const t=j/n,y=h*(j+.5)/n,ang=k===0?t*.81*Math.sign(x):k===5?t*.45:0;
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
  b(x,h+1.9,z,w*.38,3.4,l*.34,ink);
  if(detail)for(let j=-2;j<=2;j++)b(x+j*w*.08,h+4,z,3,1,3,steel,'metal','round');
  if(h>200){b(x,h+11,z,.6,22,.6,steel);b(x,h+22,z,1.6,1.6,1.6,0xff4832,'light','ball')}
 }
}
function pavilion(d,b,slot,detail,group,deckOnly=false){
 const {x,z,w,l,id}=slot,a=w/2,m=l/2,h=x?10:23,c=d.color,trim=d.i===1?gold:ice;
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
 if(!x||detail)panel(group,id.split(' ·')[0],x,h*.76,z+m+.65,x?17:39,x?3:7,'#'+c.toString(16).padStart(6,'0'));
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
  if(deckOnly)return;
  for(let j=0;j<6;j++)b(0,10,z,8,8,8,c,'light','ring',j*pi/6,j*.57,.4);
  panel(group,'RESEARCH   /   01',0,5,z-m+.95,18,3);
 }
}
function precinct(d,detail){
 const group=cluster(d.x,d.z),b=batch(group),i=d.i,c=d.color;
 group.position.y=height(d.x);
 for(const o of blocks)if(o.d===d)tower(b,o,detail);
 for(const lot of d.lots){
  if(detail||!lot.x)pavilion(d,b,lot,detail,group);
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
  for(let j=0;j<6;j++)b(0,32+j*3,-47,207-j*11,170-j*9,125,0xeeb785,'metal','ring');
  panel(group,'ANTHROPIC',0,67,27,77,14,'#fead86');
  for(const s of [-1,1]){
   b(s*34,67,5,1.5,12,43,gold,'metal');
   for(let j=0;j<10;j++){
    const px=s*(53+j*6),h=128-5*j;
    b(px,h*.5,8,1.05,h,1.6,gold,'metal','box',s*.09);
    b(px,h*.5,8.91,.26,h,.12,0xffdfa4,'light','box',s*.09);
   }
  }
  for(const side of [-1,1])for(let j=0;j<12;j++)tree(b,side*(78+j%4*12),24+Math.floor(j/4)*12,j);
 }
 if(i===2){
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
  b(s*110,18,74,116,5,9,0x5694ab,'face');b(s*110,15,74,116,.65,10,c,'light');
  for(const x of [56,149,165])b(s*x,9,74,1.7,18,3,ice);
  b(s*58,.10,159,65,.013,77,0x307890,'water');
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
 if(detail){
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
let audioState,sparks,drones,persons,shuttles,fountains,sound,lastBurst=-1;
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
let campusCrowd;
function makeCrowd(campus,d){
 const paths=[
  [-232,-115,232,-115,52],[-181,-105,-181,31,18],[181,-105,181,31,18],
  [-242,117,-96,117,16],[96,117,242,117,16],
  [-152,134,-152,230,12],[152,134,152,230,12],[-224,222,-164,222,8],[164,222,224,222,8]
 ];
 const people=[],near=[],models=[],body=cluster(0,0,campus),low=batch(body);
 body.name='Campus pedestrians';
 for(const [x,z,u,v,count] of paths){
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  for(let j=0;j<count;j++){
   const id=people.length,lane=(j%4-1.5)*1.65;
   const p={id,x:x+lane*dz,z:z-lane*dx,dx,dz,length,offset:(j+.25)*length/count,
    speed:1.04+(id*7%10)*.067,yaw:Math.atan2(dx,dz),shirt:new T.Color().setHSL(.42+.49*((id*37%80)/80),.48+.06*(id%4),.19+.044*(id%6)).getHex()};
   people.push(p);
   low(0,1.19,0,.43,.69,.26,p.shirt);
   low(0,1.65,0,.29,.35,.31,0xb47e61,'solid','leaf');
   low(0,1.76,-.035,.32,.2,.34,0x352823,'solid','leaf');
   for(const s of [-1,1]){
    low(s*.11,.48,0,.17,.83,.19,0x233143);
    low(s*.26,1.18,0,.12,.67,.17,p.shirt);
   }
  }
 }
 low.flush();
 const batches=body.children.map(mesh=>{
  const stride=mesh.count/people.length;
  const parts=Array.from({length:stride},(_,i)=>{const m=new T.Matrix4();mesh.getMatrixAt(i,m);return m});
  const colors=mesh.instanceColor.array.slice();
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return {mesh,stride,parts,colors};
 });
 const walker=new T.Object3D(),joint=new T.Object3D(),temp=new T.Matrix4();
 // Clone only the skeleton and material. All walkers share the uploaded buffers.
 function variant(scene){
  const g=scene.clone(true),bones={};let src,dst;
  scene.traverse(o=>{if(o.isSkinnedMesh)src=o});
  g.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh)dst=o});
  if(!src||!dst||!bones.LThigh)return;
  dst.bind(new T.Skeleton(src.skeleton.bones.map(o=>bones[o.name]),src.skeleton.boneInverses),src.bindMatrix);
  dst.frustumCulled=false;
  const mat=dst.material=src.material.clone();
  const palette={shirt:{value:new T.Color()},hair:{value:new T.Color()},shoes:{value:new T.Color()},cut:{value:0}};
  mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,palette);
   shader.vertexShader='varying vec3 restPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPos=position;');
   shader.fragmentShader='varying vec3 restPos; uniform vec3 shirt,hair,shoes;uniform float cut;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float shade=.44+.65*dot(diffuseColor.rgb,vec3(.299,.587,.114));
    if(restPos.y>1.702+cut+restPos.z*.33)diffuseColor.rgb=hair*shade;
    if(restPos.y>.87 && restPos.y<1.495 && (abs(restPos.x)<.21||restPos.y>1.26))diffuseColor.rgb=shirt*shade;
    if(restPos.y<.14)diffuseColor.rgb=shoes*shade;`);
  };
  campus.add(g);g.visible=false;models.push({g,bones,palette});
 }
 let requested=false;
 function load(){
  if(requested||!window.WTTCourtAssets||!T.GLTFLoader)return;
  requested=true;
  const files=[['fan','Fan zhendong 2-optimized.glb'],['felix','Felix Lebrun-optimized.glb']];
  for(const [key,file] of files)window.WTTCourtAssets.load(new T.GLTFLoader(),key,encodeURI('./'+file)).then(({scene})=>{
   for(let i=0;i<(small?1:3);i++)variant(scene);
  }).catch(e=>console.warn('Using pedestrian fallback',e));
 }
 function pose({g,bones,palette},p){
  const j=p.id;
  g.visible=true;g.position.set(p.px,.13+.024*Math.abs(Math.sin(p.step)),p.pz);g.rotation.y=p.angle;
  const h=.92+.018*(j%9);g.scale.set(.89+.034*(j%7),h,h);
  palette.shirt.value.setHex(p.shirt).convertSRGBToLinear();palette.hair.value.setHSL((j%4)*.023,.34,.08+.055*(j%12));
  palette.cut.value=(j%6-3)*.009;palette.shoes.value.setHSL((j%20)/20,.24,j%3?.17:.78);
  for(const side of ['L','R']){
   const phase=p.step+(side==='L'?pi:0),a=Math.sin(phase);
   bones[side+'Thigh'].rotation.x=.42*a;
   bones[side+'Shin'].rotation.x=.53*Math.max(0,Math.cos(phase));
   bones[side+'UpperArm'].rotation.x=-.32*a;
   bones[side+'ForeArm'].rotation.x=-.23-.12*Math.abs(a);
  }
  bones.Head.rotation.y=.14*Math.sin(elapsed*.74+j);
 }
 return (actor,race)=>{
  for(const m of models)m.g.visible=false;
  const X=actor.x-d.x,Z=actor.z-d.z;
  body.visible=!race&&Math.abs(X)<383&&Math.abs(Z)<390;
  if(!body.visible)return;
  near.length=0;
  for(const p of people){
   const u=(p.offset+elapsed*p.speed+(p.id%2)*p.length)%(2*p.length),forward=u<p.length;
   const dist=forward?u:2*p.length-u;
   p.px=p.x+p.dx*dist;p.pz=p.z+p.dz*dist;
   p.dist=Math.hypot(p.px-X,p.pz-Z);
   if(p.dist>(small?85:146))continue;
   p.angle=p.yaw+(forward?0:pi);p.step=elapsed*(4.4+p.speed)+p.id;
   near.push(p);
  }
  near.sort((a,b)=>a.dist-b.dist);
  if(near[0]?.dist<42)load();
  const selected=near.slice(0,models.length).filter(p=>p.dist<(small?12:20));
  for(const m of models)if(!selected.includes(m.person))m.person=null;
  for(const p of selected){
   const m=models.find(m=>m.person===p)||models.find(m=>!m.person);
   m.person=p;pose(m,p);
  }
  let n=0;
  for(const p of near){
   if(selected.includes(p))continue
   walker.position.set(p.px,.115,p.pz);walker.rotation.y=p.angle;walker.updateMatrix();
   for(const {mesh,stride,parts,colors} of batches){
    for(let k=0;k<stride;k++){
     if(stride===5&&k){
      const arm=k%2===0;
      joint.position.set(0,arm?1.49:.9,0);
      joint.rotation.x=Math.sin(p.step)*.39*(arm?-1:1)*(k<3?1:-1);
      joint.updateMatrix();
      temp.copy(parts[k]);temp.elements[13]-=joint.position.y;temp.premultiply(joint.matrix);
     }else temp.copy(parts[k]);
     mesh.setMatrixAt(n*stride+k,temp.premultiply(walker.matrix));
    }
    mesh.instanceColor.array.set(colors.subarray(p.id*stride*3,(p.id+1)*stride*3),n*stride*3);
   }
   n++;
  }
  for(const {mesh,stride} of batches){mesh.count=n*stride;mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true}
 };
}

function motion(){
 persons=Array.from({length:20},(_,j)=>{
  const p=cluster(),b=batch(p),c=[0x2e4765,0x8e5f4a,0x1e928d,0xd6cbb4][j%4];
  b(0,1.23,0,.43,.62,.25,c);b(0,1.69,0,.28,.34,.27,0xb98561,'solid','ball');
  b(0,1.805,-.025,.31,.18,.28,ink,'solid','leaf');b(0,1.24,-.19,.3,.43,.16,ink);
  b.flush();
  for(const side of [-1,1])for(let k=0;k<2;k++){
   const limb=cluster(0,0,p);limb.position.set(side*(k?.255:.12),k?1.49:.96,0);const q=batch(limb);
   q(0,k?-.31:-.4,0,k?.115:.17,k?.65:.84,.16,k?c:ink);
   if(!k)q(0,-.82,.055,.18,.12,.29,0xededdf);
   q.flush();limb.userData.sign=side*(k?1:-1);
  }return p;
 });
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
 const d=district(actor.x,actor.z);
 persons.forEach((p,j)=>{
  p.visible=!race;
  if(!p.visible)return;
  const side=j%2?1:-1;
  p.position.set(d.x+side*(d.i?9+(j%6)*1.9+Math.floor(j/6)*68:2.1+(j%6)*.69),height(d.x)+.09,d.z+117+((j*33+elapsed*(1.06+j%4*.16))%94));
  for(const l of p.children)if(l.userData.sign)l.rotation.x=.43*Math.sin(elapsed*5.8+j)*l.userData.sign;
 });
 shuttles.forEach((p,j)=>{
  const side=j%2?1:-1;
  p.visible=!race;p.rotation.y=side*pi/2;p.position.set(-2200+side*((j*379+elapsed*13)%2900-1450),.1,Z(j%3)+side*9);p.position.y+=height(p.position.x);
 });
}
function refresh(){
 for(const o of persons)o.updateMatrixWorld(true);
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
  root=cluster(0,0,world.root);root.name='AI Valley';materials();streets();festival();motion();combine([...persons,...shuttles]);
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
  if(a.orb)a.orb.rotation.z=.41*Math.sin(elapsed*.51);
  if(a.wheel)a.wheel.rotation.z=elapsed*.074;
  if(a.ribbon)a.ribbon.offset.x=elapsed*.07;
  if(a.core)a.core.rotation.y=elapsed*.55;
 }
 if(campusCrowd)campusCrowd(actor,race);
 animate(actor,race);if(!race)refresh();nightScene(actor,dt,wx.hour??world.skyWeather.state.hour,race);
}
function leave(){ground();if(root)root.visible=false;show=-1;manual=false;lastHour=-1}
window.AIValley={zones,landmarks,homes,prices,install,update,leave,label,resolve,map,startShow,unlock,height,floor,
 elevator,ground,parking,get below(){return lower},get above(){return !!deck},get activeShow(){return show>=0},get rooms(){return zones.flatMap(d=>d.lots)}};
})(window.THREE);
