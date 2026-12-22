import {readFileSync as R} from 'fs';import {comprendre as c} from '../../moteur/comprendre.js';
const L=l=>JSON.parse(R(new URL('../../langues/'+l+'.json',import.meta.url))).repliques;const t=(l,ks,d,att)=>{const p=ks.map(k=>L(l)[k]);const r=c(d,p,l,['Tom','Maya']);console.log(r===att?'ok ':'KO ',l,JSON.stringify(d),r,p.join(' | '))};
for(const l of['en','fr','es'])for(const k in L(l)){t(l,[k],L(l)[k],0)}
const C=['commande','bonne_nuit'];
t('en',C,'2 croissants and baguette please',0);t('en',C,'goodnight',1);t('en',C,'Good morning',-1);t('en',C,'two croissant',0);t('en',['dac'],'Sure I go',0);t('en',['non_merci'],'no thanks',0);t('en',['au_revoir'],'Goodbye Tom',0);t('en',['de_rien'],'you are welcome',0);t('en',['voila'],'the weather is nice',-1);
t('fr',C,'2 croissants et 1 baguette',0);t('fr',C,'bonne nuit',1);t('fr',C,'bonjour',-1);t('fr',['non_merci'],"c'est tout merci",0);t('fr',['voila'],'voila',0);t('fr',['de_rien'],'derien',0);t('fr',['dac'],'oui j y vais',0);t('fr',['voila'],'il fait beau',-1);
t('es',C,'dos conchas y bolillo',0);t('es',C,'buenas noches',1);t('es',C,'buenos días',-1);t('es',['dac'],'claro que sí',0);t('es',['de_rien'],'de nada',0);t('es',['voila'],'hace sol',-1);
