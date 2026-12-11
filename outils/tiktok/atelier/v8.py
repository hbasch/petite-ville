# Shorts v8 (11/12) : plans tournés sans écran en 1080x1920 natif (interface anglaise), pas de recadrage.
# Plan = images d'un dossier de tournage (30 i/s, horloge virtuelle : aucune image répétée) + légende placée
# là où le jeu n'affiche rien. Son = musique du jeu + voix enregistrées dans vox.json de chaque tournage.
import sys,os,subprocess,hashlib,json
sys.path.insert(0,'/tmp/ed'); import cap as CAP
XD=0.6; R='/home/user/petite-ville'
def run(c):
    r=subprocess.run(c,shell=True,capture_output=True,text=True)
    if r.returncode: print(c[:600]); print(r.stderr[-1500:]); raise SystemExit(1)
def capimg(text,style,size):
    p=f'/tmp/ed/caps/{hashlib.md5((text+style+str(size)).encode()).hexdigest()}.png'
    os.makedirs('/tmp/ed/caps',exist_ok=True)
    if not os.path.exists(p): CAP.render(text=text,style=style,size=size,maxw=780).save(p)
    return p
def seg(i,S,wd):
    out=f'{wd}/seg{i:02d}.mp4'; dur=S['dur']; t0,t1=0.35,dur-0.35; n0=int(round(S['a']*30))
    c=capimg(S['text'],S.get('style','box'),S.get('size',72)); yc=S.get('y',700)
    fc=(f"[0:v]scale=1080:1920,setsar=1[m];"
        f"[1:v]format=rgba,fade=t=in:st=0:d=0.35:alpha=1,fade=t=out:st={t1-t0-0.35}:d=0.35:alpha=1,setpts=PTS-STARTPTS+{t0}/TB[c];"
        f"[m][c]overlay=x='(W-w)/2':y='{yc}-h/2':enable='between(t,{t0},{t1})'[v]")
    run(f"ffmpeg -v error -y -framerate 30 -start_number {n0} -i {S['d']}/%04d.jpg -loop 1 -framerate 30 -t {dur} -i {c} -filter_complex \"{fc}\" -map [v] -frames:v {int(round(dur*30))} -r 30 -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p {out}")
    return out
def vox(S):
    try: V=json.load(open(S['d']+'/vox.json'))
    except Exception: return []
    out=[]; seen=[]
    for v in V:
        if any(v['src']==s and abs(v['t']-t)<0.3 for s,t in seen): continue
        seen.append((v['src'],v['t']))
        if S['a']-0.05<=v['t'] and v['t']+v.get('d',5)<=S['a']+S['dur']-0.1: out.append(v)  # réplique entière seulement
    return out
def build(name,segs,outdir):
    wd=f'/tmp/ed/v8/w_{name}'; os.makedirs(wd,exist_ok=True); os.makedirs(outdir,exist_ok=True)
    files=[seg(i,S,wd) for i,S in enumerate(segs)]
    T=sum(S['dur'] for S in segs)-XD*(len(segs)-1)
    ins=''.join(f' -i {p}' for p in files); fc=''; prev='0:v'; off=0
    for j in range(1,len(files)):
        off+=segs[j-1]['dur']-XD
        fc+=f"{';' if fc else ''}[{prev}][{j}:v]xfade=transition=fade:duration={XD}:offset={off:.3f}[x{j}]"; prev=f'x{j}'
    fc+=f"{';' if fc else ''}[{prev}]fade=t=in:st=0:d=0.3,fade=t=out:st={T-0.5:.3f}:d=0.5[vend]"
    run(f"ffmpeg -v error -y{ins} -filter_complex \"{fc}\" -map [vend] -r 30 -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p {wd}/video.mp4")
    starts=[]; t=0
    for S in segs: starts.append(t); t+=S['dur']-XD
    # musique : un seul morceau continu (village), plus doux pendant les voix (sidechain)
    ins=f" -ss 6 -t {T+1} -i {R}/assets/musique/village.mp3"; fc=f"[0:a]aresample=44100,aformat=channel_layouts=stereo,volume=0.15,afade=t=in:d=0.4[mm];"; k=1; vx=[]
    for i,S in enumerate(segs):
        for v in vox(S):
            st=starts[i]+max(0.0,v['t']-S['a']); cut=max(0.0,S['a']-v['t'])
            fin=min(v.get('d',5)-cut, S['dur']-(st-starts[i])-0.1)
            if fin<0.5: continue
            ms=int(st*1000); ins+=f" -i {R}/{v['src']}"
            fc+=f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=start={cut:.3f},asetpts=PTS-STARTPTS,atrim=0:{fin:.3f},afade=t=out:st={max(0,fin-0.12):.3f}:d=0.12,adelay={ms}|{ms},apad=whole_dur={T}[v{k}];"
            vx.append(f'[v{k}]'); k+=1
    if not vx: fc+=f"anullsrc=r=44100:cl=stereo,atrim=0:{T}[vnul];"; vx=['[vnul]']
    fc+=f"{''.join(vx)}amix=inputs={len(vx)}:normalize=0:duration=longest,asplit[vv][key];"
    fc+=f"[mm][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];"
    fc+=f"[md][vv]amix=inputs=2:normalize=0:duration=first,atrim=0:{T},afade=t=out:st={T-1.0}:d=1.0,alimiter=limit=0.95[aout]"
    run(f"ffmpeg -v error -y{ins} -filter_complex \"{fc}\" -map [aout] -t {T} -ac 2 -ar 44100 {wd}/audio.wav")
    run(f"ffmpeg -v error -y -i {wd}/audio.wav -af loudnorm=I=-14:TP=-1.5:LRA=7 -c:a libmp3lame -b:a 192k {outdir}/{name}-son.mp3")
    out=f'{outdir}/{name}.mp4'
    run(f"ffmpeg -v error -y -i {wd}/video.mp4 -i {wd}/audio.wav -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=7 -ar 44100 -c:a aac -b:a 192k -movflags +faststart -shortest {out}")
    print(name,'ok',round(T,1),'s',len(vx),'voix',flush=True); return out
C='/tmp/cap'
def S(d,a,dur,text,y,style='box',**k): return dict(d=f'{C}/{d}',a=a,dur=dur,text=text,y=y,style=style,**k)
def EDI(): return [
 S('h4',0.3,5.5,'POV: your grandpa left you a house in Edinburgh 🇬🇧',1250,'outline'),
 S('h4',9.8,6.2,'A stranger asks you the time…',380),
 S('h5',18.3,4.8,'…and runs off with your suitcase 😱',1300,'yellow'),
 S('h4',35.6,4.9,'Tom the baker takes you in 🥐',380),
 S('bk4',1.2,5.6,'But you have to work. In English.',1050,'yellow'),
 S('bk4',22.8,7.2,'Your first real customer 🗣️',700),
 S('np3',10.9,5.1,'Every chat makes a new friend 🌹',1250),
 S('ph1',0.0,7.0,'Chatterville: learn English by living it 🏡',1250,'outline')]
def CON(): return [
 S('b1',0.5,6.0,'What if you learned English by living in a tiny town? 🏡',420,'outline'),
 S('np3',3.3,7.6,'Talk to everyone, or say it out loud 🎙️',420),
 S('bk4',29.0,6.0,'Work at the bakery, count the change',690,'yellow'),
 S('ph2',0.0,7.0,'Play it now: link in bio 👆',1250,'outline')]
def COURT(): return [
 S('b2',0.5,6.5,'This cozy town teaches you English 🏡',1350,'outline'),
 S('bk4',34.3,4.75,'Real voices, real conversations 🎧',1050,'yellow'),
 S('b3',3.4,5.6,'Link in bio 👆',1300,'outline')]
if __name__=='__main__':
    w=sys.argv[1]; out=os.environ.get('OUT','/tmp/ed/out8')
    build({'edi':'chatterville-story-en','con':'chatterville-concept-en','court':'chatterville-short-en'}[w],{'edi':EDI,'con':CON,'court':COURT}[w](),out)
