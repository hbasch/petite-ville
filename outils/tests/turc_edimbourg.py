# (12/12) Copie de test : Édimbourg en turc (?dil=tr). Interface en anglais : répliques en turc, traduction anglaise dessous.
# Lancer depuis /tmp/t2 (harnais : outils/tests/harnais/LISEZMOI.md) : python3 .../turc_edimbourg.py [en|fr]
import os, mimetypes, time, sys
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
UI = sys.argv[1] if len(sys.argv) > 1 else 'en'
errs = []
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(locale='fr-FR', viewport={'width':1280,'height':760}, device_scale_factor=1)
    pg=ctx.new_page(); pg.route('**/*', route)
    mp3=[]; pg.on('request', lambda r: mp3.append(r.url.split('/')[-1]) if r.url.endswith('.mp3') else None)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://pv.test/index.html?local&test&dil=tr', wait_until='load'); time.sleep(3)
    pg.select_option('#uiSel', UI); time.sleep(.5); pg.click("#onb .learnCard >> nth=0"); time.sleep(.3); pg.click('#onbGo')
    time.sleep(9)
    print('voix', pg.evaluate("PV.SCENE.en.voice"), '| VOX_DIR', pg.evaluate('PV.VOX_DIR'))
    pg.click('#stCard .btn >> nth=0'); time.sleep(3)
    pg.click('#stCap'); t0=time.time()
    def dlg(): return pg.evaluate("!document.getElementById('dlg').classList.contains('hidden')")
    def show(tag):
        print(tag, '|', pg.inner_text('#dWho') if pg.is_visible('#dWho') else None, '|', pg.inner_text('#dLine')[:90], '| tr:', repr(pg.inner_text('#dTrTxt')[:70]))
        print('   réponses:', [x[:60] for x in pg.locator('#dOpts button').all_inner_texts()][:4])
    while time.time()-t0 < 40 and not dlg(): time.sleep(.5)
    show('voleur')
    pg.screenshot(path=f'/tmp/t2/tr_{UI}_1.png')
    # répondre jusqu'à Tom
    t1=time.time(); i=0
    while time.time()-t1 < 90 and i < 14:
        btns = pg.locator('#dOpts button')
        if btns.count() == 0:
            time.sleep(1.5)
            if pg.is_visible('#stCap'): print('légende:', pg.inner_text('#stCapTxt')[:90]); pg.click('#stCap')
            if pg.is_visible('#stCard'): print('carte:', pg.inner_text('#stCard')[:90].replace('\n',' / ')); pg.click('#stCard button >> nth=0')
            continue
        i+=1; pg.evaluate("(()=>{const b=[...document.querySelectorAll('#dOpts button')];const g=b.find(x=>x.dataset&&x.dataset.pl==='1')||b[0];g.click();})()"); time.sleep(2.5)
        if dlg() and pg.locator('#dOpts button').count(): show(f'étape {i}')
    pg.screenshot(path=f'/tmp/t2/tr_{UI}_2.png')
    print('voix jouées', mp3)
    print('erreurs', errs[:5])
    b.close()
