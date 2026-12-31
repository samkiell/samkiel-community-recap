const fs=require('fs'),path=require('path');
function slugify(n){let x=String(n).toLowerCase().replace(/\+234[^0-9a-z]*([0-9]{4})/,'$1').normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');return x||'member'}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
module.exports=(req,res)=>{
 const slug=String((req.query&&req.query.slug)||'').toLowerCase();
 const old=slug.match(/^user-(\d{4})$/); if(old){res.setHeader('location','/u/'+old[1]);return res.status(308).send('')}
 if(['4825','samuel-ezekiel'].includes(slug)){res.setHeader('location','/u/richdev');return res.status(308).send('')}
 if(['6920','pac-man'].includes(slug)){res.setHeader('location','/u/pacman');return res.status(308).send('')}
 if(slug==='cyber-active'){res.setHeader('location','/u/cyberactive');return res.status(308).send('')}
 if(slug==='emerald-2'){res.setHeader('location','/u/emerald');return res.status(308).send('')}
 if(['emmanuel-090-designs','44th-being'].includes(slug)){res.setHeader('location','/u/44th-studio');return res.status(308).send('')}
 if(slug==='zo-ro-black-chain'){res.setHeader('location','/u/zoro');return res.status(308).send('')}
 if(slug==='konversant-precious-csc'){res.setHeader('location','/u/konversant-precious');return res.status(308).send('')}
 if(slug==='mitchio-sen'){res.setHeader('location','/u/mitchio');return res.status(308).send('')}
 if(slug==='mannie-csc'){res.setHeader('location','/u/mannie');return res.status(308).send('')}
 if(slug==='you'){res.setHeader('location','/');return res.status(308).send('')}
 if(slug==='44th-being'){res.setHeader('location','/u/44th-studio');return res.status(308).send('')}
 if(slug==='7494'){res.setHeader('location','/u/fwesh');return res.status(308).send('')}
 if(['eke','samkiel-2','samkiel-3','7158','samkiel-dev'].includes(slug)){res.setHeader('location','/u/samkiel');return res.status(308).send('')}
 if(false){res.setHeader('location','/u/samkiel');return res.status(308).send('')}
 let html=fs.readFileSync(path.join(process.cwd(),'index.html'),'utf8');
 let stats; try{stats=JSON.parse(fs.readFileSync(path.join(process.cwd(),'stats.json'),'utf8'))}catch{stats={membersList:[],members:565}}
 const REN={'Samkiel':'rich dev','Eke (¤_¤)':'samkiel','SAMKIEL':'samkiel','ѕαмкιєℓ':'samkiel','Pac Man▪️':'Pac Man','Cyberactive😈':'Cyberactive','𝐄𝐌𝐄𝐑𝐀𝐋𝐃':'Emerald'};const SLUGS={'Samkiel':'richdev','Eke (¤_¤)':'samkiel','Pac Man▪️':'pacman','Cyberactive😈':'cyberactive','Emerald':'emerald','𝐄𝐌𝐄𝐑𝐀𝐋𝐃':'emerald','44th-studio':'44th-studio'};const disp=n=>REN[n]||(String(n).startsWith('fwesh')?'fwesh':(()=>{const ph=String(n).match(/^\+(\d{3})\D*(\d{4})$/);return ph?'+'+ph[1]+' ••• '+ph[2]:null})()||String(n).replace(/\s*·\s*\+\d{3}\D*\d{4}$/,''));const seen={}; stats.membersList.forEach((m,i)=>{let b=SLUGS[m.name]||slugify(m.name),k=b,j=2;while(seen[k])k=b+'-'+(j++);seen[k]=1;m.slug=k;m.rank=i+1;m.name=disp(m.name)});
 const p=stats.membersList.find(m=>m.slug===slug);
 if(p){
  const title=`${p.name} · samkiel.dev Wrapped 2026`;
  const desc=`#${p.rank} in the community · ${p.count.toLocaleString('en-US')} messages · ${p.activeDays} active days. Check your own recap.`;
  const url=`https://recap.samkiel.dev/u/${p.slug}`, img=`https://recap.samkiel.dev/og/${p.slug}.png`;
  const meta=`<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="samkiel.dev Wrapped 2026"><meta property="og:locale" content="en_US"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><meta property="og:image:secure_url" content="${img}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.name)} Wrapped 2026 recap card"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}"><meta name="twitter:image:alt" content="${esc(p.name)} Wrapped 2026 recap card">`;
  html=html.replace(/<!--SOCIAL-META-START-->[\s\S]*?<!--SOCIAL-META-END-->/,meta);
 }
 if(!p){
  let nf;try{nf=fs.readFileSync(path.join(process.cwd(),'404.html'),'utf8')}catch{nf='<!doctype html><title>404</title><h1>404</h1><p>This message was deleted.</p><a href="/">Home</a>'}
  res.setHeader('content-type','text/html; charset=utf-8');
  res.setHeader('cache-control','no-cache, must-revalidate');
  return res.status(404).send(nf);
 }
 res.setHeader('content-type','text/html; charset=utf-8');
 res.setHeader('cache-control','public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
 res.status(200).send(html);
};
