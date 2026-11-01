import functools
import http.server
import mimetypes
import os
import socket
import sys

# Ensure UTF-8 output encoding in Windows terminals for emoji banner display
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

# Ensure server always serves from the script's root directory
WORKSPACE_ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(WORKSPACE_ROOT)

# Standard MIME type mappings
CUSTOM_MIMETYPES = {
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".json": "application/json; charset=utf-8",
    ".wasm": "application/wasm",
    ".glb": "model/gltf-binary",
    ".gltf": "model/gltf+json",
    ".webp": "image/webp",
    ".mp4": "video/mp4",
}

for ext, mime in CUSTOM_MIMETYPES.items():
    mimetypes.add_type(mime.split(";")[0], ext)


class StudioHandler(http.server.SimpleHTTPRequestHandler):
    """Custom HTTP request handler with custom MIME mappings and CORS support."""

    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        **CUSTOM_MIMETYPES,
    }

    def guess_type(self, path):
        ext = os.path.splitext(path)[1].lower()
        if ext in CUSTOM_MIMETYPES:
            return CUSTOM_MIMETYPES[ext]
        return super().guess_type(path)

    def end_headers(self):
        # Enable CORS for local cross-origin/asset requests
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()


class StudioServer(http.server.ThreadingHTTPServer):
    """Threading HTTP server with address reuse disabled to detect port occupancy on Windows."""
    allow_reuse_address = False


def get_local_ip() -> str:
    """Determine the machine's local IPv4 network address via dummy socket connect."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
    except Exception:
        local_ip = "127.0.0.1"
    finally:
        s.close()
    return local_ip


def run_server():
    """Start the development server on port 8085 (fallback to 8086)."""
    local_ip = get_local_ip()
    ports_to_try = [8085, 8086]
    httpd = None
    bound_port = None

    for port in ports_to_try:
        try:
            httpd = StudioServer(("0.0.0.0", port), StudioHandler)
            bound_port = port
            break
        except OSError:
            if port == ports_to_try[-1]:
                print(f"Error: Unable to bind to ports {ports_to_try}.", file=sys.stderr)
                sys.exit(1)

    banner = f"""==================================================
🚀 Studio Dev Server Active
💻 Desktop: http://localhost:{bound_port}
📱 Mobile:  http://{local_ip}:{bound_port}
=================================================="""
    print(banner, flush=True)

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Studio Dev Server...", flush=True)
    finally:
        httpd.server_close()


if __name__ == "__main__":
    run_server()
