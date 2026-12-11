import subprocess,sys,numpy as np
# usage: mesure.py video [ss dur] -> diff moyen entre images successives (gris 160x90) ; écrit .npy
f=sys.argv[1]; extra=[]
if len(sys.argv)>3: extra=['-ss',sys.argv[2],'-t',sys.argv[3]]
w,h=160,90
p=subprocess.run(['ffmpeg','-v','error',*extra,'-i',f,'-vf',f'scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True)
a=np.frombuffer(p.stdout,np.uint8).reshape(-1,h,w).astype(np.int16)
d=np.abs(np.diff(a,axis=0)).mean(axis=(1,2))
np.save(sys.argv[-1] if sys.argv[-1].endswith('.npy') else f+'.npy',d)
print(len(a),'images')
