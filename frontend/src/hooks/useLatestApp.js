'use client';
import {useEffect,useState} from 'react';
export function useLatestApp(){
 const [url,setUrl]=useState(''),[status,setStatus]=useState('loading'),[retryCount,setRetryCount]=useState(0);
 useEffect(()=>{
 let cancelled=false,controller,timer,wake;
 setStatus('loading');setUrl('');
 async function run(){for(let attempt=0;attempt<4;attempt++){
 if(cancelled)return;
 controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
 try{const r=await fetch('https://core.tmcopars.ir/core/client/mobile/app/latest/',{signal:controller.signal,cache:'no-store'});if(!r.ok)throw Error(`HTTP ${r.status}`);const data=await r.json();if(!data?.app_file)throw Error('Missing APK');const full=new URL(data.app_file,'https://core.tmcopars.ir');if(full.protocol!=='https:')throw Error('Invalid APK URL');if(!cancelled){setUrl(full.href);setStatus('ready')}return;}
 catch(e){if(cancelled)return;if(attempt===3){setStatus('error');return;}}
 finally{clearTimeout(timeout);controller=null;}
 await new Promise(resolve=>{wake=resolve;timer=setTimeout(resolve,[1000,2000,4000][attempt]);});
 }}run();return()=>{cancelled=true;controller?.abort();clearTimeout(timer);wake?.();};
 },[retryCount]);return {url,status,retry:()=>setRetryCount(n=>n+1)};
}
