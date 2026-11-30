import os, time, sys, json, base64, mimetypes
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(viewport={'width':960,'height':720}, device_scale_factor=1)
    pg=ctx.new_page(); pg.add_init_script(FAKE); pg.route('**/*', route)
    pg.on('pageerror', lambda e: print('PAGEERROR', e))
    pg.goto('http://pv.test/index.html?local&test&debug', wait_until='load'); time.sleep(1.5)
    pg.evaluate("localStorage.setItem('pv_help','1'); localStorage.setItem('pv_nomic','1')")
    if pg.is_visible('#onbGo'): pg.click('#onbGo')
    time.sleep(14)
    r=pg.evaluate("(()=>{ document.getElementById('stCard').style.display='none'; const s=PVA.town().stagePhoto(); return s && {url:s.url, x:s.x, y:s.y}; })()")
    if r:
        open(sys.argv[1],'wb').write(base64.b64decode(r['url'].split(',')[1])); print(json.dumps({'x':r['x'],'y':r['y']}))
    else: print('null')
    b.close()
