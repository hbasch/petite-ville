// La partie en ligne, sans toucher au vrai service : deux navigateurs, et le vrai fichier supabase/sql/parties.sql dans un PostgreSQL d'essai (trois parcours en même temps, environ 1 min).
// Servir le dépôt sur le port 8124, puis : PG="postgresql://…/base_vide" node nouveau/atelier/essais/sauvegarde.js [dossier de captures]
const {chromium}=require('/opt/node-tools/node_modules/playwright'),{execFileSync}=require('child_process'),path=require('path'),CAP=process.argv[2],PG=process.env.PG,JEU='http://127.0.0.1:8124/nouveau/index.html';
if(!PG){console.error('PG manque : une base PostgreSQL d\'essai, vide');process.exit(1)}
const sql=(q,role)=>execFileSync('psql',[PG,'-qtAX','-v','ON_ERROR_STOP=1'],{input:(role?`set role ${role};\n`:'')+q,stdio:['pipe','pipe','pipe'],maxBuffer:1e8}).toString().trim(),cite=v=>v===null||v===undefined?'null':typeof v==='number'?String(v):"'"+(typeof v==='string'?v:JSON.stringify(v)).replace(/'/g,"''")+"'";
const rate=(q,role)=>{try{sql(q,role);return false}catch(e){return true}};let bon=0,mal=0;const dire=(ok,t,plus='')=>{ok?bon++:mal++;console.log(ok?'ok   ':'RATÉ ',t,ok?'':plus)};
/* w : le service vu par un parcours */
const servir=w=>async route=>{
 const q=route.request(),nom=q.url().split('/rpc/')[1],entetes={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(q.method()==='OPTIONS')return route.fulfill({status:200,headers:entetes});if(w.coupe)return route.abort();if(w.absente)return route.fulfill({status:404,headers:entetes,body:'{}'});w.appels++;
 const c=q.postDataJSON(),args={partie_lire:['code'],partie_garder:['code','base','donnees'],partie_effacer:['code']}[nom].map(a=>`${a} => ${cite(c[a])}${a==='donnees'?'::jsonb':''}`).join(', ');
 try{const r=sql(`select coalesce(to_jsonb(public.${nom}(${args})),'null');`,'anon');return route.fulfill({status:200,headers:entetes,contentType:'application/json',body:r})}catch(e){return route.fulfill({status:400,headers:entetes,body:'{}'})}
};
(async()=>{
 sql("do $$begin create role anon; exception when duplicate_object then null; end$$; do $$begin create role authenticated; exception when duplicate_object then null; end$$; drop table if exists public.parties cascade;");
 const fichier=path.join(__dirname,'../../../supabase/sql/parties.sql');for(let i=0;i<2;i++)execFileSync('psql',[PG,'-qX','-v','ON_ERROR_STOP=1','-f',fichier],{stdio:['ignore','ignore','pipe']});
 dire(rate('select * from public.parties','anon')&&rate("select public.partie_empreinte('ABCDEFGHJKLM')",'anon'),'la table et l\'empreinte sont fermées à la page');
 dire(rate("select public.partie_garder('ABC',0,'{}')",'anon')&&rate(`select public.partie_garder('ABCDEFGHJKLM',0,('{"a":"'||repeat('x',200001)||'"}')::jsonb)`,'anon'),'code mal formé et partie trop lourde refusés');
 const b=await chromium.launch(),fautes=[];
 const appareil=async(w,cles={},tel)=>{const c=await b.newContext({viewport:tel?{width:390,height:664}:{width:1100,height:700},hasTouch:!!tel,locale:'fr-FR'});await c.route('**/rest/v1/rpc/**',servir(w));const p=await c.newPage();p.on('pageerror',e=>fautes.push(e.message));
  await p.addInitScript(l=>{if(location.protocol==='about:')return;window.ARRET=1;if(!localStorage.getItem('essai')){localStorage.setItem('essai',1);for(const k in l)localStorage.setItem(k,l[k])}},{chatter_aide:'fr',...cles});return p};
 const ouvrir=async(p,suite='')=>{await p.goto('about:blank');await p.goto(JEU+suite);await p.waitForFunction(()=>window.JEU&&JEU.moi&&!document.querySelector('#charge').classList.contains('la'),null,{timeout:60000});await p.waitForTimeout(1200)};
 const lire=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k),ecrire=(p,k,v)=>p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[k,v]),envoi=async p=>{await p.evaluate(()=>dispatchEvent(new Event('online')));await p.waitForTimeout(1200)},ch=e=>JSON.stringify({version:1,etape:e});
 const enligne=c=>JSON.parse(sql(`select coalesce(public.partie_lire('${c}'),'null')`)),photo=async(p,n)=>{if(CAP)await p.screenshot({path:`${CAP}/${n}.png`})};

 const pret=p=>p.waitForFunction(()=>window.JEU&&JEU.moi&&!document.querySelector('#charge').classList.contains('la'),null,{timeout:60000}),rouvrir=async p=>{await Promise.all([p.waitForNavigation(),p.click('#partie form button')]);await pret(p);await p.waitForTimeout(1500)};
 const etats=async p=>[(await lire(p,'chatter_ch1_edimbourg')).etape,(await lire(p,'chatter_sac_edimbourg')).gagne,(await lire(p,'chatter_ch1_paris'))?.etape,(await lire(p,'chatter_nom')),JSON.stringify(await lire(p,'chatter_maison'))].join();

 const deux=async()=>{const w={appels:0};
  /* une partie commencée avant la mise à jour */
  const A=await appareil(w,{chatter_ch1_edimbourg:ch(4),chatter_nom:'"Sasha"',chatter_sac_edimbourg:'{"gagne":12}',chatter_maison:'{"edimbourg":["lampe"]}',chatter_musique:'0',chatter_complet:'1'});await ouvrir(A);
  const s=await lire(A,'chatter_partie'),code=s.code,L=enligne(code);dire(code?.length===12&&s.rev>=1&&JSON.parse(L.donnees.k.chatter_ch1_edimbourg[1]).etape===4,'une partie déjà commencée part en ligne',JSON.stringify(s));
  dire(!L.donnees.k.chatter_musique&&!L.donnees.k.chatter_complet&&!L.donnees.k.chatter_partie,'réglages de l\'appareil et code ne partent pas');dire(!sql('select * from public.parties').includes(code),'le code n\'est pas dans la base');
  await A.click('#carte .mapartie');dire((await A.textContent('#partie output')).replace(/-/g,'')===code,'le code s\'affiche');await photo(A,'code');
  /* un autre appareil, qui a déjà sa propre partie : par le lien */
  const B=await appareil(w,{chatter_ch1_edimbourg:ch(1),chatter_sac_edimbourg:'{"gagne":1}',chatter_ch1_paris:ch(6),chatter_sac_paris:'{"gagne":30}',chatter_maison:'{"paris":["catre"]}'},true);await ouvrir(B,'#partie='+code.match(/.{4}/g).join('-').toLowerCase());
  dire((await lire(B,'chatter_ch1_edimbourg')).etape===1&&await B.isVisible('#partie[open]')&&!B.url().includes('partie=')&&!(await lire(B,'chatter_partie')).code,'un lien demande avant d\'ouvrir la partie');await photo(B,'lien-telephone');
  await rouvrir(B);await photo(B,'accueil-telephone');let e=await etats(B);dire(e.startsWith('4,12,6,Sasha')&&/lampe/.test(e)&&/catre/.test(e),'les deux parties sont réunies, la plus avancée de chaque ville',e);
  /* B joue, A l'apprend au chargement suivant */
  await ecrire(B,'chatter_ch1_edimbourg',{version:1,etape:7});await envoi(B);await ouvrir(A);e=await etats(A);dire(e.startsWith('7,12,6'),'l\'autre appareil retrouve la suite',e);
  /* les deux jouent en même temps, dans deux villes */
  await ecrire(B,'chatter_ch1_paris',{version:1,etape:8});await envoi(B);await ecrire(A,'chatter_ch1_edimbourg',{version:1,etape:9});await envoi(A);const k=enligne(code).donnees.k;dire(/8/.test(k.chatter_ch1_paris[1])&&/:9/.test(k.chatter_ch1_edimbourg[1]),'deux appareils en même temps : rien n\'est écrasé',JSON.stringify(k));
  await Promise.all([ouvrir(A),ouvrir(B)]);dire(await etats(A)===await etats(B)&&(await etats(A)).startsWith('9,12,8'),'puis les deux appareils sont pareils',await etats(A)+' / '+await etats(B));
  /* recommencer un chapitre se transmet aussi */
  await ecrire(B,'chatter_ch1_paris',{});await envoi(B);await ouvrir(A);dire(!(await lire(A,'chatter_ch1_paris')).etape,'recommencer un chapitre ne ressuscite pas l\'ancien');
  await envoi(A);const avant=w.appels;await envoi(A);await envoi(A);dire(w.appels===avant,'rien ne part quand rien n\'a changé',w.appels-avant);
  /* A efface la copie en ligne : B ne la recrée pas */
  await A.click('#carte .mapartie').catch(()=>A.evaluate(()=>document.querySelector('.mapartie').click()));await A.click('#partie .effacer');await A.click('#partie .effacer');await A.waitForTimeout(900);await photo(A,'efface');for(const p of [A,B]){await ecrire(p,'chatter_ch1_edimbourg',{version:1,etape:12});await envoi(p);await envoi(p)}
  dire(enligne(code)===null&&!(await lire(A,'chatter_partie')).code&&!(await lire(B,'chatter_partie')).code&&(await etats(B)).startsWith('12'),'effacée : rien ne repart en ligne, chacun garde la sienne',JSON.stringify(await lire(B,'chatter_partie')))};

 const coupures=async()=>{const w={appels:0,coupe:true};
  /* sans réseau, puis Safari efface tout */
  const A=await appareil(w,{chatter_ch1_edimbourg:ch(11),chatter_nom:'"Sasha"',chatter_sac_edimbourg:'{"gagne":12}'});await ouvrir(A);const s=await lire(A,'chatter_partie');dire(s.sale===1,'sans réseau, le jeu s\'ouvre et la suite attend');w.coupe=false;await envoi(A);const code=(await lire(A,'chatter_partie')).code;dire(/11/.test(enligne(code)?.donnees.k.chatter_ch1_edimbourg[1]),'elle part au retour du réseau');
  await A.evaluate(()=>{document.body.classList.remove('debut');document.querySelector('#recit')?.remove()});await A.waitForSelector('#notepartie',{timeout:25000}).then(()=>photo(A,'rappel')).catch(()=>fautes.push('pas de rappel'));
  await A.evaluate(()=>{localStorage.clear();localStorage.setItem('essai',1);localStorage.setItem('chatter_aide','fr')});await A.goto('about:blank');await ouvrir(A);await A.click('#carte .mapartie');await A.fill('#partie input','ABCDEFGHJKLM');await A.click('#partie form button');await A.waitForTimeout(700);const refus=await A.textContent('#partie form small');
  await A.fill('#partie input',code);await rouvrir(A);dire(/Aucune/.test(refus)&&(await etats(A)).startsWith('11,12')&&await A.isVisible('#partir'),'tout effacé, le code rend la partie',refus+await etats(A))};

 /* tant que la table n'est pas installée */
 const absente=async()=>{const C=await appareil({appels:0,absente:true},{chatter_ch1_paris:ch(3)});await ouvrir(C);dire(!await C.isVisible('.mapartie')&&(await C.evaluate(()=>!!JEU.moi)),'table absente : aucun bouton, le jeu marche')};
 await Promise.all([deux(),coupures(),absente()]);
 dire(!fautes.length,'aucune erreur',fautes.join(' | '));await b.close();console.log(`${bon} ok, ${mal} ratés`);process.exit(mal?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
