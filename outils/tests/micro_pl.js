// (11/12) banc du micro polonais : node outils/tests/micro_pl.js '[["tom1","b","Jeden rogalik proszę.","Rogalik."]]' (dialogue, étape, phrase entendue, réponse attendue ou « pas sûr »)
const fs=require('fs');const R=require('path').resolve(__dirname,'../..')+'/';
const src=fs.readFileSync(R+'app.js','utf8');const a=src.indexOf('const NUM = {'),b=src.indexOf('/* prononciation d');
global.window={PVStory:{_k:{}},PVA:{t:()=>'pl',ui:()=>'en',L:()=>({})}};global.location={search:''};global.document={};
eval(fs.readFileSync(R+'jour1-pl.js','utf8'));const P=window.PVDay;
var T='pl', PV={};eval(src.slice(a,b).replace('const LIGHT','var LIGHT'));
const tests=JSON.parse(process.argv[2]);
for(const [k,n,s,exp] of tests){const os=P.D[k].o[n];const r=bestOpt([s],os);const got=r.sure?(r.best.say||r.best.t):'pas sûr';console.log((exp===undefined?'':(got===exp?'OK  ':'KO  '))+k,n,JSON.stringify(s),'->',got,'|',r.ranked.slice(0,3).map(x=>(x.o.say||x.o.t)+':'+x.s.toFixed(2)).join(' / '),'gap',r.gap&&r.gap.toFixed(2));}
