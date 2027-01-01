// Run from the repository root with Node 22+ and three@0.128.0. Image decoding is stubbed.
const fs=require('fs'),assert=require('assert'),vm=require('vm');
global.window=global.self=global;global.location={protocol:'https:'};
global.THREE=require('three');require('three/examples/js/loaders/GLTFLoader.js');
THREE.TextureLoader.prototype.load=function(url,ok){const t=new THREE.Texture();queueMicrotask(()=>ok(t));return t};
const paths=require('./court-sources.json');
const html=fs.readFileSync('index.html','utf8');
const source=html.split('<script>').find(s=>s.includes('window.WTTCourtAssets =')).split('</script>')[0];
const groups=JSON.parse(source.match(/const groups = (.*);/)[1]);
vm.runInThisContext(source);
const loader=new THREE.GLTFLoader();
let calls=0,parsed=0,originals=0,packed=0;
global.fetch=async url=>{
 calls++;
 const data=fs.readFileSync(url);
 packed+=data.length;
 return new Response(data);
};
async function check(key){
 const original=fs.readFileSync(paths[key]);
 originals+=original.length;
 const api={load(){throw Error('Unexpected fallback '+key)},parse(bytes,path,ok,fail){
   assert.deepStrictEqual(Buffer.from(bytes),original);
   loader.parse(bytes,path,ok,fail);
 }};
 const gltf=await WTTCourtAssets.load(api,key,'./'+paths[key]);
 assert(gltf.scene.children.length);parsed++;
 if(!key.endsWith('.glb'))assert(gltf.scene.getObjectByName('Hips'));
 if(key.startsWith('npc_fan')||key==='stadium_seat.glb'){
 let mesh;gltf.scene.traverse(o=>{if(o.isMesh)mesh=o});
 const originalGeo=mesh.geometry;
 const a=new THREE.InstancedMesh(originalGeo,mesh.material,2);
 const b=new THREE.InstancedMesh(originalGeo,mesh.material,2);
 WTTCourtAssets.sectorBounds(a,new THREE.Sphere(new THREE.Vector3(),3));
 WTTCourtAssets.sectorBounds(b,new THREE.Sphere(new THREE.Vector3(5,2,1),2));
 assert(a.geometry.attributes.position===b.geometry.attributes.position);
 assert(a.geometry.boundingSphere!==b.geometry.boundingSphere);
 assert(a.instanceMatrix!==b.instanceMatrix);
 }
}
(async()=>{
 for(const group of ['arena','la28',...Object.keys(groups).filter(k=>!['arena','la28'].includes(k))]){
 await Promise.all(Object.keys(groups[group][2]).map(check));
 }
 assert.equal(calls,11);assert.equal(parsed,33);
 console.log({calls,parsed,originals,packed});
 let fallback=0;
 const orig={load(url,ok){assert.equal(url,'./fallback.glb');fallback++;ok({})}};
 const go=()=>WTTCourtAssets.load(orig,'wang','./fallback.glb');
 const warn=console.warn;console.warn=()=>{};
 global.fetch=async()=>new Response('',{status:404});await go();
 global.fetch=async()=>new Response('corrupt');await go();
 global.fetch=async()=>new Response(fs.readFileSync('assets/court/'+groups.fan[0]+'.bin'));await go();
 global.DecompressionStream=undefined;await go();
 console.warn=warn;assert.equal(fallback,4);console.log('All fallbacks OK');
})().catch(e=>{console.error(e);process.exit(1)})
