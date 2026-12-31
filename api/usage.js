const {list,get}=require('@vercel/blob');
module.exports=async(req,res)=>{
 try{
  const blobs=[];let cursor;
  do{
   const page=await list({prefix:'events/',limit:1000,cursor});
   blobs.push(...page.blobs);cursor=page.hasMore?page.cursor:undefined;
  }while(cursor&&blobs.length<5000);
  const batches=await Promise.all(blobs.slice(-2000).map(async b=>{
   try{const r=await get(b.pathname,{access:'private'});if(!r||r.statusCode!==200)return[];
    return JSON.parse(await new Response(r.stream).text())}catch{return[]}
  }));
  const ev=batches.flat().sort((a,b)=>a.ts-b.ts);
  const uniq=(rows,k)=>new Set(rows.map(r=>r[k]).filter(Boolean)).size;
  const count=t=>ev.filter(e=>e.t===t).length;
  const opens=ev.filter(e=>e.t==='page_open');
  const sessions={};
  ev.forEach(e=>{if(!e.s)return;const s=sessions[e.s]||(sessions[e.s]={max:-1,total:e.total||13,dur:0,scroll:0,slides:new Set()});
   if(e.total)s.total=e.total;
   if(e.t==='slide_view'&&e.slide!=null){s.slides.add(e.slide);s.max=Math.max(s.max,e.slide)}
   if(e.t==='session_end'){if(e.slide!=null)s.max=Math.max(s.max,e.slide);s.dur=Math.max(s.dur,e.dur||0);s.scroll=Math.max(s.scroll,e.scroll||0)}});
  const sess=Object.values(sessions);
  const totalSlides=Math.max(13,...sess.map(s=>s.total||0));
  const funnel=Array.from({length:totalSlides},(_,i)=>({slide:i+1,sessions:sess.filter(s=>s.slides.has(i)).length}));
  const tally=(rows,key)=>{const m={};rows.forEach(r=>{const k=r[key];if(k)m[k]=(m[k]||0)+1});
   return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,n])=>({k,n}))};
  const daily={};opens.forEach(e=>{const d=new Date(e.ts).toISOString().slice(0,10);daily[d]=(daily[d]||0)+1});
  const memberViews=ev.filter(e=>e.t==='member_view');
  res.setHeader('cache-control','no-store');
  return res.status(200).json({
   updated:new Date().toISOString(),events:ev.length,batches:blobs.length,
   opens:opens.length,uniques:uniq(opens,'v'),sessions:sess.length,
   completion:sess.length?Math.round(sess.filter(s=>s.max>=s.total-1).length/sess.length*100):0,
   avgReach:sess.length?Math.round(sess.reduce((a,s)=>a+(s.max+1)/s.total,0)/sess.length*100):0,
   avgDuration:sess.length?Math.round(sess.reduce((a,s)=>a+s.dur,0)/sess.length):0,
   avgScroll:sess.length?Math.round(sess.reduce((a,s)=>a+s.scroll,0)/sess.length):0,
   funnel,
   clicks:{share:count('share_click'),copy:count('copy_link'),download:count('download_card'),
    join:count('join_click'),music:count('music_toggle'),compare:count('compare'),replay:count('replay')},
   shareChannels:tally(ev.filter(e=>e.t==='share_click'),'channel'),
   joinWhere:tally(ev.filter(e=>e.t==='join_click'),'where'),
   searches:count('search'),searchFound:ev.filter(e=>e.t==='search'&&e.found).length,
   memberViews:memberViews.length,topMembers:tally(memberViews,'slug'),
   referrers:tally(opens,'ref'),devices:tally(opens,'device'),countries:tally(opens,'country'),
   daily:Object.entries(daily).sort().map(([d,n])=>({d,n}))
  });
 }catch(e){console.error('usage',e&&e.message);return res.status(500).json({error:'usage unavailable'})}
};
