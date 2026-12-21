#!/bin/sh
set -eu
python3 -B scripts/test_archive.py
python3 scripts/check.py
python3 - <<'PY'
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import subprocess, threading
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory='site')) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    subprocess.run(['node', 'scripts/browser.mjs', 'http://127.0.0.1:%s' % server.server_port], check=True)
PY
