const fs=require('fs'), assert=require('assert');
global.window=global.self=global;
// Run in Node 22+ with three@0.128.0 available. No WebGL or image decoder needed.
process.chdir(require('path').join(__dirname, '../..'));
global.THREE=require('three');
assert.equal(THREE.REVISION, '128');
require('three/examples/js/loaders/GLTFLoader.js');
THREE.TextureLoader.prototype.load=function(url,ok){const t=new THREE.Texture(); queueMicrotask(()=>ok(t));return t};
window.WTTLASkyWeather=window.WTTLATrafficInteract=window.WTTMaybachController={create:()=>({sigState:{nsPhase:'GREEN'},state:{pos:{x:20,z:40}}})};
const source=fs.readFileSync(__dirname+'/la_openworld.js','utf8');
require('vm').runInThisContext(source.replace('      ensureLoaded,',
 '      ensureLoaded, loadGLB, makeNonUniformMatrix, build:buildStaticBuildings,'));
const fresh=WTTLAOpenWorld.create(new THREE.Scene(),null,null,null);
const loader=new THREE.GLTFLoader(),shared=new Map();
let calls=0;
global.fetch=async url=>{calls++;return new Response(fs.readFileSync(url))};
(async()=>{
const scene=new THREE.Scene();
for(const style of ['wave','terrace','sail','diamond','crown']){
 const file='skyscraper_'+style+'.glb';
 const parse=loader.parse.bind(loader);
 loader.parse=(bytes,path,ok,fail)=>{
   assert.deepStrictEqual(Buffer.from(bytes),fs.readFileSync('./assets/openworld_la/models/'+file));
   parse(bytes,path,ok,fail);
 };
 const gltf=await fresh.loadGLB(loader,file,shared);
 loader.parse=parse;
 const matrices=fresh.SKYSCRAPER_SLOTS.filter(s=>s.style===style).map(s=>fresh.makeNonUniformMatrix(s.x,0.05,s.z,s.rotY,s.sXZ,s.sY,s.sXZ));
 const group=fresh.build(gltf.scene,matrices);
 scene.add(group);
 const m=new THREE.Matrix4(), v=new THREE.Vector3();
 for(const ch of group.children){
 if(!ch.frustumCulled)continue;
 ch.getMatrixAt(0,m);
 const a=ch.geometry.attributes.position;
 for(let i=0;i<a.count;i++)assert(ch.geometry.boundingSphere.containsPoint(v.fromBufferAttribute(a,i).applyMatrix4(m)));
 }
}
assert.equal(calls,6);
scene.updateMatrixWorld();
const cam=new THREE.PerspectiveCamera(65,16/9,0.1,2000);
let total=0,kept=0;
for(let i=0;i<360;i++){
 cam.position.set(4,12,65);cam.rotation.y=i*Math.PI/180;cam.updateMatrixWorld();
 const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 scene.traverse(ch=>{if(!ch.isInstancedMesh)return;
 const n=(ch.geometry.index?.count||ch.geometry.attributes.position.count)*ch.count/3;
 total+=n;if(!ch.frustumCulled||fr.intersectsObject(ch))kept+=n;});
}
assert.equal(total/360,556652);
assert(kept>0 && kept<total);
console.log({total:total/360,avg:kept/360,calls});
let fallback=0;
global.fetch=async()=>new Response('invalid');
const warn=console.warn;console.warn=()=>{};
await fresh.loadGLB({load(url,ready){assert(url.includes('skyscraper_wave.glb'));fallback++;ready({})}},'skyscraper_wave.glb',new Map());
console.warn=warn;assert.equal(fallback,1);
console.log('passed');
})().catch(e=>{console.error(e);process.exit(1)});
