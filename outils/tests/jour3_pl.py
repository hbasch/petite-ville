# (07/12) le jour 3 polonais « Babcia », sans écran, en partant d'une sauvegarde « jour 2 fini » : Tom, Maya et les directions (erreurs exprès), les fleurs, la porte n° 7, la voisine, Babcia, le thé, « Tes nouveaux mots »
import os, time, mimetypes, sys, json
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
logs=[]
def run(b):
    global logs
    ctx=b.new_context(locale='fr-FR', viewport={'width':390,'height':760}, device_scale_factor=1, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', has_touch=True)
    pg=ctx.new_page(); pg.add_init_script(FAKE); pg.add_init_script("window.__PLAYED=[];const _pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){try{if(this.src&&this.src.indexOf('data:')!==0)window.__PLAYED.push(decodeURIComponent(this.src.split('/').pop()))}catch(e){}return _pl.apply(this,arguments)}"); pg.add_init_script("if(!localStorage.getItem('pv_guest')) localStorage.setItem('pv_guest', JSON.stringify({ui:'fr', t:'pl', pseudo:'Alex', L:{pl:{dayPl:{step:'done2'}, firstWin:1}}}))"); pg.route('**/*', route)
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
    def goto(bid):
        pg.evaluate(f"(()=>{{const sp=PVA.town().spot('{bid}',8.6);PVDBG.go(sp[0]*.97,sp[1]*.97,0)}})()"); time.sleep(3)
    ob = lambda: (pg.inner_text('#carnetTxt') if pg.is_visible('#carnet') else '-') + ' étape=' + pg.evaluate('PVDay.st().step')
    logs.append('légende: ' + cap('d3_1_matin'))
    logs.append('tom4: ' + dialog(None))
    logs.append('maya7: ' + dialog('d3_2_maya', [0, 1, 0, 0, 1, 2, 0], 16))
    time.sleep(1); logs.append('objectif: ' + ob())
    goto('florist')
    logs.append('rosa2: ' + dialog('d3_3_fleurs', [0, 1, 0]))
    time.sleep(1); logs.append('objectif: ' + ob())
    pg.evaluate("(()=>{const a=PVA.town().spot('house',8.6),b=PVA.town().spot('bookshop',8.6);PVDBG.go(a[0]*.6+b[0]*.4,a[1]*.6+b[1]*.4,0)})()"); time.sleep(3)
    logs.append('légende: ' + cap('d3_4_rue'))
    logs.append('maya8: ' + dialog('d3_5_portes', [0, 1, 0], 8))
    logs.append('légende: ' + cap())
    logs.append('brodie1: ' + dialog('d3_6_voisine'))
    logs.append('babcia1: ' + dialog('d3_7_babcia'))
    logs.append('légende: ' + cap('d3_8_the'))
    logs.append('babcia2: ' + dialog('d3_9_photo'))
    time.sleep(9); shot('d3_10_mots')
    logs.append(f"mots visibles={pg.is_visible('.plWords')} n={len(pg.query_selector_all('.plw'))} titre={pg.inner_text('.plWords h2') if pg.is_visible('.plWords') else '-'}")
    if pg.is_visible('.plWords'): pg.click('.plWords .btn')
    time.sleep(1); logs.append('fin: ' + cap('d3_11_fin') + ' étape=' + pg.evaluate('PVDay.st().step'))
    logs.append('voix jouées (04/12) : ' + ' '.join(x for x in pg.evaluate('window.__PLAYED') if not x.split('.')[0] in ('silence','village','dialogue')))
    ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    try: run(b)
    except Exception as e: logs.append('ERREUR ' + str(e)[:300])
    b.close()
print('\n'.join(logs))
