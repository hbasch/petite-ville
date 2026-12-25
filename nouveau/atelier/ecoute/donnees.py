"""Prépare les voix d'essai de banc.mjs dans le dossier courant : voix du jeu, FLEURS (Google) pour les langues sans voix, speechocean762 (apprenants d'anglais)."""
import json,random,subprocess,os,io,tarfile,sys
random.seed(7); R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../audio/'); os.makedirs('wav',exist_ok=True); L=[]
def conv(src,dst): subprocess.run(['ffmpeg','-v','quiet','-y','-i',src,'-ac','1','-ar','16000','-f','f32le',dst],check=True)
for l in ['en','es','fr','sv']:
    d=[(k.split('|',1)[1],v) for k,v in json.load(open(R+l+'/index.json')).items() if '|' in k and 2<=len(k.split('|',1)[1].split())<=12]
    for i,(t,f) in enumerate(random.sample(d,min(40,len(d)))):
        o=f'wav/{l}-{i}.f32'; conv(R+l+'/'+f,o); L.append(dict(jeu=l,lang=l,texte=t,f=o))
for l,c in [('tr','tr_tr'),('it','it_it'),('pt','pt_br'),('zh','cmn_hans_cn')]:
    b='https://huggingface.co/datasets/google/fleurs/resolve/main/data/'+c
    tsv={r.split('\t')[1]:r.split('\t')[2] for r in subprocess.run(['curl','-sL',b+'/test.tsv'],capture_output=True,text=True).stdout.split('\n') if r.count('\t')>2}
    raw=subprocess.run(['curl','-sL','-r','0-24000000',b+'/audio/test.tar.gz'],capture_output=True).stdout; n=0
    # lecture simple, fichier par fichier, jusqu'à la coupure
    try:
        tf=tarfile.open(fileobj=io.BytesIO(raw),mode='r|gz')
        for m in tf:
            nom=os.path.basename(m.name)
            if nom not in tsv or not m.isfile(): continue
            data=tf.extractfile(m).read()
            if len(data)>330000*2: continue
            open('x.wav','wb').write(data); o=f'wav/{l}-{n}.f32'; conv('x.wav',o); L.append(dict(jeu=l+' (hors jeu)',lang=l,texte=tsv[nom],f=o)); n+=1
            if n>=20: break
    except (EOFError,tarfile.ReadError) as e: pass
    print(l,n)
try:
    import pyarrow.parquet as pq
except ImportError:
    subprocess.run([sys.executable,'-m','pip','install','-q','pyarrow']); import pyarrow.parquet as pq
if not os.path.exists('so.parquet'): subprocess.run(['curl','-sL','-o','so.parquet','https://huggingface.co/datasets/mispeech/speechocean762/resolve/main/data/test-00000-of-00001.parquet'],check=True)
t=pq.read_table('so.parquet'); print(t.column_names)
rows=t.select([c for c in t.column_names if c in('text','audio','age','total','accuracy','fluency')]).to_pylist(); random.shuffle(rows); n=0
for r in rows:
    if not 3<=len(r['text'].split())<=12: continue
    open('x.wav','wb').write(r['audio']['bytes']); o=f'wav/ap-{n}.f32'; conv('x.wav',o); L.append(dict(jeu='en, apprenants',lang='en',texte=r['text'].capitalize(),f=o,note=r.get('total'))); n+=1
    if n>=60: break
json.dump(L,open('liste.json','w'),ensure_ascii=False); print(len(L))
