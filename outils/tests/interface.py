# Interface sur iPhone simulé (29/11) : carnet compact (une ligne, dépliable) qui ne cache plus le bouton photo,
# feuille « bakery » à un seul bouton (pas de bouton Entrer en double), carte de la ville, policier qui reste,
# adopter un chat (nom, il suit), acheter sa pâtée, le nourrir. Captures /tmp/t2/ui_*.png
import os, time, json, mimetypes, sys
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
logs = []
ST = {"ch": 1, "step": "phone", "reg": "deb", "coins": 6, "test": 0, "obj": "Appelle ta mère depuis la cabine rouge : approche-toi et touche l'étiquette orange « phone box ».",
      "has": {"paid": 1, "brush": 1, "police": 1}}
OUT = '/tmp/t2/ui_'
def run(b):
    ctx = b.new_context(locale='fr-FR', viewport={'width': 390, 'height': 760}, device_scale_factor=1, has_touch=True,
                        user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1')
    pg = ctx.new_page(); pg.add_init_script(FAKE); pg.route('**/*', route)
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR {e}'))
    pg.on('console', lambda m: logs.append(f'console {m.text[:200]}') if m.type == 'error' else None)
    pg.goto('http://pv.test/index.html?local&test&debug', wait_until='load'); time.sleep(1.5)
    pg.evaluate("localStorage.setItem('pv_help','1'); localStorage.setItem('pv_nomic','1')")
    pg.evaluate("(()=>{const g=JSON.parse(localStorage.getItem('pv_guest')||'null')||{};g.ui='fr';g.t='en';g.pseudo='Alex';g.L=g.L||{};g.L.en=g.L.en||{};g.L.en.story=%s;g.L.en.found=g.L.en.found||[];localStorage.setItem('pv_guest',JSON.stringify(g))})()" % json.dumps(ST))
    pg.reload(wait_until='load'); time.sleep(1.5)
    if pg.is_visible('#onbGo'): pg.click('#onbGo')
    time.sleep(12)
    for sel in ['#intro .btn', '#introGo']:
        try:
            if pg.is_visible(sel): pg.click(sel); time.sleep(.6)
        except Exception: pass
    if pg.is_visible('#stCap'): pg.click('#stCap'); time.sleep(.5)
    shot = lambda n: pg.screenshot(path=OUT + n + '.png')
    box = lambda sel: pg.evaluate(f"(()=>{{const e=document.querySelector('{sel}'); if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height), getComputedStyle(e).display]}})()")
    time.sleep(1)
    logs.append('carnet : ' + json.dumps(box('#carnet')) + ' · photo : ' + json.dumps(box('#photoBtn')) + ' · lieu : ' + json.dumps(box('#placeBtn')))
    shot('1_ville')
    logs.append('HUD visible : ' + json.dumps(pg.evaluate("[...document.querySelectorAll('#hud > *, #hud .hudRight > *')].filter(e=>e.offsetParent && getComputedStyle(e).display!=='none').map(e=>e.id||e.className)")))
    pg.click('#bagBtn'); time.sleep(.6); logs.append('sac : ' + pg.inner_text('#bagIn').replace('\n',' | ')[:300]); shot('1b_sac'); pg.evaluate('show(null)'); time.sleep(.3)
    logs.append('commerçantes : ' + json.dumps([p for p in pg.evaluate('PVDBG.ppl()') if p[0] in ('brodie', 'fiona')]))
    pg.evaluate("PVT.openNpc('fiona')"); time.sleep(.8); logs.append('Fiona ouvre : ' + (pg.inner_text('#stCard h2') if pg.is_visible('#stCard') else '(rien)')); pg.evaluate("document.getElementById('stCard').classList.add('hidden')")
    logs.append('musique : ' + json.dumps(pg.evaluate("(()=>{ try { return [PVMUS.on(), [...document.querySelectorAll('audio')].length] } catch(e) { return String(e) } })()")))
    pg.click('#carnet'); time.sleep(.5); logs.append('carnet déplié : ' + json.dumps(box('#carnet'))); shot('2_carnet_ouvert')
    pg.click('#carnet'); time.sleep(.3)
    # policier toujours là
    logs.append('policier, pharmacien : ' + json.dumps([p for p in pg.evaluate('PVDBG.ppl()') if p[0] in ('jones', 'okafor')]))
    # feuille bakery : un seul bouton
    pg.evaluate("showWord ? 0 : 0"); pg.evaluate("H && 0") if False else None
    pg.evaluate("document.querySelectorAll('#card .actions button').length")
    pg.evaluate("(()=>{ try { showWord('bakeryShop'); } catch(e) { console.error('showWord '+e) } })()"); time.sleep(.8)
    vis = pg.evaluate("[...document.querySelectorAll('#card .actions button')].filter(b=>getComputedStyle(b).display!=='none').map(b=>b.textContent.trim())")
    logs.append('feuille bakery, boutons : ' + json.dumps(vis, ensure_ascii=False) + ' · bouton Entrer flottant : ' + json.dumps(box('#enterBtn')) + ' · étiquette : ' + json.dumps(box('#wordTag')))
    shot('3_bakery'); pg.evaluate("show(null)"); time.sleep(.4)
    # carte
    pg.click('#placeBtn'); time.sleep(1)
    logs.append('carte : ' + str(pg.evaluate("document.querySelectorAll('#townPlan .pb').length")) + ' bâtiments, mission en orange : ' + json.dumps(pg.evaluate("[...document.querySelectorAll('#townPlan .pb.quest .lab')].map(t=>t.textContent)")) + ' · pièces ' + str(pg.evaluate("document.querySelectorAll('#townPlan circle').length - 1")))
    shot('4_carte')
    pg.evaluate("[...document.querySelectorAll('#townPlan .pb')].find(g=>g.querySelector('.lab') && g.querySelector('.lab').textContent==='pharmacy')?.dispatchEvent(new MouseEvent('click',{bubbles:true}))"); time.sleep(.5)
    logs.append('après « aller à la pharmacie » : feuille fermée=' + str(not pg.is_visible('#mapSheet')))
    time.sleep(6); logs.append('joueur sur la carte (u, v) : ' + json.dumps(pg.evaluate('PVA.town().plan().me')))
    # adopter un chat
    pg.evaluate('PVDBG.catMenu(0)'); time.sleep(.6)
    logs.append('menu du chat : ' + json.dumps(pg.evaluate("[...document.querySelectorAll('#catMenu button')].map(b=>b.textContent)"), ensure_ascii=False))
    pg.evaluate("[...document.querySelectorAll('#catMenu button')].find(b=>b.textContent.includes('Adopter'))?.click()"); time.sleep(.6)
    logs.append('carte adoption : ' + (pg.inner_text('#stCard h2') if pg.is_visible('#stCard') else '(rien)')); shot('5_adopter')
    pg.click('.catNames .btn >> nth=0'); time.sleep(1.5)
    logs.append('chat adopté : ' + json.dumps(pg.evaluate('PVA.L().myCat')))
    c0 = pg.evaluate('PVDBG.cats()')[0]; pg.evaluate("PVA.town().walkToBld('post')"); time.sleep(8); c1 = pg.evaluate('PVDBG.cats()')[0]
    logs.append('le chat a suivi : ' + json.dumps(c0[:3]) + ' → ' + json.dumps(c1[:3]) + ' · joueur ' + json.dumps(pg.evaluate('PVA.town().plan().me')))
    shot('6_chat_suit')
    # nourrir sans pâtée, acheter la pâtée, nourrir
    pg.evaluate('PVDBG.catMenu(0)'); time.sleep(.5)
    logs.append('menu de mon chat : ' + json.dumps(pg.evaluate("[...document.querySelectorAll('#catMenu > *')].map(b=>b.textContent)"), ensure_ascii=False))
    pg.evaluate("[...document.querySelectorAll('#catMenu button')].find(b=>b.textContent.includes('Nourrir'))?.click()"); time.sleep(.6)
    logs.append('sans pâtée : ' + pg.inner_text('#toast')[:120])
    pg.evaluate("PVStory.obj('bookshop')"); time.sleep(.6)
    pg.evaluate("[...document.querySelectorAll('.shopIt')].find(b=>b.textContent.includes('cat food'))?.click()"); time.sleep(.5)
    for k in range(40):
        if pg.evaluate('PVT.dlgOpen()'): break
        time.sleep(.3)
    said = []
    for want in ['How much', "I'll take it", 'Here you are']:
        for k in range(20):
            opts = pg.query_selector_all('#dOpts .opt')
            if opts: break
            time.sleep(.3)
        txts = [o.inner_text().split('\n')[0] for o in opts]; i = next((j for j, t in enumerate(txts) if want in t), 0); said.append(txts[i] if txts else '?'); opts[i].click(); time.sleep(.9)
    time.sleep(8); logs.append('achat pâtée : ' + json.dumps(said) + ' · pâtée ' + str(pg.evaluate('PVA.catFood()')) + ' · argent £' + str(pg.evaluate('PVA.L().story.coins')))
    pg.evaluate('PVDBG.catMenu(0)'); time.sleep(.4)
    pg.evaluate("[...document.querySelectorAll('#catMenu button')].find(b=>b.textContent.includes('Nourrir'))?.click()"); time.sleep(.6)
    logs.append('nourri : ' + pg.inner_text('#toast')[:80] + ' · pâtée ' + str(pg.evaluate('PVA.catFood()')))
    ctx.close()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    try: run(b)
    except Exception as e: logs.append('ERREUR ' + str(e)[:400])
    b.close()
print('\n'.join(logs))
