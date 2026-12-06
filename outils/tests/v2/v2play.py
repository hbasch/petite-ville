# Parcours automatique sans écran de la v2 : python3 v2play.py LANG [iterations] [etat_json]
import os, time, sys, json
sys.path.insert(0,'/home/claude/scripts')
from playwright.sync_api import sync_playwright
ROOT='/home/claude/petite-ville'; T170='/tmp/review/three170/package'
import mimetypes
def route(r):
    u=r.request.url
    if 'three@0.170.0/' in u:
        p=os.path.join(T170,u.split('three@0.170.0/')[1].split('?')[0])
        return r.fulfill(path=p, content_type='application/javascript') if os.path.isfile(p) else r.abort()
    if u.startswith('http://pv.test/'):
        rel=u[len('http://pv.test/'):].split('?')[0] or 'index.html'; p=os.path.join(ROOT,rel)
        if os.path.isdir(p): p=os.path.join(p,'index.html')
        return r.fulfill(path=p, content_type=mimetypes.guess_type(p)[0] or 'application/octet-stream') if os.path.isfile(p) else r.fulfill(status=404, body='')
    return r.abort()
LANG=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 400
JS_VIS="""(id)=>{const e=document.getElementById(id); if(!e) return false; const s=getComputedStyle(e); const r=e.getBoundingClientRect(); return !e.classList.contains('hidden') && s.display!=='none' && s.visibility!=='hidden' && +s.opacity>0.05 && s.pointerEvents!=='none' && r.width>0 && r.height>0}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':390,'height':760}, has_touch=True, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1')
    pg=ctx.new_page(); pg.route('**/*', route)
    errs=[]; pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)[:300]))
    pg.on('console', lambda m: m.type=='error' and 'ERR_FAILED' not in m.text and errs.append('console '+m.text[:250]))
    pg.goto(f'http://pv.test/v2/index.html?lang={LANG}&go=1&debug', wait_until='load')
    for i in range(6): time.sleep(1); pg.evaluate('1')
    vis=lambda i: pg.evaluate(JS_VIS, i)
    tried={}; last_step=None; stall=0
    class L(list):
        def append(self,x): print(x,flush=True)
    log=L()
    RL=int(sys.argv[3]) if len(sys.argv)>3 else 0
    reloaded=set(); step_seen_at=-9; shot_at=-1
    for it in range(N):
        time.sleep(0.35)
        if (RL>0 and it and it%RL==0) or (RL<0 and it==step_seen_at+2 and last_step not in reloaded):
            reloaded.add(last_step)
            st0=pg.evaluate("V2DBG.state.step"); pg.reload(wait_until='load')
            for i in range(5): time.sleep(1); pg.evaluate('1')
            log.append(f'[{it}] RECHARGEMENT ({st0} -> {pg.evaluate("V2DBG.state.step")}) obj: {pg.evaluate("V2DBG.objective()")}'); stall=0
        st=pg.evaluate("window.V2DBG ? V2DBG.state.step : null")
        if st!=last_step: log.append(f'[{it}] étape -> {st}  obj: {pg.evaluate("V2DBG.objective()")}'); last_step=st; stall=0; step_seen_at=it; shot_at=it+3
        if it==shot_at: pg.screenshot(path=f'/tmp/t2/step_{LANG}_{st}.png')
        if errs: log.append(f'[{it}] ERREURS {errs}'); errs.clear()
        if vis('captionBar') and vis('captionNextBtn'): pg.evaluate("document.getElementById('captionNextBtn').click()"); continue
        # modales : premier bouton visible
        did=False
        for m in ['storyModal','fionaModal','postcardModal','photoModal','bagModal','mapModal','wordsModal','settingsModal']:
            if vis(m):
                btns=pg.evaluate(f"""[...document.querySelectorAll('#{m} button')].filter(b=>b.getBoundingClientRect().width>0).map(b=>b.textContent.trim().slice(0,50))""")
                log.append(f'[{it}] modale {m}: {btns}')
                if m=='postcardModal':
                    pg.evaluate("document.querySelectorAll('#pcRows .pc-row').forEach((r,i)=>{const b=r.querySelectorAll('.pc-opt'); if(b.length) b[b.length-1].click()})")
                    log.append('  carte: '+pg.evaluate("document.getElementById('pcLiveMsg').innerText.replace(/\\n/g,' / ')"))
                    pg.evaluate("document.getElementById('pcConfirmBtn').click()")
                elif m=='photoModal':
                    pg.evaluate("[...document.querySelectorAll('#photoModal button')].filter(b=>/✕|Fermer|OK|Continuer/.test(b.textContent)||b.classList.contains('dlg-close')).forEach(b=>b.click())")
                    log.append('  photo: '+pg.evaluate("(document.getElementById('photoSavedHint')||{}).textContent||''"))
                else:
                    pg.evaluate(f"""()=>{{const bs=[...document.querySelectorAll('#{m} button')].filter(b=>b.getBoundingClientRect().width>0); (bs.find(b=>/›/.test(b.textContent))||bs[0]).click()}}""")
                did=True; break
        if did: continue
        if vis('dlgBox'):
            txt=pg.evaluate("document.getElementById('dlgText').textContent.trim()")
            ch=pg.evaluate("[...document.querySelectorAll('#dlgChoices button')].map(b=>b.textContent.trim())")
            if not ch: stall+=1; continue
            key=txt
            t=tried.setdefault(key,[])
            if len(ch)==1: idx=0
            else:
                rest=[i for i in range(len(ch)) if i not in t]; idx=rest[0] if rest else 0; t.append(idx)
            log.append(f'[{it}] « {txt[:70]} » -> {ch[idx][:60]}')
            pg.evaluate("(i)=>document.querySelectorAll('#dlgChoices button')[i].click()", idx); continue
        if vis('serveBox'):
            log.append(f'[{it}] SERVE: '+pg.evaluate("document.getElementById('serveBox').innerText.slice(0,300).replace(/\\n/g,' | ')")); stall+=1
            if stall>3: break
            continue
        # boutons contextuels
        tg0=pg.evaluate("V2DBG.targets()"); nr0=pg.evaluate("V2DBG.near")
        if tg0 and not pg.evaluate("V2DBG.near").get('indoor') and not pg.evaluate("(tg)=>tg.some(t=>Math.hypot(t.x-V2DBG.player.x,t.z-V2DBG.player.z)<2.0)", tg0):
            pg.evaluate(f"V2DBG.tp({tg0[0]['x']}+0.9,{tg0[0]['z']}+0.9)"); stall+=1; continue
        for bid in ['worldActionBtn','enterDoorBtn','talkBtn']:
            if bid=='enterDoorBtn' and tg0 and not any(t.get('h')==2.5 for t in tg0): continue
            if bid=='talkBtn' and tg0 and not pg.evaluate("(tg)=>tg.some(t=>Math.hypot(t.x-V2DBG.player.x,t.z-V2DBG.player.z)<2.6)", tg0): continue
            if vis(bid):
                lab=pg.evaluate(f"document.getElementById('{bid}').textContent.trim()")
                log.append(f'[{it}] bouton {bid}: {lab}'); pg.evaluate(f"document.getElementById('{bid}').click()"); did=True; break
        if did: continue
        nr=pg.evaluate("V2DBG.near")
        if nr["indoor"] and stall>=12 and vis('exitIndoorBtn'):
            log.append(f'[{it}] sortir de {nr["indoor"]}'); pg.evaluate("document.getElementById('exitIndoorBtn').click()"); stall=0; continue
        tg=pg.evaluate("V2DBG.targets()")
        if tg:
            x,z=tg[0]['x'],tg[0]['z']; pg.evaluate(f"V2DBG.tp({x}+0.9,{z}+0.9)"); stall+=1
        else:
            stall+=1
            if stall in (3,10) and pg.evaluate("V2DBG.state.flags.call && !V2DBG.state.lastPhoto") and vis('photoBtn'):
                log.append(f'[{it}] photo'); pg.evaluate("document.getElementById('photoBtn').click()")
            elif stall in (5,12,18) and vis('sideQuestPill'):
                log.append(f'[{it}] pastille quête: '+pg.evaluate("document.getElementById('sideQuestPill').textContent.trim()")); pg.evaluate("document.getElementById('sideQuestPill').click()")
        if stall>25:
            log.append(f'[{it}] BLOQUÉ étape={st} near={pg.evaluate("V2DBG.near")} cibles={tg} dock={pg.evaluate("document.getElementById(\'dock\').innerText.replace(/\\n/g,\' | \').slice(0,200)")}')
            pg.screenshot(path=f'/tmp/t2/v2play_{LANG}_bloque.png'); break
    print('\n'.join(log[-400:]))
    open(f'/tmp/t2/ls_{LANG}.json','w').write(pg.evaluate('JSON.stringify(Object.assign({},localStorage))'))
    print('FIN étape', pg.evaluate("V2DBG.state.step"), 'flags', pg.evaluate("JSON.stringify(V2DBG.state.flags)"))
    pg.screenshot(path=f'/tmp/t2/v2play_{LANG}_fin.png')
    b.close()
