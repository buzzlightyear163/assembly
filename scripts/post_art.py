# Films the X post images into grafik/posts/<name>.png (1600×900).
#   python3 scripts/post_art.py [bom part01 three labels flow]
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import _lp
from playwright.sync_api import sync_playwright

PORT = 5214
OUT = os.path.join(_lp.ROOT, "grafik", "posts")
os.makedirs(OUT, exist_ok=True)
names = sys.argv[1:] or ["bom", "part01", "three", "labels", "flow", "finished", "costs", "plan", "apart"]
GL = {"part01", "finished", "apart", "funded01", "funded"}  # 3D frames: WebGL on, ?shot=1 for an instant still, more time to render
server = _lp.serve(PORT)
try:
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
        ctx = br.new_context(viewport={"width": 1600, "height": 900})
        pg = ctx.new_page()
        for spec in names:
            # a name, or name?params, e.g. funded?k=2&togo=67&sol=0.225 (saved as funded02.png)
            n, _, params = spec.partition("?")
            out = f"funded{int(dict(x.split('=') for x in params.split('&'))['k']):02d}" if n == "funded" else n
            pg.goto(f"http://localhost:{PORT}/?__brand=post&n={n}" + (f"&{params}" if params else "") + ("&shot=1" if n in GL else ""), wait_until="networkidle")
            pg.wait_for_timeout(4000 if n in GL else 900)
            pg.screenshot(path=os.path.join(OUT, f"{out}.png"), clip={"x": 0, "y": 0, "width": 1600, "height": 900})
            print("ok", out, flush=True)
        br.close()
finally:
    _lp.stop(server)
