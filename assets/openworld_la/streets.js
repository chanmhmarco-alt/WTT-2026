// World coordinates in metres. Shared by the scenery, driving directions and both maps.
window.Streets=(()=>{
'use strict';
const T=THREE, {abs,hypot,sin,cos,PI}=Math,clamp=T.MathUtils.clamp;
const roads=[],points=[],nodes=[],edges=[],chunks=[],lights=[];
function street(name,x,z,X,Z,width=18,type='city'){
 const r={name,x,z,X,Z,width,type,h:z===Z,ends:[]};roads.push(r);
}
const H=(name,x,X,z,...p)=>street(name,x,z,X,z,...p);
const V=(name,x,z,Z,...p)=>street(name,x,z,x,Z,...p);
H('Olympic Boulevard',-460,520,-126);
H('Pico Boulevard',-560,560,126,20);
H('Exposition Boulevard',-460,500,360);
V('Figueroa Street',0,61,580,21);
V('Overlook Drive',0,-495,-126,15);
V('Apple Park Drive',-380,-126,360);
V('Blackwell Road',-215,-126,360);
V('Champions Avenue',215,-126,360);
V('Parliament Way',470,-126,360);
H('Silicon Gate Bridge',-700,-460,-126,21,'bridge');
H('Sunset Link',-700,-560,126,19,'link');
const boulevards=['Coastal Expressway','Innovation Boulevard','Pacific Highway'];
boulevards.forEach((n,j)=>H(n,-3700,-700,-490+j*540,32,'artery'));
const avenues=['Silicon Parkway','Infinity Avenue','Claude Boulevard','Spectrum Drive','Platinum Heights','Summit Road'];
avenues.forEach((n,i)=>V(n,-700-600*i,-490,590,32,'artery'));
const courts=['Neural Way','Amber Gardens','Gemini Drive','Royal Crescent','Ridge Lane','Venture Way','Grand Union Road','Marina Walk','Lab Road','Aurora Parkway'];
for(const d of AIValley.zones){
 const {i,x,z}=d;
 // Perimeter collector and short visitor drop-offs keep the forecourts pedestrian.
 H(courts[i],x-247,x+247,z+234,11,'court');
 if(i!==3)V(['Infinity','Claude','Bay View','Pavone','Summit','Venture','Union','Harbour','Research','Aurora'][i]+' Gate',x+115,z+234,z+270,11,'court');
 if(i<=3){
  V(['Studio Lane','Terra Way','Tensor Lane','Château Lane'][i],x-131,z+111,z+234,10,'court');
  H(['Museum Place','Copper Lane','DeepMind Avenue','Renaissance Avenue'][i],x-300,x-131,z+111,10,'court');
 }
 if(i===3){
  H('Horizon Ridge',x-300,x+300,z+6,13,'court');
  V('Billionaires’ Row',x+131,z+6,z+270,11,'court');
  V('Observatory Road',x-131,z+6,z+111,10,'court');
  H('Crystal Drive',x+131,x+300,z+111,10,'court');
 }
}
function point(name,x,z,kind,info=''){points.push({name,x,z,kind,info,id:points.length})}
for(const [name,x,z,kind] of [
 ['LA28 Arena',0,63,'Sport'],['Apple Park',-388,-143,'Tech'],['NVIDIA',-162,-156,'Tech'],['Auto City',-40,205,'City'],['Parliament',305,44,'City'],['Cambridge',240,-161,'City'],['Olympic Pools',204,35,'Sport'],['Olympic Park',-146,112,'City'],['Sports Centre',-108,373,'Sport'],['Hilltop Overlook',0,-486,'City'],['Silicon Gate',-575,-126,'City'],['Spectrum Sphere',-2108,-194,'Tech'],['Aurora Wheel',-3504,390,'Leisure'],['Lumina Carousel',-3297,500,'Leisure']])point(name,x,z,kind);
for(const d of AIValley.zones){
 const {i,x,z}=d;
 point(d.name,x,z+234,i<3?'Tech':i===3?'Homes':i===9?'Leisure':'City',courts[i]);
 for(const l of d.lots){
  const j=AIValley.homes.indexOf(l.id),name=l.id==='Recreation'?'Rally Lab':l.id;
  if(name===d.name)continue;
  const addr=j<0?d.name:(j+1)*10+' '+(j>=5?'Horizon Ridge':j===4?'Royal Crescent':j%2?'Royal Crescent':j===0?'Renaissance Avenue':'Crystal Drive');
  point(name,x+l.x,z+l.z+l.l/2+5,j>=0?'Homes':i<3?'Tech':'City',addr);
 }
}
for(const [x,z,id] of AIValley.landmarks)if(!points.some(p=>p.x===x&&p.z===z))point(id,x,z,'City');
const byPos=new Map();
function junction(x,z){
 const k=x+','+z;
 if(!byPos.has(k)){const n={x,z,next:[],id:nodes.length};nodes.push(n);byPos.set(k,n)}
 return byPos.get(k)
}
for(const r of roads){
 const list=new Set([junction(r.x,r.z),junction(r.X,r.Z)]);
 for(const b of roads)if(r.h!==b.h){
  const x=r.h?b.x:r.x,z=r.h?r.z:b.z;
  if(x>=r.x&&x<=r.X&&z>=r.z&&z<=r.Z&&x>=b.x&&x<=b.X&&z>=b.z&&z<=b.Z)list.add(junction(x,z));
 }
 r.ends=[...list].sort((a,b)=>a.x-b.x||a.z-b.z);
 for(let i=1;i<r.ends.length;i++){
  const a=r.ends[i-1],b=r.ends[i],len=hypot(b.x-a.x,b.z-a.z);
  a.next.push({to:b,len,r});b.next.push({to:a,len,r});edges.push({a,b,r,len});
 }
}
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function snap(p){
 let best;
 for(const e of edges){
  const x=clamp(p.x,e.a.x,e.b.x),z=clamp(p.z,e.a.z,e.b.z),d=hypot(p.x-x,p.z-z);
  if(!best||d<best.d)best={x,z,d,e}
 }
 return best
}
function route(from,target,avoid=false){
 const s=snap(from),g=snap(target),path=[],weight=r=>avoid&&['artery','bridge'].includes(r.type)?2.5:1;
 if(s.e!==g.e){
  // A* with both endpoints of the start and finish edges considered.
  const cost=new Map(),prev=new Map(),open=new Set([s.e.a,s.e.b]);
  for(const n of open)cost.set(n,dist(s,n)*weight(s.e.r));
  let best=Infinity,end;
  while(open.size){
   let u,min=Infinity;
   for(const n of open){const f=cost.get(n)+dist(n,g);if(f<min){u=n;min=f}}
   if(min>=best)break;
   open.delete(u);
   if(u===g.e.a||u===g.e.b){const v=cost.get(u)+dist(u,g)*weight(g.e.r);if(v<best){best=v;end=u}}
   for(const {to,len,r} of u.next){
    const v=cost.get(u)+len*weight(r);
    if(v<(cost.get(to)??Infinity)){cost.set(to,v);prev.set(to,{u,r});open.add(to)}
   }
  }
  if(!end)return null;
  for(let n=end;n;n=prev.get(n)?.u)path.unshift({x:n.x,z:n.z,r:prev.get(n)?.r||s.e.r})
 }
 path.unshift({x:s.x,z:s.z,r:s.e.r});path.push({x:g.x,z:g.z,r:g.e.r});
 for(let i=path.length-1;i>0;i--)if(dist(path[i],path[i-1])<.01)path.splice(i,1);
 let m=0,turn;
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],c=path[j+1];m+=dist(a,b);
  if(c&&!turn){const cross=(b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x);
   if(cross)turn={road:c.r.name,dir:cross>0?'Right':'Left',m}}
 }
 return {path,m,turn,s,g}
}
// Match wheel contact to the arched deck, including at the seams.
const rise=x=>x<=-680||x>=-460?0:6*sin(PI*(x+680)/220)**2;
function deck(x,z){
 if(x>=-680&&x<=-460&&abs(z+126)<14)return .101+rise(x);
 if(x>=-680&&x<=-555&&abs(z-126)<12)return .096;
}
function rails(x,z,r){
 if(x<-466&&x>-678&&abs(z+126)<15+r){
  const delta=abs(z+126),u=r>=1?10.6:13.4;
  if(delta<u+r&&delta>u-r)return {x,z:-126+Math.sign(z+126)*(u-r),hit:true}
 }
}
function build(root,batch,cluster,U){
 const steel=0x364759,white=0xf4efe3,gold=0xffb844,blue=0x49ebff,asphalt=0x37414c;
 const g=cluster(0,0,root),b=batch(g);
 function chunk(group,x,z,range=340){chunks.push({group,x,z,range})}
 chunk(g,-570,-126,670);
 // Cable-stayed crossing with two inclined pylons, deck plate, box girders and service walks.
 function beam(x,y,z,X,Y,Z,w,c,m='solid'){
  const dx=X-x,dy=Y-y,len=hypot(dx,dy);
  b((x+X)/2,(y+Y)/2,z,w,len,w,c,m,'box',-Math.atan2(dx,dy))
 }
 for(let x=-680;x< -460;x+=2){
  const lo=rise(x),hi=rise(x+2),y=(lo+hi)/2;
  const strip=(z,Y,w,h,c,m='solid')=>b(x+1,y+Y,-126+z,2.005,h,w,c,m,'box',0,0,0,hi-lo);
  strip(0,-.09,27,.38,asphalt,'pave');
  for(const s of [-1,1]){
   strip(s*11.98,.142,3.08,.15,0xb1b7b6,'pave');
   strip(s*10.5,.38,.4,.62,white);strip(s*10.5,.73,.29,.08,blue,'light');
   strip(s*13.35,1.44,.14,.1,steel);strip(s*13.35,.78,.07,1.21,0x68bccb,'glass');
   strip(s*9.8,.115,.18,.016,white);strip(s*.18,.113,.12,.016,gold);
   strip(s*11,-.7,1.25,.9,steel);
   if(x%10===0||x%10===-2)strip(s*5.2,.116,.14,.018,white);
   if(x%4===0)b(x,lo+.84,-126+s*13.35,.1,1.29,.1,steel);
   if(x%8===0)b(x,lo+.14,-126+s*.46,.18,.06,.1,gold,'light');
   if(x%20===0)b(x,lo+.113,-126+s*5,.11,.014,10,steel);
   if(x%32===0){
    b(x,lo+4.5,-126+s*10.67,.16,8.1,.16,steel);
    b(x,lo+8.56,-126+s*9.31,.28,.24,2.94,steel);
    b(x,lo+8.41,-126+s*8.78,.34,.08,1.52,white,'light');
   }
  }
 }
 const loads=[];
 for(const t of [-625,-515]){
  const gate=cluster(t,-126,g);gate.rotation.y=PI/2;
  loads.push(Coast.model(gate,'silicon',U));
  for(const s of [-1,1]){
   const z=-126+s*14;
   for(const a of [-1,1]){
    beam(t+a*6,-1,z,t,49,z,2.42,white);
    beam(t+a*6,-1,z+s*1.24,t,49,z+s*1.24,.19,blue,'light');
    for(let j=1;j<=13;j++){
     const u=t+a*(8+j*3.48);
     beam(t+a*1.4,26+j*1.56,z,u,rise(u)+.52,z,.129,j%3?white:blue,j%3?'solid':'light');
     b(u,rise(u)+.49,z,.83,1.18,1.11,steel);
    }
   }
   b(t,49.4,z,2.4,.38,2.4,0xff5e37,'light')
  }
  for(const y of [20,43]){
   b(t,y,-126,1.86,1.31,28,white);b(t,y-.74,-126,1.1,.19,27.5,blue,'light')
  }
 }
 b(-570,.047,-126,185,.04,137,0x237285,'water');
 for(const side of [-1,1]){
  const z=-126+side*68.5;
  b(-570,.37,z,185,.74,1.4,steel);
  b(-570,.79,z,185,.12,1.58,white);
  b(-570,.68,z-side*.79,185,.1,.14,blue,'light');
  for(let j=-9;j<=9;j++){
   const x=-570+j*10;
   b(x,.91,z,.35,1.81,.35,steel);
   b(x,1.72,z,.4,.27,.4,white,'light');
   for(const h of [1.1,1.45])b(x,h,z,10,.08,.08,steel)
  }
 }
 for(const side of [-1,1])for(let j=0;j<11;j++){
  const x=-670+j*20;
  if(j===4||j===6)continue;
  for(const lane of [2.6,7.6]){
   const z=-126+side*lane;
   if(j%4!==0)continue;
   const slope=rise(x+.5)-rise(x-.5);
   b(x,rise(x)+.14,z,3,.014,.21,white,'solid','box',0,0,0,3*slope);
   for(const k of [-1,1])b(x+.97*side,rise(x+.97*side)+.143,z+k*.29,1.29,.012,.17,white,'solid','box',0,k*.53*side,0,slope)
  }
 }
 for(const x of [-660,-570,-480])b(x,rise(x)/2-1,-126,3,rise(x)+1.8,25,steel);
 b(-630,.053,126,141,.08,19,asphalt,'pave');
 for(const s of [-1,1]){
  b(-622,.11,126+s*10.4,116,.21,2.3,0xa0a29c);
  b(-622,.109,126+s*9,116,.01,.14,white);
  b(-622,.11,126+s*.15,116,.01,.12,gold);
  for(let j=0;j<11;j++)b(-570-j*10,.11,126+s*4.7,4,.015,.14,white)
 }
 b.flush();
 // Street plates are drawn once, batched by district and culled at distance.
 const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=4096;
 const c=atlas.getContext('2d'),tex=new T.CanvasTexture(atlas),panels=new Map();
 tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:tex,side:T.FrontSide});
 function sign(q,x,y,z,yaw,w,title,sub='',color='#07524d'){
  const id=[title,sub,color].join('|');
  if(!panels.has(id)){
   const j=panels.size;panels.set(id,j);
   c.save();c.translate(j%4*512,Math.floor(j/4)*128);c.fillStyle=color;c.fillRect(0,0,512,128);
   c.lineWidth=4;c.strokeStyle='#e8fcf3';c.strokeRect(8,8,496,112);
   c.textAlign='center';c.fillStyle='#ffffff';c.font='bold '+(sub?55:65)+'px sans-serif';c.fillText(title,256,sub?64:87,455);
   if(sub){c.fillStyle='#f7dc94';c.font='bold 32px sans-serif';c.fillText(sub,256,105,451)}
   c.restore()
  }
  const j=panels.get(id),geo=new T.PlaneGeometry(w,w/4),uv=geo.attributes.uv;
  for(let k=0;k<4;k++)uv.setXY(k,(j%4+uv.getX(k)*.99+.005)/4,1-(Math.floor(j/4)+.99-uv.getY(k)*.98)/32);
  const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.rotation.y=yaw;q.add(mesh)
 }
 function gantry(x,z,angle,title,sub,w=18){
  const q=cluster(x,z,root);q.position.y=AIValley.height(x)+rise(x);q.rotation.y=angle;chunk(q,x,z,410);
  const a=batch(q);
  for(const s of [-1,1]){
   const v=s*(w/2+1.4);
   a(v,5,0,.37,10,.46,steel);a(v,.7,0,.96,1.4,.97,white);
   for(let j=0;j<5;j++)a(v,1.6+j*.33,0,.42,.15,.51,j%2?gold:steel);
   a(0,9+s*1.04,0,w+3,.16,.45,steel)
  }
  for(let j=-8;j<=8;j++)a(j,9,0,.12,2.54,.17,steel,'solid','box',j%2?.53:-.53);
  a(0,9,.42,w*.88,w*.22,.25,steel);
  sign(q,0,9,.56,0,w*.88,title,sub);
  const west=angle===PI/2;
  a(0,9,-.38,w*.88,w*.22,.14,steel);
  sign(q,0,9,-.46,PI,w*.88,angle===PI?'Silicon Gate   ↑':west?'Downtown    ↑':'AI Valley   ↑',angle===PI?'OLYMPIC BOULEVARD':west?'TO LA28 ARENA':'INNOVATION BOULEVARD','#174261');
  for(let j=-1;j<=1;j++){a(j*4,6.94,.8,.89,.16,1,steel);a(j*4,7.04,1,.79,.08,.43,white,'light')}
  a.flush()
 }
 gantry(-276,-126,PI/2,'Apple Park    ↑','AI VALLEY   /   VIA SILICON GATE',16);
 gantry(-424,-126,PI/2,'AI VALLEY   ↑','101   /   SILICON GATE   •   WEST',17);
 gantry(-637,-126,PI/2,'←  AI Valley    Summit  →','OPENAI   /   CLAUDE   /   GOOGLE',18);
 gantry(-515,-126,-PI/2,'Apple  •  NVIDIA  ↑','OLYMPIC BLVD   /   EAST');
 gantry(-700,-17,PI,'Innovation Blvd  →','TECHNOLOGY CAMPUSES   /   WEST');
 for(let i=0;i<5;i++){
  const x=-795-600*i;
  gantry(x,50,PI/2,['OpenAI','Anthropic','Google','Billionaires’ Hills','Velocity Mountain'][i]+'  →',courts[i].toUpperCase()+'   •   NEXT RIGHT',24);
  gantry(x-370,50,-PI/2,['Silicon Gate','OpenAI','Anthropic','Google','Billionaires’ Hills'][i]+'   ↑','EAST   /   TO DOWNTOWN',24)
 }
 for(const r of roads.filter(r=>r.type==='court')){
  const len=r.X-r.x+r.Z-r.z,q=cluster((r.x+r.X)/2,(r.z+r.Z)/2,root),a=batch(q);
  q.position.y=AIValley.height(q.position.x);if(!r.h)q.rotation.y=-PI/2;
  chunk(q,q.position.x,q.position.z,len/2+250);
  for(let u=-len/2;u<len/2;u+=2){
   const X=q.position.x+(r.h?u:0),y=AIValley.height(X),rise=AIValley.height(X+(r.h?2:0))-y;
   a(u+1,.081+y+rise/2-q.position.y,0,2.002,.088,r.width,0x464954,'solid','box',0,0,0,rise);
  }
  for(let n=3;n<len;n+=7){
   const u=n-len/2;
   if(r.h&&abs(AIValley.height(u+q.position.x)-q.position.y)>.01)continue;
   if(r.ends.some(k=>abs((r.h?k.x-q.position.x:k.z-q.position.z)-u)<8))continue;
   a(u,.138,0,3.4,.013,.128,gold);
   for(const s of [-1,1]){
    const v=s*(r.width/2-.32);
    a(u,.137,v,6.98,.015,.107,white);
    a(u,.14,v+s*.55,6.94,.21,.37,0xcac8bb);
    if(n%28===3){
     a(u,.55,v+s*.67,.245,.96,.245,steel);
     a(u,.92,v+s*.67,.263,.143,.263,0xffdc99,'light')
    }
   }
  }
  const u=-len/2+Math.min(len/2,25),v=r.width/2+1;
  a(u,2.4,v,.15,4.8,.15,steel);
  for(const s of [-1,1])sign(q,u,4.3,v,s*PI/2,5.2,r.name,'','#25405c');
  a.flush()
 }
 for(const n of nodes){
  const rr=n.next.map(k=>k.r),both=rr.some(r=>r.h)&&rr.some(r=>!r.h);
  if(!both||!rr.some(r=>r.type==='artery')||rr.some(r=>r.type==='court'))continue;
  const q=cluster(n.x,n.z,root),a=batch(q);q.position.y=AIValley.height(n.x);chunk(q,n.x,n.z,265);
  const h=rr.find(r=>r.h),v=rr.find(r=>!r.h);
  for(const s of [-1,1]){
   const dx=17.45*s,dz=17.45*s;
   a(dx,3.3,dz,.24,6.6,.24,steel);
   a(dx,.58,dz,.59,1.16,.59,white);
   for(const angle of [0,PI])sign(q,dx,5.73,dz,angle,7.3,h.name);
   for(const angle of [PI/2,-PI/2])sign(q,dx,3.85,dz,angle,6.6,v.name,'','#234673');
   for(let k=0;k<6;k++){
    a(dx+1.8*s,.116,dz+s*(5+k*.14),1.03,.05,.078,steel);
    a(dx+1.8*s,.116,dz+s*(14+k*4),.35,.04,.23,gold,'light')
   }
   for(const axis of [0,1]){
    const x=axis?s*9:dx,z=axis?dz:s*9;
    a((x+dx)/2,7.7,(z+dz)/2,axis?8.9:.18,.18,axis?.18:8.9,steel);
    a(dx,7,dz,.19,1.51,.19,steel);
    a(x,6.63,z,axis?.97:.62,2.35,axis?.62:.97,0x141d28);
    const lamp=new T.Mesh(new T.SphereGeometry(.278,8,6),new T.MeshBasicMaterial());
    lamp.position.set(x+(axis?0:s*.36),6.63,z+(axis?s*.36:0));q.add(lamp);lights.push({q,lamp,axis});
   }
  }
  a.flush()
 }
 // Additional paving and reflectors follow the same segmented grades as the valley grid.
 for(const r of roads.filter(r=>r.type==='artery')){
  const len=r.X-r.x+r.Z-r.z;
  for(let offset=0;offset<len;offset+=200){
   const x=r.x+(r.h?offset+100:0),z=r.z+(r.h?0:offset+100);
   const q=cluster(x,z,root),a=batch(q);chunk(q,x,z,254);
   for(let j=4;j<Math.min(len-offset,200);j+=8){
    let u=j-100,X=x+(r.h?u:0),Z=z+(r.h?0:u),y=AIValley.height(X);
    if(r.ends.some(k=>hypot(k.x-X,k.z-Z)<23)||r.h&&abs(AIValley.height(X-4)-AIValley.height(X+4))>.1)continue;
    for(const s of [-1,1]){
     function strip(v,h,l,w,t,col,m){a(r.h?u:v,y+h,r.h?v:u,r.h?l:w,t,r.h?w:l,col,m)}
     strip(s*16.14,.15,7.97,.32,.23,0xc1bfb6);
     strip(s*.42,.143,.19,.13,.075,gold,'light');
     strip(s*8,.139,.22,.12,.048,white,'light');
     if(j%32===4){
      strip(s*15.7,.122,1.42,.32,.032,steel);
      for(let k=0;k<6;k++)strip(s*(16.71+.145*k),.122,2,.077,.035,0xb6aa8e)
     }
    }
   }
   a.flush()
  }
 }
 const hills=AIValley.zones[3];
 for(const o of hills.lots){
  const j=AIValley.homes.indexOf(o.id),u=hills.x+o.x+12.5,v=hills.z+o.z+o.l/2+13;
  const post=cluster(u,v,root);post.position.y=AIValley.height(u)+.12;chunk(post,u,v,123);
  loads.push(Coast.model(post,'address',U));
  sign(post,0,1.68,.62,0,1.45,String((j+1)*10),'','#13232f');
  post.children[0].scale.y=2.1;
  hills.walls.push([u,v,2.53,.84,false])
 }
 for(const d of AIValley.zones.slice(0,4)){
  const q=cluster(d.x,d.z,root),a=batch(q);q.position.y=AIValley.height(d.x);chunk(q,d.x,d.z+210,300);
  for(const s of [-1,1]){
   for(let j=0;j<5;j++){
    const u=s*(28+j*16);
    a(u,.26,246,14.7,.3,4.9,0xc7c1ac,'pave');
    a(u,.48,246,14.15,.26,4.42,0x49634e);
    for(let k=-3;k<=3;k++){
     const f=1.61+.34*sin(k+j);
     a(u+k*1.84,1,246,f,1.48,f,0x3c785b,'solid','leaf');
     a(u+k*1.84,1.36,244.9,.86,.66,.76,[0x64b6df,0xff9d69,0xff7aba,0xe4ca8c][d.i],'solid','leaf')
    }
    a(u,3.2,246,.37,5.3,.37,0x7a5341,'solid','round');
    for(const k of [-1,0,1])a(u+k*1.4,6.25-k*k,246+k*.6,3.7,4.6,4.2,0x34745a+k*0x101010,'solid','leaf');
    for(const k of [-1,1]){
     a(u+7*k,.76,246,.21,1.22,.21,steel);
     a(u+7*k,1.39,246,.3,.32,.3,0xffd396,'light')
    }
   }
  }
  a.flush()
 }
 root.userData.metroReady=Promise.allSettled(loads);
 tex.needsUpdate=true
}
let signalTime=0;
function shuttle(j,t){
 const side=j%2?1:-1,initial=-1450+j*214;
 const old=shuttle.positions??=Array(12).fill(null);
 const u=old[j]??initial;
 const x=-2200+side*u;
 let speed=13;
 const advance=side<0?((x+3700)%600):((3700-x)%600);
 const phase=signalTime%24;
 if(advance<55&&advance>=22&&phase>=10)speed=Math.max(0,(advance-22)*.8);
 const dt=Math.min(.06,Math.max(0,t-(shuttle.times?.[j]??t)));
 (shuttle.times??=[])[j]=t;
 old[j]=u+speed*dt>1450?-1450:u+speed*dt;
 return x
}
function update(actor,t){
 signalTime=t;
 for(const a of chunks)a.group.visible=hypot(actor.x-a.x,actor.z-a.z)<a.range;
 for(const {lamp,q,axis} of lights)if(q.visible){
  const phase=(t+axis*12)%24;
  lamp.material.color.setHex(phase<10?0x43ffb0:phase<12?0xffbf1f:0xff4539);
  lamp.position.y=phase<10?5.91:phase<12?6.63:7.33
 }
}
return {shuttle,points,roads,nodes,edges,dist,snap,route,build,update,deck,rails}
})();
