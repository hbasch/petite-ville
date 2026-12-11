import subprocess,sys
# apercu.py sortie.jpg "t:fx:zoom:fy" ...
outs=[]
for k,a in enumerate(sys.argv[2:]):
    t,fx,z,fy=(a.split(':')+['1','0.5'])[:4] if a.count(':')>=1 else (a,'0.5','1','0.5')
    p=f'/tmp/rec/ap{k}.jpg'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',t,'-i','/tmp/rec/full.mp4','-frames:v','1','-vf',f"scale=-2:{int(1920*float(z))},crop=1080:1920:x='(iw-1080)*{fx}':y='(ih-1920)*{fy}',scale=270:480,drawtext=text='{t}':x=4:y=4:fontsize=20:fontcolor=yellow:box=1:boxcolor=black",p]); outs.append(p)
n=len(outs); cols=min(n,8)
subprocess.run(['ffmpeg','-v','error','-y',*sum([['-i',o] for o in outs],[]),'-filter_complex',''.join(f'[{i}:v]' for i in range(n))+f'xstack=inputs={n}:layout='+'|'.join(f'{(i%cols)*270}_{(i//cols)*480}' for i in range(n))+':fill=black',sys.argv[1]])
