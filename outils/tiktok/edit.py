import subprocess, json, os, sys, hashlib
sys.path.insert(0,'/tmp/ed'); import cap as CAP
FPS=30; W,H=1080,1920
def sh(c): r=subprocess.run(c,shell=True,capture_output=True,text=True); 
def run(c):
    r=subprocess.run(c,shell=True,capture_output=True,text=True)
    if r.returncode: print(c[:600]); print(r.stderr[-1500:]); raise SystemExit(1)
def seqmp4(d):
    out=d.rstrip('/')+'.mp4'
    if not os.path.exists(out): run(f"ffmpeg -v error -y -framerate 30 -i {d}/%04d.jpg -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p {out}")
    return out
def capimg(text,style,size,key):
    p=f'/tmp/ed/caps/{hashlib.md5((text+style+str(size)).encode()).hexdigest()}.png'
    os.makedirs('/tmp/ed/caps',exist_ok=True)
    if not os.path.exists(p): CAP.render(text=text,style=style,size=size).save(p)
    return p
def segment(i,S,outdir):
    src=S['src']; src=seqmp4(src) if os.path.isdir(src) else src
    ss=S.get('ss',0); dur=S['dur']; sp=S.get('speed',1.0); z=S.get('zoom',1.0); zr=S.get('zrate',0.025)
    fy=S.get('fy',.5); fx=S.get('fx',.5)
    out=f'{outdir}/seg{i:02d}.mp4'
    inl=f"-ss {ss} -t {dur*sp+0.2} -i \"{src}\""
    # zoom lent continu
    zexp=f"({z}+{zr}*t)"
    if S.get('mode','fill')=='fill':
        # couvrir 1080x1920 en recadrant
        vf=(f"[0:v]setpts=(PTS-STARTPTS)/{sp},scale={W}:{H}:force_original_aspect_ratio=increase,"
            f"scale=w='trunc(iw*{zexp}/2)*2':h=-2:eval=frame,crop={W}:{H}:x='(iw-{W})*{fx}':y='(ih-{H})*{fy}',setsar=1,fps={FPS}[v0]")
    else:  # blur : image entière au centre, fond flou
        sw=S.get('sw',W)
        vf=(f"[0:v]setpts=(PTS-STARTPTS)/{sp},split[a][b];[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=30:3,eq=brightness=-0.08[bg];"
            f"[b]scale={sw}:-2,scale=w='trunc(iw*{zexp}/2)*2':h=-2:eval=frame[fg];[bg][fg]overlay=x='(W-w)/2':y='(H-h)/2+{S.get('oy',0)}':eval=frame,setsar=1,fps={FPS}[v0]")
    inputs=inl; last='v0'; k=1
    for c in S.get('caps',[]):
        t0,t1,text=c[0],c[1],c[2]; style=c[3] if len(c)>3 else 'outline'; y=c[4] if len(c)>4 else 520; size=c[5] if len(c)>5 else 76
        p=capimg(text,style,size,k); inputs+=f" -loop 1 -t {dur} -i {p}"
        # petit « pop » d'entrée : agrandissement 0.85→1 sur 0.12 s
        vf+=(f";[{k}:v]format=rgba,scale=w='iw*min(1,0.82+1.5*t)':h=-1:eval=frame,setpts=PTS-STARTPTS+{t0}/TB[c{k}];"
             f"[{last}][c{k}]overlay=x='(W-w)/2':y='{y}-h/2':enable='between(t,{t0},{t1})':eval=frame[v{k}]")
        last=f'v{k}'; k+=1
    run(f"ffmpeg -v error -y {inputs} -filter_complex \"{vf}\" -map [{last}] -t {dur} -r {FPS} -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p {out}")
    return out
def build(name,segs,outdir='/tmp/ed/out',amb=0.35,voxvol=1.0,extra_audio=[]):
    wd=f'/tmp/ed/w_{name}'; os.makedirs(wd,exist_ok=True); os.makedirs(outdir,exist_ok=True)
    files=[]; T=0; events=[]
    for i,S in enumerate(segs):
        files.append(segment(i,S,wd))
        # voix enregistrées dans la séquence source
        vj=os.path.join(S['src'],'vox.json') if os.path.isdir(S['src']) else None
        if S.get('voice',True) and vj and os.path.exists(vj):
            sp=S.get('speed',1.0); ss=S.get('ss',0)
            for v in json.load(open(vj)):
                if ss-0.05<=v['t']<ss+S['dur']*sp-0.3:
                    events.append((T+(v['t']-ss)/sp, '/home/user/petite-ville/'+v['src'], S.get('vvol',1.0), (ss+S['dur']*sp-v['t'])/sp+S.get('vtail',0.25)))
        for c in S.get('caps',[]):
            if not (len(c)>6 and c[6]=='nosfx'): events.append((T+c[0],'/tmp/ed/pop.wav',0.5))
        if i>0 and S.get('whoosh',True): events.append((max(0,T-0.12),'/tmp/ed/whoosh.wav',0.55))
        for a in S.get('sfx',[]): events.append((T+a[0],a[1],a[2] if len(a)>2 else 1.0))
        T+=S['dur']
    for a in extra_audio: events.append(a)
    with open(f'{wd}/list.txt','w') as f: f.write(''.join(f"file '{p}'\n" for p in files))
    run(f"ffmpeg -v error -y -f concat -safe 0 -i {wd}/list.txt -c copy {wd}/video.mp4")
    # audio
    ins=f"-stream_loop -1 -i /home/user/petite-ville/assets/sons/ambiance.mp3"; fc=f"[0:a]atrim=0:{T},volume={amb},afade=t=in:d=0.4,afade=t=out:st={T-0.8}:d=0.8[a0]"; mix=['[a0]']
    for j,ev in enumerate(events):
        t,p,vol=ev[:3]; mx=ev[3] if len(ev)>3 else 30
        ins+=f" -i \"{p}\""; d=int(max(0,t)*1000)
        fc+=f";[{j+1}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{mx:.3f},afade=t=out:st={max(0,mx-0.12):.3f}:d=0.12,volume={vol*voxvol if 'audio/' in p else vol},adelay={d}|{d}[e{j}]"; mix.append(f'[e{j}]')
    fc+=f";{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,alimiter=limit=0.95[aout]"
    run(f"ffmpeg -v error -y {ins} -filter_complex \"{fc}\" -map [aout] -t {T} -ac 2 -ar 44100 {wd}/audio.wav")
    out=f'{outdir}/{name}.mp4'
    run(f"ffmpeg -v error -y -i {wd}/video.mp4 -i {wd}/audio.wav -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 44100 -c:a aac -b:a 192k -movflags +faststart -shortest {out}")
    print(name,'ok',round(T,1),'s'); return out
