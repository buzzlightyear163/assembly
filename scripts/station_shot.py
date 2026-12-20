# Station pages for each robot, desktop and mobile, with sample data: qa/station-<robot>-<desktop|mobile>.png
#   python3 scripts/station_shot.py [humanoid arm dog]
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import _lp
from playwright.sync_api import sync_playwright

PORT = 5212
want = sys.argv[1:] or ["humanoid", "arm", "dog"]
b = _lp.brand()
rows = _lp.stations(b)
pick = {}
for r in rows:
    k = r["state"]["robot"]
    if k not in pick and 0 < r["state"]["funded"] < r["state"]["of"]:
        pick[k] = r["mint"]
server = _lp.serve(PORT)
try:
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
        for name, vp, mobile in [("desktop", {"width": 1440, "height": 900}, False), ("mobile", {"width": 390, "height": 844}, True)]:
            ctx = br.new_context(viewport=vp, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
            page = ctx.new_page()
            page.route("**/api/**", _lp.api_router(b))
            for k in want:
                page.goto(f"http://localhost:{PORT}/c/{pick[k]}?shot=1", wait_until="networkidle")
                page.wait_for_timeout(2500)
                page.screenshot(path=os.path.join(_lp.QA, f"station-{k}-{name}.png"))
                print("ok", k, name, flush=True)
            ctx.close()
        br.close()
finally:
    _lp.stop(server)
