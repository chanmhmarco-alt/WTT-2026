// Claude Gardens · campus-local metres. X east, +Z toward the boulevard.
window.ClaudeGardens=(function(T){
'use strict';
const signURL=new URL('claude-signs.glb?v=1',document.currentScript.src).href;
const pi=Math.PI,tau=pi*2,S=[-1,1],abs=Math.abs,sin=Math.sin,cos=Math.cos;
const copper=0xa45834,brass=0xd0945a,dark=0x382523,clay=0x9f4933,brick=0xbf6644,
      stone=0xc4ab91,light=0xffaf65,ivory=0xffe1a7,coal=0x18212b;
let depot,plant,route=null,ride=null,level=false,lift=0,seat=null,stride=0;
const decks={z:56,y:31};
const grove=[[25,128,12],[44,129,15],[61,146,17],[72,175,17],[55,191,16],[42,181,10],[28,178,9],[24,196,10],[86,122,19],[107,105,14],[49,214,14],[69,225,19]];
function plan(d,wall,solid){
 solid(d,10,0,68,75,91,1);
 solid(d,-93,13,63,130,66,1);
 solid(d,94,12,68,138,43,1);
 wall(d,-14,42,8,9);
 for(const s of S){
  wall(d,s*27,159,45,12);
  wall(d,s*4.49,159,.17,13);
  wall(d,s*10,170,2,.75);
  for(const [x,z] of grove)wall(d,s*x,z,1.1,1.1);
  for(let j=0;j<3;j++)wall(d,s*10,61+j*12,6.5,5);
  for(let j=0;j<4;j++)wall(d,s*(7.5+j*15),105,1.4,6.7);
  for(const z of [144,175])wall(d,s*16,z,4,1);
  for(let j=0;j<4;j++)wall(d,s*(23+j*8),138,4,4);
 }
 wall(d,-58,80,5,5);
 wall(d,0,159,10,1,true);
}
function assets(map,instance,tree,flower){
 depot={map,instance,tree,flower};if(plant)plant(depot)
}
function build(d,{cluster,batch,M,G,U,texture,blocks,forum,pavilion,tower,salon,panel}){
 const root=cluster(d.x,d.z),near=cluster(0,0,root),hall=cluster(0,0,near);
 root.name='Claude Gardens';near.name='Arrival court';hall.name='Reading hall';
 let seed=4621;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const b=batch(root),q=batch(near),a=batch(hall);
 const moving=[],lit=[],foliage=[];
 // A single material per finish. Repeated units use metre-space UVs, independent of instance scale.
 const noise=texture(256,256,(ctx,w,h)=>{
  const data=ctx.createImageData(w,h);
  for(let i=0;i<data.data.length;i+=4){
   data.data[i]=data.data[i+1]=data.data[i+2]=rand()*255;data.data[i+3]=255;
  }
  ctx.putImageData(data,0,0)
 });
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.encoding=T.LinearEncoding;
 const atlas=texture(1024,512,(c,w,h)=>{
  // Lit office bays, bookshelves, blinds and ceiling fixtures sit behind the reflective glass.
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   const x=i*128,y=j*128,v=rand();
   c.fillStyle=v>.53?'#8b6550':v>.26?'#394452':'#172433';c.fillRect(x,y,128,128);
   c.fillStyle='#111823';c.fillRect(x,y,128,9);c.fillRect(x,y+107,128,21);
   if(v>.4){
    c.fillStyle='#ffe6b9';c.fillRect(x+12,y+21,105,4);
    c.fillStyle='#c78751';c.fillRect(x+23,y+29,1,23);c.fillRect(x+20,y+52,7,4);
   }
   for(let k=0;k<7;k++){
    c.fillStyle=rand()<.5?'#383432':'#272731';c.fillRect(x+5+k*17,y+69+rand()*20,13,39);
    if(v>.65){c.fillStyle='#ffcf89';c.fillRect(x+5+k*17,y+64,11,1)}
   }
   if(v<.34)for(let k=0;k<v*28;k++){c.fillStyle='#56535b';c.fillRect(x+2,y+10+k*6,123,5)}
  }
 });
 atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.encoding=T.LinearEncoding;
 const vertexShader=`
 varying vec3 P,N,C;
 void main(){
  vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
  P=p.xyz+vec3(1600.,0.,220.);C=instanceColor;
  N=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*p;
 }`;
 function mat(key,code){
  M[key]=new T.ShaderMaterial({vertexShader,uniforms:{...U,grain:{value:noise},rooms:{value:atlas}},
   fragmentShader:`
   varying vec3 P,N,C;
   uniform sampler2D grain,rooms;
   uniform float time,night,rain;
   float hash(vec2 xy){return fract(sin(dot(xy,vec2(11.71,33.487)))*4375.3);}
   void main(){
    vec3 n=normalize(N),V=normalize(cameraPosition+vec3(1600.,0.,220.)-P);
    vec2 uv=abs(n.y)>.65?P.xz:vec2(abs(n.x)>.7?P.z:P.x,P.y);
    float speck=texture2D(grain,uv*.03125).r-.5;
    float day=1.-night;
    float sun=max(0.,dot(n,normalize(vec3(-.56,.64,.52))));
    vec3 col=C*(vec3(.47,.49,.59)+vec3(.86,.71,.54)*sun)*(1.-night*.71);
    ${code}
    gl_FragColor=vec4(col,1.);
    #include <encodings_fragment>
   }`})
 }
 mat('cgTile',`
   vec2 p=uv*vec2(1.25,3.35);
   p.x+=.5*mod(floor(p.y),2.);
   vec2 f=abs(fract(p)-.5);
   float joint=smoothstep(.449,.49,max(f.x,f.y));
   col*=.87+speck*.23+.24*hash(floor(p))-.38*joint;
   col+=vec3(.24,.064,.017)*pow(max(0.,1.-abs(P.y-21.)*.21),2.)*(night+.17);
 `);
 mat('cgMetal',`
   float fres=pow(1.-abs(dot(n,V)),3.);
   col+=C*(.42*fres+.2*sun+.06*speck)+vec3(.038,.018,.008);
 `);
 mat('cgGlass',`
   vec3 r=reflect(-V,n);
   vec2 parallax=vec2(abs(n.x)>.7?V.z:V.x,V.y)*2.1;
   vec3 office=texture2D(rooms,(uv-parallax)/vec2(32.,16.)).rgb;
   vec3 sky=mix(vec3(.61,.37,.23),vec3(.105,.25,.43),smoothstep(-.05,.4,r.y));
   float fres=pow(1.-abs(dot(n,V)),2.);
   float haze=sin(21.*r.y+4.*sin(3.*r.x))*.035;
   float skyline=.07+hash(vec2(floor(r.x*43.),1.))*.119;
   sky*=mix(.25,1.,smoothstep(skyline,skyline+.01,r.y));
   col=pow(office,vec3(2.2))*(.23+night*.68)+sky*(.39+fres*.57+haze)*(.26+.74*day);
   col+=vec3(.26,.042,.004)*exp(-length((P.xy-vec2(9.,68.))*.085))*step(35.,P.z);
 `);
 mat('cgPave',`
   vec2 p=uv/vec2(1.6,.87);p.x+=mod(floor(p.y),2.)*.5;
   vec2 a=abs(fract(p)-.5);
   float seam=smoothstep(.482,.498,max(a.x,a.y));
   col*=.63+.14*hash(floor(p))+.13*speck-.29*seam;
   float under=1.-smoothstep(95.,119.,P.z);
   col*=1.-.58*under;
   float beam=exp(-abs(abs(P.x)-4.45)*.97)*smoothstep(134.,156.,P.z)*(1.-smoothstep(165.,180.,P.z));
   col+=vec3(.55,.19,.039)*beam*(night+.2);
   col+=vec3(.23,.092,.03)*exp(-abs(P.z-104.)*.116)*(.6+.4*cos(P.x*.84));
   col+=vec3(.088,.099,.15)*pow(1.-abs(V.y),5.)*rain;
   float rays=pow(max(0.,cos(.84*P.x+2.*speck)),4.);
   col+=vec3(.21,.063,.009)*rays*night*(.3+rain)*exp(-abs(P.z-109.)*.022);
 `);
 mat('cgWater',`
   vec2 p=P.xz;
   float a=texture2D(grain,p*.025+time*.013).r;
   float b=texture2D(grain,p*.05-time*.009).r;
   float ripple=a*.55+b*.45;
   vec2 point=vec2(abs(p.x)-10.,p.y-159.);
   float dist=length(point);
   float wave=sin(dist*14.-5.*time)*exp(-dist*.43);
   float glint=pow(max(0.,cos(p.x*.865+ripple*2.6+wave)),12.);
   col=mix(vec3(.012,.052,.064),vec3(.19,.37,.48),day*.55+ripple*.25);
   col*=.48+ripple+.18*wave;
   col+=vec3(.96,.4,.08)*(.34*glint+exp(-abs(point.x+.7-ripple)*1.28)*(.26+1.16*a)+max(0.,wave)*.46);
 `);
 mat('cgGlow','col=C*(.92+.34*night);');
 const neon='cgGlow',metal='cgMetal',tile='cgTile';
 const soft=texture(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64);
  for(const [t,x] of [[0,1],[.23,.68],[.56,.22],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+x+')');
  c.fillStyle=grad;c.fillRect(0,0,128,128)
 });
 G.cgPlane=new T.PlaneGeometry();G.cgPebble=new T.IcosahedronGeometry(.5,0);
 M.cgGlowPatch=new T.MeshBasicMaterial({map:soft,transparent:true,blending:T.AdditiveBlending,opacity:.43,depthWrite:false,toneMapped:false});
 M.cgAO=new T.MeshBasicMaterial({map:soft,transparent:true,opacity:.74,depthWrite:false,color:0x100a09});
 function pool(x,z,w,l,lit=false,y=.145){
  q(x,y,z,w,l,1,lit?0xffa040:0x291814,lit?'cgGlowPatch':'cgAO','cgPlane',0,0,-pi/2)
 }
 function beam(B,x,y,z,u,v,w,width,depth,color,m=metal){
  const dx=u-x,dy=v-y,dz=w-z;
  B((x+u)/2,(y+v)/2,(z+w)/2,Math.hypot(dx,dy,dz),width,depth,color,m,'box',Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(-dz,dx));
 }
 function signMaterial(o){
  if(!o.isMesh)return;
  const name=o.material.name;
  if(name.endsWith('Return'))o.material=new T.MeshStandardMaterial({color:0x78381c,metalness:.55,roughness:.31,emissive:0x391306});
  else{
   const face=name.endsWith('Rim')?0xffde99:name.startsWith('Entrance')?0xffba56:0xff2806;
   o.material=new T.MeshBasicMaterial({color:face,toneMapped:false});
   lit.push([o.material,o.material.color.clone()]);
  }
 }
 new T.GLTFLoader().load(signURL,res=>{res.scene.traverse(signMaterial);root.add(res.scene)},undefined,()=>panel(root,'ANTHROPIC',0,27,107,55,6,'#ffc18b'));
 // Rounded slab and façade sections use the same outline for glazing, spandrels and roof trims.
 function rounded(key,r){
  const shape=new T.Shape(),a=.5-r;
  shape.moveTo(-a,-.5);shape.lineTo(a,-.5);shape.absarc(a,-a,r,-pi/2,0,false);
  shape.lineTo(.5,a);shape.absarc(a,a,r,0,pi/2,false);
  shape.lineTo(-a,.5);shape.absarc(-a,a,r,pi/2,pi,false);
  shape.lineTo(-.5,-a);shape.absarc(-a,-a,r,pi,1.5*pi,false);
  G[key]=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:6}).translate(0,0,-.5).rotateX(-pi/2);
 }
 rounded('cgShell',.142);rounded('cgDeck',.28);
 function highRise(x,z,w,l,h,step){
  b(x,h/2,z,w,h,l,coal,'cgGlass','cgShell');
  const slab=(y,W,H,L,c,m)=>b(x,y,z,W,H,L,c,m,'cgShell');
  for(let y=0;y<h;y+=4){
   slab(y+.18,w+.39,.43,l+.4,dark,metal);
   slab(y+.45,w+.33,.1,l+.34,brass,metal);
   q(x,y+3.86,z,w+.27,.06,l+.29,0xe0a477,metal,'cgShell');
   if(y&&y%step===0){
    slab(y+.31,w+1.31,.8,l+1.3,clay,tile);
    slab(y-.12,w+1.36,.096,l+1.4,light,neon);
   }
  }
  for(const s of S){
   const col=(px,pz,ang,k)=>{
    const rib=k%4===0;
    b(px,h/2,pz,rib?.62:.22,h,rib?1.1:.53,rib?copper:dark,metal,'box',0,ang);
    if(rib)q(px+.57*sin(ang),h/2,pz+.57*cos(ang),.13,h,.09,brass,metal,'box',0,ang);
   };
   for(let k=-8;k<=8;k++)col(x+k*.04475*w,z+s*l/2,s<0?pi:0,k);
   const n=Math.ceil(l*.358/3.1);
   for(let k=1-n;k<n;k++)col(x+s*w/2,z+k*l*.358/n,s*pi/2,k);
   for(const t of S)for(let k=1;k<7;k++){
    const a=k*pi/14;
    col(x+t*w*(.358+.142*sin(a)),z+s*l*(.358+.142*cos(a)),Math.atan2(t*l*sin(a),s*w*cos(a)),k);
   }
  }
  slab(h-.4,w+1.3,2,l+1.3,brick,tile);slab(h+.62,w+1.58,.16,l+1.6,brass,metal);
  slab(h-1.45,w+1.45,.15,l+1.47,light,neon);
  slab(h+.78,w-2,.38,l-2,0x465038,metal);
  slab(h+1,w*.5,3,l*.38,dark,metal);
 }
 highRise(10,0,68,75,84,24);highRise(-93,13,63,130,64,16);highRise(94,12,68,138,40,12);
 // Separate cantilevered garden rooms, with structural ribs visible under the canopies.
 function balcony(x,y,z,w,l,roof){
  const layer=(dy,dh,add,c,m)=>b(x,y+dy,z,w+add,dh,l+add,c,m,'cgDeck');
  layer(0,1.63,0,brick,tile);layer(-.88,.17,.12,light,neon);
  layer(-1.14,.31,-.36,0x885132,metal);
  layer(.925,.22,.15,brass,metal);
  if(!roof){
   layer(1.91,1.91,-.1,0xa49885,'glass');layer(2.9,.13,.09,brass,metal);
   for(let j=-4;j<=4;j++)q(x+j*w*.051,y+1.9,z+l*.5,.1,2,.1,dark,metal);
  }
  for(let j=-6;j<=6;j++)q(x+j*w*.055,y-1.37,z,.22,.21,l*(1-abs(j)*.024),copper,metal);
 }
 balcony(10,92,0,76,85,true);
 for(let k=-3;k<=3;k++){
  const x=10+k*8;
  for(const s of S){
   b(x,87,s*33,.63,7,.63,copper,metal,'round');
   for(const f of S)beam(b,x,86,s*33,x+f*3.6,90.62,s*34,.38,.47,brass);
  }
 }
 for(let k=0;k<4;k++){
  const y=34+k*14;
  balcony(43-k*1.3,y,34,25,21);
  if(k<3)for(let j=0;j<3;j++){
   b(38+j*5,y+6,40,.36,11,.36,copper,metal,'round');
   for(const s of S)beam(b,38+j*5,y+9,40,38+j*5+s*2.45,y+12.7,41,.28,.29,brass);
  }
 }
 for(let j=0;j<2;j++){
  balcony(86,24+14*j,78,48,17);
  balcony(-114,33+16*j,73,22,19);
 }
 // Sign brackets, dark shadow reveals, and reflected light behind each wordmark.
 for(let j=-2;j<=2;j++)b(9,68+j*5,38.6,17,.24,2.1,dark,metal);
 b(9,68,39.6,43,43,1,0xff5920,'cgGlowPatch','cgPlane');
 b(-87,45,78.53,30,12,.77,clay,tile);
 b(-87,45,78.95,32,15,1,0xff7622,'cgGlowPatch','cgPlane');
 b(0,26.88,106.28,56,11,1,0xff8138,'cgGlowPatch','cgPlane');
 b(0,24.44,106.86,50,.41,1.11,0x64351f,metal);

 for(let j=-4;j<=4;j++)b(j*5.26,25.16,106.7,.27,1.34,.5,dark,metal);
 // Two supported skywalk landings. The clear walking lane is entirely above the forecourt.
 const y=decks.y,z=decks.z;
 b(-14,15.5,42.5,8,31,9,clay,tile);
 b(-14,28,53,8,5,15,coal,'cgGlass');
 for(const x of [-63,-12]){
  b(x,30.05,z,8,1.9,12,copper,metal);
  b(x,38.42,z,8,.67,12,brick,tile);
  b(x,34.5,z-5.4,8,7,.35,dark,metal);
 }
 for(const v of [30.5,38.4]){
  b(-37,v,z,50,.94,10.6,dark,metal);
  b(-37,v+.19,z,50,.16,10.8,light,neon);
 }
 b(-37,30.98,z,51,.04,9,stone,'cgPave');
 for(const s of S){
  const Z=z+s*5;
  const length=s>0?42.5:49,mid=-12.5-length/2;
  b(mid,34.7,Z,length,7.4,.11,0x8ecae6,'glass');

  for(let k=0;k<8;k++){
   const x=-61+k*6,Y=k%2?38:31;
   if(!k&&s>0)continue;
   beam(b,x,Y,Z+s*.21,x+6,69-Y,Z+s*.21,.38,.53,brass);
   beam(q,x,Y,Z+s*.5,x+6,69-Y,Z+s*.5,.072,.074,light,neon);
   b(x,Y,Z+s*.52,.63,.63,.63,ivory,neon,'ball');
   b(x,34.5,Z,.12,7,.23,copper,metal);
   q(x+3,37.82,z,.25,.14,9,light,neon);
  }
  b(mid,32.3,Z-s*.34,length,.12,.14,brass,metal);
  for(let j=s>0?14:0;j<102;j++)q(-61+j*.46,33.6+2.3*rand(),Z,.093,.093,.11,ivory,neon);
 }
 // Glazed lift beside the library. Its rear door aligns with the short gallery to the west landing.
 b(-58,26,80,5.4,41,5,0x6598ac,'glass');
 for(const s of S){
  b(-58+s*2.65,24.8,82.52,.24,49.6,.23,copper,metal);
  b(-58+s*2.65,24.8,82.68,.069,49.6,.075,light,neon);
  b(-58+s*2.6,34.6,69,.18,7.2,16,0x83bac6,'glass');
  b(-58+s*2.6,32.2,69,.18,.22,16,brass,metal);
  for(let k=0;k<=4;k++)b(-58+s*2.6,34.6,61+k*4,.22,7.2,.22,brass,metal);
 }
 const cabin=cluster(-58,80,near),cab=batch(cabin);
 for(const Y of [.18,4.8]){
  cab(0,Y,0,4.9,.38,4.8,brass,metal,'cgDeck');cab(0,Y+.07,0,5,.084,4.9,ivory,neon,'cgDeck')
 }
 for(const s of S)cab(s*2.08,2.45,1,.14,4.8,.16,dark,metal);
 cab(0,2.4,-2.31,4.6,4,.085,0x759bad,'glass');cab.flush();
 const liftDoors=[];
 for(const side of S)for(const half of S){
  const door=cluster(0,side*2.3,cabin),leaf=batch(door);
  leaf(0,2.5,0,2.33,4.29,.065,0x7490a1,'glass');
  leaf(-half*1.135,2.5,0,.084,4.29,.14,brass,metal);
  leaf(-half*1.135,2.5,side*.08,.028,4.29,.047,light,neon);
  leaf.flush();liftDoors.push({door,side,half});
 }
 for(let k=0;k<5;k++)b(-58,37.86,60+k*4,4.62,.08,.18,ivory,neon);
 b(-58,30.46,67,6,1.08,19,copper,metal);b(-58,38.21,69,6,.58,20,copper,metal);
 // Entry arcade, recessed glass doors and warm brick vaults.
 for(const o of blocks)if(o.d===d&&o.k!==1)tower(b,o,false);
 for(const lot of d.lots){
  if(lot.x){pavilion(d,q,lot,true,near);salon(d,lot,near)}
  else pavilion(d,a,lot,true,hall,true);
 }
 b(0,.05,0,500,.08,494,0x78835b,'cgPave');
 b(0,.1,140,490,.02,226,stone,'cgPave');
 b(0,23,75,109,.98,68,clay,tile);
 b(0,11.5,47,108,23,.63,dark,metal);
 b(0,22.44,105,107,3.02,9,brick,tile);
 b(0,24.02,105,108,.24,10,brass,metal);
 b(0,20.94,109.57,107,.09,.16,light,neon);
 for(let j=-3;j<=3;j++){
  const x=j*15;
  for(let k=0;k<32;k++){
   const theta=pi*(k+.5)/32;
   for(const [r,thick,depth,Z,col,m] of [[7.39,1.48,9,105,brick,tile],[6.71,.24,9.02,105,copper,metal],[6.53,.137,.23,109.4,light,neon]]){
    b(x+r*cos(theta),13.65+r*sin(theta),Z,thick,(r+thick*.5)*.099,depth,col,m,'box',theta);
   }
  }
  for(const s of S){
   b(x+s*6.52,6.82,109.35,.13,13.66,.19,light,neon);
   b(x+s*6.72,6.82,105,.29,13.65,9,copper,metal);
  }
  for(let k=-2;k<=2;k++)if(j||k)q(x+k*2.98,10.7,101,.13,21.4,.31,brass,metal);
  for(const Y of [5.4,12.4,18.2])b(x,Y,101,15,.2,.27,copper,metal);
  if(j)b(x,10.52,101,15,21,.1,0x9eafa7,'glass');
  q(x,14.8,100,7,7,2,light,neon,'ring',0,0,pi/2);
  pool(x,108,14,23,true);
 }
 for(let k=-4;k<4;k++){
  const x=k*15+7.5;
  b(x,7,105,1.42,14,9,clay,tile);
  for(const s of S){
   b(x+s*.64,7.7,109.55,.095,13.2,.12,brass,metal);
   q(x+s*.5,5.3,109.51,.058,6.3,.116,light,neon);
  }
  b(x,1.12,105,1.64,2.2,9.3,stone,metal);
  for(let j=0;j<13;j++){
   const y=(j+.5)*.56;
   b(x,13.65+y,105,Math.max(1.38,15-2*Math.sqrt(Math.max(0,7.61**2-y*y))),.566,8.94,clay,tile);
  }
  pool(x,109,7,5);
 }
 for(const s of S){
  b(4.5*s,10.6,101,3,21,.12,0xb4a595,'glass');
  b(0,13,101,.11,15.4,.19,brass,metal);
  b(s*54,11.4,74,.34,22.8,54,0x7ca3c1,'glass');
  for(let j=0;j<14;j++)b(s*54,11.4,48+j*4,.31,22.8,.48,brass,metal);
  const door=cluster(0,101.3,hall),leaf=batch(door);
  leaf(0,2.74,0,3,5.32,.065,0x8eb6c4,'glass');
  for(const k of S)leaf(k*1.48,2.74,0,.088,5.32,.145,brass,metal);
  leaf(-s*1.16,1.61,.16,.08,1.87,.12,light,neon);
  leaf.flush();moving.push(door);
 }
 forum(a,hall,true);
 // Rooftop wind screens, ribbed pergolas, lightwells and a clear central path.
 for(const s of S){
  for(let k=0;k<3;k++){
   const X=s*(9+k*12),Z=74;
   a(X,24.11,Z,10,.04,13,0x846044,'cgPave');
   for(const end of S){
    a(X,24.57,Z+end*5,9.7,.94,1.55,brick,tile);
    a(X,25.07,Z+end*5,9.74,.14,1.58,brass,metal);
    for(let j=-6;j<=6;j++)a(X+j*.71,25.38,Z+end*5,.96,.84+rand()*.71,1.23,0x486538,metal,'leaf');
   }
   for(const side of S)for(const end of S)a(X+side*4.5,26.25,Z+end*4.85,.17,4.38,.17,copper,metal);
   for(let n=-7;n<=7;n++)a(X+n*.68,28.48,Z,.27,.31,11.48,brass,metal);
   a(X,28.23,Z,6.65,.08,.16,light,neon);
  }
  for(const z of [61,73,85]){
   a(29*s,.133,z,21,.022,10.3,0x734131,'cgPave');
   for(let k=-3;k<=3;k++){
    const u=s*29+2*k;
    a(u,.86,z,1.95,1.3,1.12,dark,metal);
    a(u,1.57,z,2,.13,1.28,copper,metal);
    a(u,2,z,.98,.75,.13,coal,metal);
    a(u,2,z+.08,.89,.66,.034,0x8ae6ee,neon);
    a(u,5.57,z,.72,.33,.72,brass,metal,'round');
    a(u,5.37,z,.66,.08,.66,ivory,neon,'round');
    a(u,13.96,z,.03,16.6,.03,dark,metal);
   }
  }
 }
 const rings=[];
 for(let k=0;k<3;k++){
  const r=cluster(0,82,hall),v=batch(r);r.position.y=12+k*3;
  v(0,0,0,15+k*4,15+k*4,5,ivory,neon,'ring',0,0,pi/2);
  v.flush();rings.push(r);
 }
 // The pool stops at two dry bypasses. The existing street grid is untouched.
 b(0,.133,159,99,.039,12,0x5aadb3,'cgWater');
 for(let j=0;j<26;j++){
  q(0,.147,152.75+.5*j,8.94,.042,.482,j%3?0x98624b:0x86503b,metal);
  for(const s of S)q(s*3.84,.173,152.75+.5*j,.058,.016,.058,brass,metal,'round');
 }
 for(let j=0;j<12;j++)q(0,.104,255.4+j*2.63,8,.012,1.24,0xe9e5d8,metal);
 for(const s of S){
  q(s*3.63,.119,252,1.28,.016,1.75,0xdca459,metal);
  for(let j=0;j<8;j++)for(let i=0;i<6;i++)q(s*(3.12+i*.2),.14,251.26+j*.21,.067,.034,.067,brass,metal,'round');
  for(const z of [152.88,165.12])q(s*27,.21,z,45,.28,.44,stone,metal);
  q(s*49.44,.21,159,.48,.28,12,stone,metal);
  for(const y of [.32,1.48]){
   q(s*4.46,y,159,.177,.143,13.13,brass,metal);
   q(s*4.38,y-.035,159,.07,.055,13.1,light,neon);
  }
  q(s*4.46,.85,159,.054,1.18,12.95,0x9aaba5,'glass');
  for(let i=0;i<=8;i++){
   const z=152.5+i*1.625;
   q(s*4.46,.85,z,.148,1.47,.141,copper,metal);
   q(s*4.07,.186,z,.16,.022,.094,ivory,neon);
   pool(s*4.07,z,1.86,1.86,true,.192);
  }
  for(let j=0;j<21;j++){
   const z=112+j*6.5;
   if(abs(z-159)>7){
    q(s*4.5,.127,z,.11,.014,6.4,copper,metal);
    q(s*4.5,.138,z,.11,.012,.46,light,neon);
   }
  }
  // Layered beds, planted borders and textured grass clumps along both banks.
  for(const Z of [150.9,167.3]){
   q(s*29,.265,Z,40,.32,2.58,0x493226,metal,'cgShell');
   for(let j=0;j<185;j++){
    const x=s*(9.2+rand()*39.5),z=Z+rand()*2.13-1;
    const tint=[0x506236,0x3e602d,0x778e4c,0x776644,0x939355][j%5];
    q(x,.53,z,.55+rand(),.48+rand()*.6,.76,tint,metal,'cgPebble');
    for(let k=0;k<6;k++){
     const h=.39+rand()*.79;
     q(x+rand()*.55,.64+h*.33,z,.056,h,.11,tint,metal,'box',rand()-.5,k);
     if(k%3===0)q(x+.22,.69+h*.73,z,.112,.24,.112,j%3?0xbf91c7:0xffba63,metal,'cgPebble');
    }
   }
   pool(s*29,Z,54,6);
  }
  for(const [x,z,h] of grove){
   q(s*x,.25,z,9,.36,7,0x584438,metal,'round');
   q(s*x,.38,z,8.7,.22,6.7,0x50572d,metal,'round');pool(s*x,z,19,15);pool(s*x+4,z+3,23,14);
   pool(s*x,z+.2,7,6,true,.506);
  }
  for(const z of [130,149,169,195,221,248]){
   const x=s*(z===169?14:11.8);
   q(x,3.31,z,.13,6.5,.13,coal,metal,'round');
   q(x,6.53,z,1.39,.117,1.65,brass,metal,'round');
   q(x,6.425,z,1.45,.098,1.45,light,neon,'round');
   q(x,6.4,z,2.81,1.73,1,light,'cgGlowPatch','cgPlane');
   pool(x,z,9,10,true);
  }
  for(let j=0;j<4;j++){
   const X=s*(23+j*8),Z=138;
   q(X,1.9,Z,.087,3.7,.087,dark,metal,'round');
   q(X,3.78,Z,5.99,.32,5.99,0xc7773d,metal,'round');
   q(X,3.59,Z,5.94,.072,5.94,light,neon,'round');
   q(X,1.05,Z,2.39,.12,2.39,copper,metal,'round');
   for(const t of S){
    q(X+t*1.53,.55,Z,.82,.16,.9,clay,metal);
    q(X+t*1.91,.88,Z,.15,.75,.93,dark,metal);
    q(X+t*1.53,.32,Z,.15,.52,.21,brass,metal);
   }
   pool(X,Z,7,7)
  }
 }

 for(const s of S){
  const x=s*10;
  q(x,1.98,170,2,.0+3.78,.3,dark,metal);
  q(x,1.98,170.16,1.93,3.66,.061,light,neon);
  const screen=texture(384,704,c=>{
   c.fillStyle='#132128';c.fillRect(0,0,384,704);c.fillStyle='#ffc489';
   c.font='bold 45px Arial';c.fillText('Claude',30,69);
   c.font='21px Arial';c.fillText('C A M P U S   /   0 1',32,108);
   c.strokeStyle='#8ee4eb';c.lineWidth=3;
   for(const [u,v,w,h] of [[39,168,80,122],[143,143,101,116],[268,185,66,94],[109,278,161,70],[38,378,306,33]])c.strokeRect(u,v,w,h);
   c.fillRect(185,349,11,96);c.font='bold 26px Arial';
   ['01   READING HALL','02   SKYBRIDGE','03   CAFÉ','V     OPEN MAP'].forEach((s,k)=>c.fillText(s,36,498+52*k))
  });
  const display=new T.Mesh(new T.PlaneGeometry(1.88,3.6),new T.MeshBasicMaterial({map:screen,toneMapped:false}));
  display.position.set(x,1.98,170.21);near.add(display);
  pool(x,170,4,3,true);
 }
 // Merge the fountain jets by material. Local vertex displacement runs on the GPU.
 const sprays=cluster(0,0,near),stream=batch(sprays);
 mat('cgJet','col=C*(.62+.41*sin(time*4.+P.y*9.+P.x));');
 M.cgJet.vertexShader='uniform float time;\n'+vertexShader.replace('vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);',
  `vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
   p.y=.145+(p.y-.145)*(.9+.21*sin(2.9*time+instanceMatrix[3].x*2.1+instanceMatrix[3].z));`);
 for(const s of S)for(const x of [10,31]){
  q(s*x,.17,159,3,.07,3,brass,metal,'round');
  for(let k=0;k<9;k++){
   const u=s*x+cos(k*tau/9),v=159+sin(k*tau/9);
   stream(u,.93,v,.082,1.56,.082,0x96d5ed,'cgJet','round');
   stream(u+.04,.93,v+.039,.024,1.56,.024,0xffecb7,'cgJet','round');
   for(let k=0;k<8;k++)stream(u+rand()*.16-.08,1.61+rand()*.43,v+rand()*.16-.08,.053,.13,.053,ivory,'cgJet','cgPebble');
   q(s*x+cos(k*tau/9),.23,159+sin(k*tau/9),.2,.13,.2,light,neon,'round')
  }
  q(s*x,1,159,5,4,1,0xffb35a,'cgGlowPatch','cgPlane');
 }
 stream.flush();
 const bot=cluster(0,120,near),w=batch(bot);
 w(0,.62,0,1,.72,.82,ivory,metal,'cgDeck');
 w(0,.73,0,1.05,.24,.85,coal,metal,'cgDeck');
 for(const s of S){
  w(s*.22,.73,.43,.14,.076,.03,0x4df7ff,neon);
  for(const k of S)w(s*.35,.26,k*.36,.31,.13,.31,coal,metal,'round',0,0,pi/2)
 }
 w.flush();
 // Reuse loaded meshes, normalising by measured height rather than relying on exporter pivots.
 plant=({map,instance,tree,flower})=>{
  const lists=new Map(),dummy=new T.Object3D();
  function add(id,x,y,z,h,angle=rand()*tau){
   const source=map['la_'+id+'.glb'];if(!source)return;
   if(!lists.has(id)){
    const box=new T.Box3().setFromObject(source.scene);
    lists.set(id,{box,scene:source.scene,matrices:[]});
   }
   const {box,matrices}=lists.get(id),scale=h/(box.max.y-box.min.y);
   const v=box.getCenter(new T.Vector3());v.y=box.min.y;
   dummy.rotation.y=angle;dummy.scale.setScalar(scale);
   dummy.position.set(x,y,z).sub(v.multiplyScalar(scale).applyQuaternion(dummy.quaternion));
   dummy.updateMatrix();matrices.push(dummy.matrix.clone())
  }
  for(const s of S){
   grove.forEach(([x,z,h],i)=>{
    add(i===2?'tree_willow':i===0||i===6||i===9?'tree_jacaranda':'tree_oak',s*x,.29,z,h*1.21);
    for(let j=0;j<3;j++)add(j?'bush_purple_flower':'bush_azalea',s*x+3*sin(j*2),.32,z+2*cos(j*2),.97+.51*rand());
   });
   for(let j=0;j<10;j++){
    add('tree_oak',s*(140+rand()*7),.08,-120+33*j,14+rand()*9);
    add('tree_jacaranda',s*245,.08,-183+45*j,12+rand()*7);
   }
   for(const z of [144,175])add('bench',s*16,.12,z,1.22,z===144?0:pi);
   for(let j=0;j<10;j++){
    const x=s*(11+j*4),z=151.25;
    add('natural_rock',x,-.24,z,.63+.45*rand());
    add('bush_purple_flower',x,.11,z-1.4,1.1);
   }
   for(let i=0;i<5;i++)add('tree_oak',10+s*26,84.94,-24+i*12,5.1);
  }
  for(let k=0;k<4;k++)for(let j=0;j<3;j++)add('tree_oak',38-k*1.3+j*5,34.93+k*14,41,4+rand()*2.9);
  for(let s of S)for(let j=0;j<3;j++)add('tree_oak',s*(11+j*13),24.06,89,3.2+j*.55);
  for(let j=0;j<7;j++){
   add('tree_oak',-114+7*j,64.9,58,5+rand()*3);
   add('tree_oak',67+8*j,40.9,72,5+rand()*3);
  }
  for(const [id,{scene,matrices,box}] of lists){
   const plants=instance(scene,matrices,id.includes('tree')?tree:id.includes('bush')?flower:null);
   plants.name='Garden '+id;
   plants.traverse(obj=>{
    if(!obj.isMesh)return;
    const m=obj.material;
    if(id.includes('tree')&&m.alphaTest>0){
     const fn=m.onBeforeCompile.bind(m);
     m.customProgramCacheKey=()=> 'claude-foliage-v1';
     m.onBeforeCompile=(shader,r)=>{
      fn(shader,r);shader.uniforms.cgTime=U.time;
      shader.vertexShader='uniform float cgTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       transformed.x+=.006*position.y*sin(position.z*1.2+cgTime*1.43+instanceMatrix[3].x);
      `)
     }
    }
    if(m.map&&m.emissive){
     m.emissiveMap=m.map;m.emissive.setHex(0x59504a);m.emissiveIntensity=.88;
    }
   });near.add(plants);
   const bounds=box.getBoundingSphere(new T.Sphere());
   foliage.push({plants,small:!id.includes('tree'),active:[],spheres:matrices.map(m=>{
    const s=bounds.clone().applyMatrix4(m);s.center.add(root.position);return s
   }),parts:plants.children.map(mesh=>({mesh,saved:matrices.map((_,j)=>{
    const m=new T.Matrix4();mesh.getMatrixAt(j,m);return m
   })}))});
  }
 };
 if(depot)plant(depot);
 const frustum=new T.Frustum(),mvp=new T.Matrix4(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const low=matchMedia('(pointer:coarse)').matches;
 const guideLights=new T.InstancedMesh(G.box,new T.MeshBasicMaterial({color:0x51eced,toneMapped:false}),120);
 guideLights.frustumCulled=false;near.add(guideLights);
 const marker=new T.Object3D();
 function tick(dist,actor,t,camera){
  root.visible=dist<1100;near.visible=dist<460;if(!root.visible)return;
  const x=actor.x-d.x,z=actor.z-d.z;
  for(const [m,base] of lit)m.color.copy(base).multiplyScalar(.83+.29*U.night.value);
  if(!near.visible)return;
  guideLights.visible=!!route;
  if(route){
   let n=0;
   for(let j=1;j<route.points.length;j++){
    const [X,Z]=route.points[j-1],[u,v]=route.points[j],length=Math.hypot(X-u,Z-v);
    for(let i=0;i<length&&n<120;i+=3){
     marker.position.set(X+(u-X)*i/length,.207,Z+(v-Z)*i/length);
     marker.rotation.y=Math.atan2(u-X,v-Z);marker.scale.set(.19,.025,1.35);
     marker.updateMatrix();guideLights.setMatrixAt(n++,marker.matrix);
    }
   }
   guideLights.count=n;guideLights.instanceMatrix.needsUpdate=true;
   const [X,Z]=route.points.at(-1);if(Math.hypot(X-x,Z-z)<3)route=null;
  }
  hall.visible=abs(x)<152&&abs(z-74)<201;
  for(const f of near.userData.fitouts||[])f.visible=Math.hypot(x-f.position.x,z-f.position.z)<83;
  const door=T.MathUtils.smoothstep(Math.hypot(x,z-101),2.9,6.1);
  moving.forEach((o,j)=>o.position.x=S[j]*(4.45-2.95*door));
  if(!reduced){
   rings.forEach((o,j)=>{o.rotation.x=.19*sin(t*.6+j);o.rotation.z=.21*cos(t*.53+j)});
   sprays.visible=abs(x)<117&&abs(z-159)<110;
  }
  bot.position.x=33*sin(t*.13);bot.position.z=119+2*cos(t*.13);
  if(Math.hypot(x-bot.position.x,z-bot.position.z)<2.8)bot.position.z-=2.3;
  bot.rotation.y=Math.atan2(33*cos(t*.13),-2*sin(t*.13));
  cabin.position.y=ride?lift:level?31:0;
  for(const {door,side,half} of liftDoors){
   const gap=side<0?31-cabin.position.y:cabin.position.y;
   door.position.x=half*(1.17+1.12*(1-T.MathUtils.smoothstep(gap,0,.31)));
  }
  if(camera){
   frustum.setFromProjectionMatrix(mvp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const {plants,parts,spheres,small,active} of foliage){
    let count=0,changed=false;
    for(let i=0;i<spheres.length;i++){
     const s=spheres[i];if(!frustum.intersectsSphere(s)||small&&s.center.distanceTo(camera.position)>(low?29:57))continue;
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
 }
 b.flush();q.flush();a.flush();root.userData.tick=tick;return root
}
// The local lift and upper deck use a separate floor so traffic and ground paths are unchanged.
const carX=-58,carZ=80;
function sit(){
 if(seat)return stand();
 const o=state.openWorld,d=AIValley.zones[1],s=Math.sign(o.walkX-d.x);
 const z=o.walkZ-d.z>159?175:144;
 seat={x:d.x+s*16,z:d.z+z,side:z===144?1:-1};
 o.walkX=seat.x;o.walkZ=seat.z+seat.side*.19;
 o.walkYaw=seat.side===1?0:pi;o.camYaw=o.walkYaw+2.3;o.camPitch=.18;o.camDist=4;
 snapExploreRigTo(o.walkX,o.walkY,o.walkZ,o.walkYaw)
}
function stand(){
 if(!seat)return;
 const o=state.openWorld;
 o.walkX=seat.x;o.walkZ=seat.z+seat.side*1.38;seat=null;
}
let noiseBuffer;
function step(dt,speed,x,z,sfx){
 const ctx=sfx.ctx;
 if(speed<.55||!ctx||sfx.muted||!sfx.enabled||ctx.state!=='running'||seat||ride)return;
 stride+=dt*Math.min(4.3,1.2+speed*.41);
 if(stride<1)return;stride%=1;
 if(!noiseBuffer||noiseBuffer.sampleRate!==ctx.sampleRate){
  noiseBuffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.14),ctx.sampleRate);
  const data=noiseBuffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 }
 const wood=abs(x)<4.5&&abs(z-159)<6.7,inside=abs(x)<54&&z<101||level;
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),t=ctx.currentTime;
 src.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=(wood?390:inside?660:1210)*(.9+Math.random()*.2);
 filter.Q.value=wood?6:1;
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(wood?.065:.036,t+.009);
 gain.gain.exponentialRampToValueAtTime(.0001,t+.135);
 src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start(t)
}
function reset(){seat=null;stride=0;ride=null;level=false;lift=0;route=null}
function call(up){
 const o=state.openWorld,d=AIValley.zones[1];
 if(ride)return;
 AIValley.ground();
 o.walkX=d.x+carX;o.walkZ=d.z+carZ;
 o.walkYaw=o.camYaw=Math.PI;o.camPitch=.04;o.camDist=5.2;
 lift=up?0:31;ride={up,t:0};o.walkY=lift+.4;
 snapExploreRigTo(o.walkX,o.walkY,o.walkZ,o.walkYaw);
}
function travel(dt,o){
 if(!ride)return;
 ride.t+=Math.min(.1,dt);
 const f=T.MathUtils.smoothstep(ride.t,.35,4.45);
 lift=31*(ride.up?f:1-f);
 if(ride.t<4.8)return;
 level=ride.up;ride=null;
 o.walkZ+=level?-4.1:4;
 o.walkYaw=o.camYaw=level?Math.PI:0;
 o.camDist=3.5;o.walkY=level?31:.115;
 snapExploreRigTo(o.walkX,o.walkY,o.walkZ,o.walkYaw);
}
function limit(x,z,d){
 if(seat)return {x:seat.x,z:seat.z+.19*seat.side,hit:false};
 let X=x-d.x,Z=z-d.z;
 if(ride){X=carX;Z=carZ}
 else {
  X=T.MathUtils.clamp(X,-60,-11);Z=T.MathUtils.clamp(Z,52.1,77.5);
  if(X>-56&&Z>59.9){
   if(X+56>Z-59.9)Z=59.9;else X=-56
  }
 }
 return {x:X+d.x,z:Z+d.z,hit:X+d.x!==x||Z+d.z!==z}
}
const paths={
 'Reading Hall':[[0,169],[0,108],[0,96]],
 'Glass lift':[[0,169],[0,114],[-58,114],[-58,85]],
 'Library':[[0,203],[-93,203],[-93,214],[-194,214],[-194,207]],
 'Café':[[0,203],[93,203],[93,214],[194,214],[194,207]]
};
function guide(key){
 route=key?{key,points:paths[key],step:0}:null;
}
function map(c,X,Z,d){
 if(!route)return;
 c.save();c.beginPath();c.strokeStyle='#36ffff';c.lineWidth=2.4;
 route.points.forEach(([x,z])=>c.lineTo(X(d.x+x),Z(d.z+z)));c.stroke();
 const [x,z]=route.points.at(-1);c.fillStyle='#ffbd67';c.beginPath();c.arc(X(d.x+x),Z(d.z+z),4,0,tau);c.fill();c.restore();
}
function prompt(x,z){
 if(ride)return '';
 if(seat)return 'Stand';
 if(abs(abs(x)-16)<2.6&&Math.min(abs(z-144),abs(z-175))<2.9)return 'Sit';
 if(level)return 'Return by lift';
 if(Math.hypot(x-carX,z-carZ)<8)return 'Take glass lift';
 if(Math.hypot(abs(x)-10,z-170)<5)return 'Campus map';
 if(abs(x)<14&&abs(z-73)<17)return 'Read a book';
 if(abs(x-194)<25&&abs(z-184)<18)return 'Café menu';
 if(route)return route.key+'  ·  Cancel route';
 return '';
}

return {plan,assets,build,reset,call,travel,limit,map,prompt,guide,paths,
 step,sit,stand,get seated(){return !!seat},get upper(){return level||!!ride},get riding(){return !!ride},get level(){return level},
 get y(){return ride?lift+.4:31},get route(){return route}}
})(window.THREE);
