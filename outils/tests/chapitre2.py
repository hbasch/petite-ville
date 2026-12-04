# Chapitre 2 « Le double des clés » sans écran : on part d'un chapitre 1 terminé (état injecté) ; (01/12) la nuit passe, le matin,
# la carte du chapitre 2, la matinée chez Tom (nouveaux clients, Mrs MacLeod et son chien), les 3 affiches, puis Pemberton, Tom, Rosa, Leo,
# la clé, les légendes, le teaser du chapitre 3 et la carte de fin.
import os, time, mimetypes, sys, json
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
logs=[]
DONE1 = {"ch": 1, "step": "done", "reg": "deb", "coins": 3, "has": {"paid": 1, "brush": 1, "police": 1, "call": 1, "photo": 1, "truth": 1}, "test": 0, "obj": ""}
def run(b):
    ctx=b.new_context(locale='fr-FR', viewport={'width':390,'height':760}, device_scale_factor=1, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', has_touch=True)
    pg=ctx.new_page(); pg.add_init_script(FAKE); pg.route('**/*', route)
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR {e}'))
    pg.goto('http://pv.test/index.html?local&test&debug', wait_until='load'); time.sleep(1.5)
    pg.evaluate("localStorage.setItem('pv_help','1'); localStorage.setItem('pv_nomic','1')")
    # profil invité avec le chapitre 1 terminé
    pg.evaluate("(()=>{const g=JSON.parse(localStorage.getItem('pv_guest')||'null')||{};g.ui='fr';g.t='en';g.pseudo='Alex';g.L=g.L||{};g.L.en=g.L.en||{};g.L.en.story=%s;g.L.en.found=g.L.en.found||[];localStorage.setItem('pv_guest',JSON.stringify(g))})()" % json.dumps(DONE1))
    pg.reload(wait_until='load'); time.sleep(1.5)
    if pg.is_visible('#onbGo'): pg.click('#onbGo')
    shot = lambda n: pg.screenshot(path=f'/tmp/t2/c2_{n}.png')
    time.sleep(8.5); logs.append('nuit : ' + json.dumps(pg.evaluate("(()=>{const e=document.getElementById('nightFx'); return e ? [e.className, e.querySelector('p').textContent.slice(0,60)] : null})()"), ensure_ascii=False)); shot('0_nuit')
    time.sleep(5)
    def cap():
        for k in range(40):
            if pg.is_visible('#stCap'): break
            time.sleep(.5)
        txt = pg.inner_text('#stCapTxt') if pg.is_visible('#stCap') else '(pas de légende)'
        if pg.is_visible('#stCap'): pg.click('#stCap')
        time.sleep(.6); return txt[:70]
    def dialog(picks):
        for k in range(60):
            if pg.evaluate('PVT.dlgOpen()'): break
            time.sleep(.5)
        who = pg.inner_text('#dWho') if pg.evaluate('PVT.dlgOpen()') else '(pas de dialogue)'
        n = 0; said=[]
        while pg.evaluate('PVT.dlgOpen()') and n < 10:
            opts = pg.query_selector_all('#dOpts .opt')
            if not opts: time.sleep(.5); n += .25; continue
            i = picks[min(int(n), len(picks)-1)]; o=opts[min(i, len(opts)-1)]; said.append(o.inner_text().split('\n')[0][:30]); o.click(); n += 1; time.sleep(.8)
        time.sleep(3.8); return who + ' ' + str(said)
    carte = lambda: (pg.inner_text('#stCard h2') if pg.is_visible('#stCard') else '(pas de carte)')
    obj = lambda: (pg.inner_text('#carnetTxt') if pg.is_visible('#carnet') else '(carnet caché)')
    logs.append('matin : ' + cap() + ' · heure ' + str(pg.evaluate('PVA.town().hour()')))
    logs.append('carte proposée : ' + carte()); shot('1_carte')
    pg.click('#stCard .btn >> nth=0'); time.sleep(1)
    for sel in ['#intro .btn', '#introGo']:
        try:
            if pg.is_visible(sel): pg.click(sel); time.sleep(.6)
        except Exception: pass
    logs.append('étape ' + json.dumps(pg.evaluate('PVT.story()'), ensure_ascii=False)); logs.append('objectif : ' + obj())
    # (01/12) la matinée chez Tom : il démarre tout seul en entrant
    pg.evaluate("PVT.enterBakery()"); time.sleep(3)
    for who in ['tom', 'fraser', 'macleod', 'tom (salaire)']: logs.append('matinée, ' + who + ' : ' + dialog([0]))
    logs.append('étape ' + json.dumps(pg.evaluate('PVT.story()'), ensure_ascii=False))
    pg.evaluate("PVT.exitBakery()"); time.sleep(5)
    logs.append('objectif : ' + obj() + ' · affiche orange : ' + json.dumps(pg.evaluate("(()=>{const e=document.getElementById('questSign'); return [e.className, e.textContent]})()"), ensure_ascii=False))
    for i in range(3):
        pg.evaluate("PVStory.obj('poster%d')" % i); logs.append('affiche %d : ' % i + cap())
    logs.append('affiches finies : ' + cap()); shot('2_affiches')
    logs.append('poteaux : ' + json.dumps(pg.evaluate("(()=>{const a=[]; PVDBG.scene.traverse(o=>{ if(o.userData&&/^poster/.test(o.userData.id||'')) a.push([o.userData.id, +o.position.x.toFixed(2), +o.position.z.toFixed(2), o.visible, o.userData.pap.visible]); }); return a; })()")))
    logs.append('objectif : ' + obj())
    pg.evaluate("PVT.openNpc('pemberton')"); logs.append('pemberton : ' + dialog([0]))
    logs.append('objectif : ' + obj())
    pg.evaluate("PVT.enterBakery()"); time.sleep(8)
    pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.textContent.includes('parti')).forEach(b=>b.click())"); time.sleep(.5)
    pg.evaluate("PVStory.bakerTalk()"); logs.append('tom : ' + dialog([0, 1, 0, 0]))
    pg.evaluate("PVT.exitBakery()"); time.sleep(6)
    logs.append('objectif : ' + obj()); logs.append('marques : ' + json.dumps(pg.evaluate('PVStory.marks()')))
    pg.evaluate("PVT.openNpc('rosa')"); logs.append('rosa : ' + dialog([0, 1, 0, 0]))
    logs.append('objectif : ' + obj())
    pg.evaluate("PVT.openNpc('leo')"); logs.append('leo : ' + dialog([0, 1, 0, 0]))
    for k in range(4): logs.append('légende : ' + cap())
    time.sleep(.8); logs.append('carte fin : ' + carte()); shot('9_fin')
    logs.append('étape ' + json.dumps(pg.evaluate('PVT.story()'), ensure_ascii=False))
    ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    try: run(b)
    except Exception as e: logs.append('EXC ' + str(e)[:300])
    b.close()
print('\n'.join(logs))
