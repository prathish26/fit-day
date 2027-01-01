"""Shows the app on this computer. With "phone", also to phones on the same Wi-Fi."""
import functools, http.server, socket, sys, threading, webbrowser
from pathlib import Path
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml"}
    def end_headers(self): self.send_header("Cache-Control", "no-cache"); super().end_headers()
    def log_message(self, *a): pass
phone = "phone" in sys.argv; s = http.server.ThreadingHTTPServer(("0.0.0.0" if phone else "127.0.0.1", 4530), functools.partial(H, directory=str(Path(__file__).parent / "web")))
print("\n  Fit Day is running: http://localhost:4530")
if phone:
    for a in {i[4][0] for i in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET)}:
        if a.startswith(("192.168.", "10.", "172.")): print(f"  On a phone in the same Wi-Fi: http://{a}:4530")
print("\n  Keep this window open. Close it to stop.\n")
if "--no-browser" not in sys.argv: threading.Timer(1, lambda: webbrowser.open("http://localhost:4530")).start()
s.serve_forever()
