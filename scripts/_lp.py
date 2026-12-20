# Shared helpers for the scripts: reads the brand config, serves the site, and answers /api/* with sample data.
# The sandbox can't reach Solana, so screenshots run on this sample data. A grey DexScreener chart is normal.
import base64, hashlib, json, math, os, re, signal, subprocess, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QA = os.path.join(ROOT, "qa")
os.makedirs(QA, exist_ok=True)


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return f.read()


def _field(src, key, default=""):
    m = re.search(rf"\b{key}\s*:\s*\"([^\"]*)\"", src)
    return m.group(1) if m else default


def _num(src, key, default=0.0):
    m = re.search(rf"\b{key}\s*:\s*([0-9.]+)", src)
    return float(m.group(1)) if m else default


def _flag(src, key, default=False):
    m = re.search(rf"\b{key}\s*:\s*(true|false)", src)
    return (m.group(1) == "true") if m else default


def brand():
    src = read("shared/brand.ts")
    b = src[src.index("export const BRAND") : src.index("};", src.index("export const BRAND"))]
    curve = src[src.index("export const CURVE") :].split("\n")[0]
    econ = src[src.index("export const ECON") : src.index("};", src.index("export const ECON"))]
    feats = src[src.index("export const FEATURES") : src.index("};", src.index("export const FEATURES"))]
    proof = re.search(r'PROOF_LAUNCH\s*=\s*"([^"]*)"', src)
    mode = "custom" if '"custom"' in curve else "standard"
    return {
        "name": _field(b, "name"),
        "ticker": _field(b, "ticker"),
        "tagline": _field(b, "tagline"),
        "domain": _field(b, "domain"),
        "x": _field(b, "x"),
        "ca": _field(b, "ca"),
        "proof": proof.group(1) if proof else "",
        "mode": mode,
        "open": _num(curve, "openMcSol", 0),
        "run": _num(curve, "run", 0),
        "enforce": _flag(curve, "enforce", False),
        "platformFee": _num(econ, "platformFee", 0),
        "creatorFee": _num(econ, "creatorFee", 0),
        "scan": _flag(feats, "scan"),
        "airdrops": _flag(feats, "airdrops"),
        "creatorBoard": _flag(feats, "creatorBoard"),
        "oneTicker": _flag(feats, "oneTicker"),
    }


def layout():
    src = read("src/brand/theme.ts")
    hero = re.search(r'hero:\s*"(\w+)"', src)
    vis = re.search(r'visual:\s*"(\w+)"', src)
    th = re.search(r"THEME[^=]*=\s*(?:\{\s*\.\.\.)?themes\.(\w+)", src)
    fonts = re.search(r'FONTS[^=]*=\s*"(\w+)"', src)
    decor = re.search(r'DECOR[^=]*=\s*"(\w+)"', src)
    return {
        "hero": hero.group(1) if hero else "split",
        "visual": vis.group(1) if vis else "curve",
        "theme": th.group(1) if th else "ice",
        "fonts": fonts.group(1) if fonts else "bricolage",
        "decor": decor.group(1) if decor else "contours",
    }


# ── curve math (same as shared/curve.ts) ──
N = 1_000_000_000


def curve(b):
    if b["mode"] == "custom":
        o, run = b["open"], b["run"]
        r = math.sqrt(run)
        pool = N / (1 + r)
        sold = N - pool
        grad = o * run
        raise_ = grad * pool / N
        p0 = o / N
        A0 = (raise_ + raise_ * sold / pool) / (raise_ / pool - p0)
        B0 = p0 * A0
    else:
        sold_rate, raise_ = 0.7931, 85.0
        sold = sold_rate * N
        pool = N - sold
        pg = raise_ / pool
        a_rest = raise_ * sold / (pg * sold - raise_)
        A0 = a_rest + sold
        B0 = pg * a_rest - raise_
    return {"A0": A0, "B0": B0, "raise": raise_}


def mc_at(c, fill):
    B = c["B0"] + fill * c["raise"]
    return B * B / (c["A0"] * c["B0"]) * N


# ── sample data ──
SOL_USD = 150.0
NAMES = [
    ("Kettle", "KETTLE", "#f2994a"),
    ("Orbit Club", "ORBIT", "#56ccf2"),
    ("Lantern", "LANT", "#f2c94c"),
    ("Paper Crane", "CRANE", "#bb6bd9"),
    ("Slow Bloom", "BLOOM", "#6fcf97"),
    ("Night Shift", "SHIFT", "#2f80ed"),
    ("Pocket Atlas", "ATLAS", "#eb5757"),
    ("Mild Salsa", "SALSA", "#f2994a"),
    ("Second Wind", "WIND", "#9b51e0"),
]
FILLS = [0.93, 0.71, 0.55, 0.38, 0.24, 0.11, None, None, None]
ALPH = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"


def addr(seed):
    h = hashlib.sha256(seed.encode()).digest() * 2
    return "".join(ALPH[x % 58] for x in h[:44])


def avatar(sym, color):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="48" fill="{color}"/><text x="48" y="60" font-family="sans-serif" font-size="34" font-weight="700" text-anchor="middle" fill="#fff">{sym[:2]}</text></svg>'
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode()


def coins(b):
    c = curve(b)
    now = int(time.time() * 1000)
    out = []
    for i, ((name, sym, col), fill) in enumerate(zip(NAMES, FILLS)):
        grad = fill is None
        mc = None if grad else mc_at(c, fill)
        bundled = 3 if i == 3 else 0
        out.append(
            {
                "mint": addr(sym),
                "poolId": addr(sym + "pool"),
                "name": name,
                "symbol": sym,
                "image": avatar(sym, col) if i % 3 != 2 else None,
                "creator": addr(sym + "creator"),
                "createdAt": now - (i * 47 + 9) * 60_000,
                "platformId": addr("platform"),
                "status": "graduated" if grad else "curve",
                "mcSol": mc,
                "mcUsd": (mc_at(c, 1) * (2.4 + i) * SOL_USD) if grad else None,
                "fill": 1 if grad else fill,
                "raiseSol": c["raise"],
                "raisedSol": c["raise"] * (1 if grad else fill),
                "startMcSol": mc_at(c, 0),
                "gradMcSol": mc_at(c, 1),
                "isOurs": True,
                "scan": {
                    "state": "final",
                    "scannedAt": now,
                    "buyers": 20,
                    "firstBlock": 4 + i % 3,
                    "bundled": bundled,
                    "bundledShare": 0.034 if bundled else 0,
                    "creatorFlag": "funded-bundle" if bundled else None,
                }
                if b["scan"]
                else None,
            }
        )
    return out


def board(b):
    cs = coins(b)
    return {
        "at": int(time.time() * 1000),
        "coins": cs,
        "stats": {
            "launched": len(cs),
            "onCurve": sum(1 for x in cs if x["status"] == "curve"),
            "graduated": sum(1 for x in cs if x["status"] != "curve"),
            "bundlersCaught": sum((x["scan"] or {}).get("bundled", 0) for x in cs),
        },
    }


def config(b, sol_usd=SOL_USD):
    return {
        "ticker": b["ticker"],
        "ca": None,
        "x": f"https://x.com/{b['x']}",
        "platform": {"id": addr("platform"), "own": True, "name": b["name"], "feeRate": b["platformFee"], "creatorFeeRate": b["creatorFee"], "restrictCurveParam": b["enforce"]},
        "ownPlatformExpected": addr("platform"),
        "platformAdmin": addr("admin"),
        "ruleLive": True,
        "treasury": addr("treasury"),
        "protocolFee": 0.0025,
        "solUsd": sol_usd,
    }


def coin_detail(b, mint):
    cs = coins(b)
    c = next((x for x in cs if x["mint"] == mint), cs[1])
    now = int(time.time())
    buyers = []
    for k in range(8):
        w = addr(f"{c['symbol']}buyer{k}")
        flags = ["same-funder"] if (c["scan"] and c["scan"]["bundled"] and k < 3) else (["fresh-wallet"] if k == 5 else [])
        buyers.append(
            {
                "wallet": w,
                "slot": 300_000_000 + k,
                "at": now - 3000 + k * 4,
                "tokens": 12_000_000 - k * 900_000,
                "share": 0.012 - k * 0.0009,
                "firstBlock": k < 4,
                "funder": addr(f"funder{k // 3}"),
                "funderLabel": "Binance" if k == 6 else None,
                "ageHours": 400 - k * 30,
                "flags": flags,
                "bundled": bool(flags and flags[0] == "same-funder"),
            }
        )
    holders = []
    for k in range(10):
        holders.append(
            {
                "wallet": addr(f"{c['symbol']}holder{k}"),
                "tokens": 30_000_000 - k * 2_400_000,
                "share": 0.03 - k * 0.0024,
                "streakSecs": [600_000, 300_000, 200_000, 90_000, 50_000, 30_000, 7_200, 3_600, 900, 200][k],
                "streakExact": k > 2,
                "mult": [3, 2, 2, 1.5, 1.25, 1.25, 1, 1, 1, 1][k],
                "weight": 1,
                "airdropShare": [0.22, 0.15, 0.13, 0.1, 0.08, 0.07, 0.05, 0.04, 0.03, 0][k],
                "excluded": "bundled" if k == 9 else None,
            }
        )
    return {
        "coin": c,
        "scan": dict(c["scan"] or {}, mint=c["mint"], createSlot=300_000_000, creator=c["creator"], devBuy=8_000_000, devHolds=8_000_000, buyersList=buyers) if b["scan"] else None,
        "holders": {"at": int(time.time() * 1000), "list": holders} if b["airdrops"] else None,
        "now": now,
    }


def rewards(b):
    cs = coins(b)
    now = int(time.time())
    return {
        "at": int(time.time() * 1000),
        "treasury": addr("treasury"),
        "treasuryBalanceSol": 18.42,
        "unclaimedFeesSol": 2.31,
        "receipts": [{"sig": addr(f"sig{k}") + addr(f"sig{k}b")[:44], "at": now - k * 86_000, "to": addr(f"to{k}"), "amount": 0.42 - k * 0.05, "asset": "SOL", "mint": None} for k in range(5)],
        "creators": [{"creator": x["creator"], "coins": 1 + (i % 2), "bestMcUsd": (x["mcUsd"] or (x["mcSol"] or 0) * SOL_USD), "bestSymbol": x["symbol"], "bestMint": x["mint"], "flagged": bool(x["scan"] and x["scan"]["creatorFlag"])} for i, x in enumerate(cs[:8])],
    }


def setup_status(b):
    return {
        "wallet": addr("admin"),
        "isExpectedWallet": True,
        "expectedWallet": addr("admin"),
        "balanceSol": 0.08,
        "minSol": 0.03,
        "platformId": addr("platform"),
        "platformExists": False,
        "ruleExists": False,
        "enforced": False,
        "enforce": b["enforce"],
        "done": False,
        "unclaimedFeesSol": 0,
    }


def sample_mint(b):
    return coins(b)[1]["mint"]


def api_router(b, sol_usd=SOL_USD):
    def handle(route):
        url = route.request.url
        path = url.split("/api/")[1].split("?")[0]
        q = url.split("?", 1)[1] if "?" in url else ""
        if path == "config":
            data = config(b, sol_usd)
        elif path == "coins":
            data = {"ticker": "X", "free": True} if "ticker=" in q else board(b)
        elif path == "coin":
            m = re.search(r"mint=([^&]+)", q)
            data = coin_detail(b, m.group(1) if m else "")
            mint = data["coin"]["mint"]
            st = next((x for x in stations(b, sol_usd) if x["mint"] == mint), None)
            data["station"] = st
            data["orders"] = [o for o in orders(b, sol_usd) if o["mint"] == mint]
            data["treasury"] = addr("treasury")
        elif path == "rewards":
            data = rewards(b)
        elif path == "setup":
            data = setup_status(b)
        elif path == "factory":
            data = factory(sol_usd, b)
        elif path == "orders":
            data = {"orders": orders(b, sol_usd), "stations": [{"mint": x["mint"], "number": x["number"], "symbol": x["symbol"], "robot": x["state"]["robot"], "funded": x["state"]["funded"], "ordered": x["ordered"]} for x in stations(b, sol_usd)]}
        else:
            data = {"error": "no sample data"}
        route.fulfill(status=200, content_type="application/json", body=json.dumps(data))

    return handle


def robot_prices():
    # Part prices per robot, read from shared/robots.ts.
    src = read("shared/robots.ts")
    out = {}
    for kind in ["arm", "dog", "humanoid"]:
        i = src.index(f"  {kind}: {{")
        j = src.index("    ],", i)
        out[kind] = [float(x) for x in re.findall(r"usd: ([0-9.]+)", src[i:j])]
    return out


def station_state(kind, funded, free_usd, sol_usd=SOL_USD):
    prices = robot_prices()[kind]
    funded_usd = sum(prices[:funded])
    total = sum(prices)
    now = int(time.time() * 1000)
    marks = [{"n": n + 1, "at": now - (funded - n) * 3_600_000, "solUsd": sol_usd, "sol": prices[n] / sol_usd} for n in range(funded)]
    nxt = funded + 1 if funded < len(prices) else None
    return {
        "robot": kind,
        "potSol": (funded_usd + free_usd) / sol_usd,
        "freeSol": free_usd / sol_usd,
        "funded": funded,
        "of": len(prices),
        "next": nxt,
        "toNextUsd": max(0, prices[funded] - free_usd) if nxt else 0,
        "fundedUsd": funded_usd,
        "share": funded_usd / total,
        "marks": marks,
        "harvests": [],
    }


STATIONS = [("assembly", "humanoid", 6, 142.0), (None, "arm", 9, 6.0), (None, "dog", 4, 9.0), (None, "arm", 12, 0.0), (None, "humanoid", 2, 31.0), (None, "dog", 1, 12.0), (None, "arm", 3, 4.5)]


def stations(b, sol_usd=SOL_USD):
    cs = coins(b)
    rows = []
    k = 0
    for i, (seed, kind, funded, free) in enumerate(STATIONS):
        if seed:
            c = {"mint": addr(seed), "name": "ASSEMBLY", "symbol": "ASSEMBLY", "image": None, "status": "curve", "mcUsd": None, "mcSol": 61.0, "createdAt": int(time.time() * 1000) - 86_400_000}
        else:
            c = cs[k % len(cs)]
            k += 1
        rows.append(
            {
                "mint": c["mint"],
                "number": 1 if seed else i + 1,
                "name": c["name"],
                "symbol": c["symbol"],
                "image": c["image"],
                "status": c["status"],
                "mcUsd": c["mcUsd"],
                "mcSol": c["mcSol"],
                "createdAt": c["createdAt"],
                "own": bool(seed),
                "state": station_state(kind, funded, free, sol_usd),
                "ordered": [1, 2] if kind == "arm" and funded == 12 else [],
            }
        )
    return rows


def orders(b, sol_usd=SOL_USD):
    st = next(s for s in stations(b, sol_usd) if s["ordered"])
    now = int(time.time() * 1000)
    return [
        {"id": "o2", "mint": st["mint"], "number": st["number"], "robot": "arm", "part": 2, "supplier": "Alibaba", "item": "Feetech STS3215, 7.4 V, 1/345", "usd": 13.89, "ref": "AB-2291-0042", "receipt": "https://example.com/receipt.png", "at": now - 3_600_000},
        {"id": "o1", "mint": st["mint"], "number": st["number"], "robot": "arm", "part": 1, "supplier": "Seeed Studio", "item": "SO-101 3D printed parts, full set", "usd": 29.9, "ref": "SE-118403", "receipt": "https://example.com/receipt.png", "at": now - 7_200_000},
    ]


def factory(sol_usd=SOL_USD, b=None):
    # Sample factory board: robot #001 (the humanoid) with parts 01-06 funded, and six more stations.
    b = b or brand()
    sts = stations(b, sol_usd)
    flag = sts[0]
    return {
        "robots": sum(1 for s in sts if s["state"]["funded"] < s["state"]["of"]),
        "partsFunded": sum(s["state"]["funded"] for s in sts),
        "solToParts": round(sum(s["state"]["potSol"] for s in sts), 2),
        "ordered": 2,
        "updated": int(time.time() * 1000) - 12000,
        "treasury": addr("treasury"),
        "flagship": {"mint": flag["mint"], "robot": "humanoid", "number": 1, "potUsd": flag["state"]["potSol"] * sol_usd, "potSol": flag["state"]["potSol"], "ordered": [], "funded": flag["state"]["funded"], "toNextUsd": flag["state"]["toNextUsd"]},
        "solUsd": sol_usd,
        "stations": sts,
    }


# ── serving ──
def serve(port, mode="dev"):
    cmd = ["npx", "vite", "--port", str(port), "--strictPort"] if mode == "dev" else ["npx", "vite", "preview", "--port", str(port), "--strictPort"]
    p = subprocess.Popen(cmd, cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, preexec_fn=os.setsid)
    for _ in range(160):
        try:
            urllib.request.urlopen(f"http://localhost:{port}/", timeout=1)
            return p
        except Exception:
            time.sleep(0.25)
    stop(p)
    sys.exit("The site did not start.")


def stop(p):
    try:
        os.killpg(os.getpgid(p.pid), signal.SIGTERM)
    except Exception:
        pass
