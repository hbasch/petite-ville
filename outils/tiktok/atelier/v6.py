# Shorts v6 (11/12, retours de l'utilisateur) : image du jeu plus large (1440×1392 de la capture,
# soit 56 % de la largeur : dialogues entiers) posée sur un fond flou, texte dans la bande du haut,
# bande son sans aucun chevauchement entre plans, versions FR / EN, versions courtes.
import sys,os,subprocess,hashlib
sys.path.insert(0,'/tmp/ed'); import cap as CAP, lisse
SRC='/tmp/rec/full.mp4'; MUS='/home/user/petite-ville/assets/musique/village.mp3'; XD=0.5; FW,FH=1080,1044; FY=560
def run(c):
    r=subprocess.run(c,shell=True,capture_output=True,text=True)
    if r.returncode: print(c[:800]); print(r.stderr[-2000:]); raise SystemExit(1)
def capimg(text,style,size):
    p=f'/tmp/ed/caps/{hashlib.md5((text+style+str(size)).encode()).hexdigest()}.png'
    os.makedirs('/tmp/ed/caps',exist_ok=True)
    if not os.path.exists(p): CAP.render(text=text,style=style,size=size,maxw=980).save(p)
    return p
def plan(ss,dur,fx,sp=1.0):
    p=f'/tmp/ed/v6/plan_{ss}_{dur}_{fx}_{sp}.mp4'
    if not os.path.exists(p):
        vf=f"crop=1440:1392:x='(iw-1440)*{fx}':y=12,scale={FW}:{FH}:flags=lanczos,setsar=1"
        fr=lisse.frames(SRC,ss,dur*sp+0.1,vf,FW,FH); fo,n=lisse.fix(fr)
        if sp!=1.0: fo=lisse.slow(fo,sp)
        lisse.write(fo[:int(round(dur*30))],p)
        print(f'  plan {ss}s : {len(fr)} images, {n} remplacées'+(f', ralenti x{sp}' if sp!=1 else ''),flush=True)
    return p
def seg(i,S,wd):
    src=plan(S['ss'],S['dur'],S['fx'],S.get('sp',1.0))
    out=f'{wd}/seg{i:02d}.mp4'; dur=S['dur']; t0,t1=0.3,dur-0.3
    c=capimg(S['text'],S.get('style','box'),S.get('size',74)); yc=S.get('y',330)
    fc=(f"[0:v]split[a][b];[a]scale=-2:1920,crop=1080:1920,boxblur=40:3,eq=brightness=-0.10:saturation=0.8[bg];"
        f"[bg][b]overlay=0:{FY}[m];"
        f"[1:v]format=rgba,fade=t=in:st=0:d=0.35:alpha=1,fade=t=out:st={t1-t0-0.35}:d=0.35:alpha=1,setpts=PTS-STARTPTS+{t0}/TB[c];"
        f"[m][c]overlay=x='(W-w)/2':y='{yc}-h/2':enable='between(t,{t0},{t1})'[v]")
    run(f"ffmpeg -v error -y -i {src} -loop 1 -framerate 30 -t {dur} -i {c} -filter_complex \"{fc}\" -map [v] -t {dur} -r 30 -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p {out}")
    return out
def build(name,segs,outdir):
    wd=f'/tmp/ed/v6/w_{name}'; os.makedirs(wd,exist_ok=True); os.makedirs(outdir,exist_ok=True)
    files=[seg(i,S,wd) for i,S in enumerate(segs)]
    T=sum(S['dur'] for S in segs)-XD*(len(segs)-1)
    ins=''.join(f' -i {p}' for p in files); fc=''; prev='0:v'; off=0
    for j in range(1,len(files)):
        off+=segs[j-1]['dur']-XD
        fc+=f"{';' if fc else ''}[{prev}][{j}:v]xfade=transition=fade:duration={XD}:offset={off:.3f}[x{j}]"; prev=f'x{j}'
    fc+=f"{';' if fc else ''}[{prev}]fade=t=out:st={T-0.4:.3f}:d=0.4[vend]"
    run(f"ffmpeg -v error -y{ins} -filter_complex \"{fc}\" -map [vend] -r 30 -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p {wd}/video.mp4")
    # son (v7) : reconstruit avec les fichiers du jeu, sans l'audio de l'enregistrement (il contient une 2e copie
    # décalée de tout le son, sans doute le micro du PC). Musique du jeu (village en ville, dialogue pendant les
    # discussions) + chaque voix ElevenLabs repérée dans l'enregistrement (voix.json), placée à son instant exact.
    import json as _j
    VX=_j.load(open('/tmp/ed/voix.json'))
    ins=''; fc=''; k=0; starts=[]; t=0
    for i,S in enumerate(segs): starts.append(t); t+=S['dur']-XD
    # musique : un morceau par plan, enchaîné en fondu de 0,5 s, position continue dans chaque morceau
    pos={'village':10.0,'dialogue':4.0}; mus=[]
    for i,S in enumerate(segs):
        tr='dialogue' if S.get('talk') else 'village'; d=S['dur']
        ins+=f" -ss {pos[tr]} -t {d} -i /home/user/petite-ville/assets/musique/{tr}.mp3"; pos[tr]+=d-XD
        ms=int(starts[i]*1000)
        fc+=f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,volume=0.20,afade=t=in:d={XD if i else 0.3},afade=t=out:st={d-XD}:d={XD},adelay={ms}|{ms},apad=whole_dur={T}[m{i}];"
        mus.append(f'[m{i}]'); k+=1
    vx=[]
    for i,S in enumerate(segs):
        if S.get('sp',1.0)!=1.0: continue
        for tv,f,c,L in VX:
            if c>=0.6 and S['ss']-0.5<=tv<=S['ss']+S['dur']-0.6:
                cut=max(0.0,S['ss']-tv); st=starts[i]+max(0.0,tv-S['ss']); fin=S['dur']-max(0.0,tv-S['ss'])+0.25
                ms=int(st*1000); ins+=f" -i /home/user/petite-ville/audio/en/{f}"
                fc+=f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=start={cut:.3f},asetpts=PTS-STARTPTS,atrim=0:{fin:.3f},afade=t=out:st={max(0,fin-0.15):.3f}:d=0.15,adelay={ms}|{ms},apad=whole_dur={T}[v{k}];"
                vx.append(f'[v{k}]'); k+=1
    if not vx: fc+=f"anullsrc=r=44100:cl=stereo,atrim=0:{T}[vnul];"; vx=['[vnul]']
    fc+=f"{''.join(mus)}amix=inputs={len(mus)}:normalize=0:duration=longest[mm];"
    fc+=f"{''.join(vx)}amix=inputs={len(vx)}:normalize=0:duration=longest,volume=1.0,asplit[vv][key];"
    fc+=f"[mm][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];"
    fc+=f"[md][vv]amix=inputs=2:normalize=0:duration=first,atrim=0:{T},afade=t=out:st={T-1.0}:d=1.0,alimiter=limit=0.95[aout]"
    run(f"ffmpeg -v error -y{ins} -filter_complex \"{fc}\" -map [aout] -t {T} -ac 2 -ar 44100 {wd}/audio.wav")
    run(f"ffmpeg -v error -y -i {wd}/audio.wav -af loudnorm=I=-14:TP=-1.5:LRA=7 -c:a libmp3lame -b:a 192k {outdir}/{name}-son.mp3")
    out=f'{outdir}/{name}.mp4'
    run(f"ffmpeg -v error -y -i {wd}/video.mp4 -i {wd}/audio.wav -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=7 -ar 44100 -c:a aac -b:a 192k -movflags +faststart -shortest {out}")
    print(name,'ok',round(T,1),'s',flush=True); return out
def S(ss,dur,fx,fr,en,style='box',**k): return dict(ss=ss,dur=dur,fx=fx,fr=fr,en=en,style=style,**k)
END={'tt':('Tu testerais ? 👇','Would you play this? 👇'),'yt':('Abonne-toi pour la suite 🔔','Follow for more 🔔')}
def EDI(): return [
 S(11.1,6.0,.5,'Tu arrives à Édimbourg 🇬🇧','You just arrived in Edinburgh 🇬🇧','outline'),
 S(16.6,6.0,.55,'Un inconnu te demande l’heure 🕑','A stranger asks you the time 🕑',talk=True),
 S(22.3,6.0,.6,'…et il file avec ta valise 😱','…and runs off with your suitcase 😱','yellow',sp=0.3),
 S(30.3,5.4,.4,'Tom le boulanger accourt 🏃','Tom the baker rushes over 🏃',sp=0.7),
 S(78.0,6.0,.6,'Il t’héberge si tu l’aides 🥐','He’ll put you up if you help him 🥐','yellow',talk=True),
 S(137.3,6.0,.5,'Tu sers les clients en anglais 🗣️','You serve customers in English 🗣️',talk=True),
 S(267.3,5.9,.5,'Mode photo : choisis l’heure 📸','Photo mode: pick the time of day 📸','outline',sp=0.6),
 S(368.5,6.0,.45,'La photo de Maya… le voleur ? 🔍','Maya’s photo… the thief? 🔍','yellow',talk=True),
 S(156.5,6.0,.9,'END','END','outline')]
def DEV(): return [
 S(156.5,6.0,.9,'Je code un jeu pour apprendre l’anglais 🎮','I’m making a game to learn English 🎮','outline'),
 S(22.3,6.0,.6,'Nouveau : une vraie histoire 🧳','New: a real story 🧳','yellow',sp=0.3),
 S(137.3,6.0,.5,'Des clients qui parlent vraiment 🎙️','Customers with real voices 🎙️','yellow',talk=True),
 S(142.8,6.0,.2,'Une caisse à l’ancienne 💷','A vintage cash register 💷',talk=True),
 S(368.5,6.0,.45,'Des photos pour mener l’enquête 🔍','Photos to solve the mystery 🔍',talk=True),
 S(267.3,5.9,.5,'Qu’est-ce que j’ajoute ensuite ? 👇','What should I add next? 👇','outline',sp=0.6,endyt=True)]
def CON(): return [
 S(78.0,6.0,.6,'Apprendre une langue… en y vivant ? 🌍','Learn a language… by living there? 🌍','outline',talk=True),
 S(11.1,6.0,.5,'Tu arrives seul dans une ville 🚆','You arrive alone in a new city 🚆'),
 S(16.6,6.0,.55,'Tout le monde te parle anglais 🗣️','Everyone speaks English to you 🗣️','yellow',talk=True),
 S(311.0,6.0,.5,'Tu réponds en anglais 💬','You answer in English 💬',talk=True),
 S(137.3,6.0,.5,'Tu bosses pour te loger 🥐','You work at the bakery for your room 🥐','yellow',talk=True),
 S(368.5,6.0,.45,'Une enquête à résoudre 🔍','A mystery to solve 🔍',talk=True),
 S(156.5,6.0,.9,'END','END','outline')]
def COURT1(): return [
 S(11.1,6.0,.5,'Pas de cours. Juste une ville 🏙️','No lessons. Just a city 🏙️','outline'),
 S(137.3,6.0,.5,'Tu y vis, tu y bosses… en anglais 🥐','You live and work there… in English 🥐','yellow',talk=True),
 S(267.3,5.9,.5,'END','END','outline',sp=0.6)]
def COURT2(): return [
 S(311.0,6.0,.5,'Apprendre l’anglais en vivant à Édimbourg 🇬🇧','Learn English by living in Edinburgh 🇬🇧','outline',talk=True),
 S(137.3,6.0,.5,'Ici, on ne te parle qu’anglais 🗣️','Here, everyone speaks only English 🗣️','yellow',talk=True),
 S(142.8,6.0,.2,'Tu bosses à la boulangerie 🥐','You work at the bakery 🥐',talk=True),
 S(156.5,6.0,.9,'END','END','outline')]
NAMES={'edi':('short3-edimbourg',EDI),'dev':('short2-devlog',DEV),'con':('short4-concept',CON),'c1':('court1-pas-de-cours',COURT1),'c2':('court2-vivre-a-edimbourg',COURT2)}
def make(w,lang,yt):
    n,f=NAMES[w]; segs=[]
    for S_ in f():
        S_=dict(S_); t=S_[lang]
        if t=='END' or (yt and S_.get('endyt')): t=END['yt' if yt else 'tt'][0 if lang=='fr' else 1]
        S_['text']=t; segs.append(S_)
    name=n+('-en' if lang=='en' else '')+('-youtube' if yt else '')
    return build(name,segs,os.environ.get('OUT','/tmp/ed/out6'))
if __name__=='__main__':
    make(sys.argv[1],sys.argv[2],len(sys.argv)>3 and sys.argv[3]=='yt')
