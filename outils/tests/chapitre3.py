# (08/12) Édimbourg, chapitre 3 « La fête d'Arthur », sans écran, depuis une sauvegarde « chapitre 2 fini » :
# la carte d'offre, Crane (mauvaise date exprès), Tom et le calendrier (erreur exprès), les cinq habitants, « quand ? » (erreurs exprès),
# l'invitation (mauvais ordre exprès), Mrs Brodie, la fête (mauvaise réponse exprès), Crane, Pemberton, la fin.
import os, time, mimetypes, sys, json
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
logs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(locale='fr-FR', viewport={'width': 390, 'height': 760}, device_scale_factor=1, has_touch=True, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1')
    pg = ctx.new_page(); pg.add_init_script(FAKE); pg.add_init_script("try{localStorage.setItem('pv_help','1')}catch(e){}"); pg.route('**/*', route)
    pg.add_init_script("if(!localStorage.getItem('pv_guest')) localStorage.setItem('pv_guest', JSON.stringify({ui:'fr', t:'en', pseudo:'Alex', L:{en:{firstWin:1, story:{step:'done', ch:2, has:{call:1, police:1, brush:1}}}}}))")
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto('http://pv.test/index.html?local&test&debug', wait_until='load'); time.sleep(1.5)
    if pg.is_visible('#onbGo'): pg.click('#onbGo')
    time.sleep(8)
    for s in ('#enter',):
        if pg.is_visible(s): pg.click(s); time.sleep(1)
    shot = lambda n: pg.screenshot(path=f'/tmp/t2/c3_{n}.png')
    step = lambda: pg.evaluate("(PVCh3.st()||{}).step||'-'")
    def cap(n=None):
        for k in range(40):
            if pg.is_visible('#stCap'): break
            time.sleep(.5)
        if n: shot(n)
        txt = pg.inner_text('#stCapTxt') if pg.is_visible('#stCap') else '(pas de légende)'
        if pg.is_visible('#stCap'): pg.click('#stCap')
        return txt[:60]
    def dialog(tag, picks=None, maxn=14):
        for k in range(80):
            if pg.evaluate('PVT.dlgOpen()'): break
            time.sleep(.5)
        who = pg.inner_text('#dWho') if pg.evaluate('PVT.dlgOpen()') else '(pas de dialogue)'
        n = 0
        while pg.evaluate('PVT.dlgOpen()') and n < maxn:
            opts = pg.query_selector_all('#dOpts .opt')
            if not opts: time.sleep(.5); n += .25; continue
            i = picks[min(int(n), len(picks) - 1)] if picks else (len(opts) - 1)
            if n == 1 and tag: shot(tag)
            opts[min(i, len(opts) - 1)].click(); n += 1; time.sleep(.9)
        time.sleep(3.5); return who
    def cal(days, wrong=None):
        for k in range(30):
            if pg.is_visible('.ch3Cal'): break
            time.sleep(.5)
        r = ''
        if wrong is not None:
            pg.click(f'.ch3Cal [data-day="{wrong}"]'); pg.click('.ch3Cal .btn'); time.sleep(.4); r = ' (erreur refusée=' + str(pg.is_visible('.ch3Cal')) + ')'; pg.click(f'.ch3Cal [data-day="{wrong}"]')
        for d in days: pg.click(f'.ch3Cal [data-day="{d}"]')
        pg.click('.ch3Cal .btn'); time.sleep(.8); return 'calendrier fermé=' + str(not pg.is_visible('.ch3Cal')) + r
    for k in range(20):
        if pg.is_visible('#stCard:not(.hidden) .btn'): break
        time.sleep(.5)
    logs.append('offre: ' + (pg.inner_text('#stCard h2') if pg.is_visible('#stCard h2') else '-')); shot('1_offre'); pg.click('#stCard .btn')
    logs.append('légende: ' + cap())
    logs.append('crane1: ' + dialog('2_crane', [0, 1, 0, 0, 0]))
    logs.append('légende: ' + cap('3_papier'))
    logs.append('tom1: ' + dialog(None, [0]))
    time.sleep(1); shot('4_calendrier'); logs.append('tom ' + cal([6], wrong=4) + ' étape=' + step())
    time.sleep(1); logs.append('objectif: ' + (pg.inner_text('#carnetTxt') if pg.is_visible('#carnet') else '-')[:90] + ' | marques=' + str(pg.evaluate('PVStory.marks()')))
    for who, days in [('rosa', [5]), ('leo', [0, 1]), ('brodie', [2]), ('okafor', [3]), ('sam', [])]:
        pg.evaluate(f"PVStory.npc('{who}')"); logs.append(who + ': ' + dialog(None) + ' ' + cal(days))
        time.sleep(.8)
    logs.append('étape=' + step() + ' question=' + (pg.inner_text('#stCard h2') if pg.is_visible('#stCard h2') else '-')); shot('5_quand')
    bs = pg.query_selector_all('#stCard .btn'); bs[0].click(); time.sleep(.3); bs[1].click(); time.sleep(.3); logs.append('mauvaises réponses refusées=' + str(pg.is_visible('#stCard:not(.hidden)'))); bs[2].click(); time.sleep(.8)
    pg.click('#stCard [data-i="2"]'); time.sleep(.3)
    for i in range(4): pg.click(f'#stCard [data-i="{i}"]'); time.sleep(.3)
    logs.append('invitation: ' + pg.inner_text('#ch3Inv')); shot('6_invitation'); time.sleep(2.2)
    logs.append('étape=' + step() + ' marques=' + str(pg.evaluate('PVStory.marks()')))
    pg.evaluate("PVStory.npc('brodie')"); logs.append('brodie2: ' + dialog(None))
    logs.append('légende: ' + cap('7_fete'))
    logs.append('rosa3: ' + dialog('8_rosa')); logs.append('okafor3: ' + dialog(None)); logs.append('leo3: ' + dialog(None, [0, 0, 1, 0]))
    logs.append('légende: ' + cap()); logs.append('crane2: ' + dialog('9_crane')); logs.append('légende: ' + cap()); logs.append('pemberton3: ' + dialog(None))
    logs.append('légende: ' + cap('10_cassette')); time.sleep(1)
    logs.append('fin: ' + (pg.inner_text('#stCard h2') if pg.is_visible('#stCard h2') else '-') + ' étape=' + step()); shot('11_fin')
    logs.append('erreurs: ' + str(errs)); b.close()
print('\n'.join(logs))
