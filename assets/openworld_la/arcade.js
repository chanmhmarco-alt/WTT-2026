// Original pocket games share a fixed logical viewport and disposable input handlers.
window.Arcade=(()=>{
'use strict';
const names=['Offline Dragon','Turbo Island Kart','Neon Strike','Pocket Table Tennis','Neon Snake','Galaxy Defender','Number Fusion','Street Basketball'];
const instructions=['Jump gaps and rocks · double jump','Steer, collect rings and boost','Tap the drones before they reach you','Move your bat to return the ball','Steer toward the golden fruit','Hold to steer · fire automatically','Slide and combine matching tiles','Shoot when the aim crosses the hoop'];
const {sin,cos,abs,PI,random,floor,hypot}=Math,clamp=THREE.MathUtils.clamp;
function start(id,parent,back){
 const make=(tag,p,title,cls)=>{const e=document.createElement(tag);e.className=cls||'';e.textContent=title||'';p.append(e);return e};
 const pane=make('div',parent,'','arcade'),canvas=make('canvas',pane),info=make('div',pane,'','arcButtons');
 canvas.width=640;canvas.height=760;
 const ctx=canvas.getContext('2d');ctx.scale(2,2);
 make('b',info,names[id]);make('small',info,instructions[id]);
 const status=make('div',info,'','arcStatus'),pads=make('div',info,'','pad');
 let t,score,life,x,y,vx,vy,tick,items,seq,phase,action,ended,active=false,pressed=new Set(),last=0,raf,best=Metro.store('score'+id)||0,stage=0;
 const tracks=['Skyline','Caldera','Glacier','Neon port','Tropics','AI Valley','Castle hills','Cosmos'];
 const accents=['#65eff3','#ff7c45','#9bcaff','#fa55cb','#18df92','#ffc064','#d0a3ff','#6c9bff'];
 function rect(x,y,w,h,col,r=0){
  ctx.fillStyle=col;if(!r)return ctx.fillRect(x,y,w,h);
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 const dot=(x,y,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()};
 function text(s,x,y,n=14,col='#fff'){
  ctx.fillStyle=col;ctx.font='700 '+n+'px system-ui';ctx.textAlign='center';ctx.fillText(s,x,y)
 }
 function poly(col,...p){ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fill()}
 function sky(top,bottom,h=380){
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bottom);rect(0,0,320,380,g);
  for(let j=0;j<32;j++)dot(j*97%320,j*47%140,.4+j%3*.25,'#d9eeffb0')
 }
 function city(y,d=0){
  for(let j=0;j<18;j++){
   const X=(j*23+450-d%414)%414-30,H=22+((j*87)%57);
   rect(X,y-H,22,H,'#14244a');
   for(let v=0;v<H-9;v+=9)rect(X+5,y-H+v+5,9,2,v%2?'#7a6be5':'#428193')
  }
 }
 function reset(){
  t=score=tick=phase=action=0;life=3;vx=vy=0;x=160;y=312;seq=[];items=[];ended=false;active=false;pressed.clear();
  if(id===0){x=56;items=[{x:260,h:30}]}
  if(id===1){x=0;items=[{d:6,x:-.54},{d:11,x:.3},{d:17,x:-.17}];life=2}
  if(id===2)for(let i=0;i<4;i++)items.push({x:55+i*67,y:66+i*37,v:i%2?1:-1})
  if(id===3){y=84;seq=[160,150];vx=81;vy=185}
  if(id===4){items=[[7,8],[6,8],[5,8]];seq=[10,8];vx=1;vy=0}
  if(id===5)for(let i=0;i<5;i++)items.push({x:34+63*i,y:57+i%2*29})
  if(id===6){items=Array(16).fill(0);spawn();spawn()}
  if(id===7){life=10;x=160;y=302}
  toggle.textContent='Play';draw(0)
 }
 function end(){ended=true;active=false;toggle.textContent='Replay';if(score>best){best=score;Metro.store('score'+id,best)}}
 function press(key){
  if(ended)return;
  if(!active){active=true;toggle.textContent='Pause'}
  if(id===0&&action<2){vy=-292;action++}
  if(id===1&&key==='Boost'&&life>0&&action<=0){life--;action=1.5}
  if(id===4&&!action){const [a,b]=({Left:[-1,0],Right:[1,0],Up:[0,-1],Down:[0,1]})[key]||[vx,vy];if(a!==-vx||b!==-vy){vx=a;vy=b;action=1}}
  if(id===6)slide(key);
  if(id===7&&!action){action=1;vx=101*sin(2.3*t);vy=-450}
 }
 const layout=[['Jump'],['Left','Boost','Right'],[],['Left','Right'],['Left','Up','Down','Right'],['Left','Right'],['Left','Up','Down','Right'],['Shoot']];
 for(const name of layout[id]){
  const b=make('button',pads,({Left:'◀',Right:'▶',Up:'▲',Down:'▼'})[name]||name,'chip');b.setAttribute('aria-label',name);
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pressed.add(name);press(name)};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>pressed.delete(name)
 }
 if(id===1){const track=make('button',info,tracks[stage],'chip');track.onclick=()=>{stage=(stage+1)%tracks.length;track.textContent=tracks[stage];reset()}}
 const toggle=make('button',info,'Play','chip');
 toggle.onclick=()=>{if(ended)reset();active=!active;toggle.textContent=active?'Pause':'Play'};
 make('button',info,'All games','chip').onclick=back;
 function touch(e){
  const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*320/r.width,(e.clientY-r.top)*380/r.height]
 }
 let start;
 canvas.onpointerdown=e=>{
  const [a,b]=start=touch(e);canvas.setPointerCapture(e.pointerId);
  if(id===2){
   const i=items.findIndex(o=>hypot(o.x-a,o.y-b)<28);
   if(i>=0){items.splice(i,1);score+=100;seq.push([a,b,t])}
  }
  if(id===3||id===5)x=clamp(a,32,288);
  if(id===1)x=clamp((a-160)/119,-1.3,1.3);
  if(id!==4&&id!==6)press('tap')
 };
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  const a=touch(e)[0];if(id===3||id===5)x=clamp(a,32,288);
  if(id===1)x=clamp((a-160)/119,-1.3,1.3)
 };
 canvas.onpointerup=e=>{
  if(!start||id!==4&&id!==6)return;
  const [a,b]=touch(e),dx=a-start[0],dy=b-start[1];
  if(hypot(dx,dy)>10)press(abs(dx)>abs(dy)?dx>0?'Right':'Left':dy>0?'Down':'Up')
 };
 function spawn(){const cells=items.map((v,j)=>v?-1:j).filter(j=>j>=0);if(cells.length)items[cells[floor(random()*cells.length)]]=random()<.85?2:4}
 function slide(key){
  const old=items.join(',');
  for(let j=0;j<4;j++){
   const idx=[0,1,2,3].map(i=>key==='Left'?4*j+i:key==='Right'?4*j+3-i:key==='Up'?j+4*i:j+12-4*i);
   const a=idx.map(i=>items[i]).filter(Boolean);
   for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1]){a[i]*=2;score+=a[i];a.splice(i+1,1)}
   idx.forEach((k,i)=>items[k]=a[i]||0)
  }
  if(items.join(',')!==old)spawn();
  if(items.every((v,i)=>v&&(i%4===3||v!==items[i+1])&&v!==items[i+4]))end()
 }
 function dragon(dt){
  const pace=138+Math.min(180,t*5);
  sky('#302669','#ff9659',312);dot(241,125,42,'#ffdc86');
  for(let i=0;i<8;i++){let u=(i*104+830-t*20%832)%832-100;poly('#6c4680',u-120,305,u,157+i%3*38,u+120,305)}
  city(312,t*35);rect(0,312,320,68,'#201938');rect(0,312,320,5,'#efb584');
  for(let j=0;j<12;j++)rect((j*32+380-t*138%384)%384-18,328+j%3*11,14,3,'#6f4f87');
  vy+=775*dt;y+=vy*dt;if(y>=312){vy=0;action=0;y=312}
  if(tick>1.5){tick=0;items.push({x:350,h:24+random()*21})}
  for(const o of items){
   o.x-=dt*pace;rect(o.x,312-o.h,22,o.h,'#e06051',4);poly('#ffe097',o.x+2,312-o.h,o.x+11,295-o.h,o.x+20,312-o.h);
   if(y>301-o.h&&o.x<x+12&&o.x>x-33)end()
  }
  items=items.filter(o=>o.x>-28);score=floor(10*t);
  const mint='#54ffbd';rect(x-14,y-24,27,18,mint);rect(x+1,y-39,22,19,mint);rect(x+11,y-28,18,8,mint);rect(x+5,y-45,6,7,'#ffc971');rect(x+14,y-36,5,5,'#142848');
  for(let i=0;i<4;i++)rect(x-19-i*5,y-18-i*3,6,8,mint);
  for(let i=0;i<2;i++)rect(x-11+15*i,y-8,7,5+3*sin(t*19+i*PI),mint);
  poly('#3bbaa4',x-13,y-10,x-20,y-37+sin(t*12)*6,x+3,y-18)
 }
 function kart(dt,axis){
  const speed=action>0?26:abs(x)>.87?7:16;
  phase+=dt*speed;action=Math.max(0,action-dt);
  const bend=u=>sin(u*.033+stage*1.2)*.67+sin(u*.063)*.29;
  x=clamp(x+(axis*1.68-bend(phase)*speed*.044)*dt,-1.36,1.36);
  const project=d=>{const f=1/(1+d*.115);return [160+126*(bend(phase+d)-bend(phase))*(1-f)-x*91*f,127+239*f,f]};
  sky('#151455',accents[stage],190);dot(226,76,35,'#ffdb7a');city(147,phase*1.1);
  for(let i=105;i>=0;i--){
   const [u,v,s]=project(i),[a,b,f]=project(i+1),n=floor((phase+i)/2);
   rect(0,b,320,v-b+1,n%2?'#244964':'#263f58');
   for(const [width,col] of [[169,n%2?'#ff535a':'white'],[153,'#343955']])poly(col,u-s*width,v+1,u+s*width,v+1,a+f*width,b-1,a-f*width,b-1);
   for(const side of [-1,1]){
    if(n%2)rect(u+side*51*s,v-2,3*s,v-b+1,'#e8e8ff');
    if((i+floor(phase))%7===0){rect(u+side*183*s,v-67*s,4*s,67*s,'#d0deff');dot(u+side*183*s,v-67*s,8*s,accents[stage])}
   }
  }
  function car(u,v,s,col){
   for(const side of [-1,1])rect(u+s*(side*23-6),v-s*20,13*s,20*s,'#101322',4*s);
   rect(u-24*s,v-22*s,48*s,18*s,col,6*s);rect(u-18*s,v-29*s,36*s,10*s,'#192143',4*s);
   dot(u,v-34*s,11*s,col);rect(u-9*s,v-37*s,18*s,5*s,'#151931',2*s);
   rect(u-29*s,v-20*s,s*58,4*s,'#f6dfbe');for(const r of [-1,1])dot(u+14*s*r,v-11*s,3*s,'#ff4232')
  }
  const d=24-(phase%24),[u,v,s]=project(d),lane=.54*sin(floor(phase/24)*17);
  if(d>1){dot(u+lane*130*s,v-10*s,10*s,'#ffd760');dot(u+lane*130*s,v-10*s,6*s,'#ac6632')}
  if(d<1&&abs(x-lane)<.27&&seq.at(-1)!==floor(phase/24)){seq.push(floor(phase/24));life=Math.min(5,life+1)}
  items.forEach((o,j)=>{
   o.d+=dt*(14+j*1.15);const d=o.d-phase;
   if(d>0&&d<100){const [X,Y,f]=project(d);car(X+o.x*125*f,Y,.94*f,['#ffc243','#7ce0e7','#dd79fa'][j])}
  });
  car(160+38*x,341,1.1,'#ff6848');
  if(action>0){for(const j of [-1,1])poly('#5afaff',152+15*j,335,168+15*j,335,160+15*j,369)}
  score=floor(phase)+seq.length*70;
  text((items.filter(o=>o.d>phase).length+1)+'/4　 ·　'+Math.min(100,floor(phase/4))+'%　 ·　⚡ '+life,160,60);
  if(phase>=400)end()
 }
 function targets(dt,axis){
  sky('#101537','#402053');city(354);
  for(let i=0;i<9;i++)rect(0,60+i*34,320,1,'#a87ee326');
  if(tick>(id===2?1.15:.74)-Math.min(.41,t*.012)){tick=0;items.push({x:25+random()*270,y:38,v:random()>.5?1:-1})}
  for(const o of items){
   o.y+=dt*(id===2?35+t*1.2:50+t*1.6);o.x+=dt*(o.v||1)*29*sin(o.y/29);
   if(o.y>332){life--;o.dead=true}
   dot(o.x,o.y,19,'#ff5a7e35');rect(o.x-21,o.y-6,42,12,'#cf4079',4);rect(o.x-13,o.y-12,26,24,'#f18874',7);
   rect(o.x-10,o.y-6,20,10,'#1b1943',4);dot(o.x,o.y,3,'#eeff8c')
  }
  if(id===2){
   seq=seq.filter(([a,b,r])=>t-r<.3);for(const [a,b] of seq){poly('#72edff',148,380,172,380,a,b);dot(a,b,15,'#fff')};
   poly('#445280',117,380,141,319,179,319,203,380);rect(153,323,14,51,'#4df7fd')
  }else{
   x=clamp(x+axis*244*dt,18,302);if(t-action>.19){action=t;seq.push([x,324])}
   for(const b of seq){b[1]-=dt*430;rect(b[0]-2,b[1],4,15,'#70faff');for(const o of items)if(!o.dead&&hypot(o.x-b[0],o.y-b[1])<20){score+=25;o.dead=true;b[1]=-100}}
   seq=seq.filter(b=>b[1]>0);poly('#7af9e7',x-22,358,x,307,x+22,358,x,347);dot(x,336,6,'#333c7d')
  }
  items=items.filter(o=>!o.dead);if(life<=0)end()
 }
 function rally(dt,axis){
  sky('#142743','#264763');rect(22,40,276,316,'#047c88');rect(29,46,262,304,'#173a66');
  rect(158,48,3,302,'white');rect(21,194,278,6,'#f5f3df');
  x=clamp(x+axis*254*dt,51,269);y+=clamp(seq[0]-y,-dt*150,dt*150);
  seq[0]+=vx*dt;seq[1]+=vy*dt;
  if(seq[0]<35||seq[0]>285){seq[0]=clamp(seq[0],35,285);vx*=-1}
  if(seq[1]>=319&&seq[1]<335&&vy>0&&abs(seq[0]-x)<39){vy=-Math.min(362,vy+7);vx=(seq[0]-x)*5;score+=10}
  if(seq[1]<72&&vy<0&&abs(seq[0]-y)<37)vy*=-1;
  if(seq[1]>357||seq[1]<45){if(seq[1]>357)life--;else score+=50;seq=[160,175];vy=186;vx=random()*156-78}
  rect(x-34,332,68,11,'#ff8058',5);rect(y-32,56,64,11,'#84ffd7',5);dot(seq[0]+2,seq[1]+6,7,'#0b284f');dot(seq[0],seq[1],7,'#ffeb99');if(life<=0)end()
 }
 function snake(){
  if(tick>Math.max(.084,.215-score*.0005)){
   tick=action=0;const a=items[0][0]+vx,b=items[0][1]+vy;
   if(a<0||b<0||a>=16||b>=16||items.some(([x,y])=>x===a&&y===b))return end();
   items.unshift([a,b]);
   if(a===seq[0]&&b===seq[1]){
    score+=10;if(items.length===256)return end();
    do{seq=[floor(random()*16),floor(random()*16)]}while(items.some(([x,y])=>x===seq[0]&&y===seq[1]))
   }else items.pop()
  }
  for(let i=0;i<256;i++)rect(8+19*(i%16),52+19*floor(i/16),18,18,'#1b2841',4);
  items.forEach(([x,y],i)=>rect(8+19*x,52+19*y,18,18,i?'#38cba1':'#afffd1',6));dot(17+seq[0]*19,61+seq[1]*19,8,'#ffcc65')
 }
 function hoop(dt){
  sky('#362362','#f27565');city(359);
  const aim=160+113*sin(t*2.3);
  rect(224,77,82,63,'#fff9d4');rect(229,82,72,53,'#733d59');poly('#e8eeee99',234,114,291,114,280,157,249,157);rect(231,110,65,6,'#ff6820');
  dot(aim,112,6,'#91f1e3');if(action){x+=vx*dt;y+=vy*dt;vy+=500*dt;
   if(y>=112&&vy>0&&y<125&&abs(x-263)<22&&action===1){action=2;score+=3}
   if(y>330){life--;action=0;x=160;y=302;if(!life)end()}}
  dot(x,y,17,'#612955');dot(x,y,15,'#ff994c');rect(x-15,y-1,30,2,'#722f3a');rect(x-1,y-15,2,30,'#722f3a')
 }
 function draw(dt){
  t+=dt;tick+=dt;const axis=Number(pressed.has('Right'))-Number(pressed.has('Left'));
  rect(0,0,320,380,'#091423');
  if(id===0)dragon(dt);if(id===1)kart(dt,axis);if(id===2||id===5)targets(dt,axis);
  if(id===3)rally(dt,axis);if(id===4)snake();if(id===7)hoop(dt);
  if(id===6)items.forEach((v,i)=>{const a=10+i%4*76,b=48+floor(i/4)*76;rect(a,b,71,71,v?accents[Math.log2(v)%8]:'#202e47',10);if(v)text(v,a+35,b+43,22,'#15213c')});
  rect(8,7,304,30,'#10172cef',10);text('SCORE   '+score,77,27,13,'#abffec');text([0,6].includes(id)?'BEST   '+best:id===1?tracks[stage]:'LEFT   '+Math.max(life,0),236,27,12);
  if(ended){rect(33,151,254,83,'#0a122bea',15);text('Round over',160,185,21);text('Score '+score+'    ·    Best '+best,160,210)}
 }
 function loop(now){const dt=last?Math.min(.04,(now-last)/1000):0;last=now;if(active)draw(dt);raf=requestAnimationFrame(loop)}
 reset();raf=requestAnimationFrame(loop);return ()=>cancelAnimationFrame(raf)
}
return {names,start}
})();
