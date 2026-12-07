# (04/12) le jour 1 polonais « Zgubiona walizka », sans écran : gare, Maya, Tom (krasnale retirés), la nuit, « Tes premiers mots »
import os, time, mimetypes, sys, json
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
logs=[]
def run(b):
    global logs
    ctx=b.new_context(locale='fr-FR', viewport={'width':390,'height':760}, device_scale_factor=1, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', has_touch=True)
    pg=ctx.new_page(); pg.add_init_script(FAKE); pg.add_init_script("window.__PLAYED=[];const _pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){try{if(this.src&&this.src.indexOf('data:')!==0)window.__PLAYED.push(decodeURIComponent(this.src.split('/').pop()))}catch(e){}return _pl.apply(this,arguments)}"); pg.add_init_script("if(!localStorage.getItem('pv_guest')) localStorage.setItem('pv_guest', JSON.stringify({ui:'fr', t:'pl', pseudo:'Alex'}))"); pg.route('**/*', route)
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR {e}'))
    pg.on('console', lambda m: logs.append(f'CONSOLE {m.text[:200]}') if m.type=='error' else None)
    pg.goto('http://pv.test/index.html?local&test&debug&pays=pl', wait_until='load'); time.sleep(1.5)
    pg.evaluate("localStorage.setItem('pv_help','1'); localStorage.setItem('pv_nomic','1')")
    if pg.is_visible('#onbGo'): pg.click('#onbGo')
    time.sleep(8)
    shot = lambda n: pg.screenshot(path=f'/tmp/t2/pl_{n}.png')
    logs.append(f"langue={pg.evaluate('PVA.t()')} intro visible={pg.is_visible('#intro')} état={pg.evaluate('JSON.stringify(PVDay.st())')}")
    def cap(n=None):
        for k in range(40):
            if pg.is_visible('#stCap'): break
            time.sleep(.5)
        if n: shot(n)
        txt = pg.inner_text('#stCapTxt') if pg.is_visible('#stCap') else '(pas de légende)'
        pg.click('#stCap') if pg.is_visible('#stCap') else None
        return txt[:70]
    def dialog(tag, picks=None, maxn=14):
        for k in range(80):
            if pg.evaluate('PVT.dlgOpen()'): break
            time.sleep(.5)
        who = pg.inner_text('#dWho') if pg.evaluate('PVT.dlgOpen()') else '(pas de dialogue)'
        n = 0; seen=[]
        while pg.evaluate('PVT.dlgOpen()') and n < maxn:
            opts = pg.query_selector_all('#dOpts .opt')
            if not opts: time.sleep(.5); n += .25; continue
            seen.append(pg.evaluate("PVT.opts().map(o=>o.t).join(' ')"))
            i = picks[min(int(n), len(picks)-1)] if picks else 0
            if n == 1 and tag: shot(tag)
            opts[min(i, len(opts)-1)].click(); n += 1; time.sleep(.9)
        time.sleep(3.8)
        return who + ' ' + ' | '.join(seen)
    logs.append('légende: ' + cap('1_gare'))
    logs.append('maya1: ' + dialog('2_maya'))
    time.sleep(1); logs.append('objectif: ' + pg.inner_text('#carnetTxt') + ' étape=' + pg.evaluate('PVDay.st().step'))
    pg.evaluate("PVDBG.go(0.6, 2.4, 0)"); time.sleep(4)
    for _ in range(40):
        if pg.evaluate('PVT.dlgOpen()'): break
        time.sleep(.5)
    logs.append('maya3 (sans krasnale): ' + dialog('5_glodny'))
    time.sleep(1); logs.append('objectif: ' + pg.inner_text('#carnetTxt') + ' étape=' + pg.evaluate('PVDay.st().step'))
    pg.evaluate('PVT.enterBakery()'); time.sleep(2.5)
    # mauvais choix d'abord (le pain), puis le croissant…
    logs.append('tom: ' + dialog('6_tom', [0, 1, 0, 0, 0, 0, 0, 0, 0]))
    time.sleep(2)
    if pg.is_visible('#stCap'): logs.append('légende lit: ' + pg.inner_text('#stCapTxt')[:60]); pg.click('#stCap') # (07/12) explication du lit avant la nuit
    time.sleep(5); shot('7_mots')
    logs.append(f"mots visibles={pg.is_visible('.plWords')} n={len(pg.query_selector_all('.plw'))}")
    if pg.is_visible('.plWords'): pg.click('.plw >> nth=0'); time.sleep(.5); pg.click('.plWords .btn')
    time.sleep(1); logs.append('fin: ' + cap('8_fin') + ' étape=' + pg.evaluate('PVDay.st().step'))
    logs.append('voix jouées (04/12) : ' + ' '.join(x for x in pg.evaluate('window.__PLAYED') if not x.split('.')[0] in ('silence','village','dialogue')))
    ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    try: run(b)
    except Exception as e: logs.append('ERREUR ' + str(e)[:300])
    b.close()
print('\n'.join(logs))
