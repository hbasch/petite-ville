const fs=require('fs'),path=require('path');
const ROOT='/home/user/petite-ville', TP='/tmp/review/three/package';
const MIME={'.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
module.exports=async r=>{const u=r.request().url();
 if(u.includes('cdn.jsdelivr.net/npm/three@0.128.0/')) return r.fulfill({path:TP+'/'+u.split('three@0.128.0/')[1].split('?')[0],contentType:'application/javascript'});
 if(u.includes('supabase')) return r.fulfill({body:'',contentType:'application/javascript'});
 if(u.startsWith('http://pv.test/')){let rel=decodeURIComponent(u.slice(15).split('?')[0].split('#')[0])||'index.html';const p=path.join(ROOT,rel);
  if(fs.existsSync(p)&&fs.statSync(p).isFile()) return r.fulfill({path:p,contentType:MIME[path.extname(p)]||'application/octet-stream'});
  return r.fulfill({status:404,body:'nf'});}
 if(u.includes('fonts.g')) return r.continue().catch(()=>r.abort());
 return r.abort();};
