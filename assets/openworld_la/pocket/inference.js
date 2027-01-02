// Explicit opt-in. Cache the local runtime, wasm and original split GGUF together.
const base=new URL('.',import.meta.url);
let loading,model,controller,running=false;
const read=async(name)=>{
 const url=new URL(name,base).href;
 const cache=await caches.open('wtt-smol-135-v1');
 const entry=await cache.match(url);
 if(entry)return entry;
 const response=await fetch(url);
 if(!response.ok)throw Error('Missing '+name);
 await cache.put(url,response.clone());
 return response
};
async function engine(progress){
 const js=await (await read('index.min.js')).blob();
 const wasm=await (await read('wllama.wasm')).blob();
 const url=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
 const wasmURL=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'}));
 try{
  const {Wllama}=await import(url),chunks=[];
  for(let i=0;i<5;i++){
   progress('Preparing offline model  ·  '+(i+1)+' / 5');
   chunks.push(await (await read('smol-0'+i+'.bin')).blob())
  }
  const file=new Blob(chunks);
  if(file.size!==105454432)throw Error('Incomplete model');
  const instance=new Wllama({'single-thread/wllama.wasm':wasmURL},{logger:{log(){},debug(){},warn(){},error:console.error}});
  await instance.loadModel([file],{n_ctx:768,n_threads:1,n_batch:64,seed:841});
  model=instance;return model
 }finally{URL.revokeObjectURL(url);URL.revokeObjectURL(wasmURL)}
}
export async function prepare(progress){
 if(model)return model;
 try{return await (loading ||= engine(progress))}catch(e){loading=null;throw e}
}
export async function ask(prompt,history,progress){
 if(running)return 'Another answer is being generated. Try again shortly.';
 running=true;controller=new AbortController();
 try{
  const m=await prepare(progress);
  const messages=[{role:'system',content:'You are a helpful tutor. Give a short accurate answer in English. Say when unsure.'},...history.slice(-2).map(a=>({role:a.role,content:a.content.slice(0,185)})),{role:'user',content:prompt.slice(0,460)}];
  const text=messages.map(a=>'<|im_start|>'+a.role+'\n'+a.content.replaceAll('<|','')+'<|im_end|>\n').join('')+'<|im_start|>assistant\n';
  if(controller.signal.aborted)return '';
  if((await m.tokenize(text)).length>616)return 'Please ask a shorter question in English.';
  const response=await m.createCompletion(text,{nPredict:135,abortSignal:controller.signal,sampling:{temp:.28,top_k:28,top_p:.9,penalty_repeat:1.15},onNewToken:(_,__,str)=>progress(str)});
  return response.split('<|')[0].trim()
 }finally{running=false;controller=null}
}
export function stop(){controller?.abort()}
export async function release(){
 stop();if(model&&!running){await model.exit();model=loading=null}
}
