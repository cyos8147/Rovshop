# OSCAR's battle-arena (MOBA) themed backgrounds, drawn by code: lanes, towers,
# team colours, swords and shields, rank-style emblems. No game logos,
# characters or official art. Seeded, so reruns give the same pictures.
import math, random

W, H = 1440, 800

def svg(body, defs=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{defs}{COMMON}</defs>{body}</svg>'

COMMON = (
    '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>'
    '<filter id="haze" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="28"/></filter>'
    '<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#e8b64a"/><stop offset=".65" stop-color="#9c6b16"/><stop offset="1" stop-color="#f6d98a"/></linearGradient>'
    '<linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a94a6"/><stop offset=".5" stop-color="#f4f7fb"/><stop offset="1" stop-color="#6b7486"/></linearGradient>'
    # The left of each picture is kept calm (the banner text sits there).
    f'<linearGradient id="leftcalm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".45" stop-color="#000" stop-opacity=".15"/><stop offset=".6" stop-color="#000" stop-opacity="0"/></linearGradient>'
)
CALM = f'<rect width="{W}" height="{H}" fill="url(#leftcalm)"/>'

def particles(rng, n, x0, x1, y0, y1, colors, rmin=0.8, rmax=2.6, op=(0.4, 1)):
    return "".join(
        f'<circle cx="{rng.uniform(x0, x1):.0f}" cy="{rng.uniform(y0, y1):.0f}" r="{rng.uniform(rmin, rmax):.1f}" fill="{rng.choice(colors)}" opacity="{rng.uniform(*op):.2f}"/>'
        for _ in range(n)
    )

def rays(cx, cy, color, n=16, spread=0.035, length=1600, op=(0.05, 0.14), rng=None, start=0, end=360):
    rng = rng or random.Random(0)
    out = []
    for k in range(n):
        a = math.radians(start + (end - start) * (k + rng.uniform(-.3, .3)) / n)
        p1 = (cx + length * math.cos(a - spread), cy + length * math.sin(a - spread))
        p2 = (cx + length * math.cos(a + spread), cy + length * math.sin(a + spread))
        out.append(f'<path d="M{cx},{cy} L{p1[0]:.0f},{p1[1]:.0f} L{p2[0]:.0f},{p2[1]:.0f} Z" fill="{color}" opacity="{rng.uniform(*op):.2f}"/>')
    return "".join(out)

out = {}

# 1. Three-lane battlefield seen from above, tilted like a map on a table.
rng = random.Random(11)
S = 300
jungle = "".join(
    f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(14, 40):.0f}" fill="#0a2a1d" opacity="{rng.uniform(.6, 1):.2f}"/>'
    for x, y in [(rng.uniform(-S + 40, S - 40), rng.uniform(-S + 40, S - 40)) for _ in range(70)]
    if abs(x - y) > 70 and abs(x + y) > 50 and max(abs(x), abs(y)) < S - 45
)
def towers(points, color):
    return "".join(f'<g filter="url(#glow)"><circle cx="{x}" cy="{y}" r="11" fill="{color}"/><circle cx="{x}" cy="{y}" r="5" fill="#fff"/></g>' for x, y in points)
blue_t = [(-S + 30, 120), (-S + 30, -80), (-120, S - 30), (80, S - 30), (-110, 110), (-40, 40)]
red_t = [(S - 30, -120), (S - 30, 80), (120, -S + 30), (-80, -S + 30), (110, -110), (40, -40)]
lanes = f"M{-S + 30},{S - 30} L{-S + 30},{-S + 30} L{S - 30},{-S + 30} M{-S + 30},{S - 30} L{S - 30},{S - 30} L{S - 30},{-S + 30} M{-S + 30},{S - 30} L{S - 30},{-S + 30}"
mapg = (
    f'<rect x="{-S}" y="{-S}" width="{2 * S}" height="{2 * S}" rx="30" fill="#0f3a2a" stroke="#e8b64a" stroke-opacity=".5" stroke-width="4"/>'
    f'{jungle}'
    f'<path d="M{-S},{-S} L{S},{S}" stroke="#2bb3d9" stroke-width="34" opacity=".55" filter="url(#glow)"/>'
    f'<path d="{lanes}" fill="none" stroke="#e8d9a8" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>'
    f'<path d="{lanes}" fill="none" stroke="#fff7dc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>'
    + towers(blue_t, "#3b82f6") + towers(red_t, "#ef4444")
    + f'<circle cx="{-S + 30}" cy="{S - 30}" r="54" fill="#3b82f6" opacity=".45" filter="url(#soft)"/><circle cx="{-S + 30}" cy="{S - 30}" r="26" fill="#93c5fd" filter="url(#glow)"/>'
    f'<circle cx="{S - 30}" cy="{-S + 30}" r="54" fill="#ef4444" opacity=".45" filter="url(#soft)"/><circle cx="{S - 30}" cy="{-S + 30}" r="26" fill="#fca5a5" filter="url(#glow)"/>'
)
out["battle-lanes"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><ellipse cx="1050" cy="430" rx="520" ry="300" fill="#e8b64a" opacity=".12" filter="url(#haze)"/>'
    f'<g transform="translate(990,410) scale(0.95,0.66) rotate(45)">{mapg}</g>'
    + particles(rng, 90, 560, W, 0, H, ["#e8b64a", "#93c5fd", "#fca5a5"], op=(.25, .8)) + CALM,
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#03100c"/><stop offset="1" stop-color="#0a2b22"/></linearGradient>',
)

# 2. Blue team against red team: two energies meeting in a burst of sparks.
rng = random.Random(12)
cx, cy = 1040, 400
crack = lambda x, y, n, dx, dy: " ".join(f"{x + dx * i + rng.uniform(-18, 18):.0f},{y + dy * i + rng.uniform(-18, 18):.0f}" for i in range(n))
bolts = "".join(
    f'<polyline points="{crack(cx, cy, 7, math.cos(a) * 48, math.sin(a) * 48)}" fill="none" stroke="#fff7d6" stroke-width="2.2" opacity=".85" filter="url(#glow)"/>'
    for a in [rng.uniform(0, math.pi * 2) for _ in range(9)]
)
out["blue-vs-red"] = svg(
    f'<rect width="{W}" height="{H}" fill="#05060d"/>'
    f'<path d="M0,800 L0,0 L700,0 L1400,800 Z" fill="url(#blue)"/><path d="M700,0 L1440,0 L1440,800 L1400,800 Z" fill="url(#red)"/>'
    f'<path d="M700,0 L1400,800" stroke="#fff3c4" stroke-width="26" opacity=".35" filter="url(#haze)"/>'
    f'<circle cx="{cx}" cy="{cy}" r="230" fill="url(#burst)"/>' + rays(cx, cy, "#fff3c4", 22, 0.02, 900, (0.08, 0.22), rng)
    + bolts + particles(rng, 160, 700, W, 0, H, ["#93c5fd", "#fca5a5", "#fff3c4"], 0.8, 3, (.4, 1)) + CALM,
    '<linearGradient id="blue" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0b1f4d"/><stop offset=".7" stop-color="#1d4ed8"/><stop offset="1" stop-color="#60a5fa"/></linearGradient>'
    '<linearGradient id="red" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b0a0a"/><stop offset=".6" stop-color="#b91c1c"/><stop offset="1" stop-color="#f87171"/></linearGradient>'
    '<radialGradient id="burst"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".25" stop-color="#fde68a" stop-opacity=".6"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>',
)

# 3. Crossed swords behind a gold-rimmed shield.
rng = random.Random(13)
def sword(angle):
    return (
        f'<g transform="translate(1080,400) rotate({angle})">'
        '<polygon points="-12,-400 0,-445 12,-400 10,200 -10,200" fill="url(#steel)"/><line x1="0" y1="-432" x2="0" y2="195" stroke="#ffffff" stroke-opacity=".5" stroke-width="2"/>'
        '<path d="M-74,206 Q0,190 74,206 L66,222 Q0,208 -66,222 Z" fill="url(#gold)"/><rect x="-10" y="220" width="20" height="96" rx="7" fill="#3b2410"/>'
        '<circle cx="0" cy="328" r="18" fill="url(#gold)"/></g>'
    )
shield = (
    '<g transform="translate(1080,410) scale(0.82)" filter="url(#glow)">'
    '<path d="M0,-190 C70,-160 130,-160 170,-170 C175,-40 150,90 0,200 C-150,90 -175,-40 -170,-170 C-130,-160 -70,-160 0,-190 Z" fill="url(#gold)"/>'
    '<path d="M0,-160 C60,-135 110,-135 144,-142 C148,-35 125,75 0,168 C-125,75 -148,-35 -144,-142 C-110,-135 -60,-135 0,-160 Z" fill="url(#shieldIn)"/>'
    '<path d="M0,-92 L22,-30 L88,-30 L35,8 L55,72 L0,34 L-55,72 L-35,8 L-88,-30 L-22,-30 Z" fill="url(#gold)"/></g>'
)
out["crossed-swords"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><circle cx="1080" cy="400" r="440" fill="url(#halo)"/>'
    + rays(1080, 400, "#e8b64a", 24, 0.03, 1500, (0.04, 0.12), rng) + sword(-38) + sword(38) + shield
    + particles(rng, 110, 600, W, 0, H, ["#f6d98a", "#ffffff"], 0.8, 2.4, (.3, .9)) + CALM,
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050816"/><stop offset="1" stop-color="#142458"/></linearGradient>'
    '<radialGradient id="halo"><stop offset="0" stop-color="#e8b64a" stop-opacity=".35"/><stop offset="1" stop-color="#e8b64a" stop-opacity="0"/></radialGradient>'
    '<linearGradient id="shieldIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#0b1f4d"/></linearGradient>',
)

# 4. A winged gold rank emblem with a crown.
rng = random.Random(14)
def wing(side):
    feathers = "".join(
        f'<path d="M0,0 Q{side * (60 + 26 * k)},{-40 - 14 * k} {side * (150 + 34 * k)},{-90 + 22 * k} Q{side * (90 + 24 * k)},{-10 + 10 * k} 0,{20 + 6 * k} Z" fill="url(#gold)" opacity="{0.95 - k * 0.09:.2f}"/>'
        for k in range(6)
    )
    return f'<g transform="translate({1080 + side * 70},380)">{feathers}</g>'
emblem = (
    wing(-1) + wing(1)
    + '<g transform="translate(1080,380)" filter="url(#glow)">'
    '<polygon points="0,-150 120,-40 90,120 -90,120 -120,-40" fill="url(#gold)"/>'
    '<polygon points="0,-122 96,-34 72,100 -72,100 -96,-34" fill="url(#gem)"/>'
    '<path d="M0,-70 L18,-20 L70,-20 L28,12 L44,64 L0,32 L-44,64 L-28,12 L-70,-20 L-18,-20 Z" fill="#fff6d8"/>'
    '<path d="M-70,-160 L-40,-210 L-14,-170 L0,-225 L14,-170 L40,-210 L70,-160 Z" fill="url(#gold)"/>'
    '<path d="M-120,140 L120,140 L100,175 L120,210 L-120,210 L-100,175 Z" fill="#7c1d1d"/><path d="M-120,140 L120,140" stroke="url(#gold)" stroke-width="5"/></g>'
)
out["rank-emblem"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><circle cx="1080" cy="380" r="470" fill="url(#halo)"/>'
    + rays(1080, 380, "#f6d98a", 28, 0.025, 1500, (0.05, 0.13), rng) + emblem
    + particles(rng, 140, 600, W, 0, H, ["#f6d98a", "#c4b5fd", "#ffffff"], 0.8, 2.6, (.3, 1)) + CALM,
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a0418"/><stop offset="1" stop-color="#3a1670"/></linearGradient>'
    '<radialGradient id="halo"><stop offset="0" stop-color="#f6d98a" stop-opacity=".4"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></radialGradient>'
    '<linearGradient id="gem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5fd"/><stop offset=".5" stop-color="#7c3aed"/><stop offset="1" stop-color="#2e1065"/></linearGradient>',
)

# 5. The base crystal floating over its pedestal, ringed with energy.
rng = random.Random(15)
out["base-crystal"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><ellipse cx="1080" cy="420" rx="420" ry="360" fill="url(#halo)"/>'
    '<polygon points="1050,0 1110,0 1180,800 980,800" fill="#7dd3fc" opacity=".08" filter="url(#soft)"/>'
    '<ellipse cx="1080" cy="640" rx="250" ry="56" fill="#0b1a33" stroke="url(#gold)" stroke-width="5"/>'
    '<ellipse cx="1080" cy="626" rx="190" ry="38" fill="#11264a" stroke="#7dd3fc" stroke-opacity=".6" stroke-width="3"/>'
    '<g filter="url(#glow)"><polygon points="1080,110 1170,330 1080,560 990,330" fill="url(#crystal)"/>'
    '<polygon points="1080,110 1120,330 1080,560" fill="#ffffff" opacity=".25"/><polygon points="990,330 1170,330 1080,360" fill="#e0f2fe" opacity=".35"/></g>'
    + "".join(f'<ellipse cx="1080" cy="{335 + d}" rx="{230 - abs(d) * 0.6:.0f}" ry="{40 - abs(d) * 0.1:.0f}" fill="none" stroke="#7dd3fc" stroke-width="2" opacity="{0.55 - abs(d) / 400:.2f}" filter="url(#glow)"/>' for d in (-90, 0, 90))
    + particles(rng, 150, 700, W, 0, H, ["#7dd3fc", "#e0f2fe", "#a5b4fc"], 0.8, 2.8, (.3, 1)) + CALM,
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#020617"/><stop offset="1" stop-color="#0c2a4d"/></linearGradient>'
    '<radialGradient id="halo"><stop offset="0" stop-color="#38bdf8" stop-opacity=".45"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>'
    '<linearGradient id="crystal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset=".45" stop-color="#38bdf8"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>',
)

# 6. A fortress on a hill at dusk, banners flying.
rng = random.Random(16)
def tower(x, base, w, h, roof):
    return (f'<rect x="{x - w / 2}" y="{base - h}" width="{w}" height="{h}" fill="#140c1c"/>'
            f'<polygon points="{x - w / 2 - 8},{base - h} {x},{base - h - roof} {x + w / 2 + 8},{base - h}" fill="#1c1026"/>'
            f'<rect x="{x - 5}" y="{base - h + 30}" width="10" height="18" rx="4" fill="#fbbf24" filter="url(#glow)"/>'
            f'<line x1="{x}" y1="{base - h - roof}" x2="{x}" y2="{base - h - roof - 46}" stroke="#140c1c" stroke-width="3"/>'
            f'<path d="M{x},{base - h - roof - 46} l34,9 l-34,9 Z" fill="{rng.choice(["#ef4444", "#3b82f6", "#e8b64a"])}"/>')
wall = "".join(f'<rect x="{x}" y="590" width="22" height="18" fill="#140c1c"/>' for x in range(800, 1420, 36))
out["fortress-dusk"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#sky)"/><circle cx="1260" cy="180" r="70" fill="#ffe7b0" opacity=".9" filter="url(#glow)"/>'
    '<path d="M0,620 L180,560 L360,610 L560,540 L760,600 L980,520 L1180,580 L1440,530 L1440,800 L0,800 Z" fill="#2a1638" opacity=".8"/>'
    f'<rect x="800" y="606" width="640" height="200" fill="#140c1c"/>{wall}'
    + tower(880, 610, 70, 170, 90) + tower(1040, 610, 96, 280, 120) + tower(1200, 610, 80, 210, 100) + tower(1350, 610, 66, 150, 80)
    + particles(rng, 120, 700, W, 300, H, ["#fbbf24", "#fb923c"], 0.8, 2.4, (.3, .9)) + CALM,
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b0b3a"/><stop offset=".55" stop-color="#7c2d5a"/><stop offset=".8" stop-color="#f97316"/><stop offset="1" stop-color="#2a1638"/></linearGradient>',
)

# 7. A spell circle of runes, rings and stars.
rng = random.Random(17)
def rune(r, a):
    x, y = 1080 + r * math.cos(a), 400 + r * math.sin(a)
    segs = "".join(f'<line x1="{rng.choice([-8, 0, 8])}" y1="{rng.choice([-10, 0, 10])}" x2="{rng.choice([-8, 0, 8])}" y2="{rng.choice([-10, 0, 10])}"/>' for _ in range(3))
    return f'<g transform="translate({x:.0f},{y:.0f}) rotate({math.degrees(a) + 90:.0f})" stroke="#e9d5ff" stroke-width="2" stroke-linecap="round">{segs}</g>'
hexagram = lambda r: (f'<polygon points="{" ".join(f"{1080 + r * math.cos(math.radians(30 + 60 * k)):.0f},{400 + r * math.sin(math.radians(30 + 60 * k)):.0f}" for k in range(6))}" />'
                      f'<polygon points="{" ".join(f"{1080 + r * 0.62 * math.cos(math.radians(-90 + 120 * k)):.0f},{400 + r * 0.62 * math.sin(math.radians(-90 + 120 * k)):.0f}" for k in range(3))}" />')
out["spell-circle"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><circle cx="1080" cy="400" r="420" fill="url(#halo)"/>'
    '<g fill="none" stroke="#c084fc" filter="url(#glow)">'
    '<circle cx="1080" cy="400" r="330" stroke-width="3"/><circle cx="1080" cy="400" r="300" stroke-width="1.5"/>'
    '<circle cx="1080" cy="400" r="200" stroke-width="2.5"/><circle cx="1080" cy="400" r="90" stroke-width="2"/>'
    f'<g stroke-width="2">{hexagram(200)}</g></g>'
    + "".join(rune(315, math.radians(a)) for a in range(0, 360, 12))
    + "".join(rune(245, math.radians(a + 6)) for a in range(0, 360, 20))
    + particles(rng, 150, 650, W, 0, H, ["#e9d5ff", "#c084fc", "#ffffff"], 0.8, 2.4, (.3, 1)) + CALM,
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07030f"/><stop offset="1" stop-color="#2b0f4a"/></linearGradient>'
    '<radialGradient id="halo"><stop offset="0" stop-color="#a855f7" stop-opacity=".45"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></radialGradient>',
)

# 8. The jungle between the lanes: misty trees and fireflies.
rng = random.Random(18)
def tree(x, base, h, shade):
    canopy = "".join(f'<circle cx="{x + rng.uniform(-60, 60):.0f}" cy="{base - h + rng.uniform(-40, 50):.0f}" r="{rng.uniform(45, 85):.0f}" fill="{shade}"/>' for _ in range(6))
    return f'<rect x="{x - 10}" y="{base - h}" width="20" height="{h}" fill="{shade}"/>{canopy}'
far = "".join(tree(x, 820, rng.uniform(380, 520), "#0b2a1f") for x in range(640, 1500, 110))
near = "".join(tree(x, 840, rng.uniform(300, 460), "#04130d") for x in range(720, 1500, 170))
out["mystic-jungle"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/>{far}<rect width="{W}" height="{H}" fill="url(#mist)"/>{near}'
    '<path d="M700,800 C900,700 1050,640 1180,560 C1230,530 1280,520 1320,515" fill="none" stroke="#a7f3d0" stroke-width="22" opacity=".18" filter="url(#soft)"/>'
    + "".join(f'<circle cx="{rng.uniform(620, W):.0f}" cy="{rng.uniform(150, H):.0f}" r="{rng.uniform(1.5, 3.4):.1f}" fill="#d9f99d" filter="url(#glow)" opacity="{rng.uniform(.5, 1):.2f}"/>' for _ in range(70))
    + CALM,
    '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02110c"/><stop offset="1" stop-color="#0d3326"/></linearGradient>'
    '<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7f3d0" stop-opacity="0"/><stop offset=".7" stop-color="#a7f3d0" stop-opacity=".12"/><stop offset="1" stop-color="#a7f3d0" stop-opacity="0"/></linearGradient>',
)

# 9. Victory: a laurel wreath around a star, with confetti.
rng = random.Random(19)
def laurel(side):
    leaves = []
    for k in range(13):
        a = math.radians(110 + k * 11) if side < 0 else math.radians(70 - k * 11)
        x, y = 1080 + 230 * math.cos(a), 430 + 230 * math.sin(a)
        rot = math.degrees(a) + side * 28
        leaves.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="11" ry="30" transform="rotate({rot:.0f} {x:.0f} {y:.0f})" fill="url(#gold)"/>')
    return "".join(leaves)
confetti = "".join(
    f'<rect x="{rng.uniform(620, W):.0f}" y="{rng.uniform(0, H):.0f}" width="{rng.uniform(6, 12):.0f}" height="{rng.uniform(3, 6):.0f}" transform="rotate({rng.uniform(0, 180):.0f} {rng.uniform(620, W):.0f} {rng.uniform(0, H):.0f})" fill="{rng.choice(["#e8b64a", "#60a5fa", "#f87171", "#ffffff"])}" opacity="{rng.uniform(.5, 1):.2f}"/>'
    for _ in range(120)
)
out["victory"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/><circle cx="1080" cy="420" r="440" fill="url(#halo)"/>'
    + rays(1080, 420, "#fff3c4", 30, 0.025, 1500, (0.05, 0.15), rng)
    + f'<g filter="url(#glow)">{laurel(-1)}{laurel(1)}'
    '<path d="M1080,270 L1116,370 L1222,370 L1136,432 L1168,534 L1080,472 L992,534 L1024,432 L938,370 L1044,370 Z" fill="url(#gold)"/></g>'
    + confetti + CALM,
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#050816"/><stop offset="1" stop-color="#1e2a5a"/></linearGradient>'
    '<radialGradient id="halo"><stop offset="0" stop-color="#fde68a" stop-opacity=".5"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>',
)

# 10. A lane tower with a glowing crystal, its lane leading to the horizon.
rng = random.Random(20)
out["lane-tower"] = svg(
    f'<rect width="{W}" height="{H}" fill="url(#bg)"/>'
    '<polygon points="560,800 1440,800 1440,700 1160,470 1120,470" fill="#1b1410"/>'
    '<polygon points="760,800 1280,800 1150,470 1130,470" fill="#3a2a1a"/><polygon points="980,800 1080,800 1142,470 1138,470" fill="#5b4428" opacity=".7"/>'
    '<g transform="translate(1240,560)">'
    '<polygon points="-70,180 70,180 48,-160 -48,-160" fill="url(#stone)"/><rect x="-60" y="-200" width="120" height="44" fill="#4b5563"/>'
    + "".join(f'<rect x="{x}" y="-222" width="20" height="22" fill="#4b5563"/>' for x in (-60, -20, 20))
    + '<polygon points="0,-390 34,-300 0,-220 -34,-300" fill="url(#crystal)" filter="url(#glow)"/>'
    '<ellipse cx="0" cy="-300" rx="120" ry="120" fill="#38bdf8" opacity=".25" filter="url(#soft)"/>'
    '<rect x="-16" y="40" width="32" height="50" rx="14" fill="#fbbf24" filter="url(#glow)"/></g>'
    + "".join(f'<circle cx="{1140 - i * 26 - rng.uniform(-6, 6):.0f}" cy="{500 + i * 22:.0f}" r="{3 + i * 0.6:.1f}" fill="#60a5fa" filter="url(#glow)"/>' for i in range(10))
    + particles(rng, 110, 600, W, 0, 600, ["#7dd3fc", "#ffffff"], 0.8, 2.2, (.3, .9)) + CALM,
    '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030712"/><stop offset=".6" stop-color="#14213d"/><stop offset="1" stop-color="#1b1410"/></linearGradient>'
    '<linearGradient id="stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#374151"/><stop offset=".5" stop-color="#6b7280"/><stop offset="1" stop-color="#1f2937"/></linearGradient>'
    '<linearGradient id="crystal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset=".5" stop-color="#38bdf8"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>',
)

for name, s in out.items():
    open(f"{name}.svg", "w").write(s)
print(" ".join(out))
