# Serviço de voz do agente de briefing (só em 127.0.0.1:3351).
#   POST /transcrever  corpo = áudio (webm/ogg/mp4...) -> {"texto": "..."}   (faster-whisper, local)
#   GET  /voz?t=texto  -> audio/mpeg (edge-tts, voz neural pt-BR, com cache em disco)
import asyncio, hashlib, json, os, tempfile, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

import edge_tts
from faster_whisper import WhisperModel

MODELO = os.environ.get('WHISPER_MODELO', 'small')
VOZ = os.environ.get('VOZ', 'pt-BR-ThalitaMultilingualNeural')
CACHE = os.environ.get('VOZ_CACHE', '/var/lib/briefing-agente/voz-cache')
os.makedirs(CACHE, exist_ok=True)

whisper = WhisperModel(MODELO, device='cpu', compute_type='int8', cpu_threads=2)
trava = threading.Lock()  # uma transcrição por vez (CPU limitada)


def decodificar(dados: bytes):
    # Decodifica com o PyAV direto (o decode_audio do faster-whisper usa um argumento que o PyAV 15+ removeu)
    import io
    import av
    import numpy as np
    partes = []
    with av.open(io.BytesIO(dados), mode='r') as cont:
        rs = av.AudioResampler(format='s16', layout='mono', rate=16000)
        for frame in cont.decode(audio=0):
            for f in rs.resample(frame):
                partes.append(f.to_ndarray().reshape(-1))
        for f in rs.resample(None):
            partes.append(f.to_ndarray().reshape(-1))
    if not partes:
        return np.zeros(0, dtype=np.float32)
    return np.concatenate(partes).astype(np.float32) / 32768.0


def transcrever(dados: bytes) -> str:
    sinal = decodificar(dados)
    if sinal.size < 1600:  # menos de 0,1 s
        return ''
    with trava:
        segs, _ = whisper.transcribe(sinal, language='pt', vad_filter=True, beam_size=5)
        return ' '.join(s.text.strip() for s in segs).strip()


def voz(texto: str) -> bytes:
    chave = hashlib.sha256((VOZ + '|' + texto).encode()).hexdigest()
    arq = os.path.join(CACHE, chave + '.mp3')
    if not os.path.exists(arq):
        tmp = arq + '.tmp'
        asyncio.run(edge_tts.Communicate(texto, VOZ, rate='-2%').save(tmp))
        os.replace(tmp, arq)
    with open(arq, 'rb') as f:
        return f.read()


class H(BaseHTTPRequestHandler):
    def _json(self, st, obj):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(st); self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def do_POST(self):
        if self.path != '/transcrever':
            return self._json(404, {})
        n = int(self.headers.get('Content-Length') or 0)
        if n <= 0 or n > 10 * 1024 * 1024:
            return self._json(413, {})
        try:
            self._json(200, {'texto': transcrever(self.rfile.read(n))})
        except Exception as e:  # áudio corrompido etc.
            self._json(200, {'texto': '', 'erro': str(e)[:200]})

    def do_GET(self):
        u = urlparse(self.path)
        if u.path != '/voz':
            return self._json(404, {})
        t = (parse_qs(u.query).get('t') or [''])[0][:3000].strip()
        if not t:
            return self._json(400, {})
        try:
            b = voz(t)
        except Exception as e:
            return self._json(502, {'erro': str(e)[:200]})
        self.send_response(200); self.send_header('Content-Type', 'audio/mpeg')
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PORTA', 3351))), H).serve_forever()
