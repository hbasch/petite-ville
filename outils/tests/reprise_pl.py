# (04/12) Wrocław, jours 1 et 2 : reprise après rechargement à chaque étape (dayPl.step), sans écran, iPhone simulé.
# Pour chaque étape : on recharge avec une sauvegarde à cette étape, on note le carnet, les « ! », les positions (|u| <= 21),
# les voix demandées (audio/pl/…), puis on fait avancer l'histoire jusqu'à l'étape suivante (impasse = l'étape ne change pas).
# Usage : python3 outils/tests/reprise_pl.py [étape …]   (3 à 10 minutes). Il lit /tmp/t2/dlg.py (voir README).
import os, time, mimetypes, sys, json
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
STEPS = sys.argv[1:] or ['station', 'follow', 'hungry', 'bakery', 'tom', 'done', 'd2_morning', 'd2_station', 'd2_town', 'd2_counter', 'd2_card', 'd2_milk', 'd2_pierogi', 'done2']
ORDER = ['station', 'follow', 'hungry', 'bakery', 'tom', 'done', 'd2_morning', 'd2_station', 'd2_town', 'd2_counter', 'd2_card', 'd2_milk', 'd2_pierogi', 'done2']
HOOK = r"""
window.__PLAYED = []; const _pl = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () { try { if (this.src && this.src.indexOf('data:') !== 0) window.__PLAYED.push(decodeURIComponent(this.src.split('/').pop())); } catch (e) {} return _pl.apply(this, arguments); };
"""
GEO = """(()=>{ const G = PVDBG.G, c = Math.cos(G + Math.PI), s = -Math.sin(G + Math.PI), U = (x, z) => +(x * c + z * s).toFixed(1);
  const o = {}; PVDBG.ppl().filter(p => ['maya','tom','okafor','rosa'].includes(p[0])).forEach(p => { if (p[4]) o[p[0]] = [p[2][0], p[2][2], 'u=' + U(p[2][0], p[2][2])]; });
  const m = PVA.town().mePos(); o.me = [+m.x.toFixed(1), +m.z.toFixed(1), 'u=' + U(m.x, m.z)]; return o; })()"""
logs = []
def one(b, k):
    ctx = b.new_context(locale='fr-FR', viewport={'width': 390, 'height': 760}, device_scale_factor=1, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', has_touch=True)
    pg = ctx.new_page(); pg.add_init_script(FAKE); pg.add_init_script(HOOK)
    pg.add_init_script("localStorage.setItem('pv_guest', JSON.stringify({ui:'fr', t:'pl', pseudo:'Alex', L:{pl:{dayPl:{step:%s}, firstWin:%d}}})); localStorage.setItem('pv_help','1'); localStorage.setItem('pv_nomic','1')" % (json.dumps(k), 1 if ORDER.index(k) >= ORDER.index('done') else 0))
    errs = []; miss = []
    def rt(r):
        u = r.request.url
        if '/audio/' in u and not os.path.isfile(os.path.join(ROOT, u.split('pv.test/')[1].split('?')[0])): miss.append(u)
        return route(r)
    pg.route('**/*', rt)
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto('http://pv.test/index.html?local&test&debug&pays=pl', wait_until='load')
    def wake(n):
        for _ in range(int(n)): time.sleep(1); pg.evaluate('1')
    wake(3)
    if pg.is_visible('#onbGo'): pg.click('#onbGo')
    wake(9)
    st = lambda: pg.evaluate('(PVDay.st()||{}).step')
    info = pg.evaluate("({carnet: document.getElementById('carnet').classList.contains('hidden') ? '-' : document.getElementById('carnetTxt').textContent, marks: PVStory.marks(), shops: PVStory.shopMarks(), dlg: PVT.dlgOpen()})")
    logs.append(f"[{k}] après rechargement : étape={st()} carnet={info['carnet']!r} !={info['marks']} boutiques={info['shops']} dialogue={info['dlg']}")
    logs.append(f"   positions {pg.evaluate(GEO)}")
    if k == 'done2':
        logs.append(f"   erreurs={errs or 'aucune'}"); ctx.close(); return
    t0 = time.time(); seq = [st()]; acted = set()
    while time.time() - t0 < 120:
        s = st()
        if s != seq[-1]: seq.append(s)
        if ORDER.index(s) > ORDER.index(k) and s not in ('tom',): break
        if pg.is_visible('#stCap'): pg.click('#stCap'); wake(1); continue
        if pg.evaluate('PVT.dlgOpen()'):
            opts = pg.query_selector_all('#dOpts .opt')
            good = [o for o in opts if '3 · 1 · 2' in o.inner_text()]  # la bonne étiquette au guichet de Rosa
            if opts: (good or opts)[0].click(); wake(1.2)
            else: wake(.5)
            continue
        if pg.is_visible('#stCard .btn'):
            if pg.is_visible('.plw'): pg.click('.plw >> nth=0'); wake(1)
            pg.click('#stCard .btn'); wake(1); continue
        if s == 'follow' and 'f' not in acted: acted.add('f'); pg.evaluate("PVDBG.go(0.6, 2.4, 0)")
        if s == 'bakery' and 'b' not in acted: acted.add('b'); pg.evaluate('PVT.enterBakery()')
        for bid, stp in (('townhall', 'd2_town'), ('milkbar', 'd2_milk')):
            if s == stp and stp not in acted:
                acted.add(stp); pg.evaluate(f"(()=>{{const sp=PVA.town().spot('{bid}',8.6);PVDBG.go(sp[0],sp[1],0)}})()")
        wake(1)
    played = pg.evaluate('window.__PLAYED')
    logs.append(f"   suite : {' → '.join(seq)} en {time.time() - t0:.0f} s" + ('' if ORDER.index(st()) > ORDER.index(k) else '  ⚠ IMPASSE'))
    logs.append(f"   voix jouées : {' '.join(played) or '(aucune)'}" + (f"  ⚠ absentes : {miss}" if miss else ''))
    logs.append(f"   positions {pg.evaluate(GEO)}")
    logs.append(f"   erreurs={errs or 'aucune'}")
    ctx.close()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for k in STEPS:
        try: one(b, k)
        except Exception as e: logs.append(f'[{k}] ERREUR {str(e)[:300]}')
        print('\n'.join(logs)); logs.clear(); sys.stdout.flush()
    b.close()
