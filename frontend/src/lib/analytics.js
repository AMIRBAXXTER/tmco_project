const endpoint=process.env.NEXT_PUBLIC_EVENTS_URL || '/api/events/';
let viewed=false;
export function track(event_type){
 if(!['page_view','direct_click','bazaar_click','myket_click','sibapp_click'].includes(event_type))return;
 if(event_type==='page_view'){if(viewed)return;viewed=true;}
 void fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event_type}),keepalive:true,credentials:'omit'}).then(r=>{if(!r.ok)console.warn('Analytics HTTP',r.status)}).catch(e=>console.warn('Analytics unavailable',e));
}
