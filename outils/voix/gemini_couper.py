"""gemini_couper.py <prise.wav> <langue> <ville> <qui:chapitres> [<qui:chapitres>] : retrouve chaque réplique dans la prise et note où elle commence et finit. MODELE=medium : plus lent, pour une prise douteuse"""
import sys,json,re,os,fcntl,subprocess,difflib,unicodedata
import numpy as np
from faster_whisper import WhisperModel
SRC,LG,VILLE,*QS=sys.argv[1:]; SRC=os.path.abspath(SRC)
T=json.load(open('/tmp/w/tout.json'))[VILLE]
R=[(q,x) for s in QS for q,c in [s.split(':')] for n in c for x in T[q].get(n,[])]
sr=16000
pcm=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',SRC,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
print('durée',round(len(pcm)/sr,1),'répliques',len(R))
m=WhisperModel(os.environ.get('MODELE','small'),device='cpu',compute_type='int8',cpu_threads=2)
seg,_=m.transcribe(pcm,language=LG,word_timestamps=True,beam_size=2,vad_filter=False,condition_on_previous_text=False)
H=[(w.word,w.start,w.end) for s in seg for w in s.words]
n=lambda s:''.join(c for c in unicodedata.normalize('NFKD',s.lower().replace('ı','i')) if c.isalnum())
if LG=='zh': # une syllabe par caractère : simplifié ou traditionnel, et homophones, se valent
    from pypinyin import lazy_pinyin
    lettre=n; n=lambda s:[lazy_pinyin(c)[0] for c in lettre(s)]
if LG=='ja': # tout en hiragana : l'écoute choisit d'autres kanji que le texte
    import pykakasi
    lettre,kks=n,pykakasi.kakasi(); n=lambda s:lettre(''.join(m['hira'] for m in kks.convert(s.replace(' ',''))))
# caractère par caractère : marche aussi pour le chinois
A,own=[],[]
for k,(q,x) in enumerate(R):
    for c in n(re.sub(r'<[^>]*>','',x)): A.append(c);own.append(k)
def lettres(w):
    """« 30 » entendu en chiffres redevient « trenta »"""
    try:
        from num2words import num2words
        return re.sub(r'\d+',lambda m:num2words(int(m[0]),lang={'pt':'pt_BR'}.get(LG,LG)),w)
    except (ImportError,NotImplementedError): return w
B,ts=[],[]
for w,a,b in H:
    s=n(lettres(w))
    for i,c in enumerate(s): B.append(c);ts.append((a+(b-a)*i/len(s),a+(b-a)*(i+1)/len(s)))
hit=np.zeros(len(R));f={};l={}
for a,b,z in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
    if z<2 and LG not in ('zh','ja'): continue
    for i in range(z):
        k=own[a+i];hit[k]+=1;f.setdefault(k,ts[b+i][0]);l[k]=ts[b+i][1]
tot=np.bincount(own,minlength=len(R));taux=hit/tot
hop=sr//100;db=20*np.log10(np.sqrt(np.convolve(pcm*pcm,np.ones(hop*3)/(hop*3),mode='same')[::hop]+1e-12))
seuil=np.percentile(db,95)-38;cal=db<seuil
ok=[k for k in range(len(R)) if k in f]
def creux(a,b):
    """le plus long silence entre a et b"""
    i,j=max(int(a*100),0),min(int(b*100),len(db));best=(0,None);s=None
    for t in range(i,j+1):
        if t<j and cal[t]: s=t if s is None else s
        elif s is not None:
            if t-s>best[0]: best=(t-s,(s+t)/200)
            s=None
    return best
verrou=open('/tmp/w/res.verrou','w');fcntl.flock(verrou,fcntl.LOCK_EX) # deux prises peuvent être découpées en même temps
D=json.load(open('/tmp/w/res.json')) if os.path.exists('/tmp/w/res.json') else {}
bords=[0];sil=[]
for a,b in zip(ok,ok[1:]):
    g,c=creux((l[a]+f[a])/2 if l[a]-f[a]<.6 else l[a]-.4,(l[b]+f[b])/2 if l[b]-f[b]<.6 else f[b]+.4); sil.append(g/100); bords.append(c if c else (l[a]+f[b])/2)
bords.append(len(pcm)/sr)
os.makedirs(f'/tmp/w/sortie/{VILLE}',exist_ok=True)
gains={}
for j,k in enumerate(ok):
    q,x=R[k];a,b=bords[j],bords[j+1];i0=int(a*100);v=np.where(~cal[i0:int(b*100)])[0]
    if len(v): a,b=max(a,(i0+v[0])/100-.07),min(b,(i0+v[-1])/100+.18)
    d=D.setdefault(VILLE,{}).setdefault(q,{});suspect=[]
    if taux[k]<.75: suspect.append(f'entendu {taux[k]:.0%}')
    if j and sil[j-1]<.12 or j<len(sil) and sil[j]<.12: suspect.append('silence court')
    vit=tot[k]/max(b-a,.1)
    if vit>30 or vit<(1 if LG in ('zh','ja') else 3): suspect.append(f'{vit:.0f} signes/s')
    deja=d.get(x)
    if suspect and deja and deja['src']==SRC and (not deja['suspect'] or deja.get('accepte')): continue # une autre écoute l'avait bien retrouvée
    d[x]={'src':SRC,'a':round(a,2),'b':round(b,2),'suspect':suspect}
    if suspect: print(' ?',q,'|',x[:60],suspect,'| entendu:',''.join(w for w,s,e in H if s>=a-.2 and e<=b+.2)[:80])
for k in sorted(set(range(len(R)))-set(ok)):
  if R[k][1] not in D.get(VILLE,{}).get(R[k][0],{}): print(' MANQUE',R[k])
json.dump(D,open('/tmp/w/res.json','w'),ensure_ascii=False,indent=1)
print('bonnes',len(R)-sum(bool(D[VILLE][q].get(x,{'suspect':1})['suspect']) for q,x in R),'/',len(R))
