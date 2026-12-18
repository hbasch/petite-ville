const fs=require('fs'),path=require('path');
const ROOT='/home/user/petite-ville', TP='/tmp/review/three/package';
const MIME={'.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
module.exports=async r=>{const u=r.request().url();
 if(u.includes('cdn.jsdelivr.net/npm/three@0.128.0/')) return r.fulfill({path:TP+'/'+u.split('three@0.128.0/')[1].split('?')[0],contentType:'application/javascript'});
 if(u.includes('supabase')) return r.fulfill({body:'',contentType:'application/javascript'});
 if(u.startsWith('http://pv.test/')){let rel=decodeURIComponent(u.slice(15).split('?')[0].split('#')[0])||'index.html';const p=path.join(ROOT,rel);
  if(fs.existsSync(p)&&fs.statSync(p).isFile()&&rel==='town.js'){let b=fs.readFileSync(p,'utf8');const a='const Hv = port ? 3.7 : 3.1, back = Hv / (2 * Math.tan(fov * Math.PI / 360));\n    let vx, vz;';if(!b.includes(a))console.log('PATCH MISS');b=b.replace(a,'const Hv = (port ? 3.7 : 3.1) * (window.__TALKW || 1), back = Hv / (2 * Math.tan(fov * Math.PI / 360));\n    let vx, vz;');b=b.replace('G.acc += dt; if (G.acc < 1 / 30) return;','G.acc += dt; if (G.acc < 1 / 31) return;');if(!b.includes('1 / 31) return'))console.log('PATCH2 MISS');b=b.replace('const ik = idleSlow ? 2 : 1;','const ik = 1;');if(!b.includes('const ik = 1;'))console.log('PATCH3 MISS');b=b.replace("const every = (shF - shMoveF < 30) ? (lowShadow ? 6 : 2) : 12;","const every = 1;");if(!b.includes('const every = 1;'))console.log('PATCH4 MISS');b=b.replace('if (!mobile && lowShadow && !dynOff) {','if (false) {');b=b.replace('    for (let i = 0; i < a.length; i += 4) {','    if (v.skin == null) v = Object.assign({}, v, { skin: 1 });\n    for (let i = 0; i < a.length; i += 4) {');if(!b.includes('v.skin == null'))console.log('PATCH5 MISS');return r.fulfill({body:b,contentType:'application/javascript'});}
  if(fs.existsSync(p)&&fs.statSync(p).isFile()) return r.fulfill({path:p,contentType:MIME[path.extname(p)]||'application/octet-stream'});
  return r.fulfill({status:404,body:'nf'});}
 if(u.includes('fonts.g')) return r.continue().catch(()=>r.abort());
 return r.abort();};
