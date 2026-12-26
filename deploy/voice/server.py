"""Reads short texts aloud with the voices in /voices. Only the web service reaches it.

GET  /api/voice/voices          -> [{"id", "label"}]
POST /api/voice/speak           {"voice", "text", "rate"} -> audio/wav
"""

import io
import json
import os
import threading
import wave
from collections import OrderedDict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig

ROOT = os.environ.get("VOICES", "/voices")
MAX_TEXT = 500
LOADED_MAX = 2  # Each voice takes some 150-250 MB once loaded.
CACHE_BYTES = 48 * 1024 * 1024

catalogue = {}
for line in open(os.path.join(ROOT, "voices.txt"), encoding="utf-8"):
    if line.startswith("#") or not line.strip():
        continue
    vid, speaker, label, *_ = line.strip().split("|")
    catalogue[vid] = {"label": label, "speaker": None if speaker == "-" else int(speaker)}
listing = json.dumps([{"id": k, "label": v["label"]} for k, v in catalogue.items()]).encode()

loaded: "OrderedDict[str, PiperVoice]" = OrderedDict()
cache: "OrderedDict[tuple, bytes]" = OrderedDict()
cache_size = 0
lock = threading.Lock()  # One reading at a time: the computer also serves the page.


def voice(vid: str) -> PiperVoice:
    if vid in loaded:
        loaded.move_to_end(vid)
        return loaded[vid]
    while len(loaded) >= LOADED_MAX:
        loaded.popitem(last=False)
    loaded[vid] = PiperVoice.load(os.path.join(ROOT, vid + ".onnx"))
    return loaded[vid]


def speak(vid: str, text: str, rate: float) -> bytes:
    global cache_size
    key = (vid, text, rate)
    with lock:
        if key in cache:
            cache.move_to_end(key)
            return cache[key]
        out = io.BytesIO()
        with wave.open(out, "wb") as w:
            voice(vid).synthesize_wav(
                text,
                w,
                syn_config=SynthesisConfig(speaker_id=catalogue[vid]["speaker"], length_scale=1 / rate),
            )
        audio = out.getvalue()
        cache[key] = audio
        cache_size += len(audio)
        while cache_size > CACHE_BYTES and cache:
            cache_size -= len(cache.popitem(last=False)[1])
        return audio


class Handler(BaseHTTPRequestHandler):
    def reply(self, status: int, body: bytes, kind: str = "application/json"):
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "private, max-age=86400" if kind == "audio/wav" else "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/voice/voices":
            return self.reply(200, listing)
        self.reply(404, b'{"error":"no existe"}')

    def do_POST(self):
        if self.path != "/api/voice/speak":
            return self.reply(404, b'{"error":"no existe"}')
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if size > 4096:
                raise ValueError
            body = json.loads(self.rfile.read(size))
            vid, text, rate = body["voice"], str(body["text"]).strip(), float(body.get("rate", 1))
            if vid not in catalogue or not text or len(text) > MAX_TEXT or not 0.7 <= rate <= 1.4:
                raise ValueError
        except (ValueError, KeyError, TypeError, json.JSONDecodeError):
            return self.reply(400, b'{"error":"texto o voz no validos"}')
        self.reply(200, speak(vid, text, round(rate, 2)), "audio/wav")

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("PORT", "5002"))), Handler).serve_forever()
