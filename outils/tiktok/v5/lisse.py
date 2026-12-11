# Plan sans à-coups : extrait [ss, ss+dur] de la capture, recadre en 1080x1920,
# repère les images en double (l'enregistreur a raté une image du jeu) et les
# remplace par une image interpolée (flux optique) entre la précédente et la suivante.
import subprocess,sys,numpy as np,cv2
def frames(src,ss,dur,vf):
    W,H=1080,1920
    p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(ss),'-i',src,'-t',str(dur),'-vf',vf,'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
    out=[]
    while True:
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        out.append(np.frombuffer(b,np.uint8).reshape(H,W,3))
    return out
def small(f): return cv2.cvtColor(cv2.resize(f,(180,320),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.int16)
def interp(a,b,t=0.5):
    ga=cv2.cvtColor(cv2.resize(a,(540,960)),cv2.COLOR_BGR2GRAY); gb=cv2.cvtColor(cv2.resize(b,(540,960)),cv2.COLOR_BGR2GRAY)
    fab=cv2.calcOpticalFlowFarneback(ga,gb,None,0.5,4,25,4,7,1.5,0)
    fba=cv2.calcOpticalFlowFarneback(gb,ga,None,0.5,4,25,4,7,1.5,0)
    fab=cv2.resize(fab,(1080,1920))*2; fba=cv2.resize(fba,(1080,1920))*2
    H,W=a.shape[:2]; gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    wa=cv2.remap(a,gx+fba[...,0]*t,gy+fba[...,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    wb=cv2.remap(b,gx+fab[...,0]*(1-t),gy+fab[...,1]*(1-t),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(wa,1-t,wb,t,0)
def fix(fr,log=None):
    d=[0.0]+[float(np.abs(small(fr[i])-small(fr[i-1])).mean()) for i in range(1,len(fr))]
    out=list(fr); n=0; i=1
    while i<len(fr)-1:
        # image i identique à i-1 alors que la scène bouge : on cherche la prochaine image qui change
        loc=np.median([x for x in d[max(1,i-6):i+7] if x>0.05] or [0])
        if d[i]<0.12 and loc>0.8:
            j=i
            while j<len(fr)-1 and d[j]<0.12: j+=1   # images figées i..j-1, j = la suivante qui bouge
            if j-i<=3:
                for k in range(i,j): out[k]=interp(fr[i-1],fr[j],(k-i+1)/(j-i+1)); n+=1
            i=j
        i+=1
    return out,n
def write(fr,out,fps=30):
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(fps),'-i','-','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in fr: p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait()
if __name__=='__main__':
    src,ss,dur,fx,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]
    zoom=float(sys.argv[6]) if len(sys.argv)>6 else 1.0
    vf=f"scale=-2:{int(1920*zoom)}:flags=lanczos,crop=1080:1920:x='(iw-1080)*{fx}':y='(ih-1920)*{0.5 if len(sys.argv)<=7 else sys.argv[7]}',setsar=1"
    fr=frames(src,ss,dur,vf); fo,n=fix(fr); write(fo,out); print(out,len(fr),'images,',n,'remplacées')
