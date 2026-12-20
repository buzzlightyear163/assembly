# The first screen on desktop and mobile, with sample data: qa/stage-desktop.png and qa/stage-mobile.png.
#   python3 scripts/stage_shot.py [--anim]   --anim also films the glide (qa/stage-anim-*.png)
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import _lp
from playwright.sync_api import sync_playwright

PORT = 5211
anim = "--anim" in sys.argv
b = _lp.brand()
server = _lp.serve(PORT)
try:
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        for name, vp, mobile in [("desktop", {"width": 1440, "height": 900}, False), ("mobile", {"width": 390, "height": 844}, True)]:
            ctx = br.new_context(viewport=vp, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
            page = ctx.new_page()
            page.route("**/api/**", _lp.api_router(b))
            page.goto(f"http://localhost:{PORT}/?shot=1", wait_until="networkidle")
            page.wait_for_timeout(1500)
            page.screenshot(path=os.path.join(_lp.QA, f"stage-{name}.png"), full_page=mobile)
            if anim and not mobile:
                page.goto(f"http://localhost:{PORT}/", wait_until="networkidle")
                for i, t in enumerate([300, 900, 1500, 2400]):
                    page.wait_for_timeout(t - ([0, 300, 900, 1500][i]))
                    page.screenshot(path=os.path.join(_lp.QA, f"stage-anim-{i}.png"))
            ctx.close()
        br.close()
finally:
    _lp.stop(server)
print("ok")
