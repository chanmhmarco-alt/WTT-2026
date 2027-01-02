// Free City equipment. Progress uses namespaced ownership flags in the existing city ledger.
window.Vanguard = (function(T){
'use strict';
const url=new URL('vanguard.glb?v=1',document.currentScript.src).href;
const catalog=[
 ['Unarmed',0,'BOXING',0,1.95,22],['VK-01 Onyx',2500,'BLADE',0,2.4,38],
 ['VP-9 Carbon',8000,'SIDEARM',12,20,24],['VP-9 Sovereign',25000,'SIDEARM',12,21,26],
 ['VR-6 Heritage',18000,'REVOLVER',6,23,40],['VS-12 Titan',32000,'SCATTER',6,13,60],
 ['VS-12 Compact',28000,'SCATTER',5,11,54],['VA-47 Classic',55000,'RIFLE',24,30,32],
 ['VA-47 Eclipse',85000,'RIFLE',28,32,33],['VX-9 Phantom',45000,'COMPACT',22,19,24],
 ['VL-90 Horizon',120000,'PRECISION',5,45,80],['VE-1 Pulse',15000,'STUN',6,12,22],
 ['VT-01 Trainer',3000,'SPORT',12,20,16],['Vanguard Shield',12000,'ARMOUR',0,0,0]
];
let item=0,pick=1,library,held,display,preview,view,cam,frame,health=100,shield=0,score=0;
const ammo=catalog.map(c=>c[3]),pad=document.createElement('div'),sheet=document.createElement('dialog');
let guard=false,attack=0,reload=0,lift=0,vy=0,lastHit=0,clock=0,bot,round=false,energy=100;
let sidestep=0,rest=0,landing=0,stagger=0,hand=1,chainUntil=0,blockAt=-1;
const ctl={};
function owned(n){return !n||state.city.valley?.includes('vg:'+n)}
function available(){return state.openWorld.active&&!openWorld.maybach.state.isDriving&&!asphaltRace?.state.active}
function init(){
 if(sheet.isConnected)return;
 document.body.append(sheet);
 document.getElementById('openworld-hud').append(pad);
 sheet.id='vgshop';sheet.style.cssText='margin:auto;max-height:92dvh;overflow:auto;padding:0;width:min(94vw,700px);background:#111820;color:#f6efe0;border:1px solid #bb986b;border-radius:18px;box-shadow:0 24px 180px #000b;font:14px system-ui';
 sheet.innerHTML=`<style>
 #vgshop::backdrop{background:#050a12bd} #vgshop button,#vgpad button{touch-action:none;cursor:pointer;background:#192635;border:1px solid #506378;color:#fff;padding:10px;border-radius:9px;font-weight:650}
 #vgshop button:focus-visible{outline:2px solid #fdc36b}#vgshop button:disabled{opacity:.45}
 #vgshop .line{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:12px 16px}
 #vgshop #vp{height:clamp(118px,29vh,288px);position:relative;background:radial-gradient(ellipse at 50% 58%,#425669,#16212d 70%);display:grid;place-items:center;touch-action:none;cursor:grab}
 #vgshop canvas{width:100%;height:100%;position:absolute;inset:0}
 #vgshop select{background:#293545;color:white;padding:10px;max-width:100%;border-radius:7px}
 #vgpad{position:fixed;bottom:20%;right:1.2%;pointer-events:auto;text-align:right;font:bold 11px system-ui;color:white}
 #vgpad output{display:block;max-width:270px;background:#0a1626df;padding:6px 9px;border-radius:7px;margin-bottom:4px}
 #vgpad button{margin:2px;background:#101c29de}
 @media(max-height:560px){#vgpad{bottom:4%}#vgpad button{padding:6px}#vgshop .line{padding:6px 10px}}
 </style>
 <div class="line"><b style="letter-spacing:3px;color:#efca91">VANGUARD</b><span style="flex:1">自由城 / 09</span><span id="vcash"></span><button id="vclose">✕</button></div>
 <div id="vp">3D · Loading…</div>
 <div class="line"><select aria-label="Equipment" id="vlist"></select><span id="vtype"></span><button id="vbuy" style="margin-left:auto;background:#edbc77;color:#172130"></button></div>
 <div class="line" style="padding-top:0;color:#c2d4dd"><span id="vinfo"></span></div>
 <div class="line" style="background:#0a1119"><button id="vshopgo">09 · 前往商店 / Visit store</button><button id="vspar"></button><button id="vpeace"></button></div>
 <div class="line" style="font-size:12px;color:#bac7d4">Drag to rotate · Scroll to zoom · J strike · K guard · X evade · R reload · Space jump · Tab gear<br>拖曳旋轉　攻擊 / 防守 / 換彈 / 跳躍　模擬對手限定</div>`;
 for(const x of sheet.querySelectorAll('[id]'))ctl[x.id]=x;
 pad.id='vgpad';
 pad.innerHTML='<output></output><button data-act="hit">J 攻擊</button><button data-act="guard">K 防守</button><button data-act="evade">X 閃避</button><br><button data-act="reload">R 換彈</button><button data-act="jump">↑ 跳躍</button><button data-act="menu">裝備</button>';
 pad.hidden=true;
 for(const el of pad.querySelectorAll('button')){
  el.onpointerdown=e=>{e.preventDefault();e.stopPropagation();el.setPointerCapture(e.pointerId);action(el.dataset.act)};
  el.onlostpointercapture=()=>{if(el.dataset.act==='guard')guard=false};
 }
 catalog.forEach(([name],i)=>ctl.vlist.add(new Option(String(i).padStart(2,'0')+'  '+name,i)));
 ctl.vlist.onchange=()=>{pick=+ctl.vlist.value;refresh()};
 ctl.vclose.onclick=()=>sheet.close();
 sheet.onclose=()=>{cancelAnimationFrame(frame);state.openWorld.modalOpen=false;guard=false};
 ctl.vshopgo.onclick=()=>{
  sheet.close();stop();AIValley.ground();const d=AIValley.zones[6],o=d.lots.find(p=>p.id==='Vanguard Armory');
  const ow=state.openWorld;ow.walkX=d.x+o.x;ow.walkZ=d.z+o.z+o.l/2+6;ow.walkY=AIValley.floor(ow.walkX,ow.walkZ);
  ow.camYaw=ow.walkYaw=Math.PI;ow.camPitch=-.06;ow.camDist=5;
  snapExploreRigTo(ow.walkX,ow.walkY,ow.walkZ,ow.walkYaw);
 };
 ctl.vpeace.onclick=()=>{reset();sheet.close()};
 ctl.vspar.onclick=()=>{sheet.close();if(round)stop();else start()};
 ctl.vbuy.onclick=()=>{
  const [name,cost]=catalog[pick];
  if(!owned(pick)){
   if(state.city.cash<cost||!confirm(name+'  ·  '+formatCash(cost)+'  買入 / Buy?'))return;
   if(!owned(pick)&&state.city.cash>=cost){
    state.city.cash-=cost;(state.city.valley ||= []).push('vg:'+pick);saveProgress();updateCityCashUI();
   }else return;
  }
  if(pick===13)shield=60;
  else {item=pick;reload=attack=0;equip()}
  sheet.close();
 };
 ctl.vp.onwheel=e=>{if(cam){e.preventDefault();cam.position.z=T.MathUtils.clamp(cam.position.z+e.deltaY*.002,1.5,5)}};
 ctl.vp.onpointerdown=e=>{ctl.vp.setPointerCapture(e.pointerId)};
 ctl.vp.onpointermove=e=>{if(display&&ctl.vp.hasPointerCapture(e.pointerId)){
  display.rotation.y+=e.movementX*.016;display.rotation.x+=e.movementY*.012;
 }};
 window.addEventListener('blur',()=>guard=false);
}
function load(){
 if(library)return library;
 return library=new Promise((ok,fail)=>new T.GLTFLoader().load(url,r=>ok(r.scene),undefined,e=>{library=null;fail(e)}));
}
function model(lib,n){
 const obj=lib.getObjectByName('VG'+String(n).padStart(2,'0')).clone();
 return obj;
}
function equip(){
 if(held)scene.remove(held);held=null;
 const n=item;if(n)load().then(lib=>{if(item!==n||held)return;held=model(lib,n);held.visible=false;scene.add(held)}).catch(()=>{item=0;showBanner('Equipment offline','Retry in Gear')});
}
function refresh(){
 const n=pick,[name,cost,type,cap,range,power]=catalog[n];
 ctl.vlist.value=n;ctl.vcash.textContent=formatCash(state.city.cash);
 ctl.vbuy.disabled=!owned(n)&&state.city.cash<cost;
 ctl.vbuy.textContent=owned(n)?'裝備 / Equip':'Buy · '+formatCash(cost);
 ctl.vtype.textContent=type;
 ctl.vinfo.textContent=n===13?'60 armour · resets each sparring round':`Impact ${power}   •   Range ${range}   •   ${cap?cap+' charges':'Melee'}   /   ${owned(n)?'Owned':ctl.vbuy.disabled?'Insufficient funds':'Available'}`;
 ctl.vspar.textContent=round?'停止 / End spar':'機器人對練 / Spar';
 ctl.vpeace.textContent='和平模式 / Holster';
 if(display)view.remove(display);display=null;
 if(!n){ctl.vp.textContent='UNARMED · 徒手';return}
 ctl.vp.textContent='Loading…';
 load().then(lib=>{
  if(n!==pick||!sheet.open)return;
  if(!preview){
   preview=new T.WebGLRenderer({alpha:true,antialias:true});preview.outputEncoding=T.sRGBEncoding;
   view=new T.Scene();cam=new T.PerspectiveCamera(29,2,.01,15);cam.position.z=3;
   view.add(new T.HemisphereLight(0xf5fcff,0xc7aa88,1.1));
   for(const [x,y,z,c] of [[-2,4,2,0xffdfb8],[3,1,-3,0x8bcaff],[0,0,4,0xffffff]]){
    const l=new T.DirectionalLight(c,1.55);l.position.set(x,y,z);view.add(l);
   }
  }
  ctl.vp.replaceChildren(preview.domElement);
  const a=ctl.vp.clientWidth/ctl.vp.clientHeight;
  cam.position.z=3;cam.aspect=a;cam.updateProjectionMatrix();preview.setSize(1000,Math.round(1000/a),false);
  const obj=model(lib,n),box=new T.Box3().setFromObject(obj),size=box.getSize(new T.Vector3());
  obj.position.sub(box.getCenter(new T.Vector3()));display=new T.Group();display.add(obj);
  display.scale.setScalar(1.13/Math.max(size.x/a,size.y,size.z));display.rotation.set(.23,-.24,.09);
  view.add(display);
  cancelAnimationFrame(frame);
  function draw(){
   if(!sheet.open||!display)return;
   const pose=[display.rotation.x,display.rotation.y,cam.position.z].join('/');
   if(display.userData.pose!==pose){preview.render(view,cam);display.userData.pose=pose}
   frame=requestAnimationFrame(draw);
  }draw();
 }).catch(()=>{ctl.vp.textContent='Preview unavailable · retry';ctl.vbuy.disabled=true});
}
function menu(){
 if(!available()||state.openWorld.modalOpen||skyline||valleyView)return;
 init();guard=false;state.openWorld.modalOpen=true;sheet.showModal();refresh()
}
function stop(){round=false;guard=false;if(bot)bot.visible=false}
function reset(){if(sheet.open)sheet.close();stop();item=0;attack=reload=lift=vy=shield=sidestep=rest=landing=stagger=chainUntil=0;hand=1;health=energy=100;equip();if(pad.isConnected)pad.hidden=true}
function start(){
 if(AIValley.above)return showBanner('請先返回大堂','Return to ground level');
 if(!bot){
  bot=new T.Group();scene.add(bot);
  const box=new T.BoxGeometry(1,1,1);
  const ivory=0xe6dcc5,gunmetal=0x132031;
  const hood=new T.Mesh(new T.SphereGeometry(.37,24,14),new T.MeshStandardMaterial({color:ivory,metalness:.34,roughness:.27}));
  hood.scale.set(1.1,.81,1.07);hood.position.y=.21;bot.add(hood);
  const optic=new T.Mesh(new T.TorusGeometry(.11,.016,8,32),new T.MeshBasicMaterial({color:0x54e5ff}));
  optic.position.set(0,.16,.43);bot.add(optic);bot.userData.eye=optic;
  const halo=new T.Mesh(new T.RingGeometry(.48,.52,48),new T.MeshBasicMaterial({color:0xff9b49,side:T.DoubleSide}));
  halo.rotation.x=-Math.PI/2;bot.add(halo);bot.userData.halo=halo;
  for(const s of [-1,1]){
   const turbine=new T.Mesh(new T.CylinderGeometry(.19,.145,.29,20),new T.MeshStandardMaterial({color:gunmetal}));
   turbine.position.set(s*.54,-.13,0);bot.add(turbine);
   const jet=new T.Mesh(new T.CylinderGeometry(.14,.10,.06,20),optic.material);
   jet.position.set(s*.54,-.29,0);bot.add(jet);
   for(let j=0;j<6;j++)part(s*.549,.025+j*.036,.21,.18,.012,.02,gunmetal);
   part(s*.215,.16,.348,.075,.18,.076,gunmetal);
   part(s*.233,-.174,.32,.175,.056,.041,ivory);
  }
  function part(x,y,z,w,h,d,color){
   const m=new T.Mesh(box,new T.MeshStandardMaterial({color,roughness:.33}));m.position.set(x,y,z);m.scale.set(w,h,d);bot.add(m)
  }
  part(0,0,0,.76,.54,.58,0x273449);part(0,.11,0,.84,.21,.68,0xff643a);
  part(0,.16,.38,.35,.27,.09,0x061224);
  for(const s of [-1,1]){part(s*.55,.154,0,.26,.34,.41,0xe9bc73);part(.23*s,-.39,0,.19,.12,.35,0x111a33)}
 }
 round=true;score=0;stagger=0;health=100;shield=owned(13)?60:0;lastHit=clock+1.9;bot.visible=true;spawn();
}
function spawn(){
 const o=state.openWorld;bot.position.set(o.walkX,0,o.walkZ);bot.userData.hp=100;
 for(let j=1;j<=18;j++){
  const x=bot.position.x+.32*Math.sin(o.camYaw),z=bot.position.z+.32*Math.cos(o.camYaw);
  const pos=openWorld.resolveWorldCollision(x,z,.48);if(pos.hit||Math.hypot(pos.x-x,pos.z-z)>.03)break;
  bot.position.set(x,o.walkY+1.45,z);
 }
 if(Math.hypot(bot.position.x-o.walkX,bot.position.z-o.walkZ)<1){stop();showBanner('空間不足','Face an open space')}
}
function action(key){
 if(!available()||state.openWorld.modalOpen||skyline||valleyView)return;
 if(key==='menu')return menu();
 if(key==='evade'&&!rest&&!lift&&!reload&&energy>=18){
  energy-=18;sidestep=.32;rest=.83;guard=false;attack=0;return
 }
 if(sidestep)return;
 if(key==='jump'&&lift===0&&energy>=12){vy=4.9;energy-=12}
 if(key==='guard'&&!guard){blockAt=clock;guard=true}
 const [, , ,cap,range,power]=catalog[item];
 if(key==='reload'&&cap&&ammo[item]<cap&&!reload)reload=1.05;
 if(key!=='hit'||attack||reload||energy<4)return;
 if(cap&&!ammo[item]){reload=1.05;return}
 if(cap)ammo[item]--;
 hand=item===0&&clock<chainUntil?-hand:1;chainUntil=clock+.87;
 attack=.36;energy-=4;guard=false;
 if(!round)return;
 const o=state.openWorld,dx=bot.position.x-o.walkX,dz=bot.position.z-o.walkZ,D=Math.hypot(dx,dz);
 if(D>range||dx*Math.sin(o.camYaw)+dz*Math.cos(o.camYaw)<D*(cap?.93:.42))return;
 for(let j=.4;j<D;j+=.4){
  if(openWorld.resolveWorldCollision(o.walkX+dx*j/D,o.walkZ+dz*j/D,.2).hit)return;
 }
 bot.userData.hp-=power;
 bot.userData.flash=.18;
 if(item===11)lastHit=clock+3;
 if(bot.userData.hp<=0){score++;showBanner('SPAR  +1','Score '+score,.8);spawn();lastHit=clock+2}
}
function update(dt,paused){
 init();const ow=state.openWorld;
 if(!available()){stop();if(held)held.visible=false;pad.hidden=true;lift=vy=sidestep=stagger=rest=0;return}
 pad.hidden=paused||!(round||item||shield||state.isTouch||sidestep||guard||attack);
 if(paused){guard=false;return}
 clock+=dt;attack=Math.max(0,attack-dt);energy=Math.min(100,energy+dt*8);
 if(reload){reload=Math.max(0,reload-dt);if(!reload)ammo[item]=catalog[item][3]}
 sidestep=Math.max(0,sidestep-dt);rest=Math.max(0,rest-dt);
 landing=Math.max(0,landing-dt);stagger=Math.max(0,stagger-dt);
 const prev=lift;
 vy-=12*dt;lift=Math.max(0,lift+vy*dt);
 if(!lift){vy=0;if(prev)landing=.22}
 if(round){
  const p=bot.position,dx=ow.walkX-p.x,dz=ow.walkZ-p.z,D=Math.hypot(dx,dz);
  if(D>28||AIValley.above){stop();return}
  if(D>1.34){
   const next=openWorld.resolveWorldCollision(p.x+dx/D*dt*2.4,p.z+dz/D*dt*2.4,.48);
   p.x=next.x;p.z=next.z;
  }
  p.y=openWorld.surfaceHeight(p.x,p.z)+1.38+.12*Math.sin(clock*4);
  bot.rotation.y=Math.atan2(dx,dz);
  const a=bot.userData;
  a.flash=Math.max(0,(a.flash||0)-dt);
  a.halo.position.y=openWorld.surfaceHeight(p.x,p.z)+.023-p.y;
  a.eye.material.color.setHex(a.flash?0xffffff:D<2&&clock>lastHit-.55?0xff4526:0x54e5ff);
  a.eye.scale.setScalar(1+a.flash*2);
  if(D<2&&clock>lastHit&&!openWorld.resolveWorldCollision((p.x+ow.walkX)*.5,(p.z+ow.walkZ)*.5,.2).hit){
   lastHit=clock+1.45;
   const parry=guard&&clock-blockAt<.24;
   if(parry||sidestep){
    lastHit+=.68;a.flash=.25;
    showBanner(parry?'Perfect guard':'Evade','+ Energy',.66);
    energy=Math.min(100,energy+7);
   }else{
   stagger=guard?.09:.27;
   let harm=guard?2:13,absorb=Math.min(harm,shield);shield-=absorb;health=Math.max(0,health-harm+absorb);
   if(!health){stop();health=100;showBanner('休息 / Recovery','Spar complete · '+score)}
   }
  }
 }
 if(!pad.hidden){
  const msg='HP '+health+'   ◈ '+shield+'   ⚡ '+Math.floor(energy)+'   •   '+catalog[item][0]+(item>1?' '+(reload?'…':ammo[item]):'')+(round?'   /   BOT '+bot.userData.hp+'   ×'+score:'');
  if(pad.firstChild.textContent!==msg)pad.firstChild.textContent=msg;
 }
}
function pose(rig,hand){
 if(!held||rig!==playerRig)return;
 held.visible=available()&&rig.exploreMode;
 if(held.visible){
  held.position.copy(hand);
  held.rotation.set(0,rig.exploreYaw-Math.PI/2,reload?-1.3:attack*.38,'YXZ');
 }
}
function restore(amount,label){
 health=Math.min(100,health+amount);energy=Math.min(100,energy+amount);
 showBanner(label,'HP '+health+'   •   Energy '+Math.round(energy),2)
}
return {restore,menu,action,update,pose,reset,load,get hand(){return hand},get evade(){return Math.sin(sidestep/.32*Math.PI)},get recoil(){return Math.sin(stagger/.27*Math.PI)},get land(){return Math.sin(landing/.22*Math.PI)},get item(){return item},get attack(){return Math.sin(attack/.36*Math.PI)},get guard(){return guard},release(){guard=false},get lift(){return lift},get reload(){return reload},get score(){return score}};
})(window.THREE);
