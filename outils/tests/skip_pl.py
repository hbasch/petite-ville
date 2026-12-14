# (11/12) usage : cd /tmp/t2 && python3 skip_pl.py <jour 1|2|3> <LxH> [ui]
# Jours 1-3 polonais, interface anglaise, chaque dialogue passé par le bouton Skip ; relève le texte visible
import os, time, sys, json, re, mimetypes
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
DAY=sys.argv[1]; W,H=map(int,sys.argv[2].split('x')); UI=sys.argv[3] if len(sys.argv)>3 else 'en'
STEP={'1':None,'2':'done','3':'done2'}[DAY]
logs=[]; texts=set()
FR=re.compile(r"\b(le|la|les|une|des|ton|ta|tes|est|pour|avec|Continuer|Passer|Bonjour|valise|demain|Voir|Écouter|Fermer|Recommencer)\b|[éèêàùç]")
def run(b):
    ctx=b.new_context(locale='en-GB', viewport={'width':W,'height':H}, device_scale_factor=1)
    pg=ctx.new_page(); pg.add_init_script(FAKE)
    pg.add_init_script("window.__PLAYED=[];const _pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){try{if(this.src&&this.src.indexOf('data:')!==0)window.__PLAYED.push(decodeURIComponent(this.src.split('/').pop()))}catch(e){}return _pl.apply(this,arguments)}")
    L = {'pl':{'dayPl':{'step':STEP},'firstWin':1}} if STEP else {}
    pg.add_init_script("if(!localStorage.getItem('pv_guest')){localStorage.setItem('pv_guest', JSON.stringify(%s));localStorage.setItem('pv_ui',JSON.stringify('%s'));localStorage.setItem('pv_ui_pick','1')}" % (json.dumps({'ui':UI,'t':'pl','pseudo':'Alex','L':L}), UI))
    pg.route('**/*', route)
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR {e}'))
    pg.on('console', lambda m: logs.append(f'CONSOLE {m.text[:200]}') if m.type=='error' else None)
    pg.goto('http://pv.test/index.html?local&test&debug&pays=pl', wait_until='load'); time.sleep(1.5)
    pg.evaluate("localStorage.setItem('pv_help','1'); localStorage.setItem('pv_nomic','1')")
    if pg.is_visible('#onbGo'): pg.click('#onbGo')
    time.sleep(8)
    def grab():
        t = pg.evaluate("""(()=>{const out=[];document.querySelectorAll('body *').forEach(e=>{if(e.children.length&&!['P','SPAN','B','SMALL','BUTTON','DIV'].includes(e.tagName))return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const s=getComputedStyle(e);if(s.visibility=='hidden'||s.opacity=='0')return;let own=[...e.childNodes].filter(n=>n.nodeType==3).map(n=>n.textContent.trim()).join(' ').trim();if(own)out.push(own+(r.right>innerWidth+2||r.bottom>innerHeight+2||r.left<-2||r.top<-2?'  [HORS ÉCRAN '+Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.right)+','+Math.round(r.bottom)+']':''))});return out})()""")
        for x in t: texts.add(x)
    shot=lambda n: pg.screenshot(path=f'/tmp/pl/d{DAY}_{W}_{UI}_{n}.png')
    ob = lambda: (pg.inner_text('#carnetTxt') if pg.is_visible('#carnet') else '-') + ' | étape=' + str(pg.evaluate('PVDay.st()&&PVDay.st().step'))
    def cap():
        for k in range(30):
            if pg.is_visible('#stCap'): break
            time.sleep(.5)
        if not pg.is_visible('#stCap'): return None
        grab(); t=pg.inner_text('#stCapTxt'); pg.click('#stCap'); return t[:60]
    def dlg():
        for k in range(40):
            if pg.evaluate('PVT.dlgOpen()'): break
            time.sleep(.5)
        if not pg.evaluate('PVT.dlgOpen()'): return None
        time.sleep(1.5); grab(); who=pg.inner_text('#dWho')
        st0=pg.evaluate('PVDay.st().step')
        pg.click('#dSkip'); time.sleep(2)
        still=pg.evaluate('PVT.dlgOpen()')
        return f"{who} (skip) étape {st0}->{pg.evaluate('PVDay.st().step')} {'ENCORE OUVERT: '+pg.evaluate('PVT.opts().map(o=>o.t).join(\" \")') if still else 'fermé'}"
    def goto(bid):
        pg.evaluate(f"(()=>{{const sp=PVA.town().spot('{bid}',8.6);PVDBG.go(sp[0]*.97,sp[1]*.97,0)}})()"); time.sleep(3)
    n=0; idle=0
    while n<30 and idle<4:
        c=cap()
        if c: logs.append('légende: '+c); idle=0; shot(n); n+=1; continue
        d=dlg()
        if d:
            logs.append('dialogue: '+d); idle=0; n+=1
            if 'ENCORE OUVERT' in d: shot('bloque'); pg.evaluate('PVA.closeDlg && PVA.closeDlg()'); break
            continue
        grab(); st=pg.evaluate('PVDay.st()&&PVDay.st().step'); logs.append('objectif: '+ob())
        if pg.is_visible('.plWords'): shot('mots'); grab(); pg.click('.plWords .btn'); idle=0; continue
        # déplacements selon l'étape
        if st in ('d1_rynek','rynek'): pg.evaluate("PVDBG.go(0.6, 2.4, 0)")
        elif st and 'bak' in st or st in ('tom','d2_tom'): pg.evaluate('PVT.enterBakery()')
        elif st and 'flow' in st: goto('florist')
        elif st and ('door' in st or 'street' in st or 'house' in st): pg.evaluate("(()=>{const a=PVA.town().spot('house',8.6),b=PVA.town().spot('bookshop',8.6);PVDBG.go(a[0]*.6+b[0]*.4,a[1]*.6+b[1]*.4,0)})()")
        time.sleep(4); idle+=1
    logs.append('fin: '+ob())
    logs.append('voix: '+' '.join(x for x in pg.evaluate('window.__PLAYED') if not x.split('.')[0] in ('silence','village','dialogue')))
    ctx.close()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    try: run(b)
    except Exception as e: logs.append('ERREUR '+str(e)[:300])
    b.close()
print('\n'.join(logs))
print('--- textes visibles suspects (FR / hors écran) :')
for t in sorted(texts):
    if FR.search(t) or 'HORS' in t: print('  ', t[:140])
