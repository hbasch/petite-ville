import os,time,sys,json,mimetypes
sys.argv=[sys.argv[0]]+sys.argv[1:]
from playwright.sync_api import sync_playwright
exec(open('/home/claude/scripts/v2play.py').read().split("LANG=sys.argv[1]")[0])
LANG=sys.argv[1]
ls={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(viewport={'width':390,'height':760}, has_touch=True)
    ctx.add_init_script("(()=>{const d="+json.dumps(ls)+";for(const k in d)localStorage.setItem(k,d[k]);})()")
    pg=ctx.new_page(); pg.route('**/*', route); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(f'http://pv.test/v2/index.html?lang={LANG}&go=1&debug'); 
    for i in range(6): time.sleep(1); pg.evaluate('1')
    pg.evaluate("{const b=document.querySelector('#storyModal button'); if(b) b.click()}"); time.sleep(2)
    for i in range(30):
        pg.evaluate("{for(const b of document.querySelectorAll('#dlgChoices button')){b.click();break}}")
        pg.evaluate("{const c=document.getElementById('captionNextBtn'); if(c && !document.getElementById('captionBar').classList.contains('hidden')) c.click()}"); time.sleep(0.5)
    pg.evaluate("V2DBG.state.coins=20; V2DBG.state.flags.paid=true; V2DBG.tp(-9.0,6.4)")
    for i in range(3): time.sleep(1); pg.evaluate('1')
    print('près de', pg.evaluate("V2DBG.near"), pg.evaluate("document.getElementById('talkLabel').textContent"))
    pg.evaluate("document.getElementById('talkBtn').click()"); time.sleep(1)
    print('étal:', pg.evaluate("[...document.querySelectorAll('#fionaList button')].map(b=>b.innerText.replace(/\\n/g,' '))"))
    pg.evaluate("document.querySelectorAll('#fionaList button')[0].click()"); time.sleep(1)
    for k in range(8):
        if not pg.evaluate("!document.getElementById('dlgBox').classList.contains('hidden')"): break
        print('  «', pg.evaluate("document.getElementById('dlgText').textContent"), '» choix', pg.evaluate("[...document.querySelectorAll('#dlgChoices button')].map(b=>b.textContent)"))
        pg.evaluate("document.querySelectorAll('#dlgChoices button')[0].click()"); time.sleep(0.8)
    print('owned', pg.evaluate("JSON.stringify(V2DBG.state.owned)"), 'worn', pg.evaluate("JSON.stringify(V2DBG.state.worn)"), 'coins', pg.evaluate("V2DBG.state.coins"), 'erreurs', errs)
    pg.screenshot(path=f'/tmp/t2/shop_{LANG}.png'); b.close()
