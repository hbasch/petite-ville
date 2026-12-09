# (09/12) captures sans interface des trois pistes graphiques (aqua, bd, affiche) dans trois villes, format téléphone
import os, mimetypes, json, time, sys
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
logs=[]
HIDE="#wordTag,#hud,#nav,#dlg,#carnet,#toast,#hover,#card,#enterBtn,#exitBtn,#joy,#stCap,#stCard,#intro,#onb,#signAsk,#ctrlHelp,#misSheet,#bagSheet,#mapSheet,#win,#timePop,#photoBar,#bugBtn,#authOv{display:none!important} body::after{display:none!important} #ct{filter:none!important}"
CLEAN="(()=>{const c=document.getElementById('ct');let e=c;while(e&&e!==document.body){const p=e.parentElement;[...p.children].forEach(x=>{if(x!==e&&x.tagName!=='SCRIPT')x.style.visibility='hidden'});e=p;} PVDBG.scene.traverse(o=>{if(o.isSprite)o.visible=false}); PVDBG.R.setPixelRatio(2);PVDBG.R.setSize(innerWidth,innerHeight);})()"
CITIES={
 'gb':{'q':'','L':{'en':{'firstWin':1,'story':{'step':'done','ch':2,'has':{'call':1,'police':1,'brush':1}},'ch3':{'step':'done'}}},'t':'en','shop':'bakeryShop'},
 'mx':{'q':'&mexico','L':{'es':{'firstWin':1,'dayEs':{'step':'done2'}}},'t':'en','shop':'cafe'},
 'it':{'q':'&italia','L':{'it':{'firstWin':1,'dayIt':{'step':'done'}}},'t':'en','shop':'bookshop'},
}
def shot(pg, path):
    pg.add_style_tag(content=HIDE); pg.evaluate(CLEAN); time.sleep(1.3); pg.screenshot(path=path)
def run(b, mode, city):
    C=CITIES[city]
    ua='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
    ctx=b.new_context(locale='fr-FR', viewport={'width':390,'height':844}, device_scale_factor=2, user_agent=ua, has_touch=True)
    pg=ctx.new_page(); pg.add_init_script(FAKE)
    g={'ui':'fr','t':C['t'],'pseudo':'Alex','L':C['L']}
    pg.add_init_script("localStorage.setItem('pv_help','1');localStorage.setItem('pv_nomic','1');localStorage.setItem('pv_perf','high');localStorage.setItem('pv_guest', %s)" % json.dumps(json.dumps(g)))
    pg.route('**/*', route)
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR {mode}/{city} {e}'))
    pg.goto('http://pv.test/index.html?local&test&debug&rendu=%s%s' % (mode, C['q']), wait_until='load', timeout=90000); time.sleep(3)
    for t in ["C'est parti", "Continuer"]:
        try: pg.get_by_text(t).first.click(timeout=1500)
        except Exception: pass
    time.sleep(5)
    pg.evaluate("PVA.town().setHour && PVA.town().setHour(%d)" % (11 if city!='it' else 16))
    pg.evaluate("(()=>{const T=PVA.town(),sp=T.spot('%s',8.6);PVDBG.go(sp[0]*.97,sp[1]*.97,0,.07);PVDBG.zoom(1.05)})()" % C['shop']); time.sleep(4)
    shot(pg, f'/tmp/t2/r_{mode}_{city}_ville.png')
    # plan rapproché : même endroit, caméra plus près
    pg.evaluate("PVDBG.zoom(.75)"); time.sleep(3)
    shot(pg, f'/tmp/t2/r_{mode}_{city}_proche.png')
    logs.append(f"{mode}/{city} ok")
    ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    modes=sys.argv[1].split(',') if len(sys.argv)>1 else ['aqua','bd','affiche']
    cities=sys.argv[2].split(',') if len(sys.argv)>2 else ['gb','mx','it']
    for m in modes:
        for c in cities:
            try: run(b,m,c)
            except Exception as e: logs.append(f'ERREUR {m}/{c} '+str(e)[:200])
    b.close()
print('\n'.join(logs))
