# (04/12) mesure sans écran sur iPhone simulé : triangles et objets par élément de la scène, et ce qui part dans la fusion des objets fixes. python3 perf_scene.py [pl|gb]
import os, time, sys, mimetypes, json
from playwright.sync_api import sync_playwright
exec(open('/tmp/t2/dlg.py').read().split('def run(')[0].split('from playwright.sync_api import sync_playwright')[1])
PAYS=sys.argv[1] if len(sys.argv)>1 else 'pl'
JS="""()=>{const D=PVDBG,R=D.R,i=R.info;const by={};let tot=0,calls=0;
D.scene.traverseVisible(o=>{if(!(o.isMesh||o.isInstancedMesh||o.isPoints))return;const g=o.geometry;let t=g.index?g.index.count/3:g.attributes.position.count/3;if(o.isInstancedMesh)t*=o.count;tot+=t;calls++;
let p=o,k='?';while(p){if(p.userData&&p.userData.id){k=p.userData.id;break}p=p.parent}if(k==='?')k=(o.name||o.geometry.type)+(o.isInstancedMesh?'[I'+o.count+']':'');by[k]=by[k]||[0,0];by[k][0]+=t;by[k][1]++});
const big=[];D.scene.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh)return;const g=o.geometry;const t=g.index?g.index.count/3:g.attributes.position.count/3;if(t>1500)big.push([Math.round(t),g.type,o.parent&&(o.parent.userData.id||o.parent.type),o.material.type,!!(o.userData&&o.userData.baked)])});big.sort((a,b)=>b[0]-a[0]);
const top=Object.entries(by).sort((a,b)=>b[1][0]-a[1][0]).slice(0,22).map(([k,[t,n]])=>k+': '+Math.round(t/1000)+'k tri, '+n+' obj');
return {render:{calls:i.render.calls,tri:i.render.triangles},prog:i.programs.length,geos:i.memory.geometries,tex:i.memory.textures,visibleMeshes:calls,totTri:Math.round(tot),top,big:big.slice(0,25).map(x=>x.join(' '))}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(locale='fr-FR', viewport={'width':390,'height':760}, device_scale_factor=1, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', has_touch=True)
    pg=ctx.new_page(); pg.add_init_script(FAKE); pg.route('**/*', route)
    pg.add_init_script("if(!localStorage.getItem('pv_guest')) localStorage.setItem('pv_guest', JSON.stringify({ui:'en', t:'"+('pl' if PAYS=='pl' else 'en')+"', pseudo:'Alex', dayPl:{step:'done'}, firstWin:1}));localStorage.setItem('pv_help','1')")
    pg.add_init_script("""(()=>{let V;Object.defineProperty(window,'PVClay',{configurable:true,get(){return V},set(v){V=v;const ob=v.bake;v.bake=function(root,skip){if(root&&root.isScene&&!window.__pre){const by={};root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const g=o.geometry;const n=g.index?g.index.count/3:g.attributes.position.count/3;const p=g.parameters||{};const k=g.type+' '+JSON.stringify(p).slice(0,80);by[k]=by[k]||[0,0];by[k][0]+=n;by[k][1]++});window.__pre=Object.entries(by).sort((a,b)=>b[1][0]-a[1][0]).slice(0,30).map(([k,[n,c]])=>Math.round(n)+' x'+c+' '+k)}return ob.apply(this,arguments)}}})})()""")
    pg.goto(f'http://pv.test/index.html?local&test&debug&pays={PAYS}', wait_until='load'); time.sleep(12)
    pg.evaluate("PVDBG.setHour(11)"); pg.evaluate("PVDBG.go(0.5,1.0,0)"); time.sleep(4)
    print('\n'.join(pg.evaluate('window.__pre')or['?']));print(json.dumps(pg.evaluate(JS),indent=1,ensure_ascii=False))
    b.close()
