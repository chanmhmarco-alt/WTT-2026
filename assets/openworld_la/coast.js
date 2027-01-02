// Free City coastal districts. Coordinates are local metres, positive Z towards arrivals.
window.Coast = (function(T){
'use strict';
const base=new URL('coast/',document.currentScript.src),rgb=[0x2786ff,0xff342b,0xffcb18,0x22db78];
const {sin,cos,PI,abs,hypot}=Math,tau=PI*2,S=[-1,1],warm=0xffd696,ivory=0xfff5e3,brass=0xb5844e,ink=0x1a2639;
const low=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const estateFeature=Array(10).fill(true);
const featureNames=['Fountains','Cascade','Lanterns','Library','Salon','Pool lights','Screening room','Waterfall','Observatory','Court lighting'];
const houseLights=Array(10).fill(true);
function table(b,x,z,c){
 b(x,.86,z,3.15,.11,1.78,c);b(x,1.02,z,.028,.22,1.92,0xf4fbff,'glass');
 b(x,1.14,z,.032,.043,1.92,ivory);
 for(const s of S){
  b(x,.924,z+s*.87,3.15,.018,.034,ivory);
  b(x+1.55*s,.924,z,.04,.019,1.76,ivory);
  for(const a of S)b(x+s*1.32,.45,z+a*.67,.08,.78,.08,ink,'metal');
 }
 b(x,.924,z,3.15,.01,.02,ivory)
}
const pending=[],cache=new Map(),paint=new Map();
let depot;
function assets(...args){depot=args;while(pending.length)pending.pop()()}
function plant(group,points,foliage){
 if(!depot){pending.push(()=>plant(group,points,foliage));return}
 const [map,instance,tree,flower]=depot;
 for(const id of new Set(points.map(p=>p[0]))){
  const source=map['la_'+id+'.glb'];if(!source)continue;
  const box=new T.Box3().setFromObject(source.scene),centre=box.getCenter(new T.Vector3());centre.y=box.min.y;
  const matrices=points.filter(p=>p[0]===id).map(([,x,y,z,h])=>{
   const obj=new T.Object3D(),k=h/(box.max.y-box.min.y);
   obj.rotation.y=x*3.1+z;obj.scale.setScalar(k);
   obj.position.set(x,y,z).sub(centre.clone().multiplyScalar(k).applyQuaternion(obj.quaternion));obj.updateMatrix();return obj.matrix;
  });
  const plants=instance(source.scene,matrices,id.startsWith('tree')?tree:flower);
  plants.name='Coast '+id;
  plants.traverse(o=>{const m=o.material;if(m?.map&&m.emissive){m.emissiveMap=m.map;m.emissive.setHex(0x544437)}});
  group.add(plants);
  const spheres=matrices.map(m=>{
   const s=box.getBoundingSphere(new T.Sphere()).applyMatrix4(m);s.center.add(group.parent.position);return s
  });
  const parts=plants.children.map(mesh=>({mesh,saved:matrices.map((_,i)=>{let m=new T.Matrix4();mesh.getMatrixAt(i,m);return m})}));
  foliage.push({plants,parts,spheres,small:id.includes('bush'),active:[]});
 }
}
// Small reflection model for the r128 renderer. The window grid follows world metres.
function finish(name,U){
 if(paint.has(name))return paint.get(name);
 const glass=name==='Glass',light=name==='Light',metal=name==='Metal',office=name==='Office';
 const opts={side:T.DoubleSide,vertexColors:true};
 if(name==='Spectrum'){
  const prism=new T.MeshBasicMaterial(opts);
  prism.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{mode:lightMode,clock:reduced?{value:0}:U.time});
   s.vertexShader='varying vec3 coord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoord=position;');
   s.fragmentShader='uniform float mode,clock;varying vec3 coord;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float phase=clock*.62+coord.y*.065+coord.x*.034;
    vec3 cycle=.5+.5*cos(phase+vec3(.3,2.,4.));
    if(mode>.5)diffuseColor.rgb=mode<1.5?vec3(.1+.3*cycle.r,.2+.79*cycle.g,.99):mode<2.5?vec3(1.,.09+.67*cycle.b,.04):mode<3.5?vec3(.016,.08+.63*cycle.g,1.):cycle;
    diffuseColor.rgb*=1.28+.38*sin(phase*2.);
    diffuseColor.rgb+=.38*pow(max(0.,sin(phase*2.6)),12.);
   `);
  };
  paint.set(name,prism);return prism
 }
 const mat=light?new T.MeshBasicMaterial({...opts,toneMapped:false}):new T.MeshStandardMaterial({...opts,
  roughness:metal?.29:.49,metalness:metal?.28:.06,transparent:glass,opacity:glass?.32:1,depthWrite:!glass});
 if(!light){
  mat.customProgramCacheKey=()=>'coast_'+name;
  mat.onBeforeCompile=s=>{
   s.uniforms.coastNight=U.night;
   s.vertexShader='varying vec3 site;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsite=position;');
   s.fragmentShader='varying vec3 site;uniform float coastNight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    vec3 eye=normalize(vViewPosition);
    vec3 r=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float rim=pow(1.-abs(dot(eye,normal)),3.);
    float band=floor((r.x+r.z)*28.);
    float cut=.04+.17*fract(sin(band*87.8)*125.3);
    vec3 env=mix(vec3(.11,.19,.21),mix(vec3(1.,.63,.39),vec3(.17,.43,.69),smoothstep(.03,.45,r.y)),smoothstep(cut,cut+.018,r.y));
    env*=1.-coastNight*.73;
    float floorGlow=.4+.6*smoothstep(0.,3.,site.y);
    totalEmissiveRadiance+=diffuseColor.rgb*floorGlow*${name==='Enamel'?'1.25':glass?'0.12':'(.20+.08*coastNight)'};
    ${glass||metal||office?'totalEmissiveRadiance+=env*(.31+rim*.63);':''}
    ${office?`vec2 cell=vec2((site.x+site.z)*.42,site.y*.28);
    vec2 uv=fract(cell);
    float on=step(.48,fract(sin(dot(floor(cell),vec2(41.1,23.7)))*3971.));
    float pane=step(.045,uv.x)*step(.12,uv.y);
    totalEmissiveRadiance+=pane*on*vec3(1.,.55,.24)*(.14+coastNight)*(.23+uv.y*.84);
    totalEmissiveRadiance*=.52+.48*pane;`:''}
   `);
  };
 }
 paint.set(name,mat);return mat;
}
function model(parent,name,U,after){
 if(!cache.has(name))cache.set(name,new Promise((resolve,reject)=>new T.GLTFLoader().load(new URL(name+'.glb?v=coast1',base).href,g=>{
  g.scene.traverse(o=>{if(o.isMesh)o.material=finish(o.material.name,U)});
  resolve(g.scene);
 },undefined,reject)));
 return cache.get(name).then(scene=>{const copy=scene.clone();parent.add(copy);after?.(copy);return copy});
}
function build(d,api){
 const {cluster,batch,U,panel,fitout,pavilion,tower,blocks,texture}=api;
 const root=cluster(d.x,d.z);root.position.y=AIValley.height(d.x);
 const i=d.i,b=batch(root),near=cluster(0,0,root),q=batch(near),trees=[],effects=[],lots=[],loads=[];
 const add=(g,n,fn)=>loads.push(model(g,n,U,fn));
 const shade=texture(64,64,c=>{let a=c.createRadialGradient(32,32,0,32,32,32);
 a.addColorStop(0,'rgba(24,16,20,.72)');a.addColorStop(.57,'rgba(25,15,15,.46)');a.addColorStop(1,'rgba(15,10,10,0)');c.fillStyle=a;c.fillRect(0,0,64,64)});
 const shadows=[];
 function shadow(x,z,w,l){shadows.push(new T.Matrix4().makeRotationX(-PI/2).scale(new T.Vector3(w,l,1)).setPosition(x,.139,z))}
 function garden(x,z,h,k=0){
  b(x,.29,z,h*.73,.49,h*.73,ivory,'solid','round');
  b(x,.52,z,h*.67,.11,h*.67,0x3d532f,'solid','round');shadow(x,z,h*1.5,h*1.1);
  trees.push([k%3?'tree_jacaranda':'tree_oak',x,.55,z,h]);
  if(!low||k%2)for(let n=0;n<3;n++)trees.push([k%2?'bush_azalea':'bush_purple_flower',x+h*.21*sin(n*2.1),.56,z+h*.21*cos(n*2.1),1.44]);
 }
 function lamp(x,z){
  q(x,2.3,z,.14,4.6,.14,ink,'metal','round');q(x,4.6,z,1.44,.12,1.44,warm,'light','round');
  q(x,4.74,z,1.62,.17,1.62,brass,'metal','round');
  q(x,.5,z,.32,.96,.32,ink,'metal','round');shadow(x,z,4,3)
 }
 function fountain(x,z,r,home=-1){
  shadow(x,z,r*3,r*3);
  b(x,.32,z,r*2,.62,r*2,0x837575,'solid','round');
  b(x,.65,z,r*2,.12,r*2,ivory,'metal','round');
  b(x,.73,z,r*1.89,.07,r*1.89,0x3798b7,'water','round');
  const spray=cluster(x,z,near),p=batch(spray);spray.position.y=.76;
  for(let n=0;n<30;n++){
   const a=n*tau/30,h=n%2?2.1:3.2+1.4*cos(a*5);
   p(r*.66*sin(a),h/2,r*.66*cos(a),.13,h,.13,0xb9eeff,'light','round');
   p(r*.66*sin(a),h,r*.66*cos(a),.26,.33,.26,ivory,'light','leaf');
   q(x+r*.68*sin(a),.8,z+r*.68*cos(a),.73,.1,.73,rgb[n%4],'light','round')
  }
  p.flush();effects.push(t=>spray.scale.y=home>=0&&!estateFeature[home]?0.01:reduced?1:1+.39*sin(2.2*t+x))
 }
 function lobby(o,g,k){
  const a=o.w/2,l=o.l/2,h=i===2?k?10:16:9;
  const f=batch(g);
  f(0,.105,0,o.w,.04,o.l,0xbeb3a0,'pave');
  f(0,h/2,-l,o.w,h,.34,ink);
  for(const s of S){
   f(s*a,h/2,0,.3,h,o.l,0x6ca1b5,'glass');
   f(s*(a+3)/2,h/2,l,a-3,h,.19,0x76abbc,'glass');
   for(let j=0;j<=12;j++){
    f(s*(3+(a-3)*j/12),h/2,l,.15,h,.26,0x726354,'metal');
    f(s*a,h/2,(j/6-1)*l,.14,h,.25,brass,'metal')
   }
   for(let y=3.8;y<h;y+=3.8)f(s*(a+3)/2,y,l,a-3,.13,.28,0x928075,'metal');
   f(s*a*.54,.63,0,a*.42,1,o.l*.32,0x744231);
   f(s*a*.54,1.18,0,a*.42+.2,.14,o.l*.32+.2,0xe3c3a1);
   const door=cluster(0,l,g),p=batch(door);
   p(0,2.32,0,2.96,4.56,.13,0x9cbfd4,'glass');
   for(const u of S)p(u*1.44,2.32,0,.092,4.56,.21,brass,'metal');
   p(0,4.51,0,3,.088,.15,warm,'light');p(-s,1.4,.18,.13,.86,.13,brass,'metal');p.flush();
   effects.push((t,x,z)=>door.position.x=s*(4.47-2.97*T.MathUtils.smoothstep(hypot(x-o.x,z-o.z-l),3,7)))
  }
  f(0,(h+4.6)/2,l,6,h-4.6,.24,0x93bfd5,'glass');
  f.flush();fitout(d,o,near);
  if(!k)pavilion(d,b,o,true,root,true);
 }
 // Outdoor paths are at the walking datum, clear of the perimeter roads.
 b(0,.052,0,480,.074,486,i===3?0x939181:0xb5afa9,'pave');
 if(i===2){
  for(const ob of blocks)if(ob.d===d&&ob.z<-150)tower(b,ob,false);
  for(const s of S){
   fountain(s*38,149,12);
   for(let j=0;j<6;j++){
    garden(s*(j%2?69:79),116+j*21,11+j%3*2,j);
    lamp(s*18,125+j*20);
    if(j>1)garden(s*35,133+j*18,8+j%3,j);
   }
   for(const z of [35,94,155,222])garden(s*239,z,10,z);
  }
  for(let j=0;j<4;j++)for(let k=0;k<65;k++){
   let x=t=>1.1*(j-1.5)+5*sin(t*PI/65)*sin(t*.066),a=x(k),u=x(k+1)-a;
   q(a+u/2,.109,106+k*2,.21,.022,Math.hypot(2,u)+.03,rgb[j],'light','box',0,Math.atan2(u,2))
  }
 }
 if(i===3){
  for(const s of S){
   // Planted setback and gate-facing lawns. The through street is drawn by Streets.
   for(let j=0;j<6;j++){
    const z=30+j*35;
    if(Math.abs(z-111)<15)continue;
    lamp(s*122,z);
    garden(s*107,z,11,j);
   }
   q(s*59,.122,174,84,.033,91,0x457254);
   for(let j=0;j<2;j++){
    const c=s*(21+j*76);
    q(c,.46,174,1.3,.71,87,0x29583d);
    for(let u=0;u<6;u++){
     q(c,1.04,137+u*14,1.92,1.43,1.93,0x377042,'solid','ball');
     q(c,1.59,137+u*14,.65,.58,.68,0xdcae75,'light','leaf');
    }
   }
   for(const f of [-1,1]){
    q(s*59,.36,174+f*45,80,.51,1.5,0xb6a683);
    q(s*59,.87,174+f*45,79,.63,1.15,0x35624d)
   }
   for(const r of [21,15.6,10,5])q(s*59,.175,174,r*2,.094,r*2,r===21||r===10?0x8aa456:0x53804c,'solid','round');
   for(let j=0;j<5;j++){
    garden(s*30,141+j*16,10+j%3,j);
    garden(s*89,141+j*16,10+j%2,j+1);
    lamp(s*11,141+j*16);
   }
   q(s*8,.129,174,.24,.026,107,0xffecae,'light');
   for(let j=0;j<26;j++)q(s*4,.128,125+j*4,7.89,.017,3.92,j%2?0xc0ac96:0xc6b6a2,'pave');
   for(let j=0;j<10;j++)garden(s*(12+j*21),-136,14+j%3,j)
  }
  b(0,.091,-177,389,.032,54,0x368195,'water')
 }
 const files=['hall','exhibition','research','rally','bay'];
 if(i===2){
  const orb=cluster(92,-32,root);
  add(orb,'spectrum');
  b(92,.113,-32,107,.049,105,0x138eae,'solid');
  for(let k=0;k<7;k++){
   const a=k*tau/7;
   b(92+30*cos(a),.15,-32+32*sin(a),11,.02,11,0x46b9b8,'water','round')
  }
  for(const s of S){
   b(92+54*s,.32,-32,.86,.66,106,ivory);
   b(92,.32,-32+53*s,109,.66,.86,ivory)
  }
  const cab=cluster(92,50.5,root),p=batch(cab);
  p(0,-.18,0,7,.36,7,ink);
  for(const s of S){
   p(s*3.53,2.2,0,.09,4.4,7,0x6493ac,'glass');
   p(s*3.52,1,0,.12,.08,7,warm,'light');
   p(s*3.52,4.4,0,.12,.12,7,warm,'light')
  }
  p(0,4.52,0,7.1,.22,7.1,0x9b9da9);p.flush();
  effects.push(()=>cab.position.y=lift);
  // Robot arms on the two lab demonstration benches.
  for(const s of S){
   const arm=cluster(-194+s*16,184,near),a=batch(arm);arm.position.y=1.3;
   a(0,2.5,0,.66,5,.8,ivory,'metal');
   a(0,5,0,1.32,1.32,1.32,ink,'metal','round');
   a(-s*2.6,5,0,5.6,.52,.66,ivory,'metal');
   a(-s*5.3,4.62,0,.83,.83,.83,rgb[1],'solid','ball');a.flush();
   effects.push(t=>arm.rotation.z=s*(.25+.38*sin(t*labSpeed*2.4+s)))
  }
  const orbit=cluster(-194,80,near),net=batch(orbit);orbit.position.y=17;
  for(let n=0;n<27;n++)net(8.36*sin(n),2.25*sin(n*3.2),8.36*cos(n),.28,.28,.28,warm,'light','leaf');
  net.flush();effects.push(()=>{if(globeSpin&&!reduced)orbit.rotation.y+=.012});
  for(const s of S)for(const z of [62,184]){
   let x=s*194;
   for(const a of S){
    garden(x+a*34,z+31,11.6+2*a,a);
    lamp(x+a*27,z+36);
    for(let j=0;j<4;j++)trees.push(['bush_azalea',x+a*(22+j*2),.14,z+38,1.39]);
    q(x+a*25,.29,z+38,9,.48,2.8,0xb5a389);
    shadow(x+a*25,z+38,16,7);
    for(let j=0;j<4;j++)q(x+a*(4+j*.5),.122,z+38,.145,.018,31,rgb[j],'light');
   }
  }
 }
 d.lots.forEach((o,k)=>{
  const g=cluster(o.x,o.z,root);
  lots.push([g,o]);lobby(o,g,k);shadow(o.x,o.z,o.w*1.85,o.l*1.88);
  if(i===2){
   // Cut away the upper facade while visiting the original observation terrace.
   const facade=k?g:cluster(0,0,g);
   if(!k)effects.push(()=>facade.visible=AIValley.terrace!==d);
   add(facade,files[k]);
   if(k===3)for(const side of S)for(const z of [-13,-8])table(q,o.x+side*6,o.z+z,0x2956a3)
  }
  if(i===3){
   const j=AIValley.homes.indexOf(o.id),house=cluster(0,0,g);
   if(!k)effects.push(()=>house.visible=AIValley.terrace!==d);
   house.scale.set(o.w/60,1,o.l/42);
   add(house,['swan','meridiana','luna','stag','pavone','tidal','rift','canopy','helios','prism'][j]);
   const F=o.z+o.l/2;
   for(const s of S){
    garden(o.x+s*(o.w/2+5),F+10,j===7?19:12,k);
    lamp(o.x+s*9,F+11);
    q(o.x+s*6,.118,F+14,.13,.029,27,j<5?warm:rgb[j%4],'light');
    for(let n=0;n<5;n++){
     const xx=o.x+s*(13+n*3.8);
     q(xx,.56,F+16,3.92,1.14,1.88,0x294636,'solid','leaf');
     if(!low&&n%2===0)trees.push(['bush_azalea',xx,.59,F+16,1.09])
    }
   }
   // Threshold, path lighting and individual courtyard installations.
   q(o.x,.11,F+12,10,.025,24,0xb4a799,'pave');
   const show=cluster(o.x,o.z,g.parent),p=batch(show);
   const hue=[warm,0x54d3ff,0xfdb457,0xe0954e,0x66ffd6,0x4adfff,0xff7328,0x7ee888,0xffce54,0xc76fff][j];
   for(const s of S){
    q(o.x+s*21,.12,F+9,24,.027,18,j===2?0x227978:0x335641,j===2?'water':'pave');
    for(let n=0;n<7;n++){
     q(o.x+s*(10+n*3.4),.39,F+17.4,3.4,.61,1.1,0x574938);
     q(o.x+s*(10+n*3.4),.78,F+17.4,3.4,.17,1.14,ivory);
     p(s*(10+n*3.4),.53,o.l/2+18,.86,.12,.14,hue,'light');
    }
    for(let n=0;n<5;n++){
     const x=s*(o.w*.27+(n-2)*2.15);
     p(x,1.79,0,1.6,.079,1.6,hue,'light','round');
     p(x,2,0,.26,.5,.26,brass,'metal');
     p(x,2.49,0,.77,.62,.77,j%2?brass:ivory,'metal',j%3===1?'leaf':'ball');
     p(x,2.88,0,.24,.21,.24,hue,'light','leaf')
    }
    for(let n=0;n<5;n++){
     const x=s*(o.w/2-1.4);
     p(x,4.4,(n-2)*6,.12,6,.1,hue,'light');
     q(x+o.x,4.4,o.z+(n-2)*6,.38,7,.41,brass,'metal');
    }
    if(j===7){
     trees.push(['tree_oak',o.x+s*16,AIValley.height(d.x)-10+21.9,o.z,21]);
     q(o.x+s*16,21.76,o.z,14,.45,14,0x424e27,'solid','round')
    }
   }
   p.flush();
   effects.push(()=>{show.visible=houseLights[j]});
   if(j===9)table(q,o.x,o.z-12,0x304fb8);
   const feat=cluster(0,0,g),fx=batch(feat);
   if(j===1||j===7){
    const water=cluster(0,0,feat),jets=batch(water);
    for(const s of S)for(let k=-6;k<=6;k++)for(let n=0;n<11;n++){
     const y=(11-n)*.39;
     if(j===1)jets(s*22+k*.34,y+.045,24+n*1.1,.091,.071,1.07,k%2?0x66def5:ivory,'light');
     else jets(s*24.1+k*.37,n*.73+.38,37,.12,.77,.31,k%2?0x339bbb:0x84c9ef,'glass');
    }
    jets.flush();
    effects.push(t=>water.position.y=reduced?0:sin(6*t)*.042)
   }
   if(j===3){
    for(const s of S)for(let n=0;n<5;n++){
     const x=s*(10+n*3.53);
     fx(x,3,-18.5,3.5,6,1,0x653e2f);
     for(let h=0;h<6;h++){
      fx(x,h+.4,-17.81,3.51,.1,.71,brass);
      for(let m=0;m<10;m++)fx(x+(m-4.5)*.32,h+.77,-17.71,.29,.48+.19*sin(n*h+m),.41,[0x973d26,0x284553,0x78493d,0x8f7843][(n+m+h)%4]);
     }
    }
   }
   if(j===6){
    fx(0,4.7,-31.5,20,8,.22,ink);
    const projector=cluster(0,-31.25,feat),film=batch(projector);
    projector.position.y=4.7;
    for(let n=0;n<70;n++){
     const a=n*2.4,r=3.3*Math.sqrt(n/70);
     film(sin(a)*r,cos(a)*r,0,.22,.22,.19,rgb[n%4],'light','leaf')
    }
    film.flush();effects.push(t=>projector.rotation.z=reduced?0:t*.49)
   }
   for(const s of S)for(let n=0;n<7;n++){
    const x=s*(6+n*3.25);
    if(j===5)fx(x,8.23,42,.94,.068,.1,hue,'light');
    else if(j===9)fx(x,8.72,0,.17,.12,45,hue,'light');
    else if(j===8)fx(x,10,-5,.085,.1,.09,warm,'light');
    else if(j===2||j===4){
     fx(x,5.4,19,.61,1.04,.61,hue,'light','round');fx(x,7.81,19,.042,4.8,.044,brass,'metal');
    }
   }
   fx.flush();effects.push(()=>feat.visible=estateFeature[j]);
   if(j===0||j===2||j===4)fountain(o.x-15,F+10,4.2,j);
  }
 });
 if(i===2){
  for(const z of [20,225])for(const s of S)for(let j=0;j<4;j++)garden(s*(100+j*17),z,9+j%2*3,j);
 }
 const ao=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),shadows.length);
 shadows.forEach((m,k)=>ao.setMatrixAt(k,m));ao.frustumCulled=false;near.add(ao);
 b.flush();q.flush();const foliage=[],frustum=new T.Frustum(),mvp=new T.Matrix4();plant(near,trees,foliage);
 root.userData.ready=Promise.allSettled(loads);
 root.userData.tick=(dist,actor,t,camera)=>{
  root.visible=dist<(low?515:725);if(!root.visible)return;
  near.visible=dist<(low?345:395);
  const x=actor.x-d.x,z=actor.z-d.z;
  for(const [g,o] of lots)g.visible=hypot(x-o.x,z-o.z)<(low?290:425);
  for(const room of near.userData.fitouts||[])room.visible=hypot(x-room.position.x,z-room.position.z)<85;
  if(camera&&near.visible){
   frustum.setFromProjectionMatrix(mvp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const {plants,parts,spheres,small,active} of foliage){
    let count=0,changed=false;
    for(let i=0;i<spheres.length;i++){
     const s=spheres[i];if(!frustum.intersectsSphere(s)||s.center.distanceTo(camera.position)>(small?(low?29:58):(low?104:182)))continue;
     if(active[count]!==i){
      for(const {mesh,saved} of parts)mesh.setMatrixAt(count,saved[i]);
      active[count]=i;changed=true
     }
     count++;
    }
    plants.visible=!!count;
    for(const {mesh} of parts){mesh.count=count;if(changed)mesh.instanceMatrix.needsUpdate=true}
   }
  }
   if(near.visible)for(const run of effects)run(t,x,z);
 };
 return root;
}
// controller
// The ring, cabin and boarding platforms use explicit floors. Returning to
// ground also cancels motion on fast travel, vehicle transitions and exit.
const at=new T.Vector3(),shows=['Spectrum','Aurora','Solar','Deep Ocean','Celebration'];
let mode='',progress=0,lift=.115,ride=null,lightMode={value:0},labSpeed=1;
const active=()=>!!mode;
function reset(){view=null;if(music)music.pause();if(ride?.i===1&&owBgm.audio)owBgm.audio.muted=false;mode='';ride=null;lift=.115;progress=0}
function locate(d,x,y,z,yaw=PI){
 const o=state.openWorld;
 at.set(d.x+x,y,d.z+z);
 o.walkX=at.x;o.walkZ=at.z;o.walkY=y;o.camYaw=o.walkYaw=yaw;o.camDist=4;o.camPitch=.06;
 snapExploreRigTo(o.walkX,y,o.walkZ,yaw);
}
function call(up){
 const d=AIValley.zones[2];
 AIValley.ground();mode=up?'rise':'descend';lift=up?.115:58;
 locate(d,92,lift,50.5,up?PI:0);
}
function advance(dt,o){
 const d=AIValley.zones[2];
 if(mode==='ring')return;
 if(ride)return travel(dt,o);
 progress=Math.min(1,progress+dt/6);
 const h=progress*progress*(3-2*progress),up=mode==='rise';
 at.y=lift=.115+57.885*(up?h:1-h);
 if(progress===1){
  if(up){mode='ring';showBanner('Spectrum  /  58 m','Walk forward to the gallery  ·  V for controls',3)}
  else{reset();locate(d,92,.115,59,0)}
 }
}
function limit(x,z){
 if(mode!=='ring')return {x:at.x,z:at.z,hit:true};
 const d=AIValley.zones[2],u=x-d.x-92,v=z-d.z+32;
 const r=hypot(u,v)||1;
 if(v>=51&&abs(u)<3.4&&v<=85.1){
  at.x=d.x+92+T.MathUtils.clamp(u,-3,3);at.z=d.z-32+Math.min(v,84.8)
 }else if(r<54.8||hypot(at.x-d.x-92,at.z-d.z+32)<54.8){
  const f=T.MathUtils.clamp(r,49.25,54.25)/r;at.x=d.x+92+u*f;at.z=d.z-32+v*f
 }
 return {x:at.x,z:at.z,hit:x!==at.x||z!==at.z}
}
function lights(k){
 lightMode.value=k;showBanner('Spectrum',shows[k],1.6)
}
function prompt(o){
 if(view)return 'Close view';
 if(ride)return 'Ride controls  /  Exit';
 if(mode==='ring')return o.walkZ> -188?'Descend to plaza':'Sphere lights';
 if(mode||AIValley.above)return '';
 const d=AIValley.zones[2],x=o.walkX-d.x,z=o.walkZ-d.z;
 if(hypot(x-92,z-56)<6)return 'Spectrum lift';
 if(hypot(abs(x)-23,z-110)<6)return 'Visitor map';
 if(abs(x-194)<11&&abs(z-62)<18)return 'Rally Lab  /  Play';
 if(abs(x+194)<11&&abs(z-184)<18)return 'Robot speed';
 if(abs(x+194)<11&&abs(z-62)<18)return 'Exhibition globe';
 if(abs(x-194)<10&&abs(z-184)<17)return 'Bay menu';
 return localPrompt(o);
}
function action(key){
 if(key==='Close view')view=null;
 else if(key==='Spectrum lift')call(true);
 else if(key==='Descend to plaza')call(false);
 else if(key==='Sphere lights')lights((lightMode.value+1)%5);
 else if(key==='Robot speed'){labSpeed=labSpeed%3+1;showBanner('Robot demonstration',labSpeed+'×')}
 else if(key==='Exhibition globe'){globeSpin=!globeSpin;showBanner('Globe',globeSpin?'Orbit':'Paused')}
 else if(key==='Rally Lab  /  Play'||key==='Prism Court  /  Play')play();
 else valleyMenu()
}
async function play(){await exitOpenWorld(false);launchMatch(true)}
let globeSpin=true;
function menu(d,o,btn){
 if(d.i===2){
  if(mode==='rise'||mode==='descend')return;
  btn(mode?'↓ Return to plaza':'↑ Spectrum lift',()=>call(!mode),'#fcd481');
  btn('Neon dusk',()=>setOpenWorldHour(18.35),'#fabc94');
  shows.forEach((s,k)=>btn('◉  '+s,()=>lights(k),'#a4efd8'));
  if(!mode&&abs(o.walkX-d.x-194)<30&&abs(o.walkZ-d.z-62)<21)btn('Rally Lab  /  Play',play)
 }
 localMenu(d,o,btn)
}
function homeIndex(o){
 const d=AIValley.zones[3];
 const lot=d.lots.find(p=>abs(o.walkX-d.x-p.x)<p.w/2&&abs(o.walkZ-d.z-p.z)<p.l/2);
 return lot?AIValley.homes.indexOf(lot.id):-1
}
function localPrompt(o){
 const d=AIValley.zones[9];
 for(const r of rides)if(hypot(o.walkX-d.x-r.x,o.walkZ-d.z-r.z-33)<11)return r.name+' tickets';
 const j=homeIndex(o);
 return j===9?'Prism Court  /  Play':j>=0?'Estate controls':''
}
let view=null;
function setView(d,x,y,z,a,b,c,fov){
 view={eye:new T.Vector3(d.x+x,AIValley.height(d.x)+y,d.z+z),aim:new T.Vector3(d.x+a,AIValley.height(d.x)+b,d.z+c),fov};
 showBanner(d.name,'Move or tap F to close',1.8)
}
function localMenu(d,o,btn){
 if(view)btn('Close view',()=>view=null);
 if(!active()&&[2,3].includes(d.i)){
  const lot=d.lots.find(l=>abs(o.walkX-d.x-l.x)<l.w/2&&abs(o.walkZ-d.z-l.z)<l.l/2+15);
  if(lot)btn('Exterior  /  Photo',()=>{
   const high=lot.z===-55,wide=lot.w>95;
   setView(d,lot.x+(lot.x>0?-18:18),high?30:9,lot.z+(wide?117:high?85:76),lot.x,wide?21:14,lot.z+9,51)
  });
 }
 if(d.i===2&&mode==='ring')btn('Binoculars  /  Hall',()=>setView(d,108,60,21,0,27,96,28));

 if(d.i===9){
  if(ride){
   for(const [j,name] of ['Follow','First person','Panorama'].entries())btn(name,()=>{ride.view=j;ride.yaw=o.camYaw});
   btn('Exit ride',disembark,'#ffa0a0')
  }else if(!AIValley.above){
   tickets(0,btn);tickets(1,btn);
   btn('Neon dusk',()=>setOpenWorldHour(18.45))
  }
 }
 if(d.i===3&&!AIValley.above){
  const j=homeIndex(o);
  if(j<0)return;
  btn('Gallery lights  /  '+(houseLights[j]?'Off':'On'),()=>houseLights[j]=!houseLights[j]);
  if(j===9)btn('Play  /  Prism Court',play);
  if(j===8)btn('Telescope  /  sky',()=>{setOpenWorldHour(21);setView(d,-168,43,-49,-80,68,-10,16)});
  else btn(featureNames[j]+'  /  '+(estateFeature[j]?'Off':'On'),()=>estateFeature[j]=!estateFeature[j]);
 }
}
// The two rides share one boarding state. Cabin centres follow the wheel
// while their basis stays vertical. Horse pivots follow the rotating deck.
const rides=[{name:'Aurora',x:-104,z:31,time:240,cost:35},{name:'Lumina',x:103,z:146,time:90,cost:12}];
let music,festivalReady=false,rideError=false;
function mount(i,j,a,seconds,obj){
 if(i===0){
  const t=a+j*tau/36;
  obj.position.set(74*sin(t),80-74*cos(t)-4.4,0);
  obj.rotation.y=0;
 }else{
  const t=a+(j%24)*tau/24;
  obj.rotation.y=t;
  obj.position.set(12.45*sin(t),2.54+5.46*Math.floor(j/24)+.32*sin(seconds*3.4+j*2),12.45*cos(t));
 }
 obj.updateMatrix()
}
function festival(d,{cluster,batch,U,texture,panel,pavilion}){
 const root=cluster(d.x,d.z);root.position.y=AIValley.height(d.x);
 const b=batch(root),loads=[],parts=[],trees=[];
 b(0,.055,124,476,.066,234,0x977d75,'pave');
 for(const o of d.lots)pavilion(d,b,o,true,root);
 // Keep the marina and an open central pedestrian route to the show.
 for(let j=-2;j<=2;j++){
  b(j*78,.34,-55,6,.54,123,0x916349);
  for(const s of S){
   b(j*78+s*12,1,-73,11,2,33,ivory,'metal','leaf');
   b(j*78+s*12,2.75,-73,7,2,14,ivory);
   b(j*78+s*12,10,-73,.18,16,.18,ink)
  }
 }
 for(const s of S){
  for(let n=0;n<11;n++){
   const z=117+n*11;
   b(s*22,2.5,z,.18,5,.18,ink,'metal');
   b(s*22,5,z,1.12,1.32,1.12,warm,'light','ball');
   b(s*22,.57,z,.9,1.1,.9,brass,'metal','round');
   if(n%2===0)trees.push(['tree_jacaranda',s*33,.1,z,10+n*.2])
  }
  for(let n=0;n<6;n++)trees.push(['tree_oak',s*238,.1,38+n*32,13]);
 }
 rides.forEach(({x,z,name},i)=>{
  const group=cluster(x,z,root),rotor=cluster(0,0,group);
  if(!i){rotor.position.y=80;rotor.scale.set(.93,.93,1)}
  const section={rotor,meshes:[],group};parts.push(section);
  loads.push(model(group,i?'lumina':'terminal',U));
  loads.push(model(rotor,i?'deck':'aurora',U));
  loads.push(model(group,i?'horse':'cabin',U,g=>{
   g.updateMatrixWorld(true);
   g.traverse(o=>{
    if(!o.isMesh)return;
    const m=new T.InstancedMesh(o.geometry,o.material,i?48:36);
    m.frustumCulled=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(m);section.meshes.push(m)
   });
   group.remove(g)
  }));
  const f=i?19:26;
  b(x,.093,z+f+9,9,.012,18,0x672436,'pave');
  panel(root,name.toUpperCase()+'   /   $'+rides[i].cost,x+8,2.18,z+f+6,6,1.43,'#ffe19e');
  for(const s of S){
   for(let k=0;k<7;k++){
    b(x+s*4.5,.79,z+f+k*2.5,.13,1.5,.13,brass,'metal','round');
    b(x+s*4.5,1.57,z+f+k*2.5,.31,.31,.31,warm,'light','leaf')
   }
   b(x+s*4.5,1.14,z+f+7.5,.08,.08,15,0x9b142f);
   b(x+8+s*2.6,1,z+f+6,.18,2,.22,brass);
   for(let k=0;k<5;k++){
    b(x+s*(10+k*4),.68,z+f+2,3.8,1.3,2,0x345439,'solid','leaf');
    trees.push(['bush_purple_flower',x+s*(10+k*4),.68,z+f+2,1.39])
   }
  }
 });
 const foliage=[];plant(root,trees,foliage);
 b.flush();
 root.userData.ready=Promise.allSettled(loads).then(all=>{
  rideError=all.some(v=>v.status==='rejected');festivalReady=!rideError;
  return all
 });
 const obj=new T.Object3D();
 root.userData.tick=(dist,actor,t)=>{
  root.visible=dist<(low?465:595);
  if(!root.visible)return;
  for(const {plants,small} of foliage)plants.visible=dist<(small?214:310);
  parts.forEach(({rotor,meshes,group},i)=>{
   const range=hypot(actor.x-d.x-group.position.x,actor.z-d.z-group.position.z);
   const seconds=ride?.i===i?ride.time:t;
   const angle=ride?.i===i?ride.angle:t*tau/(i?18:240);
   rotor.rotation[i?'y':'z']=angle;
   group.visible=range<(i?370:630);
   if(!group.visible)return;
   for(const m of meshes)m.visible=range<(i?185:540);
   if(!meshes[0]?.visible)return;
   for(let j=0;j<(i?48:36);j++){
    mount(i,j,angle,seconds,obj);
    for(const m of meshes)m.setMatrixAt(j,obj.matrix)
   }
   for(const m of meshes)m.instanceMatrix.needsUpdate=true
  })
 };
 return root
}
function board(i,upper){
 if(ride||!festivalReady){showBanner(rideError?'Reload Festival Island':'Preparing ride','Try the boarding gate again');return}
 const d=AIValley.zones[9],spec=rides[i];
 if(state.city.cash<spec.cost){showBanner('Insufficient funds',spec.name+'   $'+spec.cost);return}
 AIValley.ground();state.city.cash-=spec.cost;saveProgress();updateCityCashUI();
 mode='ride';ride={i,time:0,angle:0,view:0,seat:upper?24:0,obj:new T.Object3D()};
 locate(d,spec.x,AIValley.height(d.x),spec.z);
 travel(0,state.openWorld);
 if(i){
  music ||= new Audio(new URL('lumina.mp3',base).href);
  music.loop=true;music.volume=.24;music.muted=!owBgm.enabled||!sfx.enabled||sfx.muted;music.currentTime=0;
  music.play().catch(()=>{})
 }
 showBanner(spec.name,'V  ·  Camera / Exit',2.2)
}
function disembark(){
 const d=AIValley.zones[9],spec=rides[ride.i];
 reset();locate(d,spec.x,AIValley.height(d.x)+.115,spec.z+33,0);
 showBanner(spec.name,'Back at the gate')
}
function travel(dt,o){
 const d=AIValley.zones[9],{i,obj,seat}=ride,spec=rides[i];
 if(i&&owBgm.audio)owBgm.audio.muted=true;
 if(music)music.muted=!owBgm.enabled||!sfx.enabled||sfx.muted;
 ride.time+=dt;
 if(ride.time>=spec.time){disembark();return}
 // Two-second boarding stop, gentle acceleration and braking at both ends.
 const u=T.MathUtils.clamp((ride.time-2)/(spec.time-4),0,1);
 const f=.047;
 const a=u<f?u*u/(2*f):u>1-f?1-f-(1-u)**2/(2*f):u-f/2;
 ride.angle=tau*(i?5:1)*a/(1-f);
 mount(i,seat,ride.angle,ride.time,obj);
 at.copy(obj.position).add(new T.Vector3(d.x+spec.x,AIValley.height(d.x)+(i?.09:.15),d.z+spec.z));
 o.walkX=at.x;o.walkY=at.y;o.walkZ=at.z;o.walkYaw=i?ride.angle+PI/2:0;
}
function rideCam(cam,o){
 if(view&&(!active()||mode==='ring')){
  if(playerRig.vel.length()>.01||openWorld.maybach.state.isDriving)view=null;
  else{cam.position.copy(view.eye);cam.lookAt(view.aim);cam.fov=view.fov;cam.updateProjectionMatrix();return true}
 }
 if(!ride)return false;
 const {i,angle,view:seatView}=ride,p=at.clone(),target=p.clone(),d=AIValley.zones[9],spec=rides[i];
 if(seatView===1){
  const a=(i?angle+.86:2.89)+(state.openWorld.camYaw-ride.yaw);
  p.y+=i?1.34:1.86;p.x+=.78*sin(a);p.z+=.78*cos(a);
  target.set(p.x+18*sin(a),p.y-(i?1:6),p.z+18*cos(a))
 }else if(seatView===2){
  p.set(d.x+spec.x+(i?26:71),AIValley.height(d.x)+(i?10:54),d.z+spec.z+(i?34:162));
  target.set(d.x+spec.x,AIValley.height(d.x)+(i?8:75),d.z+spec.z)
 }else{
  p.y+=i?1.43:1.6;p.z+=(i?-4.1*cos(angle-.48):8.7);p.x+=(i?-4.1*sin(angle-.48):3.7);target.y+=1.06
 }
 cam.position.copy(p);cam.lookAt(target);return true
}
function tickets(i,btn){
 const spec=rides[i];
 btn('🎟  '+spec.name+'  ·  $'+spec.cost,()=>board(i,false),'#ffd39a');
 if(i)btn('Lumina  /  Upper deck   $12',()=>board(1,true),'#ff9cca')
}

return {assets,model,build,reset,at,limit,advance,prompt,action,menu,festival,camera:rideCam,get mounted(){return ride?.i===1},get active(){return active()},get locked(){return !!mode&&mode!=='ring'}};
})(THREE);
