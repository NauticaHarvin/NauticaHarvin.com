# A local server for working on the site that never lets the browser keep old copies of files,
# so every reload shows your latest CSS and JS. Run it from the repo folder:
#   python3 serve.py        then open http://localhost:8000/
import functools, http.server, os, socketserver, sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'public')

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('', PORT), functools.partial(NoCache, directory=ROOT)) as httpd:
    print(f'Serving on http://localhost:{PORT}/ (no caching). Ctrl+C to stop.')
    httpd.serve_forever()
