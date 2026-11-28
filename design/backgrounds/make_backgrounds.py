# Generates OSCAR's original banner backgrounds as SVG (rendered to JPEG by
# scripts in the scratchpad / any headless browser). Seeded, so reruns match.
import math, random

W, H = 1440, 800

def svg(body, defs=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{defs}</defs>{body}</svg>'

def stars(rng, n, x0=0, x1=W, y0=0, y1=H, color="#ffffff", rmax=1.8, glow=False):
    out = []
    for _ in range(n):
        x, y, r = rng.uniform(x0, x1), rng.uniform(y0, y1), rng.uniform(0.4, rmax)
        o = rng.uniform(0.3, 1)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{color}" opacity="{o:.2f}"{" filter=\"url(#glow)\"" if glow and r > 1.3 else ""}/>')
    return "".join(out)

GLOW = '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
BLUR = lambda i, s: f'<filter id="{i}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="{s}"/></filter>'

out = {}

# 1. Royal rays: purple night, golden light breaking from the top right.
rng = random.Random(1)
rays = "".join(
    f'<path d="M1180,170 L{1180 + 2200*math.cos(a - 0.025):.0f},{170 + 2200*math.sin(a - 0.025):.0f} L{1180 + 2200*math.cos(a + 0.025):.0f},{170 + 2200*math.sin(a + 0.025):.0f} Z" fill="#ffd98a" opacity="{rng.uniform(.05,.13):.2f}"/>'
    for a in [math.radians(d) for d in range(95, 235, 11)]
)
out["royal-rays"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><g filter="url(#b6)">{rays}</g>'
    f'<circle cx="1180" cy="170" r="420" fill="url(#sun)"/>'
    f'<rect width="{W}" height="{H}" fill="url(#lines)" opacity=".05"/>'
    + stars(rng, 140, 700, W, 0, H, "#ffe7b0", 2.2, True),
    '<linearGradient id="bg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#07040f"/><stop offset=".55" stop-color="#1f0c45"/><stop offset="1" stop-color="#3b1470"/></linearGradient>'
    '<radialGradient id="sun"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".75"/><stop offset=".35" stop-color="#e8b64a" stop-opacity=".25"/><stop offset="1" stop-color="#e8b64a" stop-opacity="0"/></radialGradient>'
    '<pattern id="lines" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="40" stroke="#fff" stroke-width="2"/></pattern>'
    + BLUR("b6", 6) + GLOW,
)

# 2. Hex arena: neon hexagon floor fading in from the right.
def hexpath(cx, cy, r):
    return "M" + " L".join(f"{cx + r*math.cos(math.radians(60*k)):.1f},{cy + r*math.sin(math.radians(60*k)):.1f}" for k in range(6)) + " Z"
rng = random.Random(2)
cells, lit = [], []
r = 46
for row in range(-1, 12):
    for col in range(-1, 22):
        cx = col * r * 1.5
        cy = row * r * math.sqrt(3) + (col % 2) * r * math.sqrt(3) / 2
        cells.append(hexpath(cx, cy, r - 3))
        if cx > 820 and rng.random() < 0.09:
            lit.append(f'<path d="{hexpath(cx, cy, r - 6)}" fill="#22d3ee" opacity="{rng.uniform(.15,.45):.2f}"/>')
out["hex-arena"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/>'
    f'<g mask="url(#fade)"><path d="{" ".join(cells)}" fill="none" stroke="#22d3ee" stroke-width="1.6" opacity=".55" filter="url(#glow)"/>{"".join(lit)}</g>'
    f'<ellipse cx="1150" cy="820" rx="620" ry="160" fill="url(#horizon)"/>',
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#030712"/><stop offset="1" stop-color="#0b2140"/></linearGradient>'
    '<radialGradient id="m" cx=".78" cy=".55" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    f'<mask id="fade"><rect width="{W}" height="{H}" fill="url(#m)"/></mask>'
    '<radialGradient id="horizon"><stop offset="0" stop-color="#22d3ee" stop-opacity=".55"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>'
    + GLOW,
)

# 3. Ember storm: smoky red dark with rising sparks.
rng = random.Random(3)
embers = "".join(
    f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rx:.1f}" ry="{rx*0.45:.1f}" transform="rotate(-55 {x:.0f} {y:.0f})" fill="{rng.choice(["#ffb347","#ff7a1a","#ffd98a"])}" opacity="{rng.uniform(.5,1):.2f}" filter="url(#glow)"/>'
    for x, y, rx in [(rng.uniform(600, W), rng.uniform(0, H), rng.uniform(1.2, 4.2)) for _ in range(160)]
)
out["ember-storm"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/>'
    f'<rect width="{W}" height="{H}" filter="url(#smoke)" opacity=".55" mask="url(#right)"/>'
    f'<circle cx="1250" cy="820" r="520" fill="url(#heat)"/>{embers}',
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#080202"/><stop offset=".6" stop-color="#2a0705"/><stop offset="1" stop-color="#4a0f06"/></linearGradient>'
    '<filter id="smoke" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0035 0.006" numOctaves="5" seed="7"/>'
    '<feColorMatrix values="0 0 0 0 0.9  0 0 0 0 0.25  0 0 0 0 0.05  0 0 0 1.3 -0.45"/></filter>'
    '<radialGradient id="mr" cx=".85" cy=".6" r=".75"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    f'<mask id="right"><rect width="{W}" height="{H}" fill="url(#mr)"/></mask>'
    '<radialGradient id="heat"><stop offset="0" stop-color="#ff6a00" stop-opacity=".55"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>'
    + GLOW,
)

# 4. Crystal shards: violet/cyan shards bursting on the right.
rng = random.Random(4)
shards = []
for _ in range(46):
    cx, cy = rng.gauss(1120, 170), rng.gauss(400, 170)
    ang, ln, wd = rng.uniform(0, math.pi * 2), rng.uniform(60, 230), rng.uniform(14, 46)
    dx, dy = math.cos(ang), math.sin(ang)
    px, py = -dy, dx
    pts = [(cx + dx*ln, cy + dy*ln), (cx + px*wd, cy + py*wd), (cx - dx*ln*0.35, cy - dy*ln*0.35), (cx - px*wd*0.7, cy - py*wd*0.7)]
    g = rng.choice(["s1", "s2", "s3"])
    shards.append(f'<polygon points="{" ".join(f"{x:.0f},{y:.0f}" for x, y in pts)}" fill="url(#{g})" stroke="#e9e4ff" stroke-opacity=".35" stroke-width="1" opacity="{rng.uniform(.45,.95):.2f}"/>')
out["crystal-shards"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><circle cx="1120" cy="400" r="460" fill="url(#halo)"/>'
    f'<g filter="url(#glow)">{"".join(shards)}</g>' + stars(rng, 90, 600, W, 0, H, "#d9d3ff", 1.6),
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#06051a"/><stop offset="1" stop-color="#1d1155"/></linearGradient>'
    '<radialGradient id="halo"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".55"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>'
    '<linearGradient id="s1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5f3ff"/><stop offset="1" stop-color="#7c3aed"/></linearGradient>'
    '<linearGradient id="s2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cffafe"/><stop offset="1" stop-color="#0891b2"/></linearGradient>'
    '<linearGradient id="s3" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4c1d95"/><stop offset="1" stop-color="#c4b5fd"/></linearGradient>'
    + GLOW,
)

# 5. Synthwave: striped sun over a perspective grid.
rng = random.Random(5)
hy = 540
grid = []
for i in range(1, 14):
    y = hy + (H - hy) * (i / 13) ** 1.8
    grid.append(f'<line x1="0" y1="{y:.1f}" x2="{W}" y2="{y:.1f}"/>')
for i in range(-24, 25):
    grid.append(f'<line x1="{1060 + i*14:.0f}" y1="{hy}" x2="{1060 + i*150:.0f}" y2="{H}"/>')
stripes = "".join(f'<rect x="0" y="{hy - 150 + k*24 + k*k*0.6:.0f}" width="{W}" height="{4 + k*1.6:.1f}" fill="#000"/>' for k in range(8))
out["synthwave"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#sky)"/>' + stars(rng, 120, 0, W, 0, 380, "#ffffff", 1.6)
    + f'<g mask="url(#cut)"><circle cx="1060" cy="{hy - 10}" r="230" fill="url(#sun)" filter="url(#glow)"/></g>'
    f'<rect x="0" y="{hy}" width="{W}" height="{H - hy}" fill="#12031f"/>'
    f'<g stroke="#ff3dc8" stroke-width="2" opacity=".75" filter="url(#glow)">{"".join(grid)}</g>'
    f'<rect x="0" y="{hy - 3}" width="{W}" height="6" fill="#ff9be6" filter="url(#glow)"/>',
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090119"/><stop offset=".55" stop-color="#2d0b4e"/><stop offset=".7" stop-color="#7a1a6e"/><stop offset=".7" stop-color="#12031f"/></linearGradient>'
    '<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset=".6" stop-color="#ff7a59"/><stop offset="1" stop-color="#ff2fa3"/></linearGradient>'
    f'<mask id="cut"><rect width="{W}" height="{H}" fill="#fff"/>{stripes}<rect x="0" y="{hy}" width="{W}" height="{H}" fill="#000"/></mask>'
    + GLOW,
)

# 6. Aurora: green/violet ribbons over dark mountains.
rng = random.Random(6)
def ribbon(y0, amp, color, width, op, phase):
    pts = [(x, y0 + amp * math.sin(x / 210 + phase) + 30 * math.sin(x / 67 + phase * 2)) for x in range(500, W + 60, 30)]
    d = "M" + " L".join(f"{x:.0f},{y:.0f}" for x, y in pts)
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" opacity="{op}"/>'
ribbons = ribbon(260, 70, "url(#a1)", 90, .55, 0.4) + ribbon(330, 60, "url(#a2)", 60, .45, 1.7) + ribbon(200, 50, "url(#a1)", 40, .35, 2.9)
mount = "M0,800 L0,640 L160,560 L300,630 L470,520 L640,610 L820,500 L1000,600 L1180,470 L1330,580 L1440,520 L1440,800 Z"
out["aurora"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/>' + stars(rng, 260, 0, W, 0, 560, "#ffffff", 1.7)
    + f'<g filter="url(#b18)">{ribbons}</g><g filter="url(#b4)">{ribbons}</g>'
    f'<path d="{mount}" fill="#030a0f"/><path d="{mount}" fill="none" stroke="#2dd4bf" stroke-opacity=".25" stroke-width="2"/>',
    '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#01060c"/><stop offset="1" stop-color="#072a33"/></linearGradient>'
    '<linearGradient id="a1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22c55e" stop-opacity="0"/><stop offset=".4" stop-color="#34d399"/><stop offset="1" stop-color="#a78bfa"/></linearGradient>'
    '<linearGradient id="a2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#06b6d4" stop-opacity="0"/><stop offset=".5" stop-color="#2dd4bf"/><stop offset="1" stop-color="#e879f9"/></linearGradient>'
    + BLUR("b18", 18) + BLUR("b4", 4),
)

# 7. Nebula: coloured clouds and bright stars.
rng = random.Random(7)
flares = "".join(
    f'<g transform="translate({x:.0f},{y:.0f})" opacity=".9"><circle r="2.4" fill="#fff" filter="url(#glow)"/><path d="M-14,0 H14 M0,-14 V14" stroke="#fff" stroke-width=".8" opacity=".7"/></g>'
    for x, y in [(rng.uniform(700, W), rng.uniform(40, H - 40)) for _ in range(9)]
)
out["nebula"] = svg(
    f'<rect width="{W}" height="{H}" fill="#03030c"/>'
    f'<rect width="{W}" height="{H}" filter="url(#n1)" mask="url(#mk)"/>'
    f'<rect width="{W}" height="{H}" filter="url(#n2)" mask="url(#mk2)" opacity=".8"/>'
    + stars(rng, 380, 0, W, 0, H, "#ffffff", 1.5) + flares,
    '<filter id="n1" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0028" numOctaves="5" seed="11"/>'
    '<feColorMatrix values="0 0 0 0 0.62  0 0 0 0 0.22  0 0 0 0 0.95  0 0 0 2.2 -0.95"/></filter>'
    '<filter id="n2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0045" numOctaves="4" seed="23"/>'
    '<feColorMatrix values="0 0 0 0 1  0 0 0 0 0.35  0 0 0 0 0.6  0 0 0 2.4 -1.25"/></filter>'
    '<radialGradient id="g1" cx=".75" cy=".45" r=".65"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    '<radialGradient id="g2" cx=".9" cy=".7" r=".45"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    f'<mask id="mk"><rect width="{W}" height="{H}" fill="url(#g1)"/></mask><mask id="mk2"><rect width="{W}" height="{H}" fill="url(#g2)"/></mask>'
    + GLOW,
)

# 8. Gold marble: black stone with glowing gold veins.
rng = random.Random(8)
veins = []
for _ in range(16):
    x, y = rng.uniform(500, W), rng.uniform(-50, H + 50)
    d = f"M{x:.0f},{y:.0f}"
    for _ in range(6):
        x2, y2 = x + rng.uniform(-260, 140), y + rng.uniform(60, 200)
        d += f" Q{(x + x2)/2 + rng.uniform(-80,80):.0f},{(y + y2)/2 + rng.uniform(-60,60):.0f} {x2:.0f},{y2:.0f}"
        x, y = x2, y2
    veins.append(f'<path d="{d}" fill="none" stroke="url(#gold)" stroke-width="{rng.uniform(.8,3.2):.1f}" opacity="{rng.uniform(.45,.95):.2f}"/>')
out["gold-marble"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><rect width="{W}" height="{H}" filter="url(#stone)" opacity=".35"/>'
    f'<g filter="url(#b3)" opacity=".7">{"".join(veins)}</g>{"".join(veins)}',
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050506"/><stop offset="1" stop-color="#18161a"/></linearGradient>'
    '<filter id="stone" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="5" seed="5"/>'
    '<feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.52  0 0 0 0 0.5  0 0 0 1 -0.35"/></filter>'
    '<linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="160" spreadMethod="reflect"><stop offset="0" stop-color="#fff2c4"/><stop offset=".4" stop-color="#e8b64a"/><stop offset=".7" stop-color="#9c6b16"/><stop offset="1" stop-color="#f6d98a"/></linearGradient>'
    + BLUR("b3", 3),
)

# 9. Sakura night: moon, branch and falling petals.
rng = random.Random(9)
def flower(cx, cy, k, rot):
    petal = "M0,0 C-11,-9 -12,-24 -4,-31 L0,-27 L4,-31 C12,-24 11,-9 0,0 Z"
    ps = "".join(f'<path d="{petal}" transform="rotate({a + rot})" fill="url(#petal)"/>' for a in range(0, 360, 72))
    return f'<g transform="translate({cx:.0f},{cy:.0f}) scale({k:.2f})">{ps}<circle r="4" fill="#ffd36b"/></g>'
branch = "M1440,120 C1320,150 1240,210 1150,240 C1080,262 1010,250 950,290 M1200,222 C1180,170 1150,140 1110,120 M1080,252 C1060,300 1030,330 990,350 M1300,160 C1290,230 1260,280 1220,320"
blossoms = "".join(flower(x, y, rng.uniform(.5, 1.05), rng.uniform(0, 72)) for x, y in
                   [(1150 + rng.gauss(0, 120), 230 + rng.gauss(0, 60)) for _ in range(34)])
petals = "".join(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="6" ry="3.4" transform="rotate({rng.uniform(0,180):.0f} {x:.0f} {y:.0f})" fill="#ffb3d1" opacity="{rng.uniform(.4,.9):.2f}"/>'
                 for x, y in [(rng.uniform(560, W), rng.uniform(200, H)) for _ in range(70)])
out["sakura-night"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/>' + stars(rng, 120, 0, W, 0, 500, "#ffffff", 1.4)
    + '<circle cx="1180" cy="230" r="300" fill="url(#mglow)"/><circle cx="1180" cy="230" r="130" fill="#fff6e0"/>'
    f'<path d="{branch}" fill="none" stroke="#1a0f1c" stroke-width="16" stroke-linecap="round"/>{blossoms}{petals}',
    '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b22"/><stop offset="1" stop-color="#26204e"/></linearGradient>'
    '<radialGradient id="mglow"><stop offset="0" stop-color="#ffe9c7" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9c7" stop-opacity="0"/></radialGradient>'
    '<radialGradient id="petal" cx=".5" cy=".85" r=".9"><stop offset="0" stop-color="#fff0f6"/><stop offset="1" stop-color="#ff8cc6"/></radialGradient>',
)

# 10. Thunder: storm clouds split by lightning.
rng = random.Random(10)
def bolt(x, y, steps):
    pts = [(x, y)]
    for _ in range(steps):
        x += rng.uniform(-60, 45); y += rng.uniform(40, 75); pts.append((x, y))
    return " ".join(f"{a:.0f},{b:.0f}" for a, b in pts)
main = bolt(1150, -10, 11)
branch1 = bolt(1110, 260, 4)
out["thunder"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><rect width="{W}" height="{H}" filter="url(#clouds)" opacity=".9"/>'
    f'<circle cx="1130" cy="330" r="420" fill="url(#flash)"/>'
    f'<g fill="none" stroke-linejoin="round" stroke-linecap="round"><polyline points="{main}" stroke="#7dd3fc" stroke-width="14" opacity=".5" filter="url(#b8)"/>'
    f'<polyline points="{branch1}" stroke="#7dd3fc" stroke-width="8" opacity=".45" filter="url(#b8)"/>'
    f'<polyline points="{main}" stroke="#ffffff" stroke-width="4"/><polyline points="{branch1}" stroke="#e0f2fe" stroke-width="2.2"/></g>',
    '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03050a"/><stop offset="1" stop-color="#111a2b"/></linearGradient>'
    '<filter id="clouds" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.008" numOctaves="5" seed="3"/>'
    '<feColorMatrix values="0 0 0 0 0.32  0 0 0 0 0.38  0 0 0 0 0.5  0 0 0 1.6 -0.6"/></filter>'
    '<radialGradient id="flash"><stop offset="0" stop-color="#bae6fd" stop-opacity=".45"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0"/></radialGradient>'
    + BLUR("b8", 8),
)

for name, s in out.items():
    open(f"{name}.svg", "w").write(s)
print(" ".join(out))
