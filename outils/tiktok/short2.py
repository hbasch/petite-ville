import sys; sys.path.insert(0,'/tmp/ed'); import edit
A='/tmp/cap/pl_pop_a2'; B='/tmp/cap/pl_pop_b'; N='/tmp/cap/pl_pop_night'
Y=470  # au-dessus de la boîte de dialogue
segs=[
 dict(src=A,ss=0.3,dur=2.4,zoom=1.0,zrate=.05,caps=[[0,2.4,"POV : t'arrives en Pologne sans parler UN mot 😭",'outline',860,80]]),
 dict(src=A,ss=5.8,dur=5.6,caps=[[0.5,2.6,'Cześć = salut 👋','box',Y,84],[2.7,5.6,'Walizka = valise 🧳','yellow',Y,84]]),
 dict(src=A,ss=12.3,dur=3.2,caps=[[0.2,3.2,'…elle est restée dans le train 🚆💀','outline',Y,72]]),
 dict(src=A,ss=16.45,dur=1.6,caps=[[0.1,1.6,'Chodź = viens 👣','box',Y,84]]),
 dict(src=B,ss=15.0,dur=2.3,caps=[[0.2,2.3,'Dzień dobry = bonjour ☀️','box',Y,80]]),
 dict(src=B,ss=17.4,dur=3.3,caps=[[0.2,3.3,'Rogalik = croissant 🥐','yellow',Y,84]]),
 dict(src=B,ss=20.6,dur=2.4,caps=[[0.1,2.4,'J’ai pris le pain. Raté 🤡','outline',Y,76]]),
 dict(src=B,ss=23.0,dur=4.2,caps=[[1.7,4.2,'Dziękuję = merci 🙏','box',Y,84],[2.4,4.2,'(dis « djèn-kou-yè »)','black',Y+120,52,'nosfx']]),
 dict(src=B,ss=48.8,dur=1.6,caps=[[0.1,1.6,'Dobranoc = bonne nuit 🌙','box',760,80]]),
 dict(src=B,ss=50.6,dur=2.8,zrate=.03,caps=[[0.2,3.0,'Jour 1 : 12 mots. Zéro cours 🤯','red',1500,72]]),
 dict(src=N,ss=4,dur=3.2,zrate=.04,caps=[[0.1,3.2,'Écris « Dziękuję » en comm’ si t’arrives à le dire 👇','outline',760,74]]),
]
edit.build(sys.argv[1] if len(sys.argv)>1 else 'short2',segs)
