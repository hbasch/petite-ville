# Repère les voix ElevenLabs (audio/en/*.mp3) dans l'enregistrement : fichier + instant exact
import numpy as np,subprocess,json,glob,os
SR=8000
def load(f,ss=None,t=None):
    a=['ffmpeg','-v','error']+(['-ss',str(ss)] if ss is not None else [])+['-i',f]+(['-t',str(t)] if t else [])+['-ac','1','-ar',str(SR),'-f','s16le','-']
    return np.frombuffer(subprocess.run(a,capture_output=True).stdout,np.int16).astype(float)
R=load('/tmp/rec/full.mp4')
WIN=[(7,30),(74,86),(121,150),(152,163),(194,205),(262,276),(306,318),(364,376)]
files=sorted(glob.glob('/home/user/petite-ville/audio/en/*.mp3'))
hits=[]
for f in files:
    v=load(f); L=len(v)
    if L<SR*0.3: continue
    nv=np.linalg.norm(v)
    for a,b in WIN:
        r=R[int(a*SR):int(b*SR)+L]
        if len(r)<=L: continue
        n=len(r)+L; x=np.fft.irfft(np.fft.rfft(r,n)*np.conj(np.fft.rfft(v,n)),n)[:len(r)-L+1]
        c=np.concatenate([[0],np.cumsum(r**2)]); e=np.sqrt(c[L:]-c[:-L])[:len(x)]+1e-6
        x=x/(nv*e); p=int(np.argmax(x))
        if x[p]>0.45: hits.append((a+p/SR,os.path.basename(f),float(x[p]),L/SR))
hits.sort(); json.dump(hits,open('/tmp/ed/voix.json','w'),indent=0)
for h in hits: print(f'{h[0]:8.2f}s  {h[1]:24s} corr {h[2]:.2f}  durée {h[3]:.2f}')
