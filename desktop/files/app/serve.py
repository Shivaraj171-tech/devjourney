"""Open DevJourney from this folder: a small web server for this computer only, and your browser.

Nothing here needs the internet. Your progress is saved by the browser under the address below,
so the address stays the same every time.
"""

from __future__ import annotations

import os
import sys
import threading
import urllib.request
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"
HOST = "127.0.0.1"  # this computer only, never the network
PORTS = range(8765, 8770)
NAME = "DevJourney-local"


class Handler(SimpleHTTPRequestHandler):
    server_version = NAME
    # Written out because Windows can have other types for these in its registry,
    # and browsers refuse scripts and WebAssembly with the wrong type.
    extensions_map = {
        "": "application/octet-stream",
        ".css": "text/css",
        ".html": "text/html; charset=utf-8",
        ".ico": "image/x-icon",
        ".js": "text/javascript",
        ".json": "application/json",
        ".mjs": "text/javascript",
        ".png": "image/png",
        ".py": "text/plain; charset=utf-8",
        ".svg": "image/svg+xml",
        ".ttf": "font/ttf",
        ".txt": "text/plain; charset=utf-8",
        ".wasm": "application/wasm",
        ".woff2": "font/woff2",
        ".zip": "application/zip",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE), **kwargs)

    def end_headers(self):
        # A newer download must not show pages the browser kept from an older one.
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_error(self, code, message=None, explain=None):
        page = SITE / "404.html"
        if code != 404 or not page.is_file():
            return super().send_error(code, message, explain)
        body = page.read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", self.extensions_map[".html"])
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    daemon_threads = True
    # On Windows this option would let two programs share one port.
    allow_reuse_address = os.name != "nt"

    def handle_error(self, request, client_address):
        # A browser that leaves a page drops its unfinished downloads. That is no error to show.
        if not isinstance(sys.exception(), ConnectionError):
            super().handle_error(request, client_address)


def already_open(port: int) -> bool:
    """Is this program already running on that port?"""
    try:
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        with opener.open(f"http://{HOST}:{port}/", timeout=2) as reply:
            return reply.headers.get("Server", "").startswith(NAME)
    except OSError:
        return False


def show(url: str) -> None:
    if not os.environ.get("DEVJOURNEY_NO_BROWSER"):
        webbrowser.open(url)


def main() -> int:
    if not (SITE / "index.html").is_file():
        print("The folder 'site' is missing. Extract the whole zip file, then start again.")
        return 1
    for port in PORTS:
        url = f"http://{HOST}:{port}/"
        try:
            server = Server((HOST, port), Handler)
        except OSError:
            if already_open(port):
                print(f"DevJourney is already open at {url}")
                show(url)
                return 0
            continue
        print(f"DevJourney is open at {url}")
        if port != PORTS[0]:
            print(f"Another program uses the usual address, so progress you made at http://{HOST}:{PORTS[0]}/ doesn't show here.")
        print("Keep this window open while you learn. Close it to stop.", flush=True)
        threading.Timer(0.5, show, [url]).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        return 0
    print(f"Other programs use the ports {PORTS[0]} to {PORTS[-1]}. Close one of them, then start again.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
