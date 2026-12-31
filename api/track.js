const crypto=require('crypto');
const {put}=require('@vercel/blob');
const TYPES=new Set(['page_open','slide_view','search','member_view','share_click','copy_link','download_card','join_click','music_toggle','compare','replay','session_end']);
const hash=s=>crypto.createHash('sha256').update('recap-analytics-v1:'+String(s||'')).digest('hex').slice(0,24);
const clean=(v,n=40)=>String(v==null?'':v).replace(/[^a-zA-Z0-9 _.\/-]/g,'').slice(0,n);
module.exports=async(req,res)=>{
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 try{
  let body=req.body;
  if(typeof body==='string')body=JSON.parse(body||'{}');
  const events=Array.isArray(body&&body.events)?body.events.slice(0,50):[];
  if(!events.length)return res.status(400).json({error:'no events'});
  const ua=String(req.headers['user-agent']||'');
  const device=/mobile|iphone|android/i.test(ua)?'mobile':/tablet|ipad/i.test(ua)?'tablet':'desktop';
  const country=clean(req.headers['x-vercel-ip-country']||'',2).toUpperCase()||null;
  let ref=null;try{ref=new URL(String(body.ref||'')).hostname}catch{}
  const now=Date.now();
  const rows=events.filter(e=>e&&TYPES.has(e.t)).map(e=>({
   t:e.t,ts:now,
   v:hash(body.vid),s:hash(body.sid),
   slide:Number.isFinite(+e.slide)?Math.max(0,Math.min(30,+e.slide)):null,
   total:Number.isFinite(+e.total)?Math.max(1,Math.min(30,+e.total)):null,
   slug:e.slug?clean(e.slug,60):null,
   channel:e.channel?clean(e.channel,20):null,
   where:e.where?clean(e.where,20):null,
   found:typeof e.found==='boolean'?e.found:null,
   on:typeof e.on==='boolean'?e.on:null,
   dur:Number.isFinite(+e.dur)?Math.max(0,Math.min(86400,Math.round(+e.dur))):null,
   scroll:Number.isFinite(+e.scroll)?Math.max(0,Math.min(100,Math.round(+e.scroll))):null,
   path:clean(e.path||'/',80),
   ref,device,country
  }));
  if(!rows.length)return res.status(400).json({error:'no valid events'});
  const day=new Date(now).toISOString().slice(0,10);
  await put(`events/${day}/${now}-${crypto.randomBytes(6).toString('hex')}.json`,JSON.stringify(rows),{access:'private',contentType:'application/json',addRandomSuffix:false});
  return res.status(202).json({ok:true,n:rows.length});
 }catch(e){console.error('track',e&&e.message);return res.status(500).json({error:'track failed'})}
};
