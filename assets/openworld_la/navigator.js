// Free City atlas. All data is read directly from the loaded game.
window.Metro=(()=>{
'use strict';
const S=Streets,T=THREE,clamp=T.MathUtils.clamp,fmt=m=>m>=1000?(m/1000).toFixed(2)+' km':Math.round(m)+' m';
const $=s=>document.getElementById(s);
let modal,hud,map,x=0,z=0,k=1,mode=0,rotate=false,follow=false,avoid=false,filter='All',query='',selection,target,nav,routeAt=0;
let actor={x:0,z:0},yaw=0,driving=false,hits=[],lastCue='',raf,voice=false;
const colors={Tech:'#71ead5',Homes:'#ffca78',Leisure:'#ff87b6',City:'#9abaff',Sport:'#bfa5fa'};
const themes=[['#101b29','#202f40','#536679','#a6baca','#173b44','#183e39'],['#0c1322','#222040','#6946a2','#9ba9ff','#153368','#14384b'],['#0b3852','#124465','#397798','#89bdd9','#096880','#175376'],['#19251e','#3d4b3c','#797d73','#c0b499','#12607b','#285834']];
const store=(key,value)=>{try{if(value!==undefined)localStorage.setItem('metro.'+key,JSON.stringify(value));return JSON.parse(localStorage.getItem('metro.'+key))}catch{return null}};
const fav=new Set(store('stars')||[]),recent=store('recent')||[];
const escape=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function init(){
 if(modal)return;
 modal=document.createElement('dialog');modal.id='metro';document.body.append(modal);
 modal.oncancel=e=>{e.preventDefault();close()};
 hud=document.createElement('div');hud.id='metroDock';hud.innerHTML='<button id="cityMap">Map <small>U</small></button><button id="cell">Phone <small>P</small></button><div id="streetLabel"></div><button id="nextTurn" hidden></button>';
 $('openworld-hud').append(hud);
 $('cityMap').onclick=$('nextTurn').onclick=()=>open('map');
 $('cell').onclick=()=>open('phone');
 $('ow-minimap').style.cssText+=';pointer-events:auto;cursor:pointer';
 $('ow-minimap').onclick=()=>open('map');
}
function close(){
 if(!modal?.open)return;
 cancelAnimationFrame(raf);Handset.dismiss();modal.close();modal.replaceChildren();map=null;
 state.openWorld.modalOpen=false
}
function open(page='map',p){
 init();
 const ow=state.openWorld;
 if(!ow.active||asphaltRace?.state.active||(!modal.open&&ow.modalOpen))return;
 for(const key in state.input.keys)state.input.keys[key]=false;
 ow.modalOpen=true;
 if(!modal.open)modal.showModal();
 cancelAnimationFrame(raf);Handset.dismiss();map=null;modal.className=page;modal.replaceChildren();
 if(page==='phone'){Handset.show(modal,p);return}
 modal.innerHTML='<aside><div class="kicker">WTT　/　FREE CITY</div><h1>City atlas</h1><input id="findPlace" placeholder="Find a street or venue" autocomplete="off"><div id="kinds"></div><section id="results"></section><footer id="poi"></footer></aside><article><canvas id="cityGrid"></canvas><div id="tools"><button id="overview">Overview</button><button id="centre">◎ Me</button><button id="north">N ↑</button><button id="style"></button><button id="shut">✕</button></div><div id="zoom"><button id="plus">＋</button><button id="minus">−</button></div><div id="coord"></div></article>';
 map=$('cityGrid');query='';filter='All';selection=p||target||null;
 $('findPlace').oninput=e=>{query=e.target.value.trim().toLowerCase();listing();paint()};
 $('shut').onclick=close;
 $('plus').onclick=()=>zoom(1.65);$('minus').onclick=()=>zoom(.61);
 $('north').onclick=()=>{rotate=!rotate;$('north').textContent=rotate?'Heading':'N ↑';paint()};
 $('style').onclick=()=>{mode=(mode+1)%4;paint()};
 $('centre').onclick=()=>centre(actor,1.37,true);
 $('overview').onclick=()=>{rotate=false;$('north').textContent='N ↑';centre({x:-1540,z:35},Math.min((map.clientWidth-36)/4400,(map.clientHeight-74)/1340))};
 bindMap();listing();detail();
 if(p)centre(p,1.58);else if(target)fitRoute();else $('overview').click();
}
function centre(p,scale,lock=false){x=p.x;z=p.z;k=clamp(scale,.048,7);follow=lock;paint()}
function fitRoute(){
 const pos=selection||target;if(!pos)return;
 rotate=false;$('north').textContent='N ↑';
 centre({x:(actor.x+pos.x)/2,z:(actor.z+pos.z)/2},Math.min(2,(map.clientWidth-65)/(Math.abs(actor.x-pos.x)+120),(map.clientHeight-96)/(Math.abs(actor.z-pos.z)+125)))
}
function world(u,v){
 const c=Math.cos(rotate?yaw:0),s=Math.sin(rotate?yaw:0);
 const dx=(u-map.clientWidth/2)/k,dz=(v-map.clientHeight/2)/k;
 return {x:x+c*dx+s*dz,z:z+c*dz-s*dx}
}
function zoom(f,u=map.clientWidth/2,v=map.clientHeight/2){
 const a=world(u,v);k=clamp(k*f,.048,7);const b=world(u,v);x+=a.x-b.x;z+=a.z-b.z;paint()
}
function bindMap(){
 const ptr=new Map();let start,drag=false,prev,momentum;
 function middle(){
  const [a,b=a]=[...ptr.values()];
  return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,len:S.dist(a,b)}
 }
 function loc(e){const r=map.getBoundingClientRect();return {x:e.clientX-r.left,z:e.clientY-r.top}}
 map.onwheel=e=>{e.preventDefault();const a=loc(e);zoom(Math.exp(-e.deltaY*.002),a.x,a.z)};
 map.onpointerdown=e=>{
  cancelAnimationFrame(raf);map.setPointerCapture(e.pointerId);ptr.set(e.pointerId,loc(e));
  prev=start=middle();drag=ptr.size>1;momentum=null
 };
 map.onpointermove=e=>{
  if(!ptr.has(e.pointerId))return;
  ptr.set(e.pointerId,loc(e));const step=middle();
  if(S.dist(step,start)>5||ptr.size>1)drag=true;
  const a=world(prev.x,prev.z),b=world(step.x,step.z);momentum=[a.x-b.x,a.z-b.z];
  x+=momentum[0];z+=momentum[1];follow=false;
  if(ptr.size===2&&prev.len>0)zoom(step.len/prev.len,step.x,step.z);else paint();prev=step;
 };
 map.onpointercancel=()=>{ptr.clear();drag=false};
 map.onpointerup=e=>{
  if(!ptr.delete(e.pointerId))return;
  if(ptr.size){prev=middle();return}
  if(!drag){
   const h=hits.find(a=>Math.hypot(a.u-start.x,a.v-start.z)<17);
   choose(h?.p||{...world(start.x,start.z),name:'Dropped pin',kind:'City'},false)
  }else if(momentum){
   const coast=()=>{x+=momentum[0]*=.85;z+=momentum[1]*=.85;paint();if(Math.hypot(...momentum)*k>.4)raf=requestAnimationFrame(coast)};
   coast()
  }
 };
}
const streets=S.roads.map((r,i)=>({x:(r.x+r.X)/2,z:(r.z+r.Z)/2,name:r.name,id:1000+i,kind:'Road',info:Math.round(r.width)+' m wide'}));
function places(){
 let list=filter==='Recent'?recent.map(id=>[...S.points,...streets].find(p=>p.id===id)).filter(Boolean):[...S.points,...streets];
 return list.filter(p=>(['All','Recent',p.kind].includes(filter)||filter==='★'&&fav.has(p.id))&&(!query||(p.name+' '+p.info).toLowerCase().includes(query)))
}
function listing(){
 const kinds=['All','Tech','Homes','Leisure','Sport','City','Road','★','Recent'];
 $('kinds').innerHTML=kinds.map(n=>'<button class="'+(filter===n?'on':'')+'">'+n+'</button>').join('');
 for(const b of $('kinds').children)b.onclick=()=>{filter=b.textContent;listing();paint()};
 const ps=places();
 $('results').innerHTML=ps.map(p=>'<button class="'+(p===selection?'on':'')+'"><i style="color:'+(colors[p.kind]||'#fff')+'">'+(fav.has(p.id)?'★':'●')+'</i><span>'+escape(p.name)+'<small>'+escape(p.info||S.snap(p).e.r.name)+'</small></span><em>'+fmt(S.dist(p,actor))+'</em></button>').join('')||'<p>No matches</p>';
 [...$('results').children].forEach((b,i)=>b.onclick=()=>ps[i]&&choose(ps[i]))
}
function choose(p,move=true){
 selection=p;detail();listing();
 if(move)centre(p,p.kind==='Road'?.64:1.5);else paint();
}
function detail(){
 const p=selection,box=$('poi');
 if(!p){box.innerHTML='<small>Drag to explore　·　Tap to drop a pin</small>';return}
 const route=S.route(actor,p,avoid),j=AIValley.homes.indexOf(p.name);
 box.innerHTML='<strong>'+escape(p.name)+'</strong><div>'+escape(p.info||route.g.e.r.name)+(j>=0?' · '+((state.city.valley||[]).includes('home'+j)?'Owned':formatCash(AIValley.prices[j])):'')+'</div><small>'+fmt(route.m+route.s.d+route.g.d)+'　·　~'+Math.max(1,Math.round(route.m/(driving?770:215)+route.g.d/215))+' min　·　'+fmt(route.g.d)+' walk from road</small><div><button id="go">Navigate ↗</button><button id="fit">View route</button>'+(p.id!==undefined?'<button id="star">'+(fav.has(p.id)?'★':'☆')+'</button>':'')+'</div><div><button id="avoid">'+(avoid?'Local roads':'Fast route')+'</button><button id="voice">'+(voice?'Voice on':'Voice off')+'</button>'+(target?'<button id="stop">End GPS</button>':'')+'</div>';
 $('fit').onclick=fitRoute;$('go').onclick=()=>start(p);
 if($('star'))$('star').onclick=()=>{if(!fav.delete(p.id))fav.add(p.id);store('stars',[...fav]);listing();detail()};
 $('avoid').onclick=()=>{avoid=!avoid;detail();paint()};
 $('voice').onclick=()=>{voice=!voice;detail()};
 if($('stop'))$('stop').onclick=()=>{target=nav=selection=null;lastCue='';$('nextTurn').hidden=true;detail();listing();paint()}
}
function start(p){
 target=p;nav=S.route(actor,p,avoid);routeAt=0;lastCue='';
 if(p.id!=null){const i=recent.indexOf(p.id);if(i>=0)recent.splice(i,1);recent.unshift(p.id);recent.length=Math.min(12,recent.length);store('recent',recent)}
 close()
}
function paint(){
 if(!map)return;
 const w=map.clientWidth,h=map.clientHeight,dpr=Math.min(2,devicePixelRatio||1);
 if(!w||!h)return;
 x=clamp(x,-3820,750);z=clamp(z,-670,770);
 if(map.width!==Math.round(w*dpr)||map.height!==Math.round(h*dpr)){map.width=Math.round(w*dpr);map.height=Math.round(h*dpr)}
 const c=map.getContext('2d'),[bg,land,road,edge,water,park]=themes[mode],a=rotate?yaw:0,C=Math.cos(a),D=Math.sin(a);
 const xy=(X,Z)=>[w/2+((X-x)*C-(Z-z)*D)*k,h/2+((Z-z)*C+(X-x)*D)*k];
 c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=bg;c.fillRect(0,0,w,h);
 const line=(x,z,X,Z,width,color)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.stroke()};
 c.save();c.translate(w/2,h/2);c.rotate(a);c.scale(k,k);c.translate(-x,-z);
 c.fillStyle=land;c.fillRect(-3750,-535,4380,1170);
 for(let j=-3800;j<=700;j+=100)line(j,-700,j,750,.55/k,'#a8dbf514');
 for(let j=-700;j<=700;j+=100)line(-3800,j,700,j,.55/k,'#a8dbf514');
 // Planted squares and courts mirror the build positions.
 c.fillStyle=park;
 for(let i=0;i<4;i++)for(let side of [-1,1])c.fillRect(AIValley.zones[i].x+side*60-40,23,80,6);
 c.fillStyle=water;c.fillRect(248,-360,56,900);c.fillRect(-662,-194,185,137);
 for(const d of AIValley.zones){
  c.fillStyle=d.i===4||d.i===3?park:road+'32';c.fillRect(d.x-257,d.z-239,514,477);
  if(d.i===9||d.i===7){c.fillStyle=water;c.fillRect(d.x-217,d.z-216,434,222)}
  else if(d.i!==0&&d.i!==3){c.fillStyle=edge+'50';for(let j=-200;j<=200;j+=80)c.fillRect(d.x+j-27,d.z-213,54,64)}
  c.fillStyle=edge+'82';for(const l of d.lots)c.fillRect(d.x+l.x-l.w/2,d.z+l.z-l.l/2,l.w,l.l)
 }
 for(const [u,v,r,col] of [[-142,0,84,park],[0,0,57,edge],[-388,-242,72,edge],[-388,-242,56,park],[-2108,-252,47,'#9775ce']]){
  c.fillStyle=col;c.beginPath();c.arc(u,v,r,0,7);c.fill()
 }
 c.fillStyle=edge+'90';for(const [u,v,W,H] of [[315,-107,106,214],[-262,-292,87,96],[-149,-292,87,96],[323,-261,86,86],[153,-257,78,78],[-148,169,72,72],[-1115,-307,91,94],[-976,-307,91,94],[-1725,-271,63,130],[-1540,-277,68,138]])c.fillRect(u,v,W,H);
 c.lineCap='round';
 for(const outer of [true,false])for(const r of S.roads){
  line(r.x,r.z,r.X,r.Z,Math.max((r.type==='court'?1.2:2.3)/k,r.width*.77)+(outer?1.6/k:0),outer?edge:road)
 }
 const route=selection?S.route(actor,selection,avoid):nav;
 if(route){
  const p=route.path;c.lineJoin='round';
  for(const [size,col] of [[8,'#281843'],[5,'#c488ff']]){
   c.beginPath();p.forEach(b=>c.lineTo(b.x,b.z));c.strokeStyle=col;c.lineWidth=size/k;c.stroke()
  }
  c.setLineDash([4/k,5/k]);line(actor.x,actor.z,p[0].x,p[0].z,2/k,'white');
  const dest=selection||target;line(route.g.x,route.g.z,dest.x,dest.z,2/k,'white');c.setLineDash([])
 }
 c.restore();hits=[];
 const boxes=[];
 function label(name,u,v,color,angle=0,size=11,force=false){
  if(u<0||v<5||u>w||v>h-5)return;
  c.font='600 '+size+'px system-ui';const len=c.measureText(name).width/2+4,hw=Math.abs(Math.cos(angle))*len+4,hh=Math.abs(Math.sin(angle))*len+8;
  if(!force&&boxes.some(b=>Math.abs(u-b.u)<b.hw+hw&&Math.abs(v-b.v)<b.hh+hh))return;
  boxes.push({u,v,hw,hh});c.save();c.translate(u,v);c.rotate(angle);c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#091423';c.lineWidth=3.2;c.strokeText(name,0,0);c.fillStyle=color;c.fillText(name,0,0);c.restore()
 }
 const pin=(p,big=false)=>{
  const [u,v]=xy(p.x,p.z);
  if(u<0||v<0||u>w||v>h)return;
  hits.push({p,u,v});c.fillStyle=big?'#d797ff':colors[p.kind]||'white';c.strokeStyle='#081424';c.lineWidth=2;
  c.beginPath();c.arc(u,v,big?8:k<.4?3.7:5,0,7);c.fill();c.stroke();
  label(p.name,u,v-15,big?'#e8cfff':'#fff',0,big?14:11,big)
 };
 if(selection)pin(selection,true);
 if(k>.47){
  for(const r of S.roads.filter(n=>n.type==='artery'&&n.h)){
   const no=['101','05','01'][S.roads.filter(n=>n.type==='artery'&&n.h).indexOf(r)];
   for(let i=0;i<5;i++){
    const [a,b]=xy(-815-i*600,r.z);
    if(a<8||b<0||a>w-8||b>h)continue;
    c.fillStyle='#155978';c.lineWidth=1;c.strokeStyle='#98d3e8';c.beginPath();c.roundRect(a-12,b-8,24,16,4);c.fill();c.stroke();
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='white';c.font='bold 9px system-ui';c.fillText(no,a,b)
   }
  }
 }
 for(const p of places()){
  if(p===selection||p.kind==='Road')continue;
  if(!query&&filter==='All'&&k<.31&&AIValley.zones.some(d=>d.name===p.name)){
   const d=AIValley.zones.find(d=>d.name===p.name);
   const [u,v]=xy(d.x,d.z);hits.push({p,u,v});
   label(['OpenAI','Anthropic','Google','Hills','Summit','Innovation','Downtown','Harbour','Research','Festival'][d.i],u,v-6,colors[p.kind],0,k<.14?9:12,true);
   continue
  }
  if(!query&&filter==='All'&&k<.57&&p.id>13&&!AIValley.zones.some(d=>d.name===p.name))continue;
  if(!query&&filter==='All'&&k<.25&&p.id<14){
   if(![0,1,2].includes(p.id))continue;
   if(p.id===2){const [u,v]=xy(p.x,p.z);label('NVIDIA',u+14,v+17,'#adf792',0,10,true);hits.push({p,u,v});continue}
  }
  pin(p)
 }
 for(const r of S.roads){
  if(k<(r.type==='artery'?.22:r.type==='court'?1.25:.54))continue;
  const len=r.X-r.x+r.Z-r.z,step=Math.max(1,Math.floor(len*k/400));
  for(let i=0;i<step;i++){
   const l=(i+.5)/step,[u,v]=xy(r.x+(r.X-r.x)*l,r.z+(r.Z-r.z)*l);
   if(len*k>100)label(r.name,u,v,'#ccdded',a+(r.h?0:-Math.PI/2),10)
  }
 }
 if(!driving){
  const pos=openWorld.maybach.state.pos,[u,v]=xy(pos.x,pos.z);
  if(S.dist(pos,actor)*k>22){c.fillStyle='#74b4ff';c.fillRect(u-5,v-5,10,10);label('My car',u,v-16,'#c7deff')}
 }
 const [u,v]=xy(actor.x,actor.z);
 c.save();c.translate(u,v);c.rotate(a-yaw);c.fillStyle='#4cfbef';c.strokeStyle='#0e1821';c.lineWidth=3;c.beginPath();c.moveTo(0,-13);c.lineTo(-9,10);c.lineTo(0,6);c.lineTo(9,10);c.closePath();c.stroke();c.fill();c.restore();
 const unit=[10,25,50,100,200,500,1000,2000].find(n=>n*k>52)||2000;
 // Compass, scale and a quiet route key remain visible at all zoom levels.
 c.save();c.translate(w-38,84);c.rotate(a);
 c.beginPath();c.arc(0,0,19,0,7);c.fillStyle='#101d30ed';c.fill();c.lineWidth=1;c.strokeStyle='#45637a';c.stroke();
 c.beginPath();c.moveTo(0,-13);c.lineTo(-7,9);c.lineTo(0,4);c.lineTo(7,9);c.fillStyle='#a1ffed';c.fill();c.restore();
 line(18,h-32,18+unit*k,h-32,2,'white');
 $('coord').textContent=fmt(unit)+'　 /　 '+Math.round(x)+' E　'+Math.round(-z)+' N';
 $('style').textContent=['Classic','Neon','Blueprint','Terrain'][mode]
}
function tick(canvas,pos,angle,drive,race){
 init();actor={x:pos.x,z:pos.z};yaw=angle;driving=drive;
 hud.hidden=race;if(race)return;
 const now=performance.now();
 Handset.light();
 if(now>=routeAt){
  routeAt=now+220;
  const street=S.snap(actor);
  $('streetLabel').textContent=street.d<street.e.r.width/2+5?street.e.r.name:actor.x< -650?AIValley.label(actor.x,actor.z).split(' / ').pop():'Free City';
  if(map){if(follow){x=actor.x;z=actor.z}paint()}
  const cue=$('nextTurn');cue.hidden=!target;
  if(target){
   nav=S.route(actor,target,avoid);
   const end=S.dist(actor,target),m=nav.m<15?end:nav.m+nav.s.d+nav.g.d,t=nav.turn;
   const text=end<14?'Arrived':nav.m<15&&end>14?'Walk to '+target.name:t?t.dir+' · '+t.road:'Continue on '+nav.s.e.r.name;
   cue.textContent=text+'\n'+(t&&nav.m>=15?fmt(t.m)+'　/　':'')+fmt(end<14?0:m)+' left';
   if(voice&&text!==lastCue&&window.speechSynthesis){
    const local=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));
    if(local){const u=new SpeechSynthesisUtterance(text);u.voice=local;speechSynthesis.speak(u)}
   }
   lastCue=text;
   if(end<14){target=nav=null;showBanner('Arrived',selection?.name||'Destination')}
  }
 }
 const c=canvas.getContext('2d'),cx=canvas.width/2,cy=canvas.height/2,scale=canvas.worldScale||1/4.6;
 c.save();c.beginPath();c.arc(cx,cy,cx-3,0,7);c.clip();
 c.translate(cx,cy);c.scale(scale,scale);c.translate(-actor.x,-actor.z);c.lineCap='round';
 for(const r of S.roads)if(r.type==='court'||r.type==='link'){
  c.strokeStyle='#d7e1ec';c.lineWidth=7;c.beginPath();c.moveTo(r.x,r.z);c.lineTo(r.X,r.Z);c.stroke()
 }
 if(nav){
  c.beginPath();for(const p of nav.path)c.lineTo(p.x,p.z);c.strokeStyle='#bd64ff';c.lineWidth=3.2/scale;c.stroke();
  c.fillStyle='#e4abff';c.beginPath();c.arc(target.x,target.z,19,0,7);c.fill()
 }
 c.translate(actor.x,actor.z);c.scale(1/(4.6*scale),1/(4.6*scale));c.rotate(-yaw);c.fillStyle='#7cfbee';c.strokeStyle='#111827';c.lineWidth=6;c.beginPath();c.moveTo(0,-39);c.lineTo(-27,30);c.lineTo(0,17);c.lineTo(27,30);c.closePath();c.stroke();c.fill();c.restore()
}
addEventListener('resize',()=>{if(map)paint()});
addEventListener('keydown',e=>{
 if(modal?.open){
  e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();close()}
  if(/^Arrow(Up|Down|Left|Right)$/.test(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   const pad=modal.querySelector('[data-arcade-key="'+e.key+'"]');
   if(pad){e.preventDefault();if(!e.repeat)pad.click()}
  }
  return
 }
 if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['KeyU','KeyP'].includes(e.code)&&state.openWorld.active&&!state.openWorld.modalOpen){
  e.stopImmediatePropagation();open(e.code==='KeyU'?'map':'phone')
 }
},true);
return {open,close,start,tick,store,escape,get actor(){return actor},get yaw(){return yaw},get target(){return target},get driving(){return driving}}
})();
