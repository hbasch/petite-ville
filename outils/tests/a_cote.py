# « À côté de l'histoire » sans écran (29/11) : les lunettes de Leo sous le banc, une pièce ramassée, la boutique de souvenirs
# (demander le prix, acheter, porter), le salaire chez Tom, la carte postale pour maman (photo, poste, écriture, boîte rouge),
# le courrier du lendemain, et la vraie photo de Maya. On part d'un chapitre 2 presque fini (état injecté).
import os, time, json, mimetypes, sys
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
logs = []
C2LEO = {"ch": 2, "step": "c2leo", "reg": "deb", "coins": 3, "test": 0, "obj": "",
         "has": {"paid": 1, "brush": 1, "police": 1, "call": 1, "photo": 1, "truth": 1, "c2go": 1, "k_tom": 1, "k_rosa": 1, "cardAsk": 1}}
OUT = '/tmp/t2/side_'
def run(b):
    ctx = b.new_context(locale='fr-FR', viewport={'width': 390, 'height': 760}, device_scale_factor=1, has_touch=True,
                        user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1')
    pg = ctx.new_page(); pg.add_init_script(FAKE); pg.route('**/*', route)
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR {e}'))
    pg.on('console', lambda m: logs.append(f'console {m.text[:200]}') if m.type == 'error' else None)
    pg.goto('http://pv.test/index.html?local&test&debug', wait_until='load'); time.sleep(1.5)
    pg.evaluate("localStorage.setItem('pv_help','1'); localStorage.setItem('pv_nomic','1'); localStorage.removeItem('pv_card')")
    pg.evaluate("(()=>{const g=JSON.parse(localStorage.getItem('pv_guest')||'null')||{};g.ui='fr';g.t='en';g.pseudo='Alex';g.L=g.L||{};g.L.en=g.L.en||{};g.L.en.story=%s;g.L.en.found=g.L.en.found||[];localStorage.setItem('pv_guest',JSON.stringify(g))})()" % json.dumps(C2LEO))
    pg.reload(wait_until='load'); time.sleep(1.5)
    if pg.is_visible('#onbGo'): pg.click('#onbGo')
    time.sleep(12)
    for sel in ['#intro .btn', '#introGo']:
        try:
            if pg.is_visible(sel): pg.click(sel); time.sleep(.6)
        except Exception: pass
    shot = lambda n: pg.screenshot(path=OUT + n + '.png')
    st = lambda: pg.evaluate('PVA.L().story')
    def cap():
        for k in range(30):
            if pg.is_visible('#stCap'): break
            time.sleep(.4)
        t = pg.inner_text('#stCapTxt') if pg.is_visible('#stCap') else '(pas de légende)'
        if pg.is_visible('#stCap'): pg.click('#stCap')
        time.sleep(.5); return t[:90]
    def dialog(want):
        """répond en choisissant l'option qui contient un des textes voulus, dans l'ordre"""
        for k in range(50):
            if pg.evaluate('PVT.dlgOpen()'): break
            time.sleep(.4)
        who = pg.inner_text('#dWho') if pg.evaluate('PVT.dlgOpen()') else '(pas de dialogue)'
        said = []; n = 0
        while pg.evaluate('PVT.dlgOpen()') and n < 12:
            opts = pg.query_selector_all('#dOpts .opt')
            if not opts: time.sleep(.4); n += .25; continue
            txts = [o.inner_text().split('\n')[0] for o in opts]
            k = next((i for w in want for i, t in enumerate(txts) if w in t), 0)
            said.append(txts[k][:32]); opts[k].click(); n += 1; time.sleep(.8)
        time.sleep(3); return who + ' ' + str(said)
    side = lambda: pg.evaluate("(()=>{const e=document.getElementById('carnetSide'); return e && !e.classList.contains('hidden') ? e.textContent : '(pas de ligne)'})()")
    # 1. les lunettes de Leo sous le banc
    pg.evaluate("PVT.openNpc('leo')"); time.sleep(2.5); shot('1_leo_lunettes')
    logs.append('leo : ' + dialog(["Have you got", "under the bench", "Thank you"]))
    for k in range(4): cap()  # (01/12) + le teaser du chapitre 3
    time.sleep(1)
    if pg.is_visible('#stCard'): pg.click('#stCard .btn >> nth=0'); time.sleep(.6)
    logs.append('étape après Leo : ' + st()['step'] + ' · argent £' + str(st()['coins']))
    # 2. une pièce par terre
    coins = pg.evaluate('PVDBG.coins()'); logs.append('pièces du jour : ' + json.dumps(coins))
    pg.evaluate('PVDBG.grabCoin(0)'); time.sleep(1.5)
    logs.append('après la pièce : £' + str(st()['coins']) + ' · restantes ' + str(len(pg.evaluate('PVDBG.coins()'))))
    # 3. la boutique : l'écharpe à 4 livres
    pg.evaluate("PVStory.obj('bookshop')"); time.sleep(.8)
    logs.append('boutique : ' + (pg.inner_text('#stCard h2') if pg.is_visible('#stCard') else '(fermée)') + ' · ' + str(len(pg.query_selector_all('.shopIt'))) + ' objets')
    shot('2_boutique')
    pg.click('.shopIt >> nth=0'); time.sleep(.5)
    logs.append('achat : ' + dialog(['How much', "I'll take it", 'Here you are']))
    s = st(); logs.append('après achat : £' + str(s['coins']) + ' · affaires ' + json.dumps(s.get('items')) + ' · porté ' + json.dumps(s.get('wear')))
    time.sleep(1.2); shot('3_echarpe')
    # 4. trop cher : la casquette plate (5 livres) avec 0 livre
    pg.evaluate("PVStory.obj('bookshop')"); time.sleep(.6); pg.click('.shopIt >> nth=1'); time.sleep(.5)
    logs.append('trop cher : ' + cap())
    # 5. le salaire chez Tom
    pg.evaluate('PVStory.wage()'); time.sleep(.5); logs.append('salaire : £' + str(st()['coins']))
    # 6. la carte postale
    logs.append('carnet : ' + side())
    pg.evaluate("document.getElementById('photoBtn').click()"); time.sleep(1.5); pg.evaluate("document.getElementById('phShoot').click()"); time.sleep(2.5)
    pg.evaluate("document.getElementById('phClose').click()"); time.sleep(.8)
    logs.append('photo gardée : ' + str(pg.evaluate("!!PVA.cardPhoto()")) + ' · ' + cap())
    logs.append('carnet : ' + side())
    pg.evaluate("PVStory.obj('post')"); logs.append('poste : ' + dialog(['send this photo', 'To France', 'Here you are', 'Thank you']))
    time.sleep(.8); logs.append('carte à écrire : ' + str(pg.is_visible('#postcardW')) + ' · argent £' + str(st()['coins']))
    pg.click('.pcRow >> nth=0 >> .pcOpt >> nth=1'); pg.click('.pcRow >> nth=2 >> .pcOpt >> nth=2'); time.sleep(.6); shot('4_carte')
    pg.click('.pcOk'); time.sleep(.5); logs.append('écrite : ' + cap()); logs.append('carnet : ' + side())
    pg.evaluate("PVStory.obj('postbox')"); time.sleep(.3); logs.append('postée : ' + cap())
    logs.append('carnet : ' + side())
    # 7. le lendemain : le courrier de maman
    pg.evaluate("PVA.L().story.sentDay='2000-01-01'; PVStory.carnet()"); time.sleep(.3); logs.append('lendemain, carnet : ' + side())
    pg.evaluate("PVStory.obj('post')"); logs.append('courrier : ' + dialog(['My name', 'A - L', 'Thank you']))
    logs.append('carte de maman : ' + cap()); time.sleep(.5); logs.append('argent final : £' + str(st()['coins']) + ' · carnet : ' + side())
    # 8. la vraie photo de Maya
    pg.evaluate("PVA.photoCard('La photo de Maya : Mr Pemberton au café, avec un homme en ciré jaune.')"); time.sleep(.8); shot('5_photo')
    time.sleep(2.4); shot('6_photo_zoom')
    ctx.close()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    try: run(b)
    except Exception as e: logs.append('ERREUR ' + str(e)[:400])
    b.close()
print('\n'.join(logs))
