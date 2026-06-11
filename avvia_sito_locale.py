#!/usr/bin/env python3
"""
Avvia il sito ImperPro in locale.

Uso:
    python avvia_sito_locale.py          # porta 5500 (default)
    python avvia_sito_locale.py 8000     # porta personalizzata

Poi apri nel browser: http://localhost:5500
I form (contatto, newsletter, guida) funzionano in locale
grazie al CORS gia' configurato sull'endpoint Modal.
"""

import http.server
import socketserver
import sys
import os
import webbrowser
import threading

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5500

# Cambia directory nella cartella del sito (quella dove si trova questo script)
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class SilentHandler(http.server.SimpleHTTPRequestHandler):
    """Handler senza log spammosi."""
    def log_message(self, format, *args):
        # Logga solo errori (status >= 400)
        if len(args) >= 2:
            try:
                status = int(str(args[1]))
                if status >= 400:
                    super().log_message(format, *args)
            except (ValueError, IndexError):
                pass


def open_browser():
    import time
    time.sleep(0.8)
    webbrowser.open(f"http://localhost:{PORT}")


if __name__ == "__main__":
    with socketserver.TCPServer(("", PORT), SilentHandler) as httpd:
        url = f"http://localhost:{PORT}"
        print(f"\n  Sito ImperPro in locale: {url}")
        print(f"  Premi Ctrl+C per fermare il server.\n")
        threading.Thread(target=open_browser, daemon=True).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n  Server fermato.")
