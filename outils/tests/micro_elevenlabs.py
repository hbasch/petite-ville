# Test du micro ElevenLabs sans écran : faux micro Chrome (fichier wav), fonction « ecoute » lancée en local (deno, port 8000)
# devant de faux serveurs (auth Supabase + ElevenLabs, port 9999). Rien ne part sur Internet.
import os, time, mimetypes, json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/petite-ville'; TP='/tmp/review/three/package'; logs=[]
STT='https://pafnoukayvgibwixqsgl.supabase.co/functions/v1/ecoute'
INIT = "window.PV_TEST_TOKEN='jeton-test'; window.__NAT=0; const _SR=window.webkitSpeechRecognition||window.SpeechRecognition; if(_SR){ const W=function(){ window.__NAT++; return new _SR(); }; window.webkitSpeechRecognition=W; window.SpeechRecognition=W; }"
def route(r):
    u=r.request.url
    if u.startswith(STT):
        resp=r.fetch(url='http://127.0.0.1:8000/'); return r.fulfill(response=resp)
    if 'cdn.jsdelivr.net/npm/three@0.128.0/' in u: return r.fulfill(path=TP+'/'+u.split('three@0.128.0/')[1].split('?')[0], content_type='application/javascript')
    if 'supabase' in u: return r.fulfill(body='', content_type='application/javascript')
    if 'fonts.g' in u: return r.fulfill(body='', content_type='text/css')
    if u.startswith('http://localhost:8765/'):
        rel=u[len('http://localhost:8765/'):].split('?')[0] or 'index.html'; p=os.path.join(ROOT,rel)
        if os.path.isfile(p): return r.fulfill(path=p, content_type=mimetypes.guess_type(p)[0] or 'application/octet-stream')
        return r.fulfill(status=404, body='nf')
    return r.abort()
def hide_show(pg):
    # page cachée puis revenue : le jeu rend le micro, le prochain appui le rouvre (le faux micro repart au début du fichier)
    pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});")
def exchange(pg, name, say, wait=9):
    open('/tmp/micsrv/say.txt','w').write(say)
    pg.click('#dMic'); t0=time.time(); me0=pg.inner_text('#dMe')
    while time.time()-t0<wait:
        time.sleep(.3)
        if pg.inner_text('#dMe')!=me0: break
    logs.append(f"{name} dit « {say} » → me={pg.inner_text('#dMe')!r} heard={pg.inner_text('#dHeard')!r} en {time.time()-t0:.1f}s cls={pg.evaluate('dMic.className')!r}")
def run(b, name, vp, ua):
    ctx=b.new_context(viewport=vp, device_scale_factor=1, user_agent=ua, has_touch=vp['width']<700, permissions=['microphone'])
    pg=ctx.new_page(); pg.add_init_script(INIT); pg.route('**/*', route)
    pg.on('console', lambda m: logs.append(f'[{name} {m.type}] {m.text[:300]}') if m.type=='error' else None)
    pg.on('pageerror', lambda e: logs.append(f'[{name} pageerror] {e}'))
    pg.goto('http://localhost:8765/index.html?local&test&micel', wait_until='load'); time.sleep(1.5)
    if pg.is_visible('#onbGo'): pg.click('#onbGo')
    time.sleep(7)
    if pg.is_visible('#enter'): pg.click('#enter')
    time.sleep(3)
    for sel in ['#intro .btn', '#introGo', '#helpOk']:
        try:
            if pg.is_visible(sel): pg.click(sel); time.sleep(.5)
        except Exception: pass
    pg.evaluate("(document.getElementById('stCard')||{}).className='hidden'; const c=document.getElementById('stCard'); if(c) c.style.display='none'"); time.sleep(.3)
    pg.evaluate("PVT.openNpc('rosa')"); time.sleep(2.5)
    pg.evaluate("localStorage.setItem('pv_nomic','0'); document.body.classList.remove('askmic')")
    opts=pg.evaluate("PVT.opts().map(o=>o.t)"); logs.append(f'{name} opts={opts}')
    exchange(pg, name+' 1', opts[0]); time.sleep(4)
    opts2=pg.evaluate("PVT.opts().map(o=>o.t)"); logs.append(f'{name} opts2={opts2}')
    if opts2:
        hide_show(pg); time.sleep(.5); exchange(pg, name+' 2', opts2[-1]); time.sleep(3)
    # rien dit : on renvoie un texte vide, le jeu doit dire « pas compris » sans bloquer
    opts3=pg.evaluate("PVT.opts().map(o=>o.t)")
    if opts3:
        hide_show(pg); time.sleep(.5); exchange(pg, name+' 3 (vide)', '', wait=6)
    logs.append(f"{name} reconnaissances natives créées={pg.evaluate('window.__NAT')} lvl={pg.evaluate('document.body.style.getPropertyValue(\"--miclvl\")')!r}")
    logs.append(f"{name} journal: " + ' || '.join(pg.evaluate('PVMIC.slice(-24)')))
    ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
      '--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+os.environ.get('WAV',''+ROOT+'/outils/tests/micro/voix.wav')+'','--autoplay-policy=no-user-gesture-required'])
    run(b,'pc',{'width':1280,'height':800},'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0 Safari/537.36')
    b.close()
print('\n'.join(logs))
print('--- reçu par le faux ElevenLabs ---'); print(open('/tmp/micsrv/el.log').read()[-1500:])
