import {readFileSync as R} from 'fs';import {comprendre as c,syllabaire,lecture} from '../../moteur/comprendre.js';
const L=l=>JSON.parse(R(new URL('../../langues/'+l+'.json',import.meta.url))).repliques;const t=(l,ks,d,att)=>{const p=ks.map(k=>L(l)[k]);const r=c(d,p,l,['Tom','Maya']);console.log(r===att?'ok ':'KO ',l,JSON.stringify(d),r,p.join(' | '))};
for(const l of['en','fr','es'])for(const k in L(l)){t(l,[k],L(l)[k],0)}
const C=['commande','bonne_nuit'];
t('en',C,'2 croissants and baguette please',0);t('en',C,'goodnight',1);t('en',C,'Good morning',-1);t('en',C,'two croissant',0);t('en',['dac'],'Sure I go',0);t('en',['non_merci'],'no thanks',0);t('en',['au_revoir'],'Goodbye Tom',0);t('en',['de_rien'],'you are welcome',0);t('en',['voila'],'the weather is nice',-1);
t('fr',C,'2 croissants et 1 baguette',0);t('fr',C,'bonne nuit',1);t('fr',C,'bonjour',-1);t('fr',['non_merci'],"c'est tout merci",0);t('fr',['voila'],'voila',0);t('fr',['de_rien'],'derien',0);t('fr',['dac'],'oui j y vais',0);t('fr',['voila'],'il fait beau',-1);
t('es',C,'dos conchas y bolillo',0);t('es',C,'buenas noches',1);t('es',C,'buenos días',-1);t('es',['dac'],'claro que sí',0);t('es',['de_rien'],'de nada',0);t('es',['voila'],'hace sol',-1);
syllabaire(JSON.parse(R(new URL('../../langues/syllabes-zh.json',import.meta.url))));
/* Istanbul, Perugia, Suzhou, Onomichi et Wrocław, tous les chapitres : chaque réponse proposée, dite mot pour mot (sans majuscules ni ponctuation), doit être reconnue parmi les autres du même choix */
for(const [V,LG] of [['istanbul','tr'],['perouse','it'],['paraty','pt'],['suzhou','zh'],['onomichi','ja'],['wroclaw','pl']]){const J=f=>JSON.parse(R(new URL('../../'+f,import.meta.url)));for(let n=1;n<=J('histoires/chapitres.json')[V];n++){const T=J(`langues/chapitres/${V}-${n}.json`).repliques,dit=k=>T[k].niveaux[0][0].replace('{n}','Alex'),noms=Object.values(J(`histoires/${V}-${n}.json`).persos).map(p=>p.nom),G=[];
if(LG==='ja')lecture(J(`langues/chapitres/${V}-${n}.json`).mots,3);const voir=l=>{for(const s of l||[]){if(typeof s==='string'){if(T[s].qui==='joueur')G.push([s])}else{if(s.dis)G.push([s.dis,...s.pieges]);if(s.choix){const d=s.choix.map(b=>b[0]).filter(x=>typeof x==='string');if(d.length)G.push(d);s.choix.forEach(b=>voir(b.slice(1)))}voir(s.alors);voir(s.sinon)}}};J(`histoires/${V}-${n}.json`).etapes.forEach(e=>voir(e.suite));
let ko=0;for(const g of G)g.forEach((k,i)=>{const d=dit(k).toLowerCase().replace(/[^\p{L}\p{M}\d ]/gu,' '),r=c(d,g.map(dit),LG,noms);if(r!==i){ko++;console.log('KO ',LG,k,JSON.stringify(d),r)}});console.log(ko?'KO ':'ok ',LG,n,G.length,'choix')}}
/* le chinois : le micro écrit d'autres caractères de même son, des chiffres, ou pas le bon ton ; c'est la syllabe qui compte */
const zh=(d,l,att)=>{const r=c(d,l,'zh',['玛雅','小龙']);console.log(r===att?'ok ':'KO ','zh',d,r,l.join(' | '))};
zh('现在8点',['现在八点。','现在七点。','现在十点。'],0);zh('他在哪里',['她在哪里？'],0);zh('我要一玩面',['我要一碗面。','我要两个包子。'],0);zh('太贵啦',['太贵了！','明天见！'],0);zh('今天天气很好',['我要一碗面。'],-1);zh('謝謝你',['谢谢你！'],0);
/* le japonais : kanji ou kana, chiffres, voyelles courtes ; c'est le son qui compte */
const ja=(d,l,att)=>{const r=c(d,l,'ja',['マヤさん Maya-san']);console.log(r===att?'ok ':'KO ','ja',d,r,l.join(' | '))};
ja('これは誰の傘ですか',['これは だれの かさですか？','いくらですか？'],0);ja('今9時です。',['今、九時です。','今、七時です。','今、十時です。'],0);ja('今7時です',['今、九時です。','今、七時です。','今、十時です。'],1);ja('600円です',['五百円です。','六百円です。'],1);ja('ありがとう御座います',['ありがとうございます！','おやすみなさい！'],0);ja('とても美味しいです',['とても おいしいです！','むずかしいです。'],0);ja('私は元気です',['いただきます！'],-1);ja('赤が好きです',['白が 好きです。','赤が 好きです。','青が 好きです。'],1);
