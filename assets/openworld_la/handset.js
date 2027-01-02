// Local phone. Communication is simulated and all user data stays in browser storage.
window.Handset=(()=>{
'use strict';
const base=new URL('./',document.currentScript.src);
const $=id=>document.getElementById(id),E=Metro.escape,save=Metro.store;
const apps=['Phone','Messages','Gmail','Camera','Maps','Compass','Photos','Settings','ChatGPT','Claude','Gemini','Arcade','Bank','Estates','Shopping','Music','WTT Pro','News','Market','Weather','Calculator','Clock','Notes','Flashlight','Garage','Tickets','Academy','Browser','Contacts','Video Call','Alerts','Calendar','Food','Social','Milestones','App Store'];
const icons='phone message-circle mail camera map compass images settings atom asterisk sparkles gamepad-2 landmark house shopping-bag headphones trophy newspaper chart-no-axes-combined cloud-sun calculator clock notebook-pen flashlight car ticket graduation-cap globe contact video bell calendar-days utensils messages-square medal store'.split(' ');
const colors='18b966 30bd50 388aff 637589 01ae8b 374259 ff7866 788394 107d69 d97750 5862e9 8a48e4 2159b7 e4933d fa4e6d f12462 029f90 ebb046 293b4e 0b93de 33475e ea564f e29c12 344257 017a90 e64677 315fcd 238bd9 8295ac 12ab61 df4553 ec4049 f47822 c54698 b88831 0a80f0'.split(' ');
const wallpapers=[
 'radial-gradient(ellipse at 90% 75%,#010d22 16%,#133c8b 34%,#36c1d1 38%,transparent 39%),radial-gradient(ellipse at 0% 40%,#23094f 11%,#713485 35%,#fd9180 56%,#ffbe80 57%,#355aa5 58%,#011332 85%)',
 'radial-gradient(ellipse at 30% 100%,#fda253,#c93545 43%,#290c3e 44%,#341d66 65%,#fd805d)',
 'radial-gradient(ellipse at 100% 60%,#21a695,#0b4755 40%,#50e7bd 41%,#032636 61%,#4382b5)',
 'linear-gradient(133deg,#675d7c,#243348,#111624)',
 'repeating-radial-gradient(ellipse at -10% 125%,#022e68 0%,#139ae7 18%,#51dfcd 20%,#133969 21%,#030a30 35%)',
 'repeating-radial-gradient(circle at 88% 58%,#ffff94 0%,#f57221 21%,#d52931 22%,#591053 31%,#1d1936 46%)',
 'repeating-linear-gradient(67deg,#004040,#09735b 18%,#4fd499 21%,#063d48 25%,#021c26 43%)'];
const prefs=Object.assign({wall:0,tone:1,brightness:100,light:false,silent:false,hidden:[],recent:[],log:[],orders:[],book:[],posts:[]},save('device')||{});
const firms=['OpenAI','Anthropic','Google','Billionaires','Festival Island','LA28 Arena'];
const names=['Infinity desk','Claude Gardens','Bay View info','Hills concierge','Island tickets','Coach Lin'];
const tips=['Take Infinity Avenue to Neural Way. Look up at the skybridges.','Visit the gardens and take the glass lift.','Try the Spectrum lift and switch the lighting patterns.','Find villas along Royal Crescent. Use Estates to check your balance.','Aurora costs $35. Lumina costs $12 for either deck.','Warm up with the Rally Lab tables before your next match.'];
const point=s=>Streets.points.find(p=>p.name.toLowerCase().includes(s.toLowerCase()));
let host,screen,view,stamp=0,timer,cleanup,app='',page=0,statusClock,photoWall='',lamp,music,prevContact=0;
const sync=()=>save('device',prefs);
const money=()=>formatCash(state.city.cash);
const time=()=>{const m=Math.round(openWorld.skyWeather.state.hour*60)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const locationName=()=>Metro.actor.x< -650?AIValley.label(Metro.actor.x,Metro.actor.z).split(' / ').pop().trim():Streets.snap(Metro.actor).e.r.name;
const icon=n=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+PocketIcons[n].map(([tag,a])=>'<'+tag+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>';
const el=(tag,parent,css,text)=>{const a=document.createElement(tag);a.className=css||'';if(text!=null)a.textContent=text;parent?.append(a);return a};
function button(p,label,fn,css='pRow'){
 const b=el('button',p,css,label);b.type='button';b.onclick=fn;return b
}
function iconButton(p,n,fn,title){
 const b=button(p,'',fn,'pIcon');b.innerHTML=icon(n);b.setAttribute('aria-label',title);return b
}
function tile(p,j){
 const b=button(p,'',()=>launch(apps[j]),'appTile');
 b.innerHTML='<span style="--tile:#'+colors[j]+'">'+icon(icons[j])+'</span><b>'+apps[j]+'</b>';b.dataset.app=apps[j];return b
}
function row(text,fn,detail,p=view){
 const b=button(p,text,fn);if(detail)el('small',b,'',detail);return b
}
function caption(text,p=view){return el('p',p,'pCaption',text)}
function hero(label,value,desc){
 const g=el('div',view,'pHero');el('small',g,'',label);el('strong',g,'',value);if(desc)el('div',g,'',desc);return g
}
function input(p,placeholder,value=''){
 const i=el('input',p,'');i.placeholder=placeholder;i.value=value;i.maxLength=480;return i
}
function consoleBar(p,placeholder,fn){
 const form=el('form',p,'pCompose'),q=input(form,placeholder);
 const send=iconButton(form,'send',null,'Send');send.type='submit';
 form.onsubmit=e=>{e.preventDefault();if(q.value.trim()){const s=q.value.trim();q.value='';fn(s)}};return q
}
function locate(p){if(p)Metro.open('map',p)}
function leave(){
 stamp++;clearInterval(timer);cleanup?.();cleanup=null;Tutor.stop()
}
function dismiss(){
 leave();clearInterval(statusClock);
 if(music){music.pause();music=null}
 if(host){host=null;screen=null;view=null}
}
function updateTheme(){
 if(!screen)return;
 screen.style.backgroundImage=photoWall||wallpapers[prefs.wall];screen.style.filter='brightness('+prefs.brightness+'%)';screen.classList.toggle('dayMode',prefs.light);
 $('framePocket').style.setProperty('--rim',['#ff8a38','#7f97ba','#c4c1c0','#373d44','#edeadc','#d4aa76'][prefs.tone])
}
function show(dialog,name){
 host=dialog;
 dialog.innerHTML='<div id="framePocket"><div id="pScreen"><header><b id="pTime"></b><button id="pIsland" aria-label="Quick settings"></button><b>▴ 5G ▰</b></header><div id="pBody"></div><footer><button id="pRecents">Recents</button><button id="pHome" aria-label="Home"></button><button id="pClose">Close</button></footer></div></div>';
 screen=$('pScreen');updateTheme();
 let start;
 screen.ontouchstart=e=>{start=e.touches[0].clientX};
 screen.ontouchend=e=>{
  const delta=e.changedTouches[0].clientX-start;
  if(!app&&Math.abs(delta)>60){page=delta<0?1:0;home()}
 };
 $('pHome').onclick=home;$('pClose').onclick=Metro.close;$('pIsland').onclick=()=>launch('Settings');
 $('pRecents').onclick=()=>launch('Recents');$('pTime').textContent=time();statusClock=setInterval(()=>{if($('pTime'))$('pTime').textContent=time()},900);
 if(name)launch(name);else home()
}
function home(){
 leave();app='';const b=$('pBody');b.replaceChildren();b.className='onHome';
 const hero=button(b,'',()=>launch('Weather'),'pWidget');
 hero.innerHTML='<small>'+E(locationName())+'</small><strong>'+time()+'</strong><div>'+E(openWorld.skyWeather.state.preset)+'　/　'+E(money())+'</div>';
 const grid=el('div',b,'appGrid');
 for(let j=4+page*16;j<20+page*16;j++)if(!prefs.hidden.includes(j)||j===35)tile(grid,j);
 const pages=el('div',b,'pPages');
 for(let i=0;i<2;i++)button(pages,i===page?'●':'○',()=>{page=i;home()},'dotPage').setAttribute('aria-label','Home page '+(i+1));
 if(!prefs.hidden.includes(11))button(pages,'2048',()=>{launch('Arcade');play(6)},'skyQuick').setAttribute('aria-label','Play Skyline 2048');
 const dock=el('div',b,'pDock');for(let j=0;j<4;j++)tile(dock,j)
}
function launch(name){
 if(name==='Maps'){Metro.open();return}
 leave();app=name;const generation=stamp;
 if(apps.includes(name)){
  prefs.recent=[name,...prefs.recent.filter(n=>n!==name)].slice(0,6);sync()
 }
 const body=$('pBody');body.replaceChildren();body.className='onApp';
 const bar=el('div',body,'appBar');iconButton(bar,'chevron-left',home,'Back to home');el('b',bar,'',name);iconButton(bar,'x',Metro.close,'Close phone');
 view=el('section',body,'appContent');
 const j=apps.indexOf(name);
 if(j>=8&&j<=10)return chat(name,generation);
 if(name==='Recents'){if(!prefs.recent.length)caption('Open an app to see it here.');for(const a of prefs.recent)row(a,()=>launch(a));return}
 if(j===11)return arcade();
 if(j===3)return cameraApp();
 if(j===6)return gallery(generation);
 if(j===20)return calculator();
 if(j===26)return academy();
 if([0,1,2,28,29,30].includes(j))return communication(j);
 if(j===7)return settings();
 if(j===12||j===13||j===14||j===18||j===32)return commerce(j);
 if(j===5){
  const angle=(360-Math.round(Metro.yaw*180/Math.PI)%360)%360;
  const card=hero('HEADING',angle+'° '+['N','NE','E','SE','S','SW','W','NW','N'][Math.round(angle/45)],locationName());
  const compass=el('div',card,'dial','↑');compass.style.transform='rotate('+angle+'deg)';
  caption('East '+Math.round(Metro.actor.x)+' m　 North '+Math.round(-Metro.actor.z)+' m');row('Open map',()=>Metro.open())
 }
 if(j===15){
  hero('FESTIVAL ISLAND','Lumina','Original carousel waltz');
  music ||= new Audio(new URL('coast/lumina.mp3',base).href);music.loop=true;music.volume=.3;
  row('Play / pause',()=>music.paused?music.play().catch(()=>caption('Could not start playback.')):music.pause());
  range('Volume',0,100,music.volume*100,v=>music.volume=v/100)
 }
 if(j===16){
  hero('PLAYER',state.playerName||'WTT athlete','City balance · '+money());
  caption('City passport · '+(state.city.valley||[]).filter(s=>s.startsWith('s:')).length+' of '+AIValley.landmarks.length);
  row('Rally Lab',()=>locate(point('Rally Lab')),'Training directions');row('Pocket Table Tennis',()=>play(3))
 }
 if(j===17){
  for(const [n,s] of [['Silicon Gate','Twin pylons connect Apple Park and Innovation Boulevard.'],['Lumina','Two decks of illuminated horses at Festival Island.'],['Google','Change the Spectrum display from the valley menu.'],['Helios','A privately owned telescope overlooks the city.']])row(n,()=>locate(point(n)),s)
 }
 if(j===19){
  hero('LOCAL WEATHER',openWorld.skyWeather.state.preset,time()+'　'+locationName());
  caption('Change the world weather');
  for(const [n,h] of [['Morning',8],['Midday',12],['Golden hour',17.7],['Night',22]])row(n,()=>{setOpenWorldHour(h);launch(name)});
  row('24-hour cycle',()=>{toggleOpenWorldCycle();launch(name)},openWorld.skyWeather.state.autoCycle?'On':'Off')
 }
 if(j===21){
  let elapsed=0,last=0;
  const m=hero('CITY TIME',time(),'Stopwatch'),res=el('strong',m,'','0.0 s');
  timer=setInterval(()=>res.textContent=((elapsed+(last?performance.now()-last:0))/1000).toFixed(1)+' s',100);
  row('Start / stop',()=>{if(last){elapsed+=performance.now()-last;last=0}else last=performance.now()});row('Reset',()=>{elapsed=last=0})
 }
 if(j===22){
  const field=el('textarea',view,'note');field.placeholder='Write a note…';field.value=save('note')||'';field.maxLength=8000;field.oninput=()=>save('note',field.value);caption('Saved automatically on this device.')
 }
 if(j===23){
  hero('TORCH',lamp?.visible?'On':'Off','A light on the game camera');
  row('Toggle flashlight',()=>{
   if(!lamp){lamp=new THREE.SpotLight(0xffedbc,3.1,55,.36,.5,1.1);scene.add(lamp,lamp.target);lamp.visible=false}
   lamp.visible=!lamp.visible;launch(name)
  })
 }
 if(j===24){
  const p=openWorld.maybach.state.pos;
  hero('ACTIVE CAR',getActiveVehicleSpec().shortName,Streets.snap(p).e.r.name);
  row('Locate car',()=>locate({x:p.x,z:p.z,name:'My vehicle',kind:'City'}));
  row('Manage garage',()=>{Metro.close();openAutoCityModal('garage')})
 }
 if(j===25){
  caption('Select a ride to navigate. Board and pay in the Festival Island menu.');
  row('Aurora　$35',()=>locate(point('Aurora Wheel')),'Four-minute skyline ride');row('Lumina　$12',()=>locate(point('Lumina Carousel')),'90 seconds · Two decks');
  row('Open district menu',()=>{Metro.close();valleyMenu()})
 }
 if(j===27){
  caption('Free City local directory');
  const q=input(view,'Search venues'),list=el('div',view);
  q.oninput=()=>{list.replaceChildren();for(const p of Streets.points.filter(p=>(p.info+p.name).toLowerCase().includes(q.value.toLowerCase())))row(p.name,()=>locate(p),p.info||p.kind,list)};q.oninput()
 }
 if(j===31){
  hero('DEVICE DATE',new Date().toLocaleDateString(),time()+' in Free City');
  const field=input(view,'Activity'),date=input(view,'Date');date.type='date';
  row('Save event',()=>{if(date.value&&field.value){prefs.book.push([date.value,field.value]);sync();launch(name)}});
  prefs.book.sort().forEach(([a,b],i)=>row(a,()=>{prefs.book.splice(i,1);sync();launch(name)},b+' · Tap to remove'))
 }
 if(j===33){
  caption('Private city feed · Only on this device');
  const q=input(view,'Write an update…');row('Add to feed',()=>{if(q.value){prefs.posts.unshift([time()+' · '+locationName(),q.value]);prefs.posts.length=Math.min(25,prefs.posts.length);sync();launch(name)}});
  for(const [a,b] of prefs.posts)hero(a,b)
 }
 if(j===34){
  const owned=AIValley.homes.filter((_,i)=>state.city.valley?.includes('home'+i)).length;
  hero('CITY PASSPORT',owned+' / 10 homes',(state.city.valley||[]).filter(n=>n.startsWith('s:')).length+' attractions found');
  for(const [i,n] of Arcade.names.entries())row(n,()=>play(i),'Best · '+(save('score'+i)||0))
 }
 if(j===35){
  caption('Manage optional home-screen apps. Your data is preserved.');
  for(let i=8;i<35;i++)row(apps[i],()=>{if(prefs.hidden.includes(i))prefs.hidden=prefs.hidden.filter(n=>n!==i);else prefs.hidden.push(i);sync();launch(name)},prefs.hidden.includes(i)?'Add to home':'Remove from home')
 }
}
function range(title,min,max,value,cb){
 const l=el('label',view,'pRow',title),i=el('input',l);i.type='range';i.min=min;i.max=max;i.value=value;i.oninput=()=>cb(+i.value)
}
function settings(){
 range('Screen brightness',40,110,prefs.brightness,v=>{prefs.brightness=v;sync();updateTheme()});
 row('Appearance',()=>{prefs.light=!prefs.light;updateTheme();sync();launch('Settings')},prefs.light?'Light':'Dark');
 row('Wallpaper',()=>{prefs.wall=(prefs.wall+1)%4;photoWall='';sync();updateTheme();home()},'Next colour');
 row('Frame finish',()=>{prefs.tone=(prefs.tone+1)%6;sync();updateTheme();launch('Settings')},['Orange','Blue','Silver','Graphite','Pearl','Gold'][prefs.tone]);
 row('Ultra FX',()=>{toggleOpenWorldUltraFX();launch('Settings')},state.openWorld.ultraFx?'Enabled':'Disabled');
 row('AI memory',async()=>{await Tutor.release();caption('Idle model released. Download stays cached.')},'Unload the idle model');
 row('Lock phone',()=>{view.replaceChildren();hero('LOCKED',time(),locationName());row('Unlock',home)});
 caption('Free City OS　1.0 / Local storage')
}
function communication(j){
 if(j===2||j===30){
  hero(j===2?'GMAIL · GAME INBOX':'ALERTS','Free City','Local messages only');
  for(const [a,b] of prefs.log)row(a,()=>launch('Bank'),b);
  for(const i of [4,2,3])row(names[i],()=>locate(point(firms[i])),tips[i]);return
 }
 if(j===1){
  const select=el('select',view);names.forEach((n,i)=>{const opt=el('option',select,'',n);opt.value=i});select.value=prevContact;select.onchange=()=>{prevContact=+select.value;launch('Messages')};
  const log=save('msg'+prevContact)||[],feed=el('div',view,'feed');
  const bubble=(a,b)=>el('p',feed,'bubble '+(a?'out':''),b);
  bubble(false,tips[prevContact]);log.forEach(([a,b])=>bubble(a,b));
  consoleBar(view,'Ask for directions…',s=>{
   const a=prevContact,reply=/where|route|directions/i.test(s)?Streets.snap(point(firms[a])).e.r.name+' · Tap Directions below.':tips[a];
   log.push([1,s],[0,reply]);save('msg'+a,log.slice(-20));launch('Messages')
  });row('Directions',()=>locate(point(firms[prevContact])));feed.scrollTop=feed.scrollHeight;return
 }
 caption('In-game contacts · Local simulation');
 for(const [i,n] of names.entries()){
  row(n,()=>{
   prevContact=i;view.replaceChildren();const a=hero(j===29?'VIDEO LINK':'IN CALL',n,'555 010'+i);
   if(j===29)el('div',a,'caller',n[0]);caption(tips[i]);
   const status=caption('Connected');let sec=0;timer=setInterval(()=>status.textContent='Connected · '+(++sec)+' s',1000);
   row('Directions',()=>locate(point(firms[i])));row('Message',()=>launch('Messages'));row('Hang up',()=>launch(apps[j]))
  },'555 010'+i+'　·　Call')
 }
}
function commerce(j){
 const owned=i=>(state.city.valley||[]).includes('home'+i);
 if(j===12){hero('FREE CITY BANK',money(),'In-game funds');caption('Phone transactions');if(!prefs.log.length)caption('No phone purchases yet.');for(const [a,b] of prefs.log)caption(a+'　'+b);return}
 if(j===13){
  caption('Check ownership and navigate to visit. Purchase at Billionaires’ Hills.');
  AIValley.homes.forEach((name,i)=>row(name,()=>locate(point(name)),(owned(i)?'Owned':formatCash(AIValley.prices[i]))+'　·　'+point(name).info));return
 }
 if(j===18){
  caption('Practice market · Fictional companies · No money at risk');
  const day=Math.floor(openWorld.skyWeather.state.hour*2);
  for(const [i,s] of ['Vista','Orchid','Pavilion'].entries()){
   const price=+(100+i*28+17*Math.sin(day*.6+i)).toFixed(2),entry=save('stock'+i);
   row(s+'　$'+price,()=>{save('stock'+i,entry?null:price);launch('Market')},entry?'Paper return '+((price/entry-1)*100).toFixed(1)+'% · Clear':'Track from current price')
  }return
 }
 hero('CITY WALLET',money(),'In-game cash');
 const items=j===32?[['Coffee',8],['Noodle bowl',18],['Sushi box',28]]:[['Ocean wallpaper',50],['Sunset wallpaper',50],['Jade wallpaper',50]];
 items.forEach(([item,cost],i)=>{
  const has=j===14&&prefs.orders.includes(item);
  row(item,()=>{
   if(!has){
    if(state.city.cash<cost){caption('Insufficient balance.');return}
    if(!confirm('Spend '+formatCash(cost)+' in game on '+item+'?'))return;
    state.city.cash-=cost;saveProgress();updateCityCashUI();prefs.log.unshift([item,'−'+formatCash(cost)+' · '+time()]);prefs.log.length=Math.min(prefs.log.length,40);
    if(j===14)prefs.orders.push(item)
   }
   if(j===14){prefs.wall=4+i;photoWall='';updateTheme()}
   sync();launch(apps[j]);caption(j===14?'Wallpaper applied.':'Delivered · '+item+' added to your receipt list.')
  },has?'Apply':formatCash(cost))
 })
}
function chat(name,generation){
 const log=save('chat'+name)||[];
 caption(name+' theme · Shared offline assistant. No account. Generated answers can be wrong.');
 const tools=el('div',view,'pChips'),feed=el('div',view,'feed');
 const bubble=(out,text)=>{const b=el('p',feed,'bubble '+(out?'out':''),text);feed.scrollTop=feed.scrollHeight;return b};
 for(const a of log)bubble(a.role==='user',a.content);
 let busy=false;
 const progress=(b,text)=>{b.textContent=text;feed.scrollTop=feed.scrollHeight};
 const send=async q=>{
  if(busy)return;busy=true;
  bubble(true,q);const b=bubble(false,'Thinking…');let value,dest;
  try{
   const result=await Tutor.ask(q,name,log,s=>progress(b,s));
   value=typeof result==='string'?result:result.text;dest=result?.dest;
  }catch(err){console.warn(err);value='The local engine could not run. Try a shorter prompt, or use the built-in maths and history tools.'}
  if(stamp!==generation)return;
  busy=false;progress(b,value||'Stopped');
  if(dest)row('Open route',()=>locate(dest),'',feed);
  log.push({role:'user',content:q},{role:'assistant',content:value||'Stopped'});save('chat'+name,log.slice(-18));feed.scrollTop=feed.scrollHeight
 };
 const shortcuts=[['Maths','Solve 2x^2-7x+3=0'],['History','What caused World War I?'],['GPS','Directions to Google'],['Stats','Mean 5, 7, 8, 12, 18']];
 for(const [text,q] of shortcuts)button(tools,text,()=>send(q),'chip');
 if(!save('model'))button(tools,'Install AI',async e=>{
  if(busy||!confirm('Download about 109 MB once for offline English generation? Free, stored in this browser.'))return;
  busy=true;const b=bubble(false,'Installing…');
  try{await Tutor.install(s=>progress(b,s));e.target.remove();button(tools,'Stop',()=>Tutor.stop(),'chip');progress(b,'SmolLM2 135M ready. Ask a short question in English.')}
  catch(err){console.warn(err);progress(b,'Could not install. Check your connection, storage and WebAssembly support.')}
  busy=false
 },'chip');
 else button(tools,'Stop',()=>Tutor.stop(),'chip');
 button(tools,'Clear',()=>{save('chat'+name,[]);launch(name)},'chip');
 if(!log.length)bubble(false,({ChatGPT:'Ask me to solve an equation or check your city budget.',Claude:'Explore a history topic and practise explaining causes.',Gemini:'Find a city landmark or plan a route.'})[name]);
 consoleBar(view,'Ask a question',send);feed.scrollTop=feed.scrollHeight
}
function calculator(){
 const field=input(view,'2x^2 - 7x + 3 = 0'),answer=caption('Radians · log is natural log · type an equation to solve');
 const solve=async()=>{answer.textContent=await Tutor.solve(field.value)};
 field.onkeydown=e=>{if(e.key==='Enter')solve()};
 const keys=el('div',view,'keypad');
 for(const n of 'C ( ) ⌫ 7 8 9 / 4 5 6 * 1 2 3 - 0 . ^ + x pi sqrt( ='.split(' '))button(keys,n,()=>{
  if(n==='=')return solve();field.value=n==='C'?'':n==='⌫'?field.value.slice(0,-1):field.value+n
 },'chip');
 row('Solve expression',solve);row('Study with AI',()=>launch('ChatGPT'))
}
function academy(){
 let idx=0;
 const show=()=>{
  const [q,a,h]=Tutor.problems[idx];view.replaceChildren();hero('DSE PRACTICE  /  '+(idx+1)+' OF '+Tutor.problems.length,q);
  const f=input(view,'Numeric answer'),out=caption('');row('Check answer',()=>{
   const ok=f.value.trim()!==''&&Math.abs(Number(f.value)-a)<1e-6;
   out.textContent=ok?'Correct! '+h:'Try again. '+h;
   if(ok)save('exercise'+idx,true)
  });
  row('Next question',()=>{idx=(idx+1)%Tutor.problems.length;show()});
  caption(Tutor.problems.filter((_,i)=>save('exercise'+i)).length+' questions solved · Original practice set');
  row('History library',()=>{view.replaceChildren();for(const [a,b] of Tutor.history){const d=el('details',view,'pRow');el('summary',d,'',a.split('|')[0]);caption(b,d)}})
 };show()
}
function album(action,obj){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('wtt-camera',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('frames',{keyPath:'id'});
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,t=db.transaction('frames','readwrite'),store=t.objectStore('frames');
   const result=obj===undefined?store[action]():store[action](obj);
   t.oncomplete=()=>{db.close();resolve(result.result)};t.onabort=()=>reject(t.error)
  }
 })
}
let preview,zoom=1,filter='none';
function copyFrame(){
 if(!preview)return;
 const a=renderer.domElement,g=preview.getContext('2d'),w=a.width/zoom,h=a.height/zoom;
 g.filter=filter;g.drawImage(a,(a.width-w)/2,(a.height-h)/2,w,h,0,0,preview.width,preview.height)
}
function cameraApp(){
 preview=el('canvas',view,'pPreview');preview.width=Math.min(1440,renderer.domElement.width);preview.height=preview.width*renderer.domElement.height/renderer.domElement.width;
 const start=stamp,tools=el('div',view,'pChips'),note=caption('Game camera · Drag to look around');
 const ow=state.openWorld,before=[ow.camYaw,ow.camPitch,ow.camDist];
 let anchor,recorder,stopAfter;
 const walk=!Metro.driving&&!Coast.active&&!AIValley.above;
 preview.style.touchAction='none';
 preview.onpointerdown=e=>{if(walk){anchor=[e.clientX,e.clientY,ow.camYaw,ow.camPitch];preview.setPointerCapture(e.pointerId)}};
 preview.onpointermove=e=>{
  if(!anchor||!preview.hasPointerCapture(e.pointerId))return;
  ow.camYaw=anchor[2]+(e.clientX-anchor[0])*.012;
  ow.camPitch=THREE.MathUtils.clamp(anchor[3]+(e.clientY-anchor[1])*.006,-.64,1.12)
 };
 if(walk)button(tools,'Flip',()=>{ow.camYaw+=Math.PI;ow.camDist=ow.camDist===2.1?before[2]:2.1;ow.camPitch=.04},'chip');
 for(const n of [1,2,5,10])button(tools,n+'×',()=>{zoom=n;note.textContent='Digital zoom · '+n+'×'},'chip');
 for(const [s,f] of [['Natural','none'],['Film','contrast(1.12) sepia(.28)'],['Mono','grayscale(1)'],['Night','brightness(1.65) saturate(1.35)']])button(tools,s,()=>filter=f,'chip');
 const shutter=button(view,'●',async()=>{
  try{
   const data=preview.toDataURL('image/jpeg',.92);
   await album('put',{id:Date.now(),data,label:locationName()+'　·　'+time()});note.textContent='Saved to Photos'
  }catch{note.textContent='Photo storage unavailable.'}
 },'shutter');shutter.setAttribute('aria-label','Capture photo');
 if(window.MediaRecorder&&preview.captureStream)button(tools,'Record',e=>{
  if(recorder?.state==='recording'){recorder.stop();return}
  const frames=[],stream=preview.captureStream(20);
  try{
   recorder=new MediaRecorder(stream);
   const b=e.target;
   recorder.ondataavailable=o=>{if(o.data.size)frames.push(o.data)};
   recorder.onstop=async()=>{
    clearTimeout(stopAfter);stream.getTracks().forEach(tr=>tr.stop());
    b.textContent='Record';
    if(!frames.length){note.textContent='Recording empty';return}
    const video=new Blob(frames,{type:frames[0].type});
    try{await album('put',{video,id:Date.now(),label:locationName()+'  ·  Silent clip'});if(stamp===start)note.textContent='Clip saved in Photos'}
    catch{note.textContent='Video storage unavailable.'}
   };
   recorder.start();note.textContent='Recording · up to 15 seconds';b.textContent='Stop';
   stopAfter=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},15000)
  }catch{stream.getTracks().forEach(tr=>tr.stop());note.textContent='Recording unavailable on this device.'}
 },'chip');
 row('View photos',()=>launch('Photos'));
 cleanup=()=>{
  if(recorder?.state==='recording')recorder.stop();
  if(walk)[ow.camYaw,ow.camPitch,ow.camDist]=before;
  preview=null;zoom=1;filter='none'
 }
}
async function gallery(generation){
 const temporary=[];cleanup=()=>temporary.forEach(s=>URL.revokeObjectURL(s));
 try{
  const list=await album('getAll');if(stamp!==generation)return;
  if(!list.length){caption('No photos yet.');row('Open camera',()=>launch('Camera'));return}
  for(const pic of list.reverse()){
   const img=el(pic.video?'video':'img',view,'pPreview');
   if(pic.video){img.src=URL.createObjectURL(pic.video);temporary.push(img.src);img.controls=true;img.playsInline=true}
   else img.src=pic.data;
   caption(pic.label);
   const group=el('div',view,'pChips');const link=el('a',group,'chip','Download');link.href=img.src;link.download='City-'+pic.id+(pic.video?pic.video.type.includes('mp4')?'.mp4':'.webm':'.jpg');
   if(!pic.video)button(group,'Wallpaper',()=>{photoWall='url('+pic.data+')';updateTheme();home()},'chip');
   button(group,'Delete',async()=>{if(confirm('Delete this local entry?')){await album('delete',pic.id);if(stamp===generation)launch('Photos')}},'chip')
  }
 }catch{caption('Photo storage unavailable.')}
}
function arcade(){
 hero('FREE CITY','Pocket Arcade','Eight games · Local high scores');
 for(const [j,n] of Arcade.names.entries())row(n,()=>play(j),'High score · '+(save('score'+j)||0))
}
function play(j){
 leave();view.replaceChildren();cleanup=Arcade.start(j,view,()=>launch('Arcade'))
}
function light(){
 if(lamp?.visible){
  lamp.position.copy(camera.position);camera.getWorldDirection(lamp.target.position);
  lamp.target.position.add(lamp.position);lamp.target.updateMatrixWorld()
 }
}
return {show,dismiss,launch,copyFrame,light,apps,exit(){if(lamp)lamp.visible=false;Tutor.release()}}
})();
