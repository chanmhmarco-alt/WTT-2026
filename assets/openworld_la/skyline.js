// Number Fusion's 4 × 4 puzzle, with a persistent 2048 challenge.
window.Skyline2048=(()=>{
'use strict';
const palette=['#c9f9f8','#81e6ef','#6fbaff','#aaa2ff','#e19afc','#ff88a1','#ffa879','#ffdb76','#c7f275','#74f3bd','#fff1a0'];
const directions=['Left','Up','Down','Right'];
const isCount=v=>Number.isSafeInteger(v)&&v>=0;
function valid(s){
 return isCount(s?.moves)&&isCount(s.score)&&typeof s.continued==='boolean'&&
  Array.isArray(s.cells)&&s.cells.length===16&&s.cells.filter(Boolean).length>=2&&
  s.cells.every(v=>v===0||(isCount(v)&&v>=2&&Number.isInteger(Math.log2(v))))
}
function spawn(cells){
 const open=cells.map((n,i)=>n?-1:i).filter(i=>i>=0);
 const k=open[Math.floor(Math.random()*open.length)];
 cells[k]=Math.random()<.9?2:4;
 return k
}
function fresh(){
 const cells=Array(16).fill(0);spawn(cells);spawn(cells);
 return {cells,score:0,moves:0,continued:false}
}
function blocked(cells){
 return cells.every((v,i)=>v&&(i%4===3||v!==cells[i+1])&&v!==cells[i+4])
}
// Read each line from its leading edge. Consume both inputs of a merge
// together so the new tile can only merge again on the following turn.
function slide(old,key){
 const cells=Array(16).fill(0),paths=[];
 let gain=0;
 for(let j=0;j<4;j++){
  const idx=[0,1,2,3].map(i=>key==='Left'?4*j+i:key==='Right'?4*j+3-i:key==='Up'?j+4*i:j+12-4*i);
  const src=idx.filter(i=>old[i]);
  let k=0;
  for(let i=0;i<src.length;i++){
   const from=src[i],to=idx[k++],pair=old[from]===old[src[i+1]];
   cells[to]=old[from]*(pair?2:1);
   paths.push({from,to,pair});
   if(pair){gain+=cells[to];paths.push({from:src[++i],to,pair})}
  }
 }
 return cells.some((v,i)=>old[i]!==v)?{cells,gain,paths}:null
}
function panorama(){
 let buildings='';
 for(let i=0;i<11;i++){
  const x=137+i*17,h=[9,16,24,35,24,46,29,18,32,14,23][i];
  buildings+='<g transform="translate('+x+' '+(74-h)+')"><path fill="#121d42" d="M0 0h15v'+h+'H0zM4 0v-4h7v4z"/>';
  for(let y=4;y<h-3;y+=6)buildings+='<path class="windows" d="M3 '+y+'h3m3 0h3" stroke-width="2"/>';
  buildings+='</g>'
 }
 return '<svg aria-hidden="true" viewBox="0 0 320 74" preserveAspectRatio="xMaxYMax meet"><circle cx="255" cy="46" r="31" fill="#ffdf94"/><path fill="#b25591" d="M115 74l64-35 38 20 36-14 25 9 42-28v48z"/>'+buildings+'</svg>'
}
function start(parent,back){
 const saved=Metro.store('skyline1');
 let round=valid(saved?.round)?saved.round:fresh();
 let previous=valid(saved?.round)&&valid(saved.previous)?saved.previous:null;
 let best=Metro.store('score6'),prompt='',pointer=null;
 best=Math.max(isCount(best)?best:0,round.score);
 const root=document.createElement('section');
 root.className='skyGame';
 root.innerHTML=`<div class="skyView">
  <div class="skyBanner">${panorama()}<b>SKYLINE</b><strong>2048</strong></div>
  <div class="skyStats" aria-live="polite"><div>Score<b></b></div><div>Best<b></b></div><div>Moves<b></b></div></div>
  <div class="skySquare"><div class="skyBoard" role="img"></div>
   <div class="skyPrompt" hidden><b></b><button></button><button></button></div>
  </div>
  <div class="skyTools">
   <div class="skyHint">Swipe or use arrows · Merge to 2048</div>
   <div class="pad"></div>
   <div class="skyActions"><button>All games</button><button>Undo</button><button>New game</button></div>
  </div></div>`;
 parent.append(root);
 const find=s=>root.querySelector(s),board=find('.skyBoard'),overlay=find('.skyPrompt');
 const [all,undo,reset]=root.querySelectorAll('.skyActions button');
 const [yes,no]=overlay.querySelectorAll('button');
 const stats=root.querySelectorAll('.skyStats b');
 const lights=root.querySelectorAll('svg g');
 const tiles=Array.from({length:16},()=>board.appendChild(document.createElement('div')));
 function save(){
  if(round.score>best){best=round.score;Metro.store('score6',best)}
  Metro.store('skyline1',{round,previous})
 }
 function show(mode){
  prompt=mode;pointer=null;
  overlay.hidden=!mode;
  if(mode){
   const [title,action,choice]={
    win:['2048 reached!','Keep playing','New game'],
    over:['No moves left','New game','Undo'],
    restart:['Start over?','New game','Cancel']
   }[mode];
   overlay.firstChild.textContent=title;yes.textContent=action;no.textContent=choice;
   no.hidden=mode==='over'&&!previous
  }
  undo.disabled=!previous||!!mode;reset.disabled=!!mode;
  for(const key of find('.pad').children)key.disabled=!!mode
 }
 function render(move){
  const {cells,score,moves,continued}=round,max=Math.max(...cells);
  stats[0].textContent=score;stats[1].textContent=best;stats[2].textContent=moves;
  lights.forEach((g,i)=>g.classList.toggle('lit',i<Math.log2(max)));
  board.setAttribute('aria-label','Skyline 2048. '+[0,4,8,12].map(i=>cells.slice(i,i+4).map(v=>v||'empty').join(', ')).join('. '));
  const animate=move&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  tiles.forEach((tile,i)=>{
   const n=cells[i];
   tile.replaceChildren();
   if(!n)return;
   const face=tile.appendChild(document.createElement('b'));
   face.textContent=n;
   face.style.backgroundColor=palette[Math.min(palette.length,Math.log2(n))-1];
   if(n>=1000)face.style.fontSize=n>=10000?'5cqw':'7.1cqw';
   if(!animate)return;
   const arrivals=move.paths.filter(p=>p.to===i);
   if(arrivals.length!==1){
    face.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.08)',opacity:1},{transform:'scale(1)'}],
     {duration:145,delay:90,fill:'backwards'})
   }
   for(const {from,pair} of arrivals){
    const fly=pair?tile.appendChild(face.cloneNode()):face;
    if(pair){fly.textContent=n/2;fly.style.backgroundColor=palette[Math.min(palette.length,Math.log2(n/2))-1]}
    const dx=from%4-i%4,dy=Math.floor(from/4)-Math.floor(i/4);
    const anim=fly.animate([{transform:'translate('+dx*24.55+'cqw,'+dy*24.55+'cqw)'},{transform:'none'}],{duration:100,easing:'ease-out'});
    if(pair)anim.onfinish=()=>fly.remove()
   }
  });
  show(max>=2048&&!continued?'win':blocked(cells)?'over':'')
 }
 function play(key){
  if(prompt)return;
  const move=slide(round.cells,key);
  if(!move)return;
  previous=round;
  spawn(move.cells);
  round={...round,cells:move.cells,score:round.score+move.gain,moves:round.moves+1};
  save();render(move)
 }
 function restore(){if(previous){round=previous;previous=null;save();render()}}
 all.onclick=back;undo.onclick=restore;reset.onclick=()=>show('restart');
 yes.onclick=()=>{
  if(prompt==='win')round.continued=true;
  else{round=fresh();previous=null}
  save();render()
 };
 no.onclick=()=>{
  if(prompt==='over')restore();
  else if(prompt==='win'){round=fresh();previous=null;save();render()}
  else show('')
 };
 directions.forEach((name,i)=>{
  const btn=find('.pad').appendChild(document.createElement('button'));
  btn.setAttribute('aria-label',name);btn.dataset.arcadeKey='Arrow'+name;
  btn.textContent='←↑↓→'[i];btn.onclick=()=>play(name)
 });
 board.onpointerdown=e=>{
  if(!e.isPrimary||prompt||e.button!==0)return;
  board.setPointerCapture(e.pointerId);pointer=e
 };
 board.onpointercancel=board.onlostpointercapture=()=>{pointer=null};
 board.onpointerup=e=>{
  if(!pointer||pointer.pointerId!==e.pointerId)return;
  const dx=e.clientX-pointer.clientX,dy=e.clientY-pointer.clientY;
  pointer=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))>=14)play(Math.abs(dx)>Math.abs(dy)?dx>0?'Right':'Left':dy>0?'Down':'Up')
 };
 save();render();
 return ()=>root.remove()
}
return {start}
})();
