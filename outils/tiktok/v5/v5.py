# Shorts v5 : plans tirés de l'enregistrement d'écran du 11/12 (Édimbourg, interface anglaise)
# Chaque plan : recadrage vertical, images en double remplacées par interpolation (lisse.py),
# légende en fondu, fondus enchaînés de 0,5 s, son du jeu (voix + musique) en fondu croisé.
import sys,os,subprocess,hashlib
sys.path.insert(0,'/tmp/ed'); import cap as CAP, lisse
SRC='/tmp/rec/full.mp4'; XD=0.5; W,H=1080,1920
def run(c):
    r=subprocess.run(c,shell=True,capture_output=True,text=True)
    if r.returncode: print(c[:800]); print(r.stderr[-2000:]); raise SystemExit(1)
def capimg(text,style,size):
    p=f'/tmp/ed/caps/{hashlib.md5((text+style+str(size)).encode()).hexdigest()}.png'
    os.makedirs('/tmp/ed/caps',exist_ok=True)
    if not os.path.exists(p): CAP.render(text=text,style=style,size=size).save(p)
    return p
def plan(ss,dur,fx,z=1.0,fy=0.5):
    p=f'/tmp/ed/v5/plan_{ss}_{dur}_{fx}_{z}_{fy}.mp4'
    if not os.path.exists(p):
        vf=f"scale=-2:{int(1920*z)}:flags=lanczos,crop=1080:1920:x='(iw-1080)*{fx}':y='(ih-1920)*{fy}',setsar=1"
        fr=lisse.frames(SRC,ss,dur,vf); fo,n=lisse.fix(fr); lisse.write(fo,p)
        print(f'  plan {ss}s : {len(fr)} images, {n} remplacées')
    return p
def seg(i,S,wd):
    src=plan(S['ss'],S['dur'],S['fx'],S.get('z',1.0),S.get('fy',0.5))
    out=f'{wd}/seg{i:02d}.mp4'; dur=S['dur']
    t0,t1=0.4,dur-0.4; y=S.get('y',400)
    c=capimg(S['text'],S.get('style','box'),S.get('size',76))
    fc=(f"[1:v]format=rgba,fade=t=in:st=0:d=0.35:alpha=1,fade=t=out:st={t1-t0-0.35}:d=0.35:alpha=1,setpts=PTS-STARTPTS+{t0}/TB[c];"
        f"[0:v][c]overlay=x='(W-w)/2':y='{y}-h/2':enable='between(t,{t0},{t1})'[v]")
    run(f"ffmpeg -v error -y -i {src} -loop 1 -t {dur} -i {c} -filter_complex \"{fc}\" -map [v] -t {dur} -r 30 -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p {out}")
    run(f"ffmpeg -v error -y -ss {S['ss']} -i {SRC} -t {dur} -vn -ac 2 -ar 44100 {wd}/a{i:02d}.wav")
    return out
def build(name,segs,outdir='/mnt/project-files/tiktok/v5'):
    wd=f'/tmp/ed/v5/w_{name}'; os.makedirs(wd,exist_ok=True); os.makedirs(outdir,exist_ok=True)
    files=[seg(i,S,wd) for i,S in enumerate(segs)]
    ins=''.join(f' -i {p}' for p in files); fc=''; prev='0:v'; off=0
    for j in range(1,len(files)):
        off+=segs[j-1]['dur']-XD
        fc+=f"{';' if fc else ''}[{prev}][{j}:v]xfade=transition=fade:duration={XD}:offset={off:.3f}[x{j}]"; prev=f'x{j}'
    run(f"ffmpeg -v error -y{ins} -filter_complex \"{fc}\" -map [{prev}] -r 30 -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p {wd}/video.mp4")
    T=sum(S['dur'] for S in segs)-XD*(len(segs)-1)
    ains=''.join(f' -i {wd}/a{i:02d}.wav' for i in range(len(segs))); fa=''; prev='0:a'
    for j in range(1,len(segs)):
        fa+=f"{';' if fa else ''}[{prev}][{j}:a]acrossfade=d={XD}:c1=tri:c2=tri[y{j}]"; prev=f'y{j}'
    fa+=f";[{prev}]afade=t=in:d=0.4,afade=t=out:st={T-1.0}:d=1.0,acompressor=threshold=0.1:ratio=2.5:attack=10:release=200,alimiter=limit=0.95[a]"
    run(f"ffmpeg -v error -y{ains} -filter_complex \"{fa}\" -map [a] -t {T} {wd}/audio.wav")
    out=f'{outdir}/{name}.mp4'
    run(f"ffmpeg -v error -y -i {wd}/video.mp4 -i {wd}/audio.wav -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 44100 -c:a aac -b:a 192k -movflags +faststart -shortest {out}")
    print(name,'ok',round(T,1),'s'); return out
def S(ss,dur,fx,text,style='box',**k): return dict(ss=ss,dur=dur,fx=fx,text=text,style=style,**k)
O=dict(size=78)
def EDI(yt): return [
 S(10.8,5.0,.5,'Tu arrives à Édimbourg 🇬🇧','outline',**O),
 S(17.0,5.2,.5,'Un inconnu te demande l’heure ⌚'),
 S(22.0,5.0,.5,'…et ta valise disparaît 😱','yellow',z=1.3,fy=1.0),
 S(29.0,5.0,.45,'Tom le boulanger accourt 👨‍🍳'),
 S(78.3,5.2,.55,'Il t’héberge si tu l’aides 🥐','yellow'),
 S(136.0,5.0,.5,'Tu sers les clients en anglais 🗣️'),
 S(198.0,5.0,.45,'Tu mènes l’enquête 🕵️'),
 S(267.5,6.0,.5,'Mode photo : choisis l’heure 📸','outline',**O),
 S(368.5,5.0,.45,'La photo de Maya… le voleur ? 🔍','yellow'),
 S(156.5,5.0,.62,'Abonne-toi pour la suite 🔔' if yt else 'Tu testerais ? 👇','outline',**O)]
def DEV(yt): return [
 S(10.8,5.0,.5,'Je code un jeu pour apprendre l’anglais 🎮','outline',**O),
 S(17.0,5.2,.5,'Nouveau : une vraie histoire 🧳'),
 S(36.0,5.0,.66,'Un bouton pour passer les dialogues ⏭️','yellow'),
 S(125.5,5.0,.1,'Une caisse à l’ancienne 💷'),
 S(136.0,5.0,.5,'Des clients qui parlent vraiment 🎙️','yellow'),
 S(267.5,6.0,.5,'Un mode photo, du jour à la nuit 📸','outline',**O),
 S(368.5,5.0,.45,'Les photos font avancer l’enquête 🔍'),
 S(156.5,5.0,.62,'Abonne-toi pour la suite 🔔' if yt else 'Qu’est-ce que j’ajoute ensuite ? 👇','outline',**O)]
def CON(yt): return [
 S(10.8,5.0,.5,'Apprendre une langue… en y vivant ? 🌍','outline',**O),
 S(17.0,5.2,.5,'Ici, tout le monde parle anglais 🗣️'),
 S(78.3,5.2,.55,'Tu devines avec les gestes 👀','yellow'),
 S(198.0,5.0,.45,'Tu réponds à voix haute 🎙️'),
 S(136.0,5.0,.5,'Tu travailles pour te loger 🥐','yellow'),
 S(267.5,6.0,.5,'Chaque jour, une histoire 📖','outline',**O),
 S(156.5,5.0,.62,'Abonne-toi pour suivre le jeu 🔔' if yt else 'Tu voudrais tester ? 👇','outline',**O)]
NAMES={'edi':('short3-edimbourg',EDI),'dev':('short2-devlog',DEV),'con':('short4-concept',CON)}
w=sys.argv[1]; yt=len(sys.argv)>2 and sys.argv[2]=='yt'
n,f=NAMES[w]; build(n+('-youtube' if yt else ''),f(yt),outdir=os.environ.get('OUT','/tmp/ed/out5'))
