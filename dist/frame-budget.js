// Reuse a single in-flight download per file. Release parsed objects to
// the first sector builder, which may mutate them. Never cache failed loads.
export function firstDownloads(load){
 const pending=new Map();
 return {
  warm(paths,connection){
   if(connection?.saveData||/2g|3g/.test(connection?.effectiveType))return;
   for(const url of Object.values(paths)){
    if(pending.has(url))continue;
    const job=load(url,'Carte indisponible').catch(()=>null);
    pending.set(url,job);
   }
  },
  async take(url,message){
   const job=pending.get(url);
   pending.delete(url);
   return job&&(await job)||load(url,message);
  }
 };
}

export function pixelBudget(mode,light){
 if(mode==='minimum')return light?320000:590000;
 if(mode==='fluid')return light?530000:1160000;
 if(light&&mode==='balanced')return 950000;
 return Infinity;
}

// Collect actual frame intervals, including stalls. Only active gameplay
// contributes. No server, personal data or persistent storage.
export function frameReport(){
 let last=null,total=0;
 const samples=[];
 return (ms,active)=>{
  if(!active){last=null;return;}
  const before=last;last=ms;
  if(before===null||ms<=before)return;
  samples.push(ms-before);total+=ms-before;
  if(total<5000)return;
  samples.sort((a,b)=>a-b);
  const n=samples.length,at=p=>Math.round(samples[Math.ceil(n*p)-1]);
  const result={fps:Math.round(n*10000/total)/10,median:at(.5),p95:at(.95),stalls:samples.filter(v=>v>100).length};
  samples.length=0;total=0;
  return result;
 };
}
