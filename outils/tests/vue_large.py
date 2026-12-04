# (04/12) vues larges sans écran : python3 vue_large.py <étiquette> [pl|gb] → /tmp/t2/w_<étiquette>_*.jpg (caméra posée à la main, rendu sans post-traitement)
import os, time, sys, mimetypes, json, base64
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
TAG=sys.argv[1] if len(sys.argv)>1 else 'x'; PAYS=sys.argv[2] if len(sys.argv)>2 else 'pl'
logs=[]
SHOTS={'lampe':(4.5,3.2,4,-4.5,2.6),'ratusz':(15,7,0,-11,8.5),'large':(22,13,0,-3,3), 'facade':(8,6,-1.5,-10,4.5), 'g':(6,5,-6,-11,4), 'd':(6,5,6,-11,4)}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(locale='fr-FR', viewport={'width':1280,'height':760}, device_scale_factor=1)
    pg=ctx.new_page(); pg.add_init_script(FAKE); pg.route('**/*', route)
    pg.add_init_script("if(!localStorage.getItem('pv_guest')) localStorage.setItem('pv_guest', JSON.stringify({ui:'en', t:'"+('pl' if PAYS=='pl' else 'en')+"', pseudo:'Alex', dayPl:{step:'done'}, firstWin:1}));localStorage.setItem('pv_help','1')")
    pg.on('pageerror', lambda e: logs.append(f'pageerror {e}'))
    pg.goto(f'http://pv.test/index.html?local&test&debug&pays={PAYS}', wait_until='load'); time.sleep(9)
    pg.evaluate("PVDBG.setHour(11)"); time.sleep(2)
    for nm,(d,h,u,v,ly) in SHOTS.items():
        # u,v : point visé en coordonnées de rue (u à droite, v vers les maisons, ici négatif = vers le fond)
        url=pg.evaluate("""([d,h,u,v,ly])=>{const D=PVDBG,G=D.G,[tx,tz]=D.s2w(u,-v),c=D.cam;const ex=tx+Math.sin(G)*d, ez=tz+Math.cos(G)*d;
          c.position.set(ex,h,ez); c.lookAt(tx,ly,tz); c.updateMatrixWorld(); D.R.render(D.scene,c); return D.R.domElement.toDataURL('image/jpeg',.85)}""",[d,h,u,v,ly])
        open(f'/tmp/t2/w_{TAG}_{nm}.jpg','wb').write(base64.b64decode(url.split(',')[1]))
    b.close()
print('\n'.join(logs))
