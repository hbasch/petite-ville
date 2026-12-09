import sys, os; sys.path.insert(0,'/tmp/ed'); import edit
V=os.environ.get('SRCV','v4'); C='/tmp/cap/'+V+'_'
WA,WB,WD,WN,ED,EE,RO,TO=[C+x for x in 'wa wb wday wnight eday eeve rosa tom'.split()]
if V=='v4': WA,WB='/tmp/cap/v5_wa','/tmp/cap/v5_wb'
E5,D5='/tmp/cap/v5_eeve','/tmp/cap/v5_eday'
POS={E5:520,D5:420,WA:470,WB:470,WD:720,WN:760,ED:420,EE:520,RO:390,TO:390}
def s(src,ss,dur,text,style='box',size=80,sub=None):
    caps=[[0.4,dur-0.5,text,style,POS[src],size]]
    if sub: caps.append([0.9,dur-0.5,sub,'black',POS[src]+125,54,'nosfx'])
    d=dict(src=src,ss=ss,dur=dur,caps=caps,zrate=0)
    if src in (RO,TO): d['voice']=False  # voix anglaises : offre gratuite, pas en promo
    return d
def POL(yt): return [
 s(WA,0.3,5.0,'Pologne. Zéro mot de polonais 😭','outline',78),
 s(WA,6.45,5.6,'Cześć = salut 👋'),
 s(WA,11.9,5.0,'Walizka = valise 🧳','yellow'),
 s(WA,16.72,5.0,'Chodź = viens 👣'),
 s(WB,16.4,5.5,'Dzień dobry = bonjour ☀️'),
 s(WB,21.9,5.2,'Rogalik = croissant 🥐','yellow'),
 s(WB,26.1,5.5,'Dziękuję = merci 🙏',sub='(djèn-kou-yè)'),
 s(WB,37.4,5.5,'Dobranoc = bonne nuit 🌙'),
 s(WN,1.5,5.5,'Abonne-toi pour le jour 2 🔔' if yt else 'Tu retiens lequel ? 👇','outline',78)]
def EDI(yt): return [
 s(EE,0.0,5.0,'L’anglais, en vivant à Édimbourg 🇬🇧','outline',78),
 s(D5,10.8,5.0,'Tom le boulanger t’héberge 🏠'),
 s(TO,5.5,5.0,'…si tu bosses au comptoir 🥐','yellow'),
 s(RO,3.5,5.0,'Tu parles aux habitants 🎙️'),
 s(E5,6.0,5.0,'Le soir, la place s’illumine 🎄','outline',78),
 s(D5,4.6,4.5,'Abonne-toi pour la suite 🔔' if yt else 'Tu testerais ? 👇')]
def DEV(yt): return [
 s(WD,0.5,5.0,'Mon jeu pour apprendre les langues 🎮','outline',78),
 s(D5,10.8,5.0,'Ville 1 : Édimbourg 🇬🇧'),
 s(TO,6.0,5.0,'Tu bosses chez le boulanger 🥐','yellow'),
 s(E5,6.0,5.0,'Le soir, tout s’illumine 🎄','outline',78),
 s(WA,6.45,5.5,'Ville 2 : Wrocław 🇵🇱'),
 s(WB,19.0,5.5,'Zéro cours. Juste jouer 🧠','yellow'),
 s(WN,1.0,5.5,'Abonne-toi : prochaine ville 🔔' if yt else 'Quelle ville ensuite ? 👇')]
def CON(yt): return [
 s(WD,0.5,5.5,'Apprendre une langue… en y vivant ? 🌍','outline',78),
 s(WA,0.3,5.5,'Tu arrives seul dans une ville 🚆'),
 s(WA,6.45,5.6,'On ne te parle que polonais 🗣️','yellow'),
 s(WB,21.9,5.2,'Tu devines avec les objets 🥐'),
 s(RO,3.5,5.0,'Tu réponds à voix haute 🎙️'),
 s(E5,10.5,5.0,'Chaque jour, une histoire 📖','outline',78),
 s(WN,1.0,5.5,'Abonne-toi pour suivre le jeu 🔔' if yt else 'Tu voudrais tester ? 👇','outline',78)]
NAMES={'pol':('short1-premier-mot-polonais',POL),'edi':('short3-edimbourg',EDI),'dev':('short2-devlog',DEV),'con':('short4-concept',CON)}
w=sys.argv[1]; yt=len(sys.argv)>2 and sys.argv[2]=='yt'
n,f=NAMES[w]; edit.build(n+('-youtube' if yt else ''),f(yt),outdir=os.environ.get('OUT','/tmp/ed/out4'))
