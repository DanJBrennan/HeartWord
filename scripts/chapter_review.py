"""Loopback-only, read-only site preview plus a single explicit release decision."""
from difflib import unified_diff
from html import escape
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
from pathlib import Path
import re
import secrets
import subprocess
import threading
from urllib.parse import parse_qs, quote, unquote, urlsplit
import webbrowser

from .chapter_card import DOWNLOADS
from .cast_books import from_card

REPORTS = ("scene-review.json","translation-review.json","profile-review.json","provenance.json")
CHECKS = ("I watched the final cut and checked each download and poster.",
          "I reviewed all three languages, both guides, portraits, stories, audio and scene links.",
          "I reviewed the entire file list and approve all changes for public release.")


def link(path, text):
    return f'<a href="{escape(path)}" target="_blank" rel="noopener noreferrer">{escape(text)} ↗</a>'


def dashboard(info, phrase, route):
    slug = info["slug"]
    project = from_card(slug)
    primary = f"{project.language}-{project.book}-{project.chapter}"
    directory = primary if primary+".html" in info["hashes"] else slug
    links = []
    for locale, prefix in (("English","/"),("Indonesia","/id/"),("नेपाली","/ne/")):
        choice = "lang="+(prefix.strip("/") or "en")
        links.append(f'<section><strong>{locale}</strong> '+" · ".join([
            link(prefix+slug+"?"+choice,"Watch"),link(prefix+slug+"?"+choice+"#cast","Cast"),
            *(link(prefix+key+"?"+choice, key[len(slug)+1:]) for key in info.get("editions", [])),
            link(prefix+project.language+"?"+choice,"Library"),
            link(prefix+"characters?film="+directory+"&"+choice,"Stories"),
            link(prefix+"?"+choice,"Home")])+'</section>')
    guides = " · ".join(link("/"+project.base+ext,lang) for ext,lang in
                        ((".pdf","English PDF"),("-id.pdf","Indonesian PDF")))
    reports = " · ".join(link(route+"/"+f,f.removesuffix(".json")) for f in REPORTS)
    downloads = "".join(f'<li>{link("/_media/"+name,name)} · {m["size"]/1e6:.1f} MB · '
                        f'{link(DOWNLOADS+name,"Hosted copy")}</li>' for name,m in info["media"].items())
    changes = []
    for name in info["changed"]:
        detail = (link(route+"/diff/"+quote(name),"Compare") if name.endswith(
            (".html",".css",".js",".json",".xml",".txt")) else "")
        changes.append(f'<li>{link("/"+quote(name),name)} {detail}</li>')
    checks = "".join(f'<label><input type="checkbox" name="check" value="{i}" required> {text}</label>'
                     for i,text in enumerate(CHECKS))
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>Review {slug}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{{margin:auto;max-width:780px;background:#f7f5ee;color:#153b32;font:17px/1.55 system-ui;padding:1rem;overflow-wrap:anywhere}}
h1{{font: bold 2rem Georgia}}section,form,details{{padding:1rem;margin:.6rem 0;border-radius:12px;background:white}}
a{{color:#145e4b}}summary,button{{cursor:pointer;font-weight:bold}}label{{display:block;margin:1rem 0}}
button,input[type=text]{{font:inherit;padding:.7rem;max-width:100%;box-sizing:border-box}}
button{{background:#134537;color:white;border:0;border-radius:8px}}code{{font-weight:bold}}</style>
<main><small>HEARTWORD · PRIVATE CHAPTER REVIEW</small><h1>{slug}</h1>
<p>Local candidate {info["commit"][:12]} · Based on main {info["base"][:12]}</p>
<p>Nothing has been pushed. Close this page to defer. Rebuild to make corrections.
The new player uses local files. QR codes and sharing point to the future public URL.</p>
{''.join(links)}<section>{guides}</section>
<h2>Film and audio</h2><ul>{downloads}</ul>
<p>Full films and soundtracks stay outside GitHub. After reviewing the files, arrange their upload
to the download service before publication. HeartWord checks each hosted copy against the local file.</p>
<h2>Private review records</h2>{reports}
<details><summary>All {len(changes)} new or changed website files</summary><ol>{''.join(changes)}</ol></details>
<form method="post" action="{route}"><h2>Approve publication</h2>
<p>Approval pushes this commit to main and triggers public deployment to heartlanguagemedia.com.</p>
{checks}<label>Type <code>{phrase}</code> to confirm.<br>
<input type="text" name="approval" required autocomplete="off" size="44"></label>
<button>Approve and publish</button></form></main></html>"""


def compare(folder, info, name):
    root = folder/"candidate"
    old = subprocess.run(["git","show",info["base"]+":site/"+name],cwd=root,
                         stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    def lines(text):
        if name.endswith(".html"):
            text = text.replace("><",">\n<")
        return text.splitlines()
    new = (root/"site"/name).read_text("utf8")
    return "\n".join(unified_diff(lines(old.stdout.decode()),lines(new),"main","candidate",lineterm=""))


def handler(folder, info, phrase, route, decide):
    site = folder/"candidate"/"site"

    lock = threading.Lock()
    state = {"message": "", "busy": False}

    def run():
        try:
            decide(phrase)
            state["message"] = "Published and verified on heartlanguagemedia.com."
        except Exception as error:
            prefix = ("Pushed to main. Live verification incomplete. Retry verify. "
                      if (folder/"published.txt").exists() else "Publication stopped. Check GitHub before retrying. ")
            state["message"] = prefix + str(error)
        finally:
            state["busy"] = False
            print(state["message"], flush=True)

    class Preview(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def headers_for(self, kind, size, partial=None):
            self.send_response(206 if partial else 200)
            self.send_header("Content-Type",kind)
            self.send_header("Content-Length",str(size))
            self.send_header("Cache-Control","no-store")
            # Chrome sends Origin: null for form POSTs under no-referrer.
            # Preserve the local origin without leaking review URLs off-site.
            self.send_header("Referrer-Policy","same-origin")
            self.send_header("X-Frame-Options","DENY")
            self.send_header("X-Content-Type-Options","nosniff")
            if partial:
                self.send_header("Content-Range",partial)
            self.send_header("Accept-Ranges","bytes")
            self.end_headers()

        def send(self, data, kind="text/plain; charset=utf-8"):
            if isinstance(data,str):
                data=data.encode()
            self.headers_for(kind,len(data))
            self.wfile.write(data)

        def local(self):
            return self.headers.get("Host")==f"127.0.0.1:{self.server.server_port}"

        def stream(self, name):
            path = Path(info["media"][name]["path"])
            size = path.stat().st_size
            start,end,partial=0,size-1,None
            if "Range" in self.headers:
                match=re.fullmatch(r"bytes=(\d+)-(\d*)",self.headers["Range"])
                if not match:
                    return self.send_error(416)
                start,end=int(match[1]),min(end,int(match[2] or end))
                if start>end:
                    return self.send_error(416)
                partial=f"bytes {start}-{end}/{size}"
            self.headers_for("video/mp4" if name.endswith(".mp4") else "audio/mp4",end-start+1,partial)
            with path.open("rb") as f:
                f.seek(start)
                while start<=end:
                    data=f.read(min(1048576,end-start+1))
                    if not data:
                        break
                    self.wfile.write(data)
                    start+=len(data)

        def do_GET(self):
            if not self.local():
                return self.send_error(403)
            path=unquote(urlsplit(self.path).path)
            if path=="/cdn-cgi/trace":
                return self.send("loc=XX")
            if path==route+"/status" or (path==route and state["message"]):
                refresh = '<meta http-equiv="refresh" content="6">' if state["busy"] else ""
                return self.send(f'<!doctype html><title>Chapter release</title>{refresh}<h1>{escape(state["message"])}</h1>',
                                 "text/html; charset=utf-8")
            if path==route:
                return self.send(dashboard(info,phrase,route),"text/html; charset=utf-8")
            if path.startswith(route+"/diff/"):
                name=path[len(route+"/diff/"):]
                if name in info["changed"] and name.endswith((".html",".css",".js",".json",".xml",".txt")):
                    return self.send(compare(folder,info,name))
            if path.startswith(route+"/") and path[len(route)+1:] in REPORTS:
                return self.send((folder/"private"/path.split("/")[-1]).read_bytes())
            if path.startswith("/_media/") and path[8:] in info["media"]:
                try:
                    return self.stream(path[8:])
                except (ConnectionError, BrokenPipeError):
                    return
            name=path.lstrip("/")
            if path.endswith("/"):
                name+="index.html"
            elif name not in info["hashes"]:
                name+=".html"
                if name not in info["hashes"] and path.lstrip("/")+"/index.html" in info["hashes"]:
                    return self.send_error(404)
            if name not in info["hashes"]:
                return self.send_error(404)
            data=(site/name).read_bytes()
            if name.endswith(".html"):
                for file in info["media"]:
                    data=data.replace((DOWNLOADS+file).encode(),("/_media/"+file).encode())
            self.send(data,mimetypes.guess_type(name)[0] or "application/octet-stream")


        def do_POST(self):
            if (not self.local() or self.path != route or
                    self.headers.get("Origin") != "http://"+self.headers["Host"] or
                    self.headers.get_content_type() != "application/x-www-form-urlencoded"):
                return self.send_error(403)
            length = self.headers.get("Content-Length","")
            if not re.fullmatch(r"[0-9]{1,4}", length) or not 0<int(length)<=2048:
                return self.send_error(400)
            form = parse_qs(self.rfile.read(int(length)).decode("ascii","replace"))
            if form.get("check") != [str(i) for i in range(len(CHECKS))] or form.get("approval") != [phrase]:
                return self.send_error(403, "Check every item and type the exact confirmation")
            with lock:
                if state["message"]:
                    return self.send_error(409)
                state.update(message="Checking downloads, publishing and verifying. Keep the terminal open.",busy=True)
                threading.Thread(target=run,daemon=False).start()
            self.send_response(303)
            self.send_header("Location",route+"/status")
            self.end_headers()

    return Preview


def review(folder,info,phrase,publish,verify_live):
    if (folder/"published.txt").exists():
        raise ValueError("Already published. Use verify to check the live site.")
    def decide(approval):
        publish(folder,info,approval)
        verify_live(folder,info)

    route = "/_review/"+secrets.token_urlsafe(24)
    with ThreadingHTTPServer(("127.0.0.1",0),handler(folder,info,phrase,route,decide)) as server:
        url = f"http://127.0.0.1:{server.server_port}{route}"
        print(f"Private preview {url}\nPress Ctrl+C to stop the server.",flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
