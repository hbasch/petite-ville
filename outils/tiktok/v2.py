import sys; sys.path.insert(0,'/tmp/ed'); import edit
C='/tmp/cap/'; WA=C+'v3_wa'; WB=C+'v3_wb'; WD=C+'v3_wday'; WN=C+'v3_wnight'; ED=C+'v3_eday'; EE=C+'v3_eeve'; RO=C+'v3_rosa'; TO=C+'v3_tom'
Y=470; Z=dict(zrate=0)
def s(src,ss,dur,caps=(),**k):
    d=dict(src=src,ss=ss,dur=dur,caps=list(caps),**Z); d.update(k)
    if src in (RO,TO): d['voice']=False  # voix anglaises : offre gratuite, pas en promo
    return d
POL=[
 s(WA,0.3,3.4,[[0,3.4,"POV : t'arrives en Pologne sans parler UN mot 😭",'outline',860,80]]),
 s(WA,6.2,3.6,[[0.3,3.6,'Cześć = salut 👋','box',Y,86]]),
 s(WA,9.8,2.9,[[0.1,2.9,'Walizka = valise 🧳','yellow',Y,86]]),
 s(WA,12.7,3.6,[[0.2,3.6,'…elle est restée dans le train 🚆','outline',Y,76]]),
 s(WA,16.5,2.8,[[0.1,2.8,'Chodź = viens 👣','box',Y,86]]),
 s(WB,16.7,2.4,[[0.2,2.7,'Dzień dobry = bonjour ☀️','box',Y,80]]),
 s(WB,19.1,3.2,[[0.1,3.2,'Rogalik = croissant 🥐','yellow',Y,86]]),
 s(WB,22.2,2.6,[[0.1,2.6,'J’ai pris le pain. Raté 🤡','outline',Y,78]]),
 s(WB,24.7,4.4,[[1.6,4.4,'Dziękuję = merci 🙏','box',Y,86],[2.2,4.4,'(dis « djèn-kou-yè »)','black',Y+125,54,'nosfx']]),
 s(WB,47.2,2.8,[[0.2,2.8,'Dobranoc = bonne nuit 🌙','box',760,82]]),
 s(WB,52.2,3.6,[[0.3,3.6,'Jour 1 : 12 mots. Zéro cours 🤯','red',1500,74]]),
 s(WN,2.0,4.0,[[0.2,4.0,'Écris « Dziękuję » en comm’ si t’arrives à le dire 👇','outline',760,76]]),
]
DEV=[
 s(WD,0.5,3.6,[[0,3.6,"J’ai codé un jeu pour apprendre les langues 🎮",'outline',720,82],[0.6,3.6,'en vivant dans une ville','black',900,56,'nosfx']]),
 s(ED,1.0,3.2,[[0.2,3.2,'Ville n°1 : Édimbourg 🇬🇧','box',420,84]]),
 s(RO,4.0,4.0,[[0.2,4.0,'Tu réponds aux habitants… au micro 🎙️','outline',Y-80,74]]),
 s(TO,6.0,3.6,[[0.2,3.6,'Tu bosses chez Tom pour payer ta chambre 🥐','outline',Y-80,74]]),
 s(EE,2.0,3.2,[[0.2,3.2,'Le soir, la place s’illumine 🎄','outline',520,78]]),
 s(WA,6.2,3.4,[[0.2,3.4,'Ville n°2 : Wrocław 🇵🇱','box',Y,84]]),
 s(WB,19.0,4.4,[[0.2,2.2,'Zéro cours.','yellow',Y,90],[2.2,4.4,'Tu comprends en jouant 🧠','yellow',Y,84]]),
 s(WN,1.0,4.0,[[0.2,4.0,'Quelle ville ensuite ? 👇','box',760,78]]),
]
EDI=[
 s(EE,0.5,3.8,[[0,3.8,'Apprendre l’anglais en VIVANT à Édimbourg 🇬🇧','outline',520,80],[0.6,3.8,'(sans quitter ton canap’)','black',720,56,'nosfx']]),
 s(ED,0.5,3.3,[[0.2,3.3,'Tom le boulanger t’héberge…','box',420,78]]),
 s(TO,5.5,3.6,[[0.2,3.6,'…si tu bosses au comptoir 🥐','yellow',Y-80,78]]),
 s(RO,3.8,4.2,[[0.2,4.2,'Tu réponds aux habitants au micro 🎙️','outline',Y-80,76]]),
 s(EE,4.5,3.6,[[0.2,3.6,'Le soir, la place s’illumine 🎄','outline',520,78]]),
 s(ED,5.5,4.0,[[0.2,4.0,'Tu testerais ? Dis-moi en comm’ 👇','box',420,80]]),
]
w=sys.argv[1]
edit.build({'pol':'short1-premier-mot-polonais','dev':'short2-devlog','edi':'short3-edimbourg'}[w],{'pol':POL,'dev':DEV,'edi':EDI}[w],outdir='/tmp/ed/out3')
