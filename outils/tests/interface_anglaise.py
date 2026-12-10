import os, mimetypes, time, sys, json
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
UI = sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(locale='fr-FR', viewport={'width':1280,'height':760}, device_scale_factor=1)
    pg=ctx.new_page(); pg.route('**/*', route)
    pg.on('pageerror', lambda e: print('PAGEERROR', e))
    pg.goto('http://pv.test/index.html', wait_until='load'); time.sleep(3)
    pg.select_option('#uiSel', UI); time.sleep(.5); pg.click("#onb .learnCard >> nth=0"); time.sleep(.3); pg.click('#onbGo')
    time.sleep(9)
    print('stCard', pg.is_visible('#stCard'), '| help', pg.is_visible('#ctrlHelp'), '| intro', pg.is_visible('#intro'), '| ui', pg.evaluate('PVA.ui()'))
    pg.screenshot(path=f'/tmp/t2/{UI}_1.png')
    pg.click('#stCard .btn >> nth=0'); time.sleep(3)
    print('cap', pg.inner_text('#stCapTxt')[:100] if pg.is_visible('#stCap') else None)
    pg.screenshot(path=f'/tmp/t2/{UI}_2.png')
    pg.click('#stCap'); t0=time.time(); pg.evaluate('window.__fps=0;(function f(){window.__fps++;requestAnimationFrame(f)})()')
    while time.time()-t0 < 30 and not pg.evaluate("!document.getElementById('dlg').classList.contains('hidden')"): time.sleep(.5)
    print('frames', pg.evaluate('window.__fps')); print('thief dialog after %.1fs' % (time.time()-t0), pg.inner_text('#dWho') if pg.is_visible('#dWho') else None, '| line', pg.inner_text('#dLine')[:80], '| trTxt', repr(pg.inner_text('#dTrTxt')[:60]))
    time.sleep(1.5); pg.screenshot(path=f'/tmp/t2/{UI}_3.png')
    b.close()
