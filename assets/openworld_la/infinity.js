// Infinity | OpenAI campus. All coordinates are relative to the district centre.
(function(T){
'use strict';
const url=new URL('infinity.glb?v=1',document.currentScript.src).href;
const pi=Math.PI,tau=2*pi,S=[-1,1];
const mark=new Path2D('M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z'); // OpenAI glyph from Simple Icons 11.15 (CC0)
let source,plant;
function assets(map,instance,tree,flower){
 source={map,instance,tree,flower};if(plant)plant(source);
}
function build(d,{cluster,batch,M,G,U,wall,pavilion,blocks,tower,panel}){
 const root=cluster(d.x,d.z),close=cluster(0,0,root),inside=cluster(0,0,close);
 root.name='Infinity • OpenAI';close.name='Promenade';inside.name='Atrium';
 const b=batch(root),q=batch(close),a=batch(inside);
 const chalk=0xe1dfd5,stone=0x968b7d,coal=0x142330,brass=0xb38955,oak=0xa5693e,led=0xffddac;
 let seed=4892;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function tex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;
 }
 function mesh(g,m,x,y,z,parent=root){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;
 }
 function texture(base,line,wood=false){
  const t=tex(512,512,c=>{
   c.fillStyle=base;c.fillRect(0,0,512,512);
   for(let i=0;i<35000;i++){
    c.fillStyle=rand()>.5?'#19121522':'#fff8ec27';
    c.fillRect(rand()*512,rand()*512,wood?rand()*90:2,1);
   }
   c.strokeStyle=line;c.lineWidth=2;
   for(let j=0;j<512;j+=wood?32:128)for(let i=0;i<512;i+=256)c.strokeRect(i,j,256,wood?32:128);
  });t.wrapS=t.wrapT=T.RepeatWrapping;return t;
 }
 const granite=texture('#686563','#484742'),timber=texture('#ab7244','#56372b',true),tar=texture('#424449','#424449');
 const slab=new T.MeshStandardMaterial({map:granite,bumpMap:granite,bumpScale:.028,roughness:.41});
 const wood=new T.MeshStandardMaterial({map:timber,roughness:.55,side:T.DoubleSide});
 const asphalt=new T.MeshStandardMaterial({map:tar,roughness:.63,side:T.DoubleSide});
 const pearl=new T.MeshStandardMaterial({color:0xe4e0d7,metalness:.24,roughness:.27,side:T.DoubleSide});
 const glow=new T.MeshBasicMaterial({color:led,toneMapped:false,side:T.DoubleSide});
 const black=new T.MeshBasicMaterial({color:0x13202b,side:T.DoubleSide,toneMapped:false});
 const lawn=new T.MeshStandardMaterial({map:granite,color:0x55793b});
 const shade=tex(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#0b0810dc');g.addColorStop(.55,'#0b081072');g.addColorStop(1,'#0b081000');c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 M.occlusion=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
 G.shadow=new T.PlaneGeometry();
 const shadow=(x,z,w,l,y=.137)=>q(x,y,z,w,l,1,0xffffff,'occlusion','shadow',0,0,-pi/2);
 function tile(x,z,w,l,y=.095,mat=slab,parent=close){
  const geo=new T.PlaneGeometry(w,l);const uv=geo.attributes.uv;
  for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/8,uv.getY(i)*l/8);
  mesh(geo,mat,x,y,z,parent).rotation.x=-pi/2;
 }
 // Rounded extrusion with continuous physical perimeter coordinates.
 function plate(x,y,z,w,h,l,r,m,parent=root){
  const shape=new T.Shape(),X=w/2,Z=l/2;
  for(const [i,s,t] of [[0,1,1],[1,-1,1],[2,-1,-1],[3,1,-1]])
   shape.absarc(s*(X-r),t*(Z-r),r,i*pi/2,(i+1)*pi/2);
  shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:6});
  const {position:p,uv,normal:n}=g.attributes;
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i);
   uv.setXY(i,(Math.abs(n.getZ(i))>.5?u:u+v)/8,(Math.abs(n.getZ(i))>.5?v:p.getZ(i))/8);
  }
  mesh(g,m,x,y-h/2,z,parent).rotation.x=-pi/2;
 }
 function facade(tall){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{night:U.night},vertexShader:`
   varying vec2 st;varying vec3 eye,n;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    eye=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;n=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
    st=uv*${tall?'vec2(96.,68.)':'vec2(3.,1.65)'};
    gl_Position=projectionMatrix*p;
   }`,fragmentShader:`
   varying vec2 st; varying vec3 eye,n;uniform float night;
   void main(){
    vec2 f=fract(st),c=floor(st);
    float r=fract(sin(dot(c,vec2(24.71,41.35)))*5632.);
    vec3 dir=reflect(normalize(eye),normalize(n));
    // World-oriented reflected horizon, clustered neighbouring facades and solar glint.
    float theta=atan(dir.x,dir.z);
    float block=floor(theta*13.);
    float horizon=.025+.14*fract(sin(block*37.1)*537.2);
    float sky=smoothstep(-.24,.72,dir.y)+.04*r;
    sky*=mix(.46,1.,smoothstep(horizon-.01,horizon+.01,dir.y));
    float spec=pow(max(0.,dot(dir,normalize(vec3(-.52,.33,.78)))),120.);
    float blinds=step(.81,r)*step(1.35-r,f.y);
    float ceiling=step(.82,f.y)*step(f.y,.88)*step(.13,f.x)*step(f.x,.87);
    float pane=smoothstep(.01,.045,f.x)*smoothstep(.11,.15,f.y)*step(f.y,.97);
    vec3 color=mix(vec3(.024,.068,.105),vec3(.31,.49,.63),sky*sky)*(1.-.94*night);
    color+=vec3(.95,.82,.64)*spec*(1.-night);
    color+=blinds*vec3(.095,.082,.071)*(.85+.15*sin(54.*f.y));
    color+=ceiling*step(.59,r)*vec3(.58,.39,.19)*(.35+night);
    color+=step(.63,r)*night*vec3(.87,.51,.23)*(.15+.72*f.y);
    color+=step(.88,f.y)*step(f.y,.92)*step(.48,r)*vec3(.55,.39,.22);
    gl_FragColor=vec4(mix(vec3(.019,.032,.048),color,pane)+.11*step(.974,f.x),1.);
    #include <encodings_fragment>
   }`});
 }
 const blue=facade(false),sky=facade(true);
 // Broad ripples and broken highlights, without high-frequency striping.
 M.lagoon=new T.ShaderMaterial({uniforms:{time:U.time,night:U.night},vertexShader:`
 varying vec3 world;
 void main(){
  vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
  world=p.xyz; gl_Position=projectionMatrix*viewMatrix*p;
 }`,fragmentShader:`
 uniform float time,night;varying vec3 world;
 void main(){
  vec2 p=world.xz;
  float wave=sin(p.y*3.3+time+sin(p.x*.93+time))*.038+sin(p.x*.52+p.y*5.-time)*.027;
  vec3 ray=reflect(normalize(world-cameraPosition),normalize(vec3(wave,1.,wave*.42)));
  float shimmer=pow(max(0.,cos(ray.x*18.+ray.z*4.)),28.);
  vec3 col=mix(vec3(.013,.044,.055),vec3(.115,.245,.32),smoothstep(.02,.65,ray.y))*(1.-.87*night);
  gl_FragColor=vec4(col+shimmer*vec3(.6,.41,.22)*(.24+night*.74),1.);
  #include <encodings_fragment>
 }`});
 const chrome=tex(512,512,c=>{
  const g=c.createLinearGradient(0,0,90,512);
  ['#23354b','#faf8ed','#748598','#fff6df','#213144','#887569','#fef0cb','#465466','#fff'].forEach((v,i)=>g.addColorStop(i/8,v));
  c.fillStyle=g;c.fillRect(0,0,512,512);
 });
 const platinum=new T.MeshMatcapMaterial({matcap:chrome,side:T.DoubleSide});
 const mats={Curtain:sky,Porcelain:pearl,Spandrel:pearl,Louvres:black,Garden:lawn,Halo:glow,Platinum:platinum};
 const placeholder=cluster(0,0,root);
 for(const s of S)plate(s*69,s<0?160:132.5,-40,86,s<0?320:265,89,40,blue,placeholder);
 let sculpture;
 new T.GLTFLoader().load(url,({scene})=>{
  for(const o of scene.children.slice()){
   if(!o.isMesh)continue;
   const name=o.material.name;o.material=mats[name]||pearl;
   if(name==='Platinum'){
    sculpture=o;o.scale.setScalar(.58);o.position.set(0,12.3,64);root.add(o);
    const crest=o.clone();crest.position.set(0,13.25,103);crest.scale.setScalar(.48);
    crest.material=new T.MeshMatcapMaterial({matcap:chrome,side:T.DoubleSide,toneMapped:false});
    root.add(crest);continue;
   }
   for(const s of S){
    const copy=o.clone();copy.position.set(s*69,0,-40);copy.scale.set(-s,(s<0?320:265)/192.9,1);root.add(copy);
   }
  }
  root.remove(placeholder);placeholder.children.forEach(o=>o.geometry.dispose());
 },undefined,e=>console.warn('Infinity tower fallback',e));
 for(const o of blocks)if(o.d===d&&o.z!==-40)tower(b,o,false);
 for(const lot of d.lots)if(lot.x)pavilion(d,q,lot,true,close);
 // Reuse the district lift, observation deck and B1 geometry.
 pavilion(d,q,d.lots[0],true,close,true);
 for(const y of [48,112]){
  // Open glass galleries. The floor plane is the lift destination.
  for(const side of S){
   b(0,y,-40+side*6.4,89,6,.08,0x98ced9,'glass');
   b(0,y-2.44,-40+side*5.87,90,.07,.1,brass,'metal');
   b(0,y+2.76,-40+side*4.5,90,.07,.16,led,'light');
   for(let k=-10;k<=10;k++){
    b(4*k,y,-40+side*6.32,.1,6,.12,coal,'metal');
    b(4*k,y-2.78,-40+side*5.87,.06,.72,.07,brass,'metal');
   }
  }
  for(let k=-8;k<=8;k++)b(2.5*k,y-2.84,-40,.04,.015,11,coal);
  for(const s of S){
   b(19*s,y,-40,.25,6,12,coal);
   panel(root,'INFINITY    /    '+(y===48?'12':'28'),18.85*s,y,-40,5,1).rotation.y=-s*pi/2;
  }
  for(const s of S){
   b(0,y+s*3.2,-40,96,.64,14,chalk,'metal');
   b(0,y+s*3.23,-32.9,94,.17,.21,led,'light');
  }
  for(let j=-9;j<=9;j++)b(j*4,y,-33.3,.32,7.3,.38,chalk,'metal','box',j%2?.55:-.55);
 }
 function ring(x,y,z,rx,rz,r,mat,parent=root){
  const g=new T.TorusGeometry(rx,r,8,96);g.scale(1,rz/rx,1);mesh(g,mat,x,y,z,parent).rotation.x=-pi/2;
 }
 plate(0,81,-1,91,3,55,27,wood);
 ring(0,79,-1,37,20,.52,glow);ring(0,79,-1,30,14,.2,glow);
 plate(0,82.8,-1,92,1,56,27,pearl);plate(0,83.4,-1,89,.4,53,26,lawn);
 for(const s of S){
  // Terraced laboratories and rooftop gardens.
  for(let i=0;i<4;i++){
   const y=4.9+i*6.2,x=s*(111+i*2),w=109-i*5,l=94-i*5;
   plate(x,y,46,w,6.1,l,21,blue);
   plate(x,y+2.91,46,w+5,1.02,l+5,23,pearl);
   plate(x,y+2.34,46,w+4,.15,l+4,22,glow);
   plate(x,y+3.49,46,w+4,.18,l+4,22,lawn);
  }
  plate(s*111,1,46,110,2,94,21,black);
  wall(d,110*s,46,108,92);
  for(const z of [62,184]){
   plate(s*194,10.7,z,66,1,48,6,pearl);
   plate(s*194,11.3,z,62,.32,44,5,lawn);
   for(let j=-4;j<=4;j++)q(s*194+j*6,11.7,z-5,5.6,.24,19,0x294254,'metal','box',0,0,.035);
  }
 }
 // Arrivals canopy with laminated oak soffit and split cast columns.
 plate(0,21.3,109,147,1.4,38,17,wood);
 plate(0,22.72,109,148,2.5,39,18,black);
 plate(0,21.52,109,148.15,.15,39.1,18,glow);
 plate(0,23.79,109,149,.42,39.6,18,pearl);
 for(let j=-15;j<=15;j++){
  b(j*4,24.04,113,3.78,.075,19,0x254153,'metal');
  for(let k=-3;k<=3;k++)q(j*4,24.09,113+k*2.5,3.79,.035,.054,stone);
 }
 
 for(const s of S)for(const x of [32,59]){
  const X=s*x;
  q(X,5.6,112,2.1,11,2.1,chalk,'solid','round');shadow(X,112,10,8);wall(d,X,112,2,2);
  for(let j=0;j<6;j++){
   const ang=tau*j/6;
   for(let i=0;i<12;i++){
    const t=(i+.5)/12,r=t*t*9,h=10.8/12,l=18*t/12;
    q(X+r*Math.sin(ang),10+10.8*t,112+r*Math.cos(ang),1.48-.83*t,Math.hypot(l,h)+.16,1.48-.83*t,chalk,'solid','round',0,ang,Math.atan2(l,h));
   }
  }
 }
 for(let j=-25;j<=25;j++){
  q(2*j,20.59,114,.075,.05,26,0x68411e);
  for(let k=0;k<4;k++)if(j%2===0)q(j*2,20.55,104+6*k,.25,.08,.25,led,'light','round');
 }
 function sign(flag){
  const t=tex(flag?256:1024,256,(c,w,h)=>{
   if(flag){c.fillStyle='#006b66';c.fillRect(0,0,w,h)}
   c.fillStyle='#fff';c.save();c.translate(flag?44:16,flag?44:17);
   c.scale(flag?7:9.25,flag?7:9.25);c.fill(mark,'evenodd');c.restore();
   if(!flag){c.font='600 191px Arial';c.fillText('OpenAI',265,190,733)}
  });
  return new T.MeshBasicMaterial({map:t,transparent:!flag,side:T.DoubleSide,toneMapped:false});
 }
 const logo=sign(false),flag=sign(true);
 mesh(new T.PlaneGeometry(10.8,2.6),logo,0,22.8,128.6);
 a(29,5,62,12,7.5,.45,coal,'metal');
 mesh(new T.PlaneGeometry(7.3,1.83),logo,29,5,62.25,inside);
 for(const s of S)q(2.6*s,19.26,103,.035,2.9,.035,brass,'metal');
 flag.onBeforeCompile=s=>{
  s.uniforms.time=U.time;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.z+=uv.x*(.16*sin(time*3.+uv.x*7.+uv.y)+.07*sin(time*5.+uv.x*13.));');
 };
 // Paired automatic sliders with laminated safety stripes.
 const doors=S.map(s=>{
  const g=cluster(1.5*s,101.13,close),p=batch(g);
  p(0,2.54,0,2.98,4.87,.1,0x8bbaca,'glass');
  for(const k of S){
   p(1.47*k,2.54,0,.055,4.9,.15,brass,'metal');
   p(0,1.36+k*.058,0,3,.048,.13,chalk);
  }
  p(0,4.97,0,3,.12,.18,coal);p(0,.18,0,3,.13,.16,coal);
  p(-s*1.25,1.43,.16,.048,.92,.06,brass,'metal');p.flush();return g;
 });
 // Recessed threshold and acoustic entry mat.
 for(let j=0;j<36;j++)q(0,.13,102+j*.092,6.5,.02,.072,j%2?coal:stone);
 for(const s of S){
  const x=s*11;
  a(x,2.9,48.94,4.5,5.7,.53,coal);
  for(const k of S){
   a(x+.94*k,2.44,49.23,1.85,4.55,.1,stone,'metal');
   a(x+1.77*k,2.44,49.32,.029,4.55,.06,led,'light');
  }
  panel(inside,'G    ↑    12    28',x,5.21,49.27,3.5,.62);
  a(x+s*2.47,1.39,49.11,.26,.62,.16,coal);
  a(x+s*2.47,1.47,49.21,.09,.09,.02,led,'light');
 }
 // Lobby perimeter and open doors.
 for(const s of S){
  q(s*28.5,11.6,101,51,23,.17,0x89b2cb,'glass');
  q(s*54,11.6,74,.2,23,54,0x94c3d2,'glass');
  for(let i=0;i<=17;i++){
   const x=s*(3+3*i);
   q(x,11.6,101,.17,23,.44,coal,'metal');
   q(s*54,11.6,48+i*3,.38,23,.18,coal,'metal');
   for(let k=1;k<5;k++)a(x,4.5*k,101.3,.25,.25,.2,brass,'metal');
  }
  for(let k=1;k<6;k++)q(s*28.5,k*4.45,101,51,.13,.36,coal,'metal');
  q(s*3.2,2.6,101,.32,5.2,.65,brass,'metal');
  q(s*4.65,2.35,101.4,2.6,4.5,.1,0x87b3c3,'glass');
  q(s*3.58,1.34,101.6,.07,1.1,.09,brass,'metal');
  // Stepped mezzanines with rail, timber slats, warm edge strips and glass.
  for(let j=0;j<3;j++){
   const y=6.1+j*5.8,X=s*(43-j);
   plate(X,y,73,21,1.15,50,10,wood,inside);
   plate(X,y+.59,73,21.2,.17,50.3,10,glow,inside);
   a(X-s*10.5,y+1.35,73,.1,1.37,31,0xaad2d5,'glass');
   a(X-s*10.5,y+2.05,73,.11,.11,31,brass,'metal');
   for(let k=-7;k<=7;k++){
    a(X-s*10.5,y+1.35,73+2*k,.085,1.37,.08,coal);
    a(X,y-.62,73+k*3,.24,.12,.24,led,'light','round');
    a(X+s*6,y+3.1,73+k*3,2.7,1.4,1.45,0x835639);
    a(X+s*6,y+3.86,73+k*3,2.8,.09,1.53,chalk);
   }
  }
  // Reception island and staffed workstations.
  plate(29*s,1,74,11.4,1.85,16,3,wood,inside);
  plate(29*s,1.95,74,11.65,.14,16.2,3,pearl,inside);
  plate(29*s,.28,74,11.56,.12,16.15,3,glow,inside);
  for(let k=-4;k<=4;k++){
   a(29*s+k,1.1,82.03,.06,1.51,.07,brass,'metal');
   if(k%3===0){a(29*s+k,2.4,78,.12,1,.17,coal);a(29*s+k,2.85,78,1.7,.95,.1,coal);a(29*s+k,2.85,78.06,1.59,.82,.01,0x72bac9,'light')}
  }
  for(let j=0;j<4;j++){
   const x=s*(15+j*4);
   a(x,11.3,51,.085,22,.085,brass,'metal','round');
   a(x,7.1+j*.55,51,1.2,1.2,1.2,led,'light','ball');
  }
  a(s*24,8.2,63,.85,16.4,.85,chalk,'solid','round');
  for(let i=0;i<7;i++)a(s*24,19.5,63,.47,9.55,.47,chalk,'solid','round',0,i*tau/7,.77);
 }
 q(0,11.6,47,108,23,.55,coal);
 q(0,13.8,101,6,17.4,.16,0x84c1ca,'glass');
 q(0,5.1,101,6,.27,.35,brass,'metal');
 q(0,23.15,74,109,.32,54,0x647b89);
 for(let k=-11;k<=11;k++){
  a(k*4,22.92,74,.072,.1,49,led,'light');
  for(let j=0;j<7;j++)a(k*4+1.94,22.94,52+j*7,3.58,.09,6.7,0x92b5c7,'glass');
 }
 for(let j=0;j<13;j++){
  const y=10+j*.94;
  a(0,y,47.58,86,.1,.22,brass,'metal');
  if(j%3===0)a(0,y-.17,47.66,86,.056,.08,led,'light');
 }
 for(let j=-20;j<=20;j++)a(j*2.1,16,47.5,.14,13,.5,oak);
 for(const s of S)for(let j=0;j<4;j++){
  const x=s*(32+j*4);
  a(x,11.5,49,3.7,22,1.15,0x51667a,'metal');
  a(x-1.84,11.5,49.65,.063,22,.075,led,'light');
  a(x,2.58,49.7,.063,5,.075,coal);
 }
 
 for(let k=-12;k<=12;k++)a(k*4,22.87,74,.2,.22,51,oak);
 for(let j=0;j<11;j++)a(0,22.83,49+j*5,104,.12,.2,brass);
 // Backlit reading wall.
 for(let k=0;k<11;k++){
  const y=.55+k*.83;
  a(0,y,48,50,.13,1.1,oak);a(0,y-.09,48.55,50,.07,.07,led,'light');
  for(let i=-99;i<100;i++){
   const h=.27+rand()*.43;
   a(i*.249,y+.06+h/2,48,.13+rand()*.105,h,.63,[0x733c31,0xb07f43,0x596459,0x92755a,0xe1d5b8,0x233540][Math.floor(rand()*6)]);
  }
 }
 for(let i=-10;i<=10;i++)a(i*2.5,5,48,.12,10,1.15,oak);
 for(const [y,r,c,m] of [[.51,12,coal,'metal'],[.26,12.1,led,'light'],[.98,11.74,0x376373,'water']])q(0,y,64,r,y===.51?.91:.09,r,c,m,'round');
 wall(d,0,64,10,10);
 for(const s of S)q(3*s,20,64,.036,7,.036,brass,'metal');
 ring(0,22.58,64,10,10,.16,glow);ring(0,22.65,64,12,12,.06,glow);
 tile(0,0,511,498,.088,lawn,root);tile(0,137,472,222,.1);tile(0,74,108,54,.112);
 shadow(0,105,183,84);shadow(0,65,73,60);
 for(const s of S){
  shadow(s*112,88,142,57);
  for(let k=0;k<10;k++){
   const x=s*(11+4*k);
   a(x, .139,79,.14,.015,40,0x493f35);
   a(x, .14,79,.036,.015,39,led,'light');
  }
 }
 for(let k=-4;k<=4;k++)q(k*1.33,.143,114,.052,.01,24,brass,'metal');
 for(let i=0;i<5;i++)q(0,.141,104+i*.48,6.7,.014,.18,coal);
 
 // Continuous drop-off drive. Both ends meet the existing ring road.
 const path=new T.CatmullRomCurve3([[88,260],[88,181],[77,146],[50,136],[0,136],[-50,136],[-77,146],[-88,181],[-88,260]].map(([x,z])=>new T.Vector3(x,0,z)));
 function strip(offset,width,y,mat){
  const p=[],uv=[],ix=[];
  for(let i=0;i<=96;i++){
   const v=path.getPointAt(i/96),n=path.getTangentAt(i/96),k=2*i;
   for(const s of S){
    const r=offset+s*width/2;p.push(v.x+n.z*r,y,v.z-n.x*r);uv.push((s+1)*width/16,i*.49);
   }
   if(i)ix.push(k-2,k-1,k,k,k-1,k+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();mesh(g,mat,0,0,0,close);
 }
 strip(0,14,.123,asphalt);
 for(const s of S){strip(s*6.41,.14,.146,pearl);strip(s*7.4,.73,.121,black);strip(s*7.88,.085,.154,glow)}
 for(let j=0;j<42;j++){
  const v=path.getPointAt(j/42),n=path.getTangentAt(j/42);q(v.x,.154,v.z,.15,.015,3.3,chalk,'solid','box',0,Math.atan2(n.x,n.z));
 }
 for(const s of S){
  if(s>0)for(let i=-5;i<=5;i++)q(i*1.34,.166,136,.68,.025,11.8,chalk);
  for(let i=0;i<7;i++){
   const x=s*9.4,z=151+14*i;wall(d,x,z,.14,.14);
   q(x,5,z,.14,10,.14,chalk,'metal','round');q(x,10.1,z,.3,.3,.3,brass,'metal','ball');
   q(x+s*1.53,9.7,z,3.18,.09,.09,brass,'metal');
   const f=mesh(new T.PlaneGeometry(3,4.5,12,5),flag,x+s*1.58,7.38,z,close);f.scale.x=s;
   shadow(x,z,3,2);
  }
  for(let i=0;i<20;i++){
   const x=s*6.8,z=107+i*7.1;if(z>127&&z<146)continue;
   q(x,.72,z,.42,1.26,.42,coal,'metal','round');q(x,1.14,z,.44,.21,.44,led,'light','round');
   q(x,.2,z,.67,.19,.67,stone,'metal','round');shadow(x,z,2,2);
  }
  wall(d,40*s,192,52,7,true);
  for(const side of S)wall(d,40*s,192+side*2.85,51,.3);
  for(const z of [168,216]){
   const x=40*s;
   q(x,.19,z,51,.19,40,coal,'metal');
   q(x,.31,z,50,.1,39,0x164049,'lagoon');
   wall(d,x,z,51,40);
   for(const r of S){
    q(x+25.5*r,.36,z,.6,.53,41,coal,'metal');q(x,.36,z+20*r,51,.53,.6,coal,'metal');
    q(x+25.13*r,.57,z,.066,.09,39,led,'light');q(x,.57,z+19.63*r,50,.09,.06,led,'light');
   }
  }
  for(let j=0;j<14;j++){
   const x=s*(108+(j%2)*25),z=108+9*j;wall(d,x,z,7,5);
   q(x,.63,z,9,1.1,7,stone,'solid','round');q(x,1.2,z,8.6,.12,6.6,0x4d6031,'solid','round');
   shadow(x,z,18,14);
  }
 }
 // Recirculating water sheets on both sides of the arrival promenade.
 M.cascade=new T.ShaderMaterial({uniforms:{clock:U.time,dusk:U.night},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;uniform float clock,dusk;
   float hash(float n){return fract(sin(n*127.1)*43758.5453);}
   void main(){
    float x=st.x*137., y=st.y;
    float n=hash(floor(x));
    float yFlow=clock*(1.2+n*.34)+sqrt(1.01-y)*-2.0;
    float spray=pow(.5+.5*sin(yFlow*13.+n*31.),3.);
    float foam=1.-smoothstep(.01,.08+.09*spray,y);
    vec3 water=mix(vec3(.14,.52,.6),vec3(.015,.48,.91),dusk);
    gl_FragColor=vec4(mix(water,vec3(.93,1.,1.),foam+.28*spray+.13*n),.58+.23*n+.14*foam);
    #include <encodings_fragment>
   }`});
 for(const s of S){
  for(const end of S){
   const x=s*40,z=end<0?152:232;
   q(x,2.31,z,24,4.52,3,coal,'metal');
   q(x,4.64,z,24.4,.19,3.5,brass,'metal');
   for(let j=-11;j<=11;j++){
    q(x+j,2.24,z-end*1.54,.81,4.25,.19,j%3?stone:coal);
    q(x+j,.45,z-end*(2.24+.13*Math.sin(j)),1.46,.19,.73,0xb3f4f8,'glass','ball');
   }
   q(x,2.54,z-end*1.98,21.8,4.31,1,0xffffff,'cascade','plane',0,end>0?pi:0,-.093);
   q(x,4.68,z-end*1.81,22,.075,.11,0xc3fcff,'light');
   for(let j=0;j<5;j++)q(x,.374+j*.003,z-end*2,22+j*1.6,.97+j*.85,.13,0x89cacb,'glass','ring',0,0,pi/2);
  }
 }
 b.flush();q.flush();a.flush();
 const beds=[],frustum=new T.Frustum(),vp=new T.Matrix4();
 // Compact the visible instances only when a player or camera moves.
 // r128 does not cull individual objects in an InstancedMesh.
 const last=new T.Matrix4();
 let lastX=Infinity,lastZ=Infinity;
 function cull(camera,x,z){
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(vp.equals(last)&&x===lastX&&z===lastZ)return;
  last.copy(vp);lastX=x;lastZ=z;frustum.setFromProjectionMatrix(vp);
  for(const bed of beds){
   let count=0;
   for(const entry of bed.entries){
    const c=entry.sphere.center;
    if(bed.small&&Math.hypot(c.x-d.x-x,c.z-d.z-z)>79)continue;
    if(!frustum.intersectsSphere(entry.sphere))continue;
    if(bed.active[count]!==entry){
     bed.active[count]=entry;
     for(const part of bed.parts){
      part.mesh.setMatrixAt(count,part.matrices[entry.index]);
      part.mesh.instanceMatrix.needsUpdate=true;
     }
    }
    count++;
   }
   for(const part of bed.parts)part.mesh.count=count;
   bed.group.visible=count>0;
  }
 }
 
 plant=({map,instance,tree,flower})=>{
  const sets=new Map(),dummy=new T.Object3D();
  function add(id,x,y,z,size=1,angle=rand()*tau,zone=0,w=size,l=size){
   dummy.position.set(x,y,z);dummy.rotation.y=angle;dummy.scale.set(w,size,l);dummy.updateMatrix();
   const key=id+'|'+zone;
   if(!sets.has(key))sets.set(key,[]);
   sets.get(key).push(dummy.matrix.clone());
  }
  for(const s of S){
   for(let i=0;i<7;i++){
    add('tree_jacaranda',s*(6+5*i),83.6,7-i*.65,.71+rand()*.28);
    add('tree_oak',s*(63+11*i),26.8,73,.61+rand()*.29);
   }
   for(let j=0;j<12;j++){
    const x=s*(j%2?133:108),z=108+j*9;
    add(j%3?'tree_jacaranda':'tree_oak',x,.12,z,1.36+rand()*.54);shadow(x,z,24,18);
    add('tree_oak',s*243,.12,211-j*36,1.75+rand()*.85);
    add('tree_jacaranda',s*(12+j*20),.12,-119,1.24+rand()*.8);
   }
   for(let i=0;i<5;i++){
    const x=s*(i*17+69);wall(d,x,105,.68,.68);add(i%2?'palm_tree':'tree_jacaranda',x,.12,105,1.44);shadow(x,105,19,12);
   }
   for(let i=0;i<6;i++){
    const z=156+16*i,x=s*(i===0?68:72);
    wall(d,x,z,1,1);add(i%2?'tree_jacaranda':'palm_tree',x,.12,z,1.32+rand()*.41);shadow(x,z,22,15);
    add('tree_jacaranda',s*(113+i*20),.12,242,1.35);
   }
   for(let j=0;j<8;j++){
    const z=150+j*12.4;
    if(j!==3&&j!==4){
     const x=s*12.5;wall(d,x,z,.75,.75);
     add(j%2?'tree_jacaranda':'palm_tree',x,.12,z,j%2?.91:1.15);shadow(x,z,13,11);
     add('bench',s*10,.12,z+3,1.15,-s*pi/2,s);
     for(let k=0;k<5;k++)add(['bush_purple_flower','bush_azalea','bush_sunflower'][k%3],x+rand()-.5,.14,z+k*1.6-3,1.05,rand()*6,s);
    }
   }
   for(const z of [152,232])for(const k of S)for(let j=0;j<3;j++)
    add('natural_rock',s*40+k*(12+j*1.65),.07,z+(j%2)*1.2,2.2-j*.43,rand()*tau,s);
   for(let j=0;j<6;j++){
    const x=s*(20+38*j);
    add('lamp_double',x,.12,-125,.86,0,s);
    add('bench',x+3,.12,-125,1.23,0,s);
    for(let k=0;k<4;k++)add('bush_azalea',x+1.35+k*1.13,.11,-126.4,.94,rand()*tau,s);
   }
   add('ornate_bridge',s*40,.11,192,.64,pi/2,0,.78,2.17);
   for(let i=0;i<4;i++)add('tree_oak',s*(13+8*i),.1,52,.54);
   for(let i=0;i<4;i++)add('tree_willow',s*48,.1,57+11*i,.65);
  }
  for(const [key,list] of sets){
   const [id,zone]=key.split('|'),model=map['la_'+id+'.glb'];if(!model)continue;
   const group=instance(model.scene,list,id.startsWith('bush')?flower:id.includes('tree')?tree:null);
   group.name='Infinity '+key;close.add(group);
   const bounds=new T.Box3().setFromObject(model.scene).getBoundingSphere(new T.Sphere());
   const entries=list.map((m,index)=>{
    const sphere=bounds.clone().applyMatrix4(m);sphere.center.add(root.position);sphere.radius+=.6;
    return {index,sphere};
   });
   const parts=group.children.map(mesh=>({mesh,matrices:list.map((_,i)=>{
    const m=new T.Matrix4();mesh.getMatrixAt(i,m);return m;
   })}));
   beds.push({group,entries,parts,active:[],small:!!+zone});lastX=Infinity;
  }
  q.flush();
 };
 if(source)plant(source);
 root.userData.tick=(dist,actor,t,camera)=>{
  root.visible=dist<1130;close.visible=dist<485;
  const x=actor.x-d.x,z=actor.z-d.z;
  inside.visible=Math.abs(x)<122&&z>-15&&z<225;
  if(camera&&close.visible)cull(camera,x,z);
  doors.forEach((g,i)=>{g.position.x=(i?1:-1)*(1.5+3.12*(1-T.MathUtils.smoothstep(Math.hypot(x,z-101),3.6,8)))});
  if(sculpture)sculpture.rotation.y=.21*Math.sin(t*.47);
  asphalt.roughness=.63-.43*U.rain.value;slab.roughness=.41-.25*U.rain.value;
 };
 return root;
}
window.InfinityCampus={build,assets};
})(window.THREE);
