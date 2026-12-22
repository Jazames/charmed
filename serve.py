"""<summary>Serve Charmed locally with consistent browser file types on Windows and other platforms.</summary>"""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


class GameHandler(SimpleHTTPRequestHandler):
    """<summary>Override system file associations that can make browsers reject JavaScript modules.</summary>"""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".json": "application/json",
        ".webp": "image/webp",
        ".mp3": "audio/mpeg",
    }


def main():
    """<summary>Bind the server before opening the game so the first request succeeds.</summary>"""
    parser = argparse.ArgumentParser(description="Run Charmed on this computer.")
    parser.add_argument("--open", action="store_true", help="Open the game in your browser.")
    parser.add_argument("--port", type=int, default=4173)
    args = parser.parse_args()
    gameDir = Path(__file__).resolve().parent / "game"
    handler = partial(GameHandler, directory=str(gameDir))
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    except OSError as error:
        parser.exit(1, f"Cannot start Charmed on port {args.port}. {error}\n"
                       "If the old server is running, press Ctrl+C in its window and try again.\n")
    with server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Charmed is at {url}\nKeep this window open during play. Press Ctrl+C to stop.", flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
