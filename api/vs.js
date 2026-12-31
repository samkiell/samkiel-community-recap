const fs=require('fs'),path=require('path');
function slugify(n){let x=String(n).toLowerCase().replace(/\+234[^0-9a-z]*([0-9]{4})/,'$1').normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');return x||'member'}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
const ALIAS={'4825':'richdev','samuel-ezekiel':'richdev','6920':'pacman','pac-man':'pacman','cyber-active':'cyberactive','emerald-2':'emerald','44th-being':'44th-studio','emmanuel-090-designs':'44th-studio','zo-ro-black-chain':'zoro','konversant-precious-csc':'konversant-precious','mitchio-sen':'mitchio','mannie-csc':'mannie','7494':'fwesh','eke':'samkiel','samkiel-2':'samkiel','samkiel-3':'samkiel','7158':'samkiel','samkiel-dev':'samkiel'};
function members(){
 let stats;try{stats=JSON.parse(fs.readFileSync(path.join(process.cwd(),'stats.json'),'utf8'))}catch{stats={membersList:[]}}
 const REN={'Samkiel':'rich dev','Eke (¤_¤)':'samkiel','SAMKIEL':'samkiel','ѕαмкιєℓ':'samkiel','Pac Man▪️':'Pac Man','Cyberactive😈':'Cyberactive','𝐄𝐌𝐄𝐑𝐀𝐋𝐃':'Emerald'};
 const SLUGS={'Samkiel':'richdev','Eke (¤_¤)':'samkiel','Pac Man▪️':'pacman','Cyberactive😈':'cyberactive','Emerald':'emerald','𝐄𝐌𝐄𝐑𝐀𝐋𝐃':'emerald','44th-studio':'44th-studio'};
 const disp=n=>REN[n]||(String(n).startsWith('fwesh')?'fwesh':(()=>{const ph=String(n).match(/^\+(\d{3})\D*(\d{4})$/);return ph?'+'+ph[1]+' ••• '+ph[2]:null})()||String(n).replace(/\s*·\s*\+\d{3}\D*\d{4}$/,''));
 const seen={};stats.membersList.forEach((m,i)=>{let b=SLUGS[m.name]||slugify(m.name),k=b,j=2;while(seen[k])k=b+'-'+(j++);seen[k]=1;m.slug=k;m.rank=i+1;m.name=disp(m.name)});
 return stats.membersList;
}
function notFound(res){
 let html;try{html=fs.readFileSync(path.join(process.cwd(),'404.html'),'utf8')}catch{html='<!doctype html><title>404</title><h1>404</h1><p>This message was deleted.</p><a href="/">Home</a>'}
 res.setHeader('content-type','text/html; charset=utf-8');
 res.setHeader('cache-control','no-cache, must-revalidate');
 return res.status(404).send(html);
}
module.exports=(req,res)=>{
 let a=String((req.query&&req.query.a)||'').toLowerCase(),b=String((req.query&&req.query.b)||'').toLowerCase();
 const digits=String((req.query&&req.query.digits)||'').toLowerCase();
 const challenge=String((req.query&&req.query.challenge)||'').toLowerCase();
 if(digits){const m=digits.match(/^(\d{4})vs(\d{4})$/);if(m){a=m[1];b=m[2]}}
 const list=members();
 if(challenge){
  const target=list.find(m=>m.slug===(ALIAS[challenge]||challenge));
  if(!target)return notFound(res);
  if(challenge!==target.slug){res.setHeader('location',`/vs/${target.slug}`);return res.status(308).send('')}
  let html=fs.readFileSync(path.join(process.cwd(),'index.html'),'utf8');
  const title=`Think you can beat ${target.name}? · samkiel.dev Wrapped 2026`;
  const desc=`${target.name} is rank #${target.rank} with ${target.count.toLocaleString('en-US')} messages. Find yourself and go head to head.`;
  const url=`https://recap.samkiel.dev/vs/${target.slug}`;
  const img=`https://recap.samkiel.dev/og/${target.slug}.png`;
  const meta=`<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="samkiel.dev Wrapped 2026"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><meta property="og:image:secure_url" content="${img}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">`;
  html=html.replace(/<!--SOCIAL-META-START-->[\s\S]*?<!--SOCIAL-META-END-->/,meta);
  res.setHeader('content-type','text/html; charset=utf-8');
  res.setHeader('cache-control','public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).send(html);
 }
 const oa=a,ob=b;a=ALIAS[a]||a;b=ALIAS[b]||b;
 const pa=list.find(m=>m.slug===a),pb=list.find(m=>m.slug===b);
 if(!pa||!pb)return notFound(res);
 if(oa!==pa.slug||ob!==pb.slug||digits){res.setHeader('location',`/vs/${pa.slug}/${pb.slug}`);return res.status(308).send('')}
 let html=fs.readFileSync(path.join(process.cwd(),'index.html'),'utf8');
 if(pa&&pb){
  const title=`${pa.name} vs ${pb.name} · samkiel.dev Wrapped 2026`;
  const desc=`#${pa.rank} vs #${pb.rank} · ${pa.count.toLocaleString('en-US')} vs ${pb.count.toLocaleString('en-US')} messages. Check your own recap.`;
  const url=`https://recap.samkiel.dev/vs/${pa.slug}/${pb.slug}`;
  const img=`https://recap.samkiel.dev/og/${pa.count>=pb.count?pa.slug:pb.slug}.png`;
  const meta=`<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="samkiel.dev Wrapped 2026"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><meta property="og:image:secure_url" content="${img}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">`;
  html=html.replace(/<!--SOCIAL-META-START-->[\s\S]*?<!--SOCIAL-META-END-->/,meta);
 }
 res.setHeader('content-type','text/html; charset=utf-8');
 res.setHeader('cache-control','public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
 res.status(200).send(html);
};
