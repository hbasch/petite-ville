import os, time, sys, mimetypes, json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/petite-ville'; T170='/tmp/review/three170/package'
def route(r):
    u=r.request.url
    if 'three@0.170.0/' in u:
        rel=u.split('three@0.170.0/')[1].split('?')[0]; p=os.path.join(T170,rel)
        if os.path.isfile(p): return r.fulfill(path=p, content_type='application/javascript')
        return r.abort()
    if u.startswith('http://pv.test/'):
        rel=u[len('http://pv.test/'):].split('?')[0] or 'index.html'; p=os.path.join(ROOT,rel)
        if os.path.isdir(p): p=os.path.join(p,'index.html')
        if os.path.isfile(p): return r.fulfill(path=p, content_type=mimetypes.guess_type(p)[0] or 'application/octet-stream')
        return r.fulfill(status=404, body='')
    return r.abort()
LANG=sys.argv[1]; TAG=sys.argv[2] if len(sys.argv)>2 else LANG
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':390,'height':760}, device_scale_factor=1, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', has_touch=True)
    pg=ctx.new_page(); pg.route('**/*', route)
    errs=[]; pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)[:300])); pg.on('console', lambda m: m.type in ('error','warning') and errs.append(m.type+' '+m.text[:250]))
    pg.on('response', lambda r: r.status>=400 and errs.append(f'HTTP {r.status} {r.url[-60:]}'))
    pg.goto(f'http://pv.test/v2/index.html?lang={LANG}&go=1&debug', wait_until='load')
    for i in range(20): time.sleep(1); pg.evaluate('1')
    pg.screenshot(path=f'/tmp/t2/v2_{TAG}_1.png')
    print('\n'.join(errs[:40]) or 'aucune erreur')
    print(pg.evaluate("document.body.innerText.slice(0,600)"))
    b.close()
