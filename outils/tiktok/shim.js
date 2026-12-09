(()=>{
 let vt=0, id=1, free=true, last=null; const t0=Date.now();
 const _st=window.setTimeout.bind(window), _si=window.setInterval.bind(window), _ci=window.clearInterval.bind(window);
 const _raf=window.requestAnimationFrame.bind(window);
 performance.now=()=>vt; Date.now=()=>t0+vt;
 let rafQ=[]; const timers=new Map();
 window.requestAnimationFrame=cb=>{const i=id++;rafQ.push([i,cb]);return i};
 window.cancelAnimationFrame=i=>{rafQ=rafQ.filter(x=>x[0]!==i)};
 window.setTimeout=(f,ms,...a)=>{const i=id++;timers.set(i,{at:vt+(+ms||0),f,a,seq:i});return i};
 window.setInterval=(f,ms,...a)=>{const i=id++;const iv=Math.max(+ms||0,4);timers.set(i,{at:vt+iv,f,a,iv,seq:i});return i};
 window.clearTimeout=window.clearInterval=i=>{timers.delete(i)};
 function runTimers(end){
  for(let guard=0;guard<5000;guard++){
   let best=null,bi=null; for(const [i,t] of timers){ if(t.at<=end && (!best||t.at<best.at||(t.at===best.at&&t.seq<best.seq))){best=t;bi=i;} }
   if(!best) break; vt=Math.max(vt,best.at);
   if(best.iv) best.at+=best.iv; else timers.delete(bi);
   try{ typeof best.f==='function'? best.f(...best.a) : eval(best.f);}catch(e){console.error(e)}
  }
 }
 window.__step=dt=>{const end=vt+dt; runTimers(end); vt=end; const q=rafQ; rafQ=[]; for(const [,cb] of q){try{cb(vt)}catch(e){console.error(e)}} };
 window.__vt=()=>vt;
 window.__free=on=>{free=on; last=null;};
 const drive=()=>{ if(free){ const n=performance.timeOrigin? null:null; const r=__realNow(); if(last!=null) __step(Math.min(r-last,100)); last=r; } _raf(drive); };
 const pn=Object.getPrototypeOf(performance).now; window.__realNow=()=>pn.call(performance);
 _raf(drive);
 // voix : pas de vraie lecture, fin simulée en temps virtuel, journal pour le montage
 window.__VOX=[];
 const P=HTMLMediaElement.prototype;
 P.play=function(){ const el=this, src=el.src||''; const voice=/\/audio\/|assets\/sons\//.test(src) && !/silence|village|ambiance/.test(src);
  if(!voice){ return Promise.resolve(); }
  const rec={src:decodeURIComponent(src.split('pv.test/')[1]||src), t:vt}; __VOX.push(rec);
  const fin=()=>{ const d=isFinite(el.duration)&&el.duration>0?el.duration:1.5; rec.d=d; setTimeout(()=>{ if(el.__gen===g){ el.__on=false; el.__end=true; el.dispatchEvent(new Event('ended'));} }, d*1000); };
  const g=el.__gen=(el.__gen||0)+1; el.__on=true; el.__end=false;
  if(el.readyState>=1) fin(); else { el.preload='auto'; el.addEventListener('loadedmetadata',fin,{once:true}); el.load&&0; }
  return Promise.resolve(); };
 const dP=Object.getOwnPropertyDescriptor(P,'paused'), dE=Object.getOwnPropertyDescriptor(P,'ended');
 Object.defineProperty(P,'paused',{get(){ return this.__on===undefined? dP.get.call(this) : !this.__on; },configurable:true});
 Object.defineProperty(P,'ended',{get(){ return this.__end===undefined? dE.get.call(this) : this.__end; },configurable:true});
 const _pause=P.pause; P.pause=function(){ this.__gen=(this.__gen||0)+1; this.__on=false; return _pause.call(this); };
})();
