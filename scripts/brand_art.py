# Films the brand images: grafik/pfp.png, grafik/banner.png, public/og.png, and qa/draw-<robot>.png for checking the drawings.
#   python3 scripts/brand_art.py [drawings]
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import _lp
from playwright.sync_api import sync_playwright

PORT = 5213
ROOT = _lp.ROOT
GRAFIK = os.path.join(ROOT, "grafik")
os.makedirs(GRAFIK, exist_ok=True)
only_drawings = "drawings" in sys.argv
server = _lp.serve(PORT)
try:
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        def shot(q, w, h, path, scale=1):
            ctx = br.new_context(viewport={"width": w, "height": h}, device_scale_factor=scale)
            pg = ctx.new_page()
            pg.goto(f"http://localhost:{PORT}/?__brand={q}", wait_until="networkidle")
            pg.wait_for_timeout(900)
            pg.screenshot(path=path, clip={"x": 0, "y": 0, "width": w, "height": h})
            ctx.close()
        for robot, f in [("humanoid", 6), ("arm", 5), ("dog", 7)]:
            shot(f"drawing&robot={robot}&funded={f}", 1440, 760, os.path.join(_lp.QA, f"draw-{robot}.png"))
            shot(f"drawing&robot={robot}&funded={f}&compact=1", 420, 460, os.path.join(_lp.QA, f"draw-{robot}-compact.png"))
        if not only_drawings:
            shot("pfp", 1000, 1000, os.path.join(GRAFIK, "pfp.png"))
            shot("banner", 1500, 500, os.path.join(GRAFIK, "banner.png"))
            shot("og", 1200, 630, os.path.join(ROOT, "public", "og.png"))
        br.close()
finally:
    _lp.stop(server)
print("ok")
