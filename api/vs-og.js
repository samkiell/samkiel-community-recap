const { ImageResponse, unstable_createNodejsStream } = require('@vercel/og');
const el = (type, style, children) => ({ type, props: { style, children }, key: null, $$typeof: Symbol.for('react.element') });
module.exports = async (req, res) => {
  const q = req.query || {};
  const n1 = String(q.n1 || 'member').slice(0, 28), n2 = String(q.n2 || 'member').slice(0, 28);
  const c1 = String(q.c1 || '0'), c2 = String(q.c2 || '0'), r1 = String(q.r1 || '-'), r2 = String(q.r2 || '-');
  const card = (name, count, rank, win) => el('div', { display:'flex', flexDirection:'column', flex:1, background:'#ffffff', borderRadius:32, padding:'36px 34px', border: win ? '8px solid #25d366' : '8px solid transparent' }, [
    el('div', { fontSize:44, fontWeight:900, color:'#160033' }, name),
    el('div', { fontSize:92, fontWeight:900, color:'#160033', marginTop:18 }, count),
    el('div', { fontSize:34, fontWeight:700, color:'#5b00d6', marginTop:10 }, 'messages · rank #' + rank),
  ]);
  const img = new ImageResponse(el('div', { width:'100%', height:'100%', display:'flex', flexDirection:'column', background:'linear-gradient(135deg,#12002e,#5b00d6 55%,#ff2e88)', padding:'54px 60px', fontFamily:'sans-serif' }, [
    el('div', { fontSize:30, fontWeight:900, letterSpacing:4, color:'#ffd93b' }, 'SAMKIEL.DEV WRAPPED 2026'),
    el('div', { fontSize:64, fontWeight:900, color:'#ffffff', marginTop:14 }, n1 + ' vs ' + n2),
    el('div', { display:'flex', gap:28, marginTop:38 }, [card(n1,c1,r1,Number(c1.replace(/,/g,''))>Number(c2.replace(/,/g,''))), card(n2,c2,r2,Number(c2.replace(/,/g,''))>Number(c1.replace(/,/g,'')))]),
    el('div', { fontSize:30, fontWeight:700, color:'#ffffff', marginTop:36 }, 'Check your own recap at recap.samkiel.dev'),
  ]), { width:1200, height:630 });
  res.setHeader('content-type','image/png');
  res.setHeader('cache-control','public, max-age=86400, s-maxage=86400');
  res.status(200);
  const stream = await unstable_createNodejsStream(img);
  stream.pipe(res);
};
