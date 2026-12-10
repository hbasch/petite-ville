# (10/12) relève la disposition de la ville polonaise dans le jeu (maisons, arbres, lampes, bancs, étals…) pour Blender.
# Usage : python3 outils/blender/releve.py outils/blender/disposition_pl.json  (harnais des tests : outils/tests/harnais/LISEZMOI.md)
# Le jeu est chargé avec ?rendu=popup et popup.js est remplacé par releve_install.js, qui lit la ville au moment où le pop-up s'installerait.
import os, json, time, sys
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
import mimetypes
J=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'releve_install.js')).read()
def route2(r):
    if r.request.url.split('?')[0].endswith('/popup.js'): return r.fulfill(body=J, content_type='application/javascript')
    return route(r)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page(); pg.add_init_script(FAKE)
    g={'ui':'fr','t':'pl','pseudo':'Alex','L':{'pl':{'firstWin':1}}}
    pg.add_init_script("localStorage.setItem('pv_help','1');localStorage.setItem('pv_nomic','1');localStorage.setItem('pv_guest', %s)" % json.dumps(json.dumps(g)))
    pg.route('**/*', route2); pg.on('pageerror', lambda e: print('ERR',e))
    pg.goto('http://pv.test/index.html?local&test&debug&rendu=popup&pays=pl', wait_until='load', timeout=90000); time.sleep(8)
    d=pg.evaluate("window.__DUMP"); json.dump(d, open(sys.argv[1],'w'), indent=1)
    print(len(d['blds']), len(d['items'])); from collections import Counter; print(Counter(i['id'] for i in d['items']))
    print([(x['id'],round(x['x'],1),round(x['z'],1),round(x['ry'],2),x['w'],x['h'],x['gable'],x['color']) for x in d['blds']])
    print(d['RTV'],d['BKV'],d['camYaw0'],d['station'],d['train'])
    b.close()
