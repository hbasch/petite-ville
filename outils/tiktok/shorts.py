import sys; sys.path.insert(0,'/tmp/ed'); import edit
A='/tmp/cap/pl_pop_a2'; B='/tmp/cap/pl_pop_b'; N='/tmp/cap/pl_pop_night'; D='/tmp/cap/pl_pop_day'; C='/tmp/cap/pl_clay_a'; G='/tmp/cap/gb_day2'
R='/tmp/rec/'; R28=R+'2026-11-28_213818.mp4'; R30a=R+'2026-11-30_120432.mp4'; R30b=R+'2026-11-30_120635.mp4'; R30c=R+'2026-11-30_204242.mp4'; R04=R+'2026-12-04_130258.mp4'; M=R+'2026-11-28_100705.mp4'
Y=470
S1=[ # devlog : l'histoire du projet
 dict(src=D,ss=2.0,dur=2.2,zoom=1.0,zrate=.06,caps=[[0,2.2,"J’ai codé un jeu pour apprendre les langues 🎮",'outline',720,80],[0.5,2.2,'en vivant dans une ville','black',900,54,'nosfx']]),
 dict(src=R30a,ss=0.4,dur=2.3,fx=.5,caps=[[0.1,2.3,'Ville n°1 : Édimbourg 🇬🇧','box',420,80]]),
 dict(src=R30b,ss=25.2,dur=3.0,mode='blur',sw=1250,oy=170,caps=[[0.1,3.0,'Tu réponds aux habitants… au micro 🎙️','outline',360,72]]),
 dict(src=R30a,ss=7.7,dur=2.4,fx=.45,caps=[[0.1,2.4,'Tu bosses chez Tom pour payer ta chambre 🥐','outline',1150,72]]),
 dict(src=R30c,ss=12.6,dur=2.0,fx=.62,caps=[[0.1,2.0,'Tu appelles maman depuis la cabine ☎️','outline',560,72]]),
 dict(src=A,ss=5.9,dur=2.5,caps=[[0.1,2.5,'Ville n°2 : Wrocław 🇵🇱','box',Y,80]]),
 dict(src=B,ss=17.4,dur=2.0,caps=[[0.1,2.0,'Zéro cours.','yellow',Y,84]]),
 dict(src=B,ss=20.6,dur=2.3,caps=[[0.05,2.3,'Tu comprends en jouant 🧠','yellow',Y,80]]),
 dict(src=C,ss=0.6,dur=1.5,zrate=.05,caps=[[0.05,1.5,'Et puis j’ai tout refait…','outline',820,80]]),
 dict(src=A,ss=0.6,dur=1.6,zrate=.05,whoosh=True,caps=[[0.05,1.6,'…en PAPIER ✂️','red',820,96]]),
 dict(src=D,ss=4.5,dur=3.0,zrate=.03,caps=[[0.1,3.0,'Ça se joue sur ton tel 📱','outline',820,80]]),
 dict(src=N,ss=7.5,dur=2.8,zrate=.04,caps=[[0.1,2.8,'Quelle ville ensuite ? 👇','box',760,84]]),
]
S3=[ # glow-up
 dict(src=R28,ss=0.6,dur=2.2,fx=.42,caps=[[0,2.2,'Mon jeu fin novembre 😬','outline',520,84],[0.3,2.2,'(regarde la fin 👀)','black',680,54,'nosfx']]),
 dict(src=R28,ss=7.0,dur=1.7,fx=.45,caps=[[0.05,1.7,'28 nov : version zéro','box',420,76]]),
 dict(src=M,ss=2.0,dur=2.0,fx=.5,zoom=1.15,caps=[[0.05,2.0,'Je fais les persos en 3D 🎨','outline',1500,76]]),
 dict(src=R30a,ss=0.4,dur=2.0,fx=.5,caps=[[0.05,2.0,'30 nov : pâte à modeler 🟠','box',420,76]]),
 dict(src=R30a,ss=7.9,dur=2.0,fx=.45),
 dict(src=R30c,ss=12.6,dur=1.8,fx=.62,caps=[[0.05,1.8,'Édimbourg 🇬🇧','box',420,80]]),
 dict(src=R04,ss=5.6,dur=1.8,fx=.5,caps=[[0.05,2.2,'4 déc : Wrocław 🇵🇱','box',420,80]]),
 dict(src=C,ss=0.6,dur=1.6,zrate=.0,caps=[[0.05,1.6,'9 déc : et là…','outline',820,88]]),
 dict(src=A,ss=0.6,dur=1.8,zrate=.06,caps=[[0.05,1.8,'TOUT EN PAPIER ✂️📄','red',820,92]]),
 dict(src=D,ss=4.0,dur=3.0,zrate=.03),
 dict(src=N,ss=6.5,dur=2.8,zrate=.04,caps=[[0.1,2.8,'Pâte à modeler 🟠 ou papier 📄 ?','box',700,74],[0.6,2.8,'Vote en comm’ 👇','outline',860,74]]),
]
S4=[ # Édimbourg
 dict(src=R30c,ss=6.0,dur=2.4,fx=.5,caps=[[0,2.4,'Apprendre l’anglais en VIVANT à Édimbourg 🇬🇧','outline',520,78],[0.4,2.4,'(sans quitter ton canap’)','black',720,54,'nosfx']]),
 dict(src=R30a,ss=0.4,dur=2.4,fx=.5,caps=[[0.1,2.4,'Tom le boulanger t’héberge…','box',420,74]]),
 dict(src=R30a,ss=7.7,dur=2.3,fx=.45,caps=[[0.1,2.3,'…si tu bosses au comptoir 🥐💷','yellow',1150,74]]),
 dict(src=R30b,ss=4.6,dur=3.0,mode='blur',sw=1250,oy=170,caps=[[0.1,3.0,'Tu réponds au micro 🎙️','outline',360,80]]),
 dict(src=R30b,ss=25.4,dur=2.2,mode='blur',sw=1250,oy=170,caps=[[0.1,2.2,'Bravo ! ✅','box',360,90]]),
 dict(src=R30c,ss=12.8,dur=2.4,fx=.62,caps=[[0.1,2.4,'Appeler maman depuis la cabine ☎️','outline',560,74],[0.6,2.4,'(en anglais, sinon c’est pas drôle)','black',720,50,'nosfx']]),
 dict(src=R30c,ss=20.4,dur=2.6,fx=.5,caps=[[0.1,2.6,'Une enquête, chapitre par chapitre 🔍','outline',520,74]]),
 dict(src=R30c,ss=23.4,dur=2.8,fx=.5,caps=[[0.1,2.8,'Tu testerais ? Dis-moi en comm’ 👇','box',420,74]]),
]
which=sys.argv[1]
edit.build({'1':'short1-devlog','3':'short3-glowup','4':'short4-edimbourg'}[which],{'1':S1,'3':S3,'4':S4}[which])
