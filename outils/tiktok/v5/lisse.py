# Plan sans à-coups : extrait [ss, ss+dur] de la capture, recadre en 1080x1920,
# repère les images en double (l'enregistreur a raté une image du jeu) et les
# remplace par une image interpolée (flux optique) entre la précédente et la suivante.
import subprocess,sys,numpy as np,cv2
def frames(src,ss,dur,vf,W=1080,H=1920):
    p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(ss),'-i',src,'-t',str(dur),'-vf',vf,'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
    out=[]
    while True:
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        out.append(np.frombuffer(b,np.uint8).reshape(H,W,3))
    return out
def small(f): return cv2.cvtColor(cv2.resize(f,(180,180*f.shape[0]//f.shape[1]),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.int16)
_dis=None
def flow(ga,gb):
    global _dis
    if _dis is None: _dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    return _dis.calc(ga,gb,None)
def interp(a,b,t=0.5):
    H,W=a.shape[:2]; hw,hh=W//2,H//2
    ga=cv2.cvtColor(cv2.resize(a,(hw,hh),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY); gb=cv2.cvtColor(cv2.resize(b,(hw,hh),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
    fab=cv2.resize(flow(ga,gb),(W,H))*2; fba=cv2.resize(flow(gb,ga),(W,H))*2
    gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    wa=cv2.remap(a,gx+fba[...,0]*t,gy+fba[...,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    wb=cv2.remap(b,gx+fab[...,0]*(1-t),gy+fab[...,1]*(1-t),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(wa,1-t,wb,t,0)
def fix(fr,log=None):
    d=[0.0]+[float(np.abs(small(fr[i])-small(fr[i-1])).mean()) for i in range(1,len(fr))]
    out=list(fr); n=0; i=1
    while i<len(fr):
        if d[i]<0.15:
            j=i
            while j<len(fr) and d[j]<0.15 and j-i<4: j+=1
            prev=d[i-1] if i>1 else 0; nxt=d[j] if j<len(fr) else 0
            ref=min(x for x in (prev,nxt) if x>0) if (prev>0 or nxt>0) else 0
            if j<len(fr) and ((ref>0.3 and d[i]<0.25*ref) or (ref>0.12 and d[i]<0.06)) and j-i<=3:
                for k in range(i,j): out[k]=interp(fr[i-1],fr[j],(k-i+1)/(j-i+1)); n+=1
            i=j
        elif 0<i<len(fr)-1 and d[i]<0.2*min(d[i-1],d[i+1]) and min(d[i-1],d[i+1])>0.5:
            # quasi-doublon (seul un détail bouge) : image recalculée entre ses voisines
            out[i]=interp(fr[i-1],fr[i+1],0.5); n+=1
        i+=1
    return out,n
def slow(fr,sp,sauts=None):
    """ralenti : image k = position k*sp dans la source, interpolée ; pas de mélange
    quand l'image change d'un coup (objet qui saute d'une place à l'autre) : image la plus proche"""
    d=[0.0]+[float(np.abs(small(fr[i])-small(fr[i-1])).mean()) for i in range(1,len(fr))]
    med=float(np.median(d[1:])) if len(d)>1 else 0
    out=[]; k=0
    while k*sp<=len(fr)-1:
        x=k*sp; a=int(x); t=x-a
        if t<1e-3 or a+1>=len(fr): out.append(fr[a])
        elif (sp<0.5 if sauts is None else sauts) and d[a+1]>max(3.0,4*med): out.append(fr[a] if t<0.5 else fr[a+1])
        else: out.append(interp(fr[a],fr[a+1],t))
        k+=1
    return out
def write(fr,out,fps=30):
    H,W=fr[0].shape[:2]
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in fr: p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait()
if __name__=='__main__':
    src,ss,dur,fx,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]
    zoom=float(sys.argv[6]) if len(sys.argv)>6 else 1.0
    vf=f"scale=-2:{int(1920*zoom)}:flags=lanczos,crop=1080:1920:x='(iw-1080)*{fx}':y='(ih-1920)*{0.5 if len(sys.argv)<=7 else sys.argv[7]}',setsar=1"
    fr=frames(src,ss,dur,vf); fo,n=fix(fr); write(fo,out); print(out,len(fr),'images,',n,'remplacées')
