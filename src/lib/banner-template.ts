// Ready-made banners ("ป้ายสำเร็จรูป"): a fixed, designed header. The customer
// only fills in the details; where everything goes is decided here, not
// dragged. The skin grid, footer and watermark below are the same as the
// free-form banner (renderBanner draws them).
import {
  drawCover,
  drawFeaturedCard,
  fmtNum,
  roundRect,
  rgba,
  tint,
  type BannerDesign,
  type BannerSkin,
} from "@/lib/banner";
import type { DecorationPick } from "@/lib/decorations";

export const BANNER_TEMPLATES = {
  royal: { label: "รอยัล โชว์เคส", desc: "ตัวละครใหญ่กลางป้าย กรอบทองลวดลาย ป้ายราคามีปีก แถบโชว์สกินแพง", height: 760, band: 300 },
} as const;
export type TemplateKey = keyof typeof BANNER_TEMPLATES;

export function isTemplate(key: unknown): key is TemplateKey {
  return typeof key === "string" && key in BANNER_TEMPLATES;
}
// The designed header, plus the showcase band of highlighted skins under it.
export function templateHeight(key: TemplateKey, cards = 0) {
  const t = BANNER_TEMPLATES[key];
  return t.height + (cards > 0 ? t.band : 0);
}

export type TemplateParts = {
  design: BannerDesign;
  skins: BannerSkin[];
  font: string;
  background: HTMLImageElement | null;
  characters: HTMLImageElement[];
  decorations: { d: DecorationPick; img: HTMLImageElement }[];
  featured: { skin: BannerSkin; img: HTMLImageElement | null }[];
  // The skins' own pictures, for a backdrop when no background was picked.
  skinImages: (HTMLImageElement | null)[];
};

// --- Drawing helpers -------------------------------------------------------------

type Ctx = CanvasRenderingContext2D;
const GOLD = { hi: "#fff8d6", light: "#ffe07a", mid: "#f0b43c", deep: "#a8690f", dark: "#5a3405" };

// Polished gold across a band from y0 to y1 (light top, deep middle, bright rim).
function gold(ctx: Ctx, y0: number, y1: number) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, GOLD.hi);
  g.addColorStop(0.32, GOLD.light);
  g.addColorStop(0.55, GOLD.mid);
  g.addColorStop(0.72, GOLD.deep);
  g.addColorStop(1, "#ffd98a");
  return g;
}
function goldH(ctx: Ctx, x0: number, x1: number) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, GOLD.deep);
  g.addColorStop(0.25, GOLD.light);
  g.addColorStop(0.5, GOLD.hi);
  g.addColorStop(0.75, GOLD.light);
  g.addColorStop(1, GOLD.deep);
  return g;
}

type TextOpts = { size: number; weight?: number; align?: CanvasTextAlign; maxW?: number; fill?: "gold" | string; stroke?: number; glow?: string };

// Big text with a dark outline, a soft glow and (for gold) a metal fill. Returns its width.
function fancyText(ctx: Ctx, font: string, text: string, x: number, y: number, o: TextOpts) {
  let size = o.size;
  const weight = o.weight ?? 800;
  ctx.font = `${weight} ${size}px ${font}`;
  while (o.maxW && size > 14 && ctx.measureText(text).width > o.maxW) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${font}`;
  }
  const w = ctx.measureText(text).width;
  ctx.save();
  ctx.textAlign = o.align ?? "left";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  if (o.glow) {
    ctx.shadowColor = o.glow;
    ctx.shadowBlur = size * 0.45;
  }
  const sw = o.stroke ?? Math.max(3, size * 0.09);
  if (sw > 0) {
    ctx.lineWidth = sw;
    ctx.strokeStyle = "rgba(20,10,0,0.92)";
    ctx.strokeText(text, x, y);
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = o.fill === "gold" ? gold(ctx, y - size * 0.85, y + size * 0.12) : (o.fill ?? "#ffffff");
  ctx.fillText(text, x, y);
  if (o.fill === "gold") {
    // A thin bright edge on top of the letters.
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#fff";
    ctx.fillText(text, x, y - Math.max(1, size * 0.02));
  }
  ctx.restore();
  return w;
}

// Runs of text on one line ([text, style]) measured and drawn as one, shrunk to maxW.
function fancyLine(ctx: Ctx, font: string, parts: [string, TextOpts][], x: number, y: number, align: "left" | "center" | "right", maxW: number) {
  let k = 1;
  const widthAt = (f: number) =>
    parts.reduce((sum, [t, o]) => {
      ctx.font = `${o.weight ?? 800} ${Math.round(o.size * f)}px ${font}`;
      return sum + ctx.measureText(t).width;
    }, 0);
  while (k > 0.4 && widthAt(k) > maxW) k -= 0.03;
  const total = widthAt(k);
  let cx = align === "left" ? x : align === "center" ? x - total / 2 : x - total;
  for (const [t, o] of parts) {
    cx += fancyText(ctx, font, t, cx, y, { ...o, size: Math.round(o.size * k), align: "left", maxW: undefined });
  }
  return { w: total, k };
}

function gem(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.shadowColor = color;
  ctx.shadowBlur = r * 2.2;
  ctx.fillStyle = gold(ctx, -r * 1.6, r * 1.6);
  ctx.fillRect(-r * 1.45, -r * 1.45, r * 2.9, r * 2.9);
  ctx.shadowBlur = 0;
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, tint(color, 0.6));
  g.addColorStop(0.5, color);
  g.addColorStop(1, tint(color, -0.5));
  ctx.fillStyle = g;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fillRect(-r * 0.75, -r * 0.75, r * 0.6, r * 0.6);
  ctx.restore();
}

function sparkle(ctx: Ctx, x: number, y: number, r: number, a = 1) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6);
  g.addColorStop(0, "rgba(255,246,210,0.9)");
  g.addColorStop(1, "rgba(255,200,90,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fffbe8";
  ctx.beginPath();
  ctx.moveTo(x, y - r * 2.4);
  ctx.quadraticCurveTo(x, y, x + r * 2.4, y);
  ctx.quadraticCurveTo(x, y, x, y + r * 2.4);
  ctx.quadraticCurveTo(x, y, x - r * 2.4, y);
  ctx.quadraticCurveTo(x, y, x, y - r * 2.4);
  ctx.fill();
  ctx.restore();
}

// A curled ornament for the frame corners: scrolls and a jewel, for the top-left
// corner (mirror with sx/sy for the others).
function cornerOrnament(ctx: Ctx, x: number, y: number, sx: number, sy: number, accent: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.lineCap = "round";
  ctx.strokeStyle = gold(ctx, -10, 120);
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 6;
  // Thick L
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.lineTo(0, 0);
  ctx.lineTo(150, 0);
  ctx.stroke();
  // Scrolls
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(18, 120);
  ctx.bezierCurveTo(18, 60, 40, 30, 70, 26);
  ctx.bezierCurveTo(95, 22, 102, 52, 80, 58);
  ctx.bezierCurveTo(66, 62, 60, 48, 70, 44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(120, 18);
  ctx.bezierCurveTo(60, 18, 30, 40, 26, 70);
  ctx.bezierCurveTo(22, 95, 52, 102, 58, 80);
  ctx.bezierCurveTo(62, 66, 48, 60, 44, 70);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 190);
  ctx.lineTo(10, 10);
  ctx.lineTo(190, 10);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();
  gem(ctx, x + sx * 10, y + sy * 10, 9, accent);
}

// A feather wing beside the price plate (pointing left when dir = -1).
function wing(ctx: Ctx, x: number, y: number, dir: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  const feathers = 6;
  for (let i = 0; i < feathers; i++) {
    const len = 150 - i * 18;
    const tilt = -0.42 + i * 0.17;
    ctx.save();
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.bezierCurveTo(len * 0.35, -22, len * 0.8, -16, len, 0);
    ctx.bezierCurveTo(len * 0.8, 10, len * 0.35, 12, 0, 6);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -20, len, 10);
    g.addColorStop(0, GOLD.deep);
    g.addColorStop(0.45, GOLD.light);
    g.addColorStop(0.8, GOLD.hi);
    g.addColorStop(1, GOLD.mid);
    ctx.fillStyle = g;
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(90,52,5,0.8)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// The price plate: a long shape with pointed ends, dark glass inside two gold rims.
function pricePlate(ctx: Ctx, cx: number, cy: number, w: number, h: number, accent: string) {
  const path = (inset: number) => {
    const x0 = cx - w / 2 + inset;
    const x1 = cx + w / 2 - inset;
    const y0 = cy - h / 2 + inset;
    const y1 = cy + h / 2 - inset;
    const tip = h / 2 - inset;
    ctx.beginPath();
    ctx.moveTo(x0, cy);
    ctx.lineTo(x0 + tip * 0.7, y0);
    ctx.lineTo(x1 - tip * 0.7, y0);
    ctx.lineTo(x1, cy);
    ctx.lineTo(x1 - tip * 0.7, y1);
    ctx.lineTo(x0 + tip * 0.7, y1);
    ctx.closePath();
  };
  ctx.save();
  path(0);
  ctx.fillStyle = goldH(ctx, cx - w / 2, cx + w / 2);
  ctx.shadowColor = rgba(accent, 0.9);
  ctx.shadowBlur = 34;
  ctx.fill();
  ctx.shadowBlur = 0;
  path(6);
  ctx.fillStyle = GOLD.dark;
  ctx.fill();
  path(9);
  const inner = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  inner.addColorStop(0, "#2a1636");
  inner.addColorStop(0.5, "#120a1c");
  inner.addColorStop(1, "#05030a");
  ctx.fillStyle = inner;
  ctx.fill();
  path(15);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = rgba("#ffe07a", 0.55);
  ctx.stroke();
  // Glass shine on the upper half.
  ctx.save();
  path(9);
  ctx.clip();
  const shine = ctx.createLinearGradient(0, cy - h / 2, 0, cy);
  shine.addColorStop(0, "rgba(255,255,255,0.16)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = shine;
  ctx.fillRect(cx - w / 2, cy - h / 2, w, h / 2);
  ctx.restore();
  ctx.restore();
}

function glassPanel(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 18);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "rgba(28,18,44,0.72)");
  g.addColorStop(1, "rgba(8,5,16,0.78)");
  ctx.fillStyle = g;
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 20;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = goldH(ctx, x, x + w);
  ctx.stroke();
  ctx.restore();
}

// Item icons (with their "×N" counts) and buttons in a grid, kill banners stacked below.
function drawDecorations(ctx: Ctx, font: string, list: TemplateParts["decorations"], x: number, y: number, w: number, h: number) {
  const icons = list.filter((e) => e.d.kind !== "KILL");
  const kills = list.filter((e) => e.d.kind === "KILL");
  let top = y;
  if (icons.length) {
    const per = Math.min(4, icons.length);
    const cell = Math.min(84, (w - (per - 1) * 8) / per);
    const rows = Math.ceil(icons.length / per);
    const used = rows * cell + (rows - 1) * 8;
    icons.forEach(({ d, img }, i) => {
      const r = Math.floor(i / per);
      const inRow = Math.min(per, icons.length - r * per);
      const cx = x + (w - (inRow * cell + (inRow - 1) * 8)) / 2 + (i % per) * (cell + 8);
      const cy = top + r * (cell + 8);
      const k = Math.min(cell / img.naturalWidth, cell / img.naturalHeight) * (d.kind === "ITEM" ? 0.9 : 1);
      const iw = img.naturalWidth * k;
      const ih = img.naturalHeight * k;
      ctx.drawImage(img, cx + (cell - iw) / 2, cy + (cell - ih) / 2, iw, ih);
      if (d.kind === "ITEM") {
        const label = `×${Math.max(1, Math.round(d.count ?? 1)).toLocaleString("en-US")}`;
        ctx.save();
        ctx.font = `800 ${Math.round(cell * 0.27)}px ${font}`;
        const pw = ctx.measureText(label).width + 14;
        const ph = cell * 0.32;
        const px = cx + cell - pw + 4;
        const py = cy + cell - ph + 2;
        roundRect(ctx, px, py, pw, ph, ph / 2);
        ctx.fillStyle = "rgba(8,6,18,0.92)";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = GOLD.light;
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, px + pw / 2, py + ph / 2 + 1);
        ctx.restore();
      }
    });
    top += used + 14;
  }
  if (kills.length) {
    const room = y + h - top;
    const each = Math.min(78, (room - (kills.length - 1) * 8) / kills.length);
    kills.forEach(({ img }, i) => {
      const kw = Math.min(w, (img.naturalWidth / img.naturalHeight) * each);
      const kh = (kw / img.naturalWidth) * img.naturalHeight;
      ctx.drawImage(img, x + (w - kw) / 2, top + i * (each + 8) + (each - kh) / 2, kw, kh);
    });
  }
}

// --- Template: รอยัล โชว์เคส ------------------------------------------------------

function drawRoyal(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const { design, font } = p;
  const info = design.info;
  const accent = "#b46cff";

  // 1. Picture: the hero background (or a skin picture), bright in the middle, dark at the edges.
  const backdrop = p.background ?? p.featured.find((f) => f.img)?.img ?? p.skinImages.find(Boolean) ?? null;
  if (backdrop) {
    drawCover(ctx, backdrop, 0, 0, W, H);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#2a1450");
    g.addColorStop(1, "#07040e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  const vignette = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.5, W * 0.72);
  vignette.addColorStop(0, "rgba(6,3,14,0.05)");
  vignette.addColorStop(0.6, "rgba(6,3,14,0.45)");
  vignette.addColorStop(1, "rgba(6,3,14,0.88)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
  // Side shades so the text columns read.
  const side = ctx.createLinearGradient(0, 0, W, 0);
  side.addColorStop(0, "rgba(6,3,14,0.82)");
  side.addColorStop(0.34, "rgba(6,3,14,0.15)");
  side.addColorStop(0.66, "rgba(6,3,14,0.15)");
  side.addColorStop(1, "rgba(6,3,14,0.82)");
  ctx.fillStyle = side;
  ctx.fillRect(0, 0, W, H);

  // 2. Light behind the character: a glow and soft rays.
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const halo = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, 360);
  halo.addColorStop(0, rgba(accent, 0.55));
  halo.addColorStop(0.5, rgba(accent, 0.18));
  halo.addColorStop(1, rgba(accent, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.2;
    ctx.save();
    ctx.translate(W / 2, H * 0.42);
    ctx.rotate(a);
    const ray = ctx.createLinearGradient(0, 0, 0, -460);
    ray.addColorStop(0, "rgba(255,230,170,0.22)");
    ray.addColorStop(1, "rgba(255,230,170,0)");
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(-34, -460);
    ctx.lineTo(34, -460);
    ctx.lineTo(8, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 3. Character(s) standing in the middle, rim-lit.
  const chars = p.characters.slice(0, 3);
  chars.forEach((img, i) => {
    const n = chars.length;
    const h = H * (n === 1 ? 1.0 : 0.88);
    const w = Math.min(n === 1 ? W * 0.98 : 560, (img.naturalWidth / img.naturalHeight) * h);
    const hh = (w / img.naturalWidth) * img.naturalHeight;
    const cx = W / 2 + (n === 1 ? 0 : (i - (n - 1) / 2) * 230);
    ctx.save();
    ctx.shadowColor = rgba("#ffe6a8", 0.75);
    ctx.shadowBlur = 26;
    ctx.drawImage(img, cx - w / 2, H - hh + 10, w, hh);
    ctx.restore();
  });

  // 4. Dark floor under the price.
  const floor = ctx.createLinearGradient(0, H - 260, 0, H);
  floor.addColorStop(0, "rgba(6,3,14,0)");
  floor.addColorStop(1, "rgba(6,3,14,0.92)");
  ctx.fillStyle = floor;
  ctx.fillRect(0, H - 260, W, 260);

  // 5. Left column: code tag, heroes and skins, stats, rank chips.
  const L = 56;
  const colW = 330;
  let y = 64;
  if (info.code.trim()) {
    ctx.save();
    ctx.font = `800 30px ${font}`;
    const tw = Math.min(colW, ctx.measureText(info.code.trim()).width + 40);
    ctx.beginPath();
    ctx.moveTo(L, y);
    ctx.lineTo(L + tw, y);
    ctx.lineTo(L + tw - 14, y + 22);
    ctx.lineTo(L + tw, y + 44);
    ctx.lineTo(L, y + 44);
    ctx.closePath();
    ctx.fillStyle = goldH(ctx, L, L + tw);
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#2a1500";
    ctx.textBaseline = "middle";
    let size = 30;
    while (size > 16 && ctx.measureText(info.code.trim()).width > tw - 40) ctx.font = `800 ${(size -= 2)}px ${font}`;
    ctx.fillText(info.code.trim(), L + 16, y + 23);
    ctx.restore();
    y += 70;
  }
  const skinTotal = info.skinCount.trim() ? fmtNum(info.skinCount) : String(p.skins.length);
  const big: [string, string][] = [];
  if (info.heroCount.trim()) big.push(["ฮีโร่", fmtNum(info.heroCount)]);
  big.push(["สกิน", skinTotal]);
  for (const [label, value] of big) {
    y += 104;
    fancyLine(
      ctx,
      font,
      [
        [`${label} `, { size: 54, fill: "#ffffff", glow: "rgba(0,0,0,0.9)" }],
        [value, { size: 112, weight: 900, fill: "gold", glow: rgba(accent, 0.85) }],
      ],
      L,
      y,
      "left",
      colW + 40
    );
  }
  const stats: string[] = [];
  if (info.winRate.trim()) stats.push(`อัตราชนะ ${info.winRate.replace(/%/g, "").trim()}%`);
  if (info.matches.trim()) stats.push(`เล่น ${fmtNum(info.matches)}`);
  if (stats.length) {
    y += 50;
    fancyText(ctx, font, stats.join("  ·  "), L, y, { size: 30, weight: 700, fill: "#ffe9b0", stroke: 4, maxW: colW + 40 });
  }
  const chips: string[] = [];
  if (info.rank.trim()) chips.push(`แรงค์ ${info.rank.trim()}`);
  if (info.vip.trim()) chips.push(info.vip.trim().toUpperCase().startsWith("VIP") ? info.vip.trim() : `VIP ${info.vip.trim()}`);
  if (info.extraItem.trim()) chips.push(info.extraItem.trim());
  if (chips.length) {
    y += 22;
    let cx = L;
    ctx.save();
    for (const c of chips) {
      ctx.font = `700 24px ${font}`;
      const cw = ctx.measureText(c).width + 30;
      if (cx + cw > L + colW + 40) break;
      roundRect(ctx, cx, y, cw, 42, 21);
      ctx.fillStyle = "rgba(10,6,20,0.78)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = GOLD.mid;
      ctx.stroke();
      ctx.fillStyle = GOLD.light;
      ctx.textBaseline = "middle";
      ctx.fillText(c, cx + 15, y + 22);
      cx += cw + 10;
    }
    ctx.restore();
    y += 42;
  }
  // 6. Right column: accessories in a glass panel.
  if (p.decorations.length) {
    const px = W - 56 - 300;
    glassPanel(ctx, px - 14, 60, 328, H - 300);
    drawDecorations(ctx, font, p.decorations, px, 76, 300, H - 332);
  }

  // 7. Price plate with wings, the details under it.
  const plateW = 560;
  const plateH = 128;
  const pcx = W / 2;
  const pcy = H - 132;
  if (info.price.trim()) {
    wing(ctx, pcx - plateW / 2 + 18, pcy, -1, 0.9);
    wing(ctx, pcx + plateW / 2 - 18, pcy, 1, 0.9);
    pricePlate(ctx, pcx, pcy, plateW, plateH, accent);
    const num = fmtNum(info.price);
    const parts: [string, TextOpts][] = info.priceOnly
      ? [[num, { size: 96, weight: 900, fill: "gold", glow: rgba(accent, 0.9) }]]
      : [
          ["ราคา ", { size: 46, fill: "#ffffff" }],
          [num, { size: 96, weight: 900, fill: "gold", glow: rgba(accent, 0.9) }],
          [" บาท", { size: 46, fill: "#ffffff" }],
        ];
    fancyLine(ctx, font, parts, pcx, pcy + 34, "center", plateW - 110);
    gem(ctx, pcx, pcy - plateH / 2, 10, accent);
  }
  if (info.installment.trim()) {
    fancyText(ctx, font, info.installment.trim(), pcx, pcy - plateH / 2 - 22, { size: 28, weight: 700, fill: "#ffffff", align: "center", stroke: 4, maxW: 600 });
  }
  if (info.detail.trim()) {
    fancyText(ctx, font, info.detail.trim(), pcx, H - 44, { size: 28, weight: 700, fill: GOLD.light, align: "center", stroke: 4, maxW: W - 200 });
  }

  // 8. Gold frame: double rim, corner ornaments, a crest at the top.
  ctx.save();
  ctx.lineWidth = 5;
  ctx.strokeStyle = goldH(ctx, 0, W);
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = rgba("#ffe07a", 0.7);
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.restore();
  cornerOrnament(ctx, 14, 14, 1, 1, accent);
  cornerOrnament(ctx, W - 14, 14, -1, 1, accent);
  cornerOrnament(ctx, 14, H - 14, 1, -1, accent);
  cornerOrnament(ctx, W - 14, H - 14, -1, -1, accent);
  // Crest
  ctx.save();
  ctx.translate(W / 2, 14);
  ctx.fillStyle = goldH(ctx, -90, 90);
  ctx.beginPath();
  ctx.moveTo(-90, 0);
  ctx.lineTo(90, 0);
  ctx.lineTo(54, 22);
  ctx.lineTo(0, 34);
  ctx.lineTo(-54, 22);
  ctx.closePath();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.restore();
  gem(ctx, W / 2, 26, 11, accent);
  // A few sparkles on the gold.
  sparkle(ctx, 152, 16, 7);
  sparkle(ctx, W - 300, H - 16, 6, 0.9);
  sparkle(ctx, W - 20, 210, 6, 0.8);
  sparkle(ctx, pcx + plateW / 2 - 30, pcy - plateH / 2 + 6, 8);
}

// The showcase band: the highlighted skins as big framed cards on dark velvet
// with a spotlight, between the header and the skin grid.
function drawShowcase(ctx: Ctx, p: TemplateParts, y0: number, W: number, h: number, accent: string) {
  const cards = p.featured.slice(0, 6);
  const bg = ctx.createLinearGradient(0, y0, 0, y0 + h);
  bg.addColorStop(0, "#0d0718");
  bg.addColorStop(0.5, "#1b0f2e");
  bg.addColorStop(1, "#0a0512");
  ctx.fillStyle = bg;
  ctx.fillRect(0, y0, W, h);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const spot = ctx.createRadialGradient(W / 2, y0 + h * 0.5, 0, W / 2, y0 + h * 0.5, W * 0.55);
  spot.addColorStop(0, rgba(accent, 0.35));
  spot.addColorStop(1, rgba(accent, 0));
  ctx.fillStyle = spot;
  ctx.fillRect(0, y0, W, h);
  ctx.restore();
  // Gold rails top and bottom.
  ctx.fillStyle = goldH(ctx, 0, W);
  ctx.fillRect(0, y0, W, 5);
  ctx.fillRect(0, y0 + h - 5, W, 5);
  // Label in the middle of the top rail.
  ctx.save();
  ctx.font = `800 26px ${p.font}`;
  const label = "★ สกินไฮไลท์ ★";
  const lw = ctx.measureText(label).width + 48;
  roundRect(ctx, W / 2 - lw / 2, y0 - 16, lw, 40, 20);
  ctx.fillStyle = goldH(ctx, W / 2 - lw / 2, W / 2 + lw / 2);
  ctx.fill();
  ctx.fillStyle = "#2a1500";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, W / 2, y0 + 5);
  ctx.restore();
  const gap = 18;
  const ch = Math.min(h - 70, ((W - 80 - (cards.length - 1) * gap) / cards.length) / 0.7);
  const cw = ch * 0.7;
  const total = cards.length * cw + (cards.length - 1) * gap;
  cards.forEach(({ skin, img }, i) => {
    drawFeaturedCard(ctx, img, skin, Math.round(W / 2 - total / 2 + i * (cw + gap)), Math.round(y0 + 38 + (h - 70 - ch) / 2), Math.round(cw), Math.round(ch), "gold");
  });
  // Floor reflection line.
  const floorY = y0 + h - 26;
  const line = ctx.createLinearGradient(0, 0, W, 0);
  line.addColorStop(0, "rgba(255,224,122,0)");
  line.addColorStop(0.5, "rgba(255,224,122,0.6)");
  line.addColorStop(1, "rgba(255,224,122,0)");
  ctx.fillStyle = line;
  ctx.fillRect(60, floorY, W - 120, 2);
}

export function drawTemplateHeader(ctx: Ctx, key: TemplateKey, parts: TemplateParts, W: number) {
  const t = BANNER_TEMPLATES[key];
  if (key === "royal") drawRoyal(ctx, parts, W, t.height);
  if (parts.featured.length) drawShowcase(ctx, parts, t.height, W, t.band, "#b46cff");
}

// Thin gold lines between the skins of a ready-made banner.
export function drawTemplateGrid(ctx: Ctx, count: number, cols: number, top: number, tileH: number, W: number) {
  if (!count) return;
  const rows = Math.ceil(count / cols);
  ctx.save();
  ctx.fillStyle = "rgba(240,180,60,0.85)";
  for (let r = 0; r < rows; r++) {
    const inRow = Math.min(cols, count - r * cols);
    const y = top + r * tileH;
    if (r > 0) ctx.fillRect(0, y - 1, W, 2);
    for (let c = 1; c <= inRow - (inRow === cols ? 1 : 0); c++) ctx.fillRect(Math.round((c * W) / cols) - 1, y, 2, tileH);
  }
  ctx.restore();
}
