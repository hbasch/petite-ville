// Inventaire des répliques anglaises à enregistrer (mode libre + histoire), comparé à audio/en/index.json
const fs=require('fs'),vm=require('vm'),R='/home/claude/petite-ville/';
const ctx={console};ctx.window=ctx;vm.createContext(ctx);
for(const f of ['data.js','story-data.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),ctx);
const PV=ctx.PV,S=PV.STORY1,SD=S.side,L='en';
const out=[],seen=new Set(),named=[];
function add(who,t,src){ if(!t||typeof t!=='string')return; t=t.replace(/\{c\}/g,'Edinburgh').trim(); if(/\{(n|sp|sw)\}/.test(t)){named.push({who,t});return;} if(/\{/.test(t)){console.error('PLACEHOLDER',who,t);return;} const k=who+'|'+t; if(seen.has(k))return; seen.add(k); out.push({who,t,src}); }
function walk(who,dlg,src){ if(!dlg)return; Object.values(dlg.nodes||{}).forEach(n=>{ if(!n)return; add(who,n[0],src); if(typeof n[3]==='string'&&n[3]!=='listen')add(who,n[3],src); });
  Object.values(dlg.opts||{}).forEach(arr=>(arr||[]).forEach(o=>{ if(o.reply){add(who,o.reply[0],src); if(typeof o.reply[2]==='string')add(who,o.reply[2],src);} if(o.self)Object.entries(o.self).forEach(([w,e])=>add(w,e[0],src)); add('you',o.t,src); add('you',o.tc,src); })); }
// --- mode libre (comme outils/voix/extract.js)
const NPC=Object.keys(PV.NPCS);
walk('baker',PV.DLG[L],'libre'); NPC.forEach(id=>walk(id,PV.NPCS[id].dlg[L],'libre'));
walk('rosa',PV.FIRST[L],'libre');
[PV.FOLLOW[L]].concat((PV.FOLLOW2||{})[L]||[]).forEach(d=>NPC.forEach(id=>walk(id,d,'libre')));
PV.QUESTS.filter(q=>q[L]).forEach(q=>{add(q.giver,q[L][0],'libre');add(q.giver,PV.QUEST_OK[L].reply[0],'libre');add('you',PV.QUEST_OK[L].t,'libre');});
NPC.forEach(id=>add(id,'Thank you!','libre')); add('baker','Thank you!','libre');
(PV.GREET[L]||[]).forEach(g=>add('passerby',g[0],'libre')); add('passerby','Hello!','libre');
Object.values(PV.WORDS).forEach(w=>{ if(w[L])add('word',w[L],'mots'); if(w.ex&&w.ex[L])add('word',w.ex[L],'mots'); });
// --- histoire
const SPK={postCard:'brodie',postMail:'brodie',pem2:'pemberton',pemberton:'pemberton',tomK:'tom',test:'tom',tomLater:'tom',tomHelp:'tom',shop:'tom',pay:'tom',rosaK:'rosa',leoK:'leo',thief:'thief',jack:'jack',patel:'patel',okafor:'okafor',jones:'jones',operator:'operator',maya:'maya'};
Object.entries(S.dlg).forEach(([k,d])=>{ if(!SPK[k])console.error('SANS LOCUTEUR',k); walk(SPK[k]||k,d,'histoire'); });
Object.entries(S.after||{}).forEach(([id,l])=>add(id,l[0],'histoire'));
add('me',SD.coin[0],'histoire'); add('tom',SD.wage[0],'histoire'); add('brodie',SD.brodie[0],'histoire'); add('fiona',SD.fiona[0],'histoire');
add('me',SD.wearLine[0],'histoire'); add('me',SD.offLine[0],'histoire');
const pounds=n=>(SD.numbers[n]||n)+' '+SD.pound[n===1?0:1];
SD.items.forEach(it=>{ const n=it.price,w=pounds(n),base=it.fr.replace(/^(une?) /,''),V={it:it.it,en:it.en,the:it.en.replace(/^an? /,'the '),w,W:w[0].toUpperCase()+w.slice(1),fr:it.fr,ce:'',n:String(n),s:n>1?'s':'',thx:SD.thanks[it.food?'food':'wear'][0],thxFr:''};
  const fillV=x=>typeof x==='string'?x.replace(/\{(it|en|the|w|W|fr|ce|n|s|thx|thxFr)\}/g,(m,k)=>V[k]):Array.isArray(x)?x.map(fillV):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,fillV(v)])):x;
  walk('fiona',fillV(SD.buy),'histoire'); });
// chats (phrases du joueur), dans PV.UI ou merge : on cherche les textes anglais
const idx=JSON.parse(fs.readFileSync(R+'audio/en/index.json','utf8'));
const sum={}; out.forEach(x=>{const s=sum[x.who]=sum[x.who]||{n:0,c:0,have:0,src:new Set()}; s.n++; s.c+=x.t.length; if(idx[x.who+'|'+x.t])s.have++; s.src.add(x.src);});
const rows=Object.entries(sum).sort((a,b)=>b[1].c-a[1].c);
rows.forEach(([w,s])=>console.log(w.padEnd(10),'répliques',String(s.n).padStart(4),'caractères',String(s.c).padStart(6),'déjà',String(s.have).padStart(4),[...s.src].join(',')));
console.log('TOTAL',out.length,'répliques',out.reduce((a,x)=>a+x.t.length,0),'caractères ; avec prénom (voix du navigateur) :',named.length);
const stale=Object.keys(idx).filter(k=>!seen.has(k)); console.log('fichiers existants plus utilisés :',stale.length);
fs.mkdirSync('/tmp/voix',{recursive:true});fs.writeFileSync('/tmp/voix/lines.json',JSON.stringify(out,null,1));
