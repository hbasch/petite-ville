window.__drv=function(){
 const D=window.__D=window.__D||{cap:null,opt:null,idle:null,log:[]}; const t=__vt(); const vis=id=>{const e=document.getElementById(id);return e&&e.getClientRects().length>0&&getComputedStyle(e).display!=='none'&&!e.classList.contains('hidden')};
 // légendes
 if(vis('stCap')){ if(D.cap==null) D.cap=t; if(t-D.cap>(window.__CAPT||3000)){ document.getElementById('stCap').click(); D.cap=null; D.log.push([t,'cap'])} return 'cap'; } else D.cap=null;
 // dialogue
 if(window.PVT&&PVT.dlgOpen()){ const o=document.querySelectorAll('#dOpts .opt'); if(o.length){ if(D.opt==null) D.opt=t; const vo=(window.__VOX||[]).slice(-1)[0]; const busy=vo&&vo.d&&t<vo.t+vo.d*1000+400; if(!busy&&t-D.opt>(window.__OPTT||1500)){ const p=(window.__PICKS||[]).length?__PICKS.shift():0; (o[Math.min(p,o.length-1)]).click(); D.opt=null; D.log.push([t,'opt',p]); } } else D.opt=null; return 'dlg'; }
 D.opt=null;
 // écran des mots
 const w=document.querySelector('.plWords .btn'); if(w&&w.getClientRects().length){ if(D.w==null)D.w=t; if(t-D.w>3500){w.click();D.w=null;} return 'words'; }
 return 'free';
};
window.__scr=function(x,y,z){const v=new THREE.Vector3(x,y,z).project(PVDBG.cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];};
window.__npc=function(id){const p=PVDBG.people.find(p=>p.id===id);if(!p)return null;const g=p.grp.position;return __scr(g.x,g.y+1,g.z);};
window.__prep=function(){ document.querySelectorAll('div').forEach(d=>{if(/img\/s/.test(d.textContent)&&d.children.length===0)d.style.display='none'}); const R=PVDBG.R; R.setPixelRatio(2.6667*(window.__SS||1)); R.setSize(innerWidth,innerHeight); R.setPixelRatio=()=>{}; };
window.__toward=function(x,z,k){const T=PVA.town(),m=T.mePos();const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz);if(d<.8)return null;const s=Math.min(k||3.5,d)/d;return __scr(m.x+dx*s,0,m.z+dz*s);};
window.__keysToward=function(x,z,stop){const m=PVA.town().mePos();const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz);if(d<(stop||1))return[];const v=new THREE.Vector3();PVDBG.cam.getWorldDirection(v);v.y=0;v.normalize();const f=(dx*v.x+dz*v.z)/d;const r=(dx*-v.z+dz*v.x)/d;const k=[];if(f>.38)k.push('ArrowUp');if(f<-.38)k.push('ArrowDown');if(r>.38)k.push('ArrowRight');if(r<-.38)k.push('ArrowLeft');return k;};
window.__glbState=function(){return PVDBG.people.filter(p=>p.grp.visible).map(p=>[p.id,!!(p.glb||p.gl||p.meshy||p.grp.userData.glb)]);};
window.__glbN=function(){return PVDBG.people.filter(p=>p.glb).length+(PVDBG.meGlb()?1:0);};
window.__hideCode=function(){let n=0;PVDBG.people.forEach(p=>{if(p.grp.visible&&!p.glb){p.grp.visible=false;n++}});return n;};
window.__go=function(){const b=[...document.querySelectorAll('button,.btn')].find(e=>/C.est parti|Let.s go/i.test(e.textContent)&&e.getClientRects().length);if(b){b.click();return 1}return 0;};
