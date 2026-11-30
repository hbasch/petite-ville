import os, time, mimetypes, sys
from playwright.sync_api import sync_playwright
ROOT='/home/claude/petite-ville'; TP='/tmp/review/three/package'; logs=[]
FAKE = r"""
class FakeSR { constructor(){ this.phrases=[]; this._on=false; }
 start(){ if(this._on) throw new Error('InvalidStateError'); if(this._used){ window.__FROZE=(window.__FROZE||0)+1; return; } if((window.__HANG||0)>0){ window.__HANG--; this._used=true; return; } this._used=true; this._on=true; window.__STARTS=(window.__STARTS||0)+1; window.__PHR=(this.phrases||[]).length;
  const q=(window.__SAY||[]).shift();
  setTimeout(()=>this.onstart&&this.onstart(),50); setTimeout(()=>this.onaudiostart&&this.onaudiostart(),250);
  if(q==null){ setTimeout(()=>{ if(!this._on) return; this.onerror&&this.onerror({error:'no-speech'}); this._end(); },1500); return; }
  setTimeout(()=>{ if(!this._on) return; const r=[Object.assign([{transcript:q}],{isFinal:true})]; this.onresult&&this.onresult({results:r}); setTimeout(()=>this._end(),100); },700); }
 _end(){ if(!this._on) return; this._on=false; this.onend&&this.onend(); }
 stop(){ setTimeout(()=>this._end(),30); } abort(){ setTimeout(()=>{ if(!this._on) return; this.onerror&&this.onerror({error:'aborted'}); this._end(); },10); } }
window.webkitSpeechRecognition=FakeSR; window.SpeechRecognition=FakeSR; window.SpeechRecognitionPhrase=function(p,b){this.phrase=p;this.boost=b;};
navigator.mediaDevices && (navigator.mediaDevices.getUserMedia=()=>Promise.resolve({getAudioTracks:()=>[{readyState:'live',muted:false}],getTracks:()=>[]}));
"""
def route(r):
    u=r.request.url
    if 'cdn.jsdelivr.net/npm/three@0.128.0/' in u: return r.fulfill(path=TP+'/'+u.split('three@0.128.0/')[1].split('?')[0], content_type='application/javascript')
    if 'supabase' in u: return r.fulfill(body='', content_type='application/javascript')
    if 'fonts.g' in u: return r.fulfill(body='', content_type='text/css')
    if u.startswith('http://pv.test/'):
        rel=u[len('http://pv.test/'):].split('?')[0] or 'index.html'; p=os.path.join(ROOT,rel)
        if os.path.isfile(p): return r.fulfill(path=p, content_type=mimetypes.guess_type(p)[0] or 'application/octet-stream')
        return r.fulfill(status=404, body='nf')
    return r.abort()
