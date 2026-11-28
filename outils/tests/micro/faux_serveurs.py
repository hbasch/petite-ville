# Faux serveurs pour tester la fonction « ecoute » en local :
#  - /auth/v1/user        : session Supabase (accepte le jeton « jeton-test »)
#  - /rest/v1/rpc/stt_bump: quota (compte les appels)
#  - /v1/speech-to-text   : ElevenLabs (renvoie le texte de /tmp/micsrv/say.txt, note les champs reçus)
import json, re, os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
N = {'n': 0}
LOG = '/tmp/micsrv/el.log'
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _send(self, code, obj):
        b = json.dumps(obj).encode(); self.send_response(code)
        self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if self.path.startswith('/auth/v1/user'):
            if self.headers.get('Authorization', '') == 'Bearer jeton-test':
                return self._send(200, {'id': '00000000-0000-0000-0000-000000000001', 'aud': 'authenticated', 'role': 'authenticated', 'is_anonymous': True})
            return self._send(401, {'msg': 'bad jwt'})
        self._send(404, {})
    def do_POST(self):
        ln = int(self.headers.get('Content-Length', 0) or 0); body = self.rfile.read(ln)
        if self.path.startswith('/rest/v1/rpc/stt_bump'):
            N['n'] += 1; return self._send(200, N['n'])
        if self.path.startswith('/v1/speech-to-text'):
            names = re.findall(rb'name="([^"]+)"', body)
            fields = {}
            for m in re.finditer(rb'name="([^"]+)"\r\n\r\n(.*?)\r\n--', body, re.S):
                fields.setdefault(m.group(1).decode(), []).append(m.group(2)[:60].decode('utf8', 'replace'))
            fn = re.search(rb'name="file"; filename="([^"]+)"\r\nContent-Type: ([^\r]+)', body)
            rec = {'key': self.headers.get('xi-api-key'), 'bytes': ln, 'names': sorted(set(n.decode() for n in names)),
                   'model': fields.get('model_id'), 'lang': fields.get('language_code'), 'keyterms': fields.get('keyterms', []),
                   'file': fn and [fn.group(1).decode(), fn.group(2).decode()]}
            open(LOG, 'a').write(json.dumps(rec) + '\n')
            say = open('/tmp/micsrv/say.txt').read().strip() if os.path.exists('/tmp/micsrv/say.txt') else ''
            return self._send(200, {'language_code': 'en', 'language_probability': 1, 'text': say, 'words': [], 'audio_duration_secs': 3.2})
        self._send(404, {})
ThreadingHTTPServer(('127.0.0.1', 9999), H).serve_forever()
