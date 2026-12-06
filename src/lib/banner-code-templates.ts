// Ready-made banners drawn in code: clean, type-led layouts (the look of the
// best sale banners): no boxes around the details, huge numbers in one accent
// colour, the hero picture large on the right, accessories floating on the dark
// side. Everything comes from what the customer picked and typed.
import { drawCover, fmtNum, roundRect, type BannerDesign } from "@/lib/banner";
import type { TemplateParts } from "@/lib/banner-template";

// light: a picture of light lines (black background) laid over the hero picture with "screen".
// live: offered to customers (the others are drafts kept for later).
export const CODE_TEMPLATES = {
  thunder: { name: "OSCAR สายฟ้า", desc: "ม่วงทองสายฟ้า แบรนด์ OSCAR ตัวเลขทองเรือง แคปซูลราคาม่วง ตัวละครกลางสายฟ้า", width: 1080, height: 608, light: "", live: true },
  ember: { name: "แดงเพลิง", desc: "แดงดำทอง เส้นเฉียง ตัวเลขทองใหญ่ แผงอุปกรณ์ แถบราคาแดง", width: 1080, height: 608, light: "/templates/red-frame.webp", live: true },
  regal: { name: "ทองหรู", desc: "ดำทองเรียบหรู ตัวเลขทองใหญ่ ป้ายราคาทองหัวแหลม", width: 1080, height: 608, light: "/templates/gold-frame.webp", live: true },
  neon: { name: "นีออนม่วง", desc: "กรอบนีออนม่วงฟ้า ตัวเลขฟ้า-ทอง ช่องอุปกรณ์กระจก แถบราคาทอง", width: 1080, height: 608, light: "/templates/neon-frame.webp", live: true },
  showcase: { name: "โชว์สกิน", desc: "ภาพฮีโร่เต็มป้าย ตัวหนังสือขาวขอบดำตัวเลขเหลือง การ์ดสกินเด่นเรียงเต็มแถว", width: 1080, height: 900, light: "", live: false },
  lumen: { name: "แสงทอง", desc: "เส้นแสงทองเรืองบนภาพฮีโร่ การ์ดสกินห้อยใต้จุดแสง", width: 1080, height: 720, light: "/templates/gold-light.webp", live: false },
} as const;
export type CodeTemplateKey = keyof typeof CODE_TEMPLATES;

type Ctx = CanvasRenderingContext2D;
type Info = BannerDesign["info"];
type Fill = string | ((ctx: Ctx, top: number, bottom: number) => CanvasGradient);
type T = { size: number; weight?: number; fill?: Fill; italic?: boolean; spacing?: number; glow?: string; stroke?: string };

const gold: Fill = (ctx, top, bottom) => {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, "#fff3c0");
  g.addColorStop(0.35, "#ffd45a");
  g.addColorStop(0.7, "#e7a21c");
  g.addColorStop(1, "#b8740c");
  return g;
};

function font(ctx: Ctx, face: string, t: T) {
  ctx.font = `${t.weight ?? 700} ${t.size}px ${face}`;
}
function width(ctx: Ctx, face: string, text: string, t: T) {
  font(ctx, face, t);
  return ctx.measureText(text).width + (t.spacing ?? 0) * Math.max(0, [...text].length - 1);
}
// One run of text at (x, baseline y); returns its width.
function text(ctx: Ctx, face: string, s: string, x: number, y: number, t: T) {
  const w = width(ctx, face, s, t);
  ctx.save();
  font(ctx, face, t);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  if (t.italic) {
    ctx.translate(x, y);
    ctx.transform(1, 0, -0.18, 1, 0, 0);
    ctx.translate(-x, -y);
  }
  const fill = typeof t.fill === "function" ? t.fill(ctx, y - t.size * 0.8, y + t.size * 0.05) : (t.fill ?? "#ffffff");
  const paint = (dx: number) => {
    if (t.spacing) {
      let cx = x + dx;
      for (const ch of [...s]) {
        if (t.stroke) ctx.strokeText(ch, cx, y);
        ctx.fillText(ch, cx, y);
        cx += ctx.measureText(ch).width + t.spacing;
      }
    } else {
      if (t.stroke) ctx.strokeText(s, x + dx, y);
      ctx.fillText(s, x + dx, y);
    }
  };
  ctx.shadowColor = t.glow ?? "rgba(0,0,0,0.75)";
  ctx.shadowBlur = t.glow ? t.size * 0.18 : t.size * 0.18;
  ctx.shadowOffsetY = t.glow ? 0 : t.size * 0.04;
  if (t.stroke) {
    ctx.lineWidth = Math.max(2, t.size * 0.08);
    ctx.lineJoin = "round";
    ctx.strokeStyle = t.stroke;
  }
  ctx.fillStyle = fill;
  paint(0);
  ctx.restore();
  return w;
}
// Pieces on one line, shrunk together to fit maxW; returns the width used.
function line(ctx: Ctx, face: string, parts: [string, T][], x: number, y: number, maxW: number, align: "left" | "right" = "left") {
  let k = 1;
  const total = (f: number) => parts.reduce((a, [s, t]) => a + width(ctx, face, s, { ...t, size: t.size * f }), 0);
  while (k > 0.35 && total(k) > maxW) k -= 0.02;
  let cx = align === "left" ? x : x - total(k);
  for (const [s, t] of parts) cx += text(ctx, face, s, cx, y, { ...t, size: t.size * k });
  return total(k);
}

function grayscale(img: HTMLImageElement, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) return null;
  drawCover(g, img, 0, 0, w, h);
  try {
    const d = g.getImageData(0, 0, w, h);
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const v = 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2];
      p[i] = p[i + 1] = p[i + 2] = Math.min(255, v * 0.85);
    }
    g.putImageData(d, 0, 0);
  } catch {
    // a picture from another site without CORS: keep the colours
  }
  return c;
}

// The hero picture: the background picked (or a skin picture), then the characters standing on the right.
function heroArt(ctx: Ctx, p: TemplateParts, r: { x: number; y: number; w: number; h: number }, mono: boolean) {
  const bg = p.background ?? p.cards.find((c) => c.img)?.img ?? null;
  if (bg) {
    if (mono) {
      const g = grayscale(bg, Math.round(r.w), Math.round(r.h));
      if (g) ctx.drawImage(g, r.x, r.y);
      else drawCover(ctx, bg, r.x, r.y, r.w, r.h);
    } else drawCover(ctx, bg, r.x, r.y, r.w, r.h);
  }
  const chars = p.characters.slice(0, 3);
  chars.forEach((img, i) => {
    const n = chars.length;
    const h = r.h * (n === 1 ? 1.05 : 0.95);
    const w = Math.min(r.w * (n === 1 ? 0.95 : 0.6), (img.naturalWidth / img.naturalHeight) * h);
    const hh = (w / img.naturalWidth) * img.naturalHeight;
    const cx = r.x + r.w * (n === 1 ? 0.55 : 0.3 + (0.6 * i) / Math.max(1, n - 1));
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 30;
    ctx.drawImage(img, cx - w / 2, r.y + r.h - hh, w, hh);
    ctx.restore();
  });
}

const t0 = (s: string) => s.trim();
const skinTotal = (info: Info, n: number) => (t0(info.skinCount) ? fmtNum(info.skinCount) : String(n));

// Accessories on the dark side: kill banners in two columns, buttons and frames
// beside them; items (with counts) are drawn separately.
function decoBlock(ctx: Ctx, p: TemplateParts, x: number, y: number, w: number, h: number) {
  const kills = p.decorations.filter((e) => e.d.kind === "KILL");
  const small = p.decorations.filter((e) => e.d.kind !== "KILL" && e.d.kind !== "ITEM");
  if (!kills.length && !small.length) return;
  const gap = 10;
  let killW = 0;
  if (kills.length) {
    const cols = kills.length > 1 ? 2 : 1;
    const rows = Math.ceil(kills.length / cols);
    const area = small.length ? w * 0.68 : w;
    const cw = Math.min(210, (area - gap * (cols - 1)) / cols);
    const ch = Math.min((h - gap * (rows - 1)) / rows, cw * 0.32);
    kills.forEach(({ img }, i) => {
      const iw = Math.min(cw, (img.naturalWidth / img.naturalHeight) * ch);
      const ih = (iw / img.naturalWidth) * img.naturalHeight;
      ctx.drawImage(img, x + (i % cols) * (cw + gap), y + Math.floor(i / cols) * (ch + gap) + (ch - ih) / 2, iw, ih);
    });
    killW = cols * cw + (cols - 1) * gap + 14;
  }
  if (small.length) {
    const sx = x + killW;
    const sw = w - killW;
    const per = Math.max(1, Math.min(small.length, Math.floor((sw + gap) / (60 + gap))));
    const rows = Math.ceil(small.length / per);
    const size = Math.min(84, (sw - gap * (per - 1)) / per, (h - gap * (rows - 1)) / rows);
    small.forEach(({ img }, i) => {
      const k = Math.min(size / img.naturalWidth, size / img.naturalHeight);
      ctx.drawImage(img, sx + (i % per) * (size + gap) + (size - img.naturalWidth * k) / 2, y + Math.floor(i / per) * (size + gap), img.naturalWidth * k, img.naturalHeight * k);
    });
  }
}

// Items with "x999" beside each, in a row ending at x (right-aligned).
function itemRow(ctx: Ctx, face: string, p: TemplateParts, right: number, y: number, size: number, italic: boolean) {
  const items = p.decorations.filter((e) => e.d.kind === "ITEM").slice(0, 4);
  let x = right;
  for (const { d, img } of [...items].reverse()) {
    const label = `x${Math.max(1, Math.round(d.count ?? 1)).toLocaleString("en-US")}`;
    const lt: T = { size: size * 0.42, weight: 800, italic };
    const lw = width(ctx, face, label, lt);
    x -= lw;
    text(ctx, face, label, x, y + size * 0.66, lt);
    x -= size + 6;
    const k = Math.min(size / img.naturalWidth, size / img.naturalHeight);
    ctx.drawImage(img, x + (size - img.naturalWidth * k) / 2, y + (size - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    x -= 22;
  }
}

// Highlighted skins as small framed cards in a row ending at `right`.
function featuredRow(ctx: Ctx, p: TemplateParts, right: number, bottom: number, h: number, frame: string, max = 4) {
  const cards = p.cards.slice(0, max);
  const w = h * 0.7;
  cards.forEach(({ img }, i) => {
    const x = right - (cards.length - i) * (w + 10) + 10;
    const y = bottom - h;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 16;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fillStyle = "#111";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.clip();
    if (img) drawCover(ctx, img, x, y, w, h);
    ctx.restore();
    ctx.save();
    roundRect(ctx, x, y, w, h, 8);
    ctx.lineWidth = 3;
    ctx.strokeStyle = frame;
    ctx.stroke();
    ctx.restore();
  });
}

// Rank and VIP as a caption pair: the value big, the label small under it.
function badges(ctx: Ctx, face: string, info: Info, right: number, y: number, accent: Fill, italic: boolean) {
  const list: [string, string][] = [];
  if (t0(info.rank)) list.push([t0(info.rank), "แรงค์"]);
  if (t0(info.vip)) list.push([t0(info.vip).replace(/^vip\s*/i, "VIP "), "VIP"]);
  if (t0(info.nameCards)) list.push([fmtNum(info.nameCards), "บัตรเปลี่ยนชื่อ"]);
  let x = right;
  for (const [value, label] of list.reverse()) {
    const vt: T = { size: 44, weight: 800, fill: accent, italic };
    const lt: T = { size: 20, weight: 600, italic };
    const vw = Math.max(width(ctx, face, value, vt), width(ctx, face, label, lt));
    x -= vw;
    text(ctx, face, value, x + (vw - width(ctx, face, value, vt)) / 2, y - 4, vt);
    text(ctx, face, label, x + (vw - width(ctx, face, label, lt)) / 2, y + 24, lt);
    x -= 36;
  }
}

// --- NOIR -----------------------------------------------------------------------

function drawNoir(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const f = p.font;
  const info = p.design.info;
  const GOLD = "#f2c14e";
  ctx.fillStyle = "#0b0b0d";
  ctx.fillRect(0, 0, W, H);
  heroArt(ctx, p, { x: W * 0.36, y: 0, w: W * 0.64, h: H }, true);
  // Dark from the left so the type reads; a little dark at the bottom.
  const fade = ctx.createLinearGradient(W * 0.34, 0, W * 0.62, 0);
  fade.addColorStop(0, "rgba(11,11,13,1)");
  fade.addColorStop(1, "rgba(11,11,13,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(W * 0.34, 0, W * 0.3, H);
  ctx.fillStyle = "#0b0b0d";
  ctx.fillRect(0, 0, W * 0.345, H);
  const low = ctx.createLinearGradient(0, H * 0.6, 0, H);
  low.addColorStop(0, "rgba(11,11,13,0)");
  low.addColorStop(1, "rgba(11,11,13,0.85)");
  ctx.fillStyle = low;
  ctx.fillRect(0, H * 0.6, W, H * 0.4);
  // Gold corner brackets.
  ctx.fillStyle = GOLD;
  for (const [x, y, dx] of [[22, 22, 1], [W - 22, 22, -1]] as const) {
    ctx.fillRect(dx > 0 ? x : x - 46, y, 46, 3);
    ctx.fillRect(dx > 0 ? x : x - 3, y, 3, 46);
  }
  const L = 56;
  // Code with a rule after it.
  if (t0(info.code)) {
    const cw = line(ctx, f, [["◆ ", { size: 24, fill: GOLD }], [t0(info.code), { size: 32, weight: 700, fill: GOLD, spacing: 6 }]], L, 74, 420);
    ctx.fillStyle = "rgba(242,193,78,0.7)";
    ctx.fillRect(L + cw + 16, 63, Math.max(0, 470 - cw), 2);
  }
  // Heroes | skins: small labels, huge gold numbers, a thin divider.
  const big: T = { size: 150, weight: 800, fill: gold };
  const cols: [string, string][] = [];
  if (t0(info.heroCount)) cols.push(["ฮีโร่", fmtNum(info.heroCount)]);
  cols.push(["สกิน", skinTotal(info, p.skins.length)]);
  let k = 1;
  const need = () => cols.reduce((a, [, v]) => a + width(ctx, f, v, { ...big, size: big.size * k }), 0) + (cols.length - 1) * 70;
  while (k > 0.45 && need() > 560) k -= 0.03;
  let x = L;
  cols.forEach(([label, value], i) => {
    text(ctx, f, label, x, 132, { size: 28, weight: 500, fill: "#e8e8e8" });
    const vw = text(ctx, f, value, x - 4, 262, { ...big, size: big.size * k });
    x += vw + 70;
    if (i < cols.length - 1) {
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(x - 36, 120, 2, 145);
    }
  });
  // Win rate ◆ matches.
  const stats: [string, T][] = [];
  if (t0(info.winRate)) stats.push(["อัตราชนะ ", { size: 28, weight: 400, fill: "#d8d8d8" }], [`${info.winRate.replace(/%/g, "").trim()}%`, { size: 30, weight: 800 }]);
  if (t0(info.matches)) {
    if (stats.length) stats.push(["  ◆  ", { size: 20, fill: GOLD }]);
    stats.push(["จำนวนเล่น ", { size: 28, weight: 400, fill: "#d8d8d8" }], [fmtNum(info.matches), { size: 30, weight: 800 }]);
  }
  if (stats.length) line(ctx, f, stats, L, 318, 560);
  decoBlock(ctx, p, L - 4, 345, 520, 135);
  // Down payment ◆ detail, then the price.
  const sub: [string, T][] = [];
  if (t0(info.installment)) sub.push([t0(info.installment), { size: 28, weight: 700, fill: GOLD }]);
  if (t0(info.detail)) {
    if (sub.length) sub.push(["  ◆  ", { size: 18, fill: GOLD }]);
    sub.push([t0(info.detail), { size: 28, weight: 700, fill: GOLD }]);
  }
  if (sub.length) line(ctx, f, sub, L, 518, 560);
  if (t0(info.price)) {
    const parts: [string, T][] = info.priceOnly
      ? [[fmtNum(info.price), { size: 112, weight: 800, fill: gold }]]
      : [["ราคา ", { size: 48, weight: 700 }], [fmtNum(info.price), { size: 112, weight: 800, fill: gold }], [" บาท", { size: 48, weight: 700 }]];
    line(ctx, f, parts, L, 622, 620);
  }
  // Right side, over the picture: items, highlighted skins, rank / VIP.
  itemRow(ctx, f, p, W - 40, 410, 62, false);
  if (p.cards.length) featuredRow(ctx, p, W - 40, H - 74, 150, GOLD);
  badges(ctx, f, info, W - 44, H - 34, gold, false);
}

// --- ARENA ----------------------------------------------------------------------

function drawArena(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const f = p.font;
  const info = p.design.info;
  const Y = "#f7c600";
  ctx.fillStyle = "#0d0e11";
  ctx.fillRect(0, 0, W, H);
  // Faint diagonal lines.
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 2;
  for (let i = -H; i < W; i += 22) {
    ctx.beginPath();
    ctx.moveTo(i, H);
    ctx.lineTo(i + H, 0);
    ctx.stroke();
  }
  ctx.restore();
  // The picture in a slanted panel on the right, a yellow edge along it.
  const top = 640;
  const bottom = 530;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(top, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, H);
  ctx.lineTo(bottom, H);
  ctx.closePath();
  ctx.clip();
  heroArt(ctx, p, { x: bottom, y: 0, w: W - bottom, h: H }, false);
  ctx.restore();
  ctx.fillStyle = Y;
  ctx.beginPath();
  ctx.moveTo(top - 12, 0);
  ctx.lineTo(top, 0);
  ctx.lineTo(bottom, H);
  ctx.lineTo(bottom - 12, H);
  ctx.closePath();
  ctx.fill();
  // Stripes top right.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(W - 92 + i * 16, 36);
    ctx.lineTo(W - 84 + i * 16, 36);
    ctx.lineTo(W - 96 + i * 16, 76);
    ctx.lineTo(W - 104 + i * 16, 76);
    ctx.closePath();
    ctx.fill();
  }
  const L = 54;
  // Code in a yellow slanted tag with stripes.
  if (t0(info.code)) {
    const tw = Math.min(360, width(ctx, f, t0(info.code), { size: 30, weight: 800 }) + 48);
    ctx.fillStyle = Y;
    ctx.beginPath();
    ctx.moveTo(L + 10, 40);
    ctx.lineTo(L + tw + 10, 40);
    ctx.lineTo(L + tw, 92);
    ctx.lineTo(L, 92);
    ctx.closePath();
    ctx.fill();
    line(ctx, f, [[t0(info.code), { size: 30, weight: 800, fill: "#111", italic: true }]], L + 22, 77, tw - 30);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(L + tw + 22 + i * 14, 40);
      ctx.lineTo(L + tw + 28 + i * 14, 40);
      ctx.lineTo(L + tw + 18 + i * 14, 92);
      ctx.lineTo(L + tw + 12 + i * 14, 92);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Heroes / skins: yellow labels, huge white italic numbers, a yellow slash.
  const big: T = { size: 150, weight: 900, italic: true };
  const cols: [string, string][] = [];
  if (t0(info.heroCount)) cols.push(["ฮีโร่", fmtNum(info.heroCount)]);
  cols.push(["สกิน", skinTotal(info, p.skins.length)]);
  let k = 1;
  const need = () => cols.reduce((a, [, v]) => a + width(ctx, f, v, { ...big, size: big.size * k }), 0) + (cols.length - 1) * 56;
  while (k > 0.45 && need() > 520) k -= 0.03;
  let x = L;
  cols.forEach(([label, value], i) => {
    text(ctx, f, label, x + 18, 140, { size: 28, weight: 700, fill: Y, italic: true });
    const vw = text(ctx, f, value, x, 266, { ...big, size: big.size * k });
    x += vw + 56;
    if (i < cols.length - 1) {
      ctx.fillStyle = Y;
      ctx.beginPath();
      ctx.moveTo(x - 30, 150);
      ctx.lineTo(x - 18, 150);
      ctx.lineTo(x - 42, 275);
      ctx.lineTo(x - 54, 275);
      ctx.closePath();
      ctx.fill();
    }
  });
  // Stats in slanted outlined boxes.
  const boxes: [string, string][] = [];
  if (t0(info.winRate)) boxes.push(["อัตราชนะ", `${info.winRate.replace(/%/g, "").trim()}%`]);
  if (t0(info.matches)) boxes.push(["จำนวนเล่น", fmtNum(info.matches)]);
  let bx = L;
  for (const [label, value] of boxes) {
    const lw = width(ctx, f, `${label} `, { size: 24, weight: 500 }) + width(ctx, f, value, { size: 26, weight: 800 }) + 36;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx + 8, 290);
    ctx.lineTo(bx + lw + 8, 290);
    ctx.lineTo(bx + lw, 338);
    ctx.lineTo(bx, 338);
    ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    line(ctx, f, [[`${label} `, { size: 24, weight: 500, fill: "#cfcfcf", italic: true }], [value, { size: 26, weight: 800, italic: true }]], bx + 18, 323, lw);
    bx += lw + 14;
  }
  decoBlock(ctx, p, L - 4, 356, 470, 150);
  // Down payment / detail.
  const sub: [string, T][] = [];
  if (t0(info.installment)) sub.push([t0(info.installment), { size: 28, weight: 800, italic: true }]);
  if (t0(info.detail)) {
    if (sub.length) sub.push(["  /  ", { size: 26, weight: 800, fill: Y, italic: true }]);
    sub.push([t0(info.detail), { size: 28, weight: 800, italic: true }]);
  }
  if (sub.length) line(ctx, f, sub, L, 552, 470);
  // Price on a yellow slanted bar along the bottom.
  if (t0(info.price)) {
    ctx.fillStyle = Y;
    ctx.beginPath();
    ctx.moveTo(0, 572);
    ctx.lineTo(560, 572);
    ctx.lineTo(540, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    const parts: [string, T][] = info.priceOnly
      ? [[fmtNum(info.price), { size: 92, weight: 900, fill: "#111", italic: true }]]
      : [["ราคา ", { size: 40, weight: 800, fill: "#111", italic: true }], [fmtNum(info.price), { size: 92, weight: 900, fill: "#111", italic: true }], [" บาท", { size: 40, weight: 800, fill: "#111", italic: true }]];
    ctx.save();
    ctx.shadowColor = "transparent";
    line(ctx, f, parts.map(([s, t]) => [s, { ...t, glow: "rgba(0,0,0,0)" }] as [string, T]), L - 10, 630, 480);
    ctx.restore();
  }
  itemRow(ctx, f, p, W - 40, 400, 60, true);
  if (p.cards.length) featuredRow(ctx, p, W - 40, H - 74, 150, Y);
  badges(ctx, f, info, W - 44, H - 34, Y, true);
}

// --- แสงทอง (gold light lines) ------------------------------------------------------
//
// The light picture (1536x1024) has: a line across the top with a band under it,
// a line of five glints, and two curved brackets at the bottom (left and right).
// Positions below are in banner pixels (1080x720) matching those lines.

function drawLumen(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const f = p.font;
  const info = p.design.info;
  const GOLD = "#ffcf5a";
  // Hero picture, darkened so the light and the type stand out.
  ctx.fillStyle = "#07050a";
  ctx.fillRect(0, 0, W, H);
  const bg = p.background ?? p.cards.find((c) => c.img)?.img ?? null;
  if (bg) drawCover(ctx, bg, 0, 0, W, H);
  const chars = p.characters.slice(0, 2);
  chars.forEach((img, i) => {
    const h = H * 0.95;
    const w = Math.min(W * 0.45, (img.naturalWidth / img.naturalHeight) * h);
    const hh = (w / img.naturalWidth) * img.naturalHeight;
    const cx = chars.length === 1 ? W * 0.5 : i === 0 ? W * 0.2 : W * 0.8;
    ctx.drawImage(img, cx - w / 2, H - hh, w, hh);
  });
  const dim = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.1, W / 2, H * 0.5, W * 0.7);
  dim.addColorStop(0, "rgba(5,3,10,0.5)");
  dim.addColorStop(1, "rgba(5,3,10,0.86)");
  ctx.fillStyle = dim;
  ctx.fillRect(0, 0, W, H);
  // The light lines: black drops out, only the glow is added.
  if (p.art) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(p.art, 0, 0, W, H);
    ctx.restore();
  }
  const glow = "rgba(255,170,40,0.55)";
  const outline = "rgba(40,18,0,0.95)";
  // Code above the top line.
  if (t0(info.code)) {
    const t: T = { size: 24, weight: 700, fill: GOLD, spacing: 5, glow };
    text(ctx, f, t0(info.code), W / 2 - width(ctx, f, t0(info.code), t) / 2, 52, t);
  }
  // Heroes and skins in the band under the top line.
  const title: [string, T][] = [];
  const lab: T = { size: 46, weight: 700, fill: "#ffffff" };
  const num: T = { size: 92, weight: 800, fill: gold, glow, stroke: outline };
  if (t0(info.heroCount)) title.push(["ฮีโร่ ", lab], [fmtNum(info.heroCount), num], ["   ", lab]);
  title.push(["สกิน ", lab], [skinTotal(info, p.skins.length), num]);
  {
    let k = 1;
    const total = (q: number) => title.reduce((a, [s2, t]) => a + width(ctx, f, s2, { ...t, size: t.size * q }), 0);
    while (k > 0.4 && total(k) > 760) k -= 0.02;
    line(ctx, f, title, W / 2 - total(k) / 2, 176, 760);
  }
  // Highlighted skins hanging under the five glints (centred on them when fewer).
  const glints = [225, 376, 536, 696, 849];
  const cards = p.cards.slice(0, 5);
  const cw = 132;
  const ch = Math.round(cw / 0.7);
  const start = Math.floor((5 - cards.length) / 2);
  const odd = cards.length % 2 === 0 ? (glints[1] - glints[0]) / 2 : 0;
  cards.forEach(({ img }, i) => {
    const cx = glints[start + i] + odd;
    const x = cx - cw / 2;
    const y = 222;
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 22;
    roundRect(ctx, x, y, cw, ch, 10);
    ctx.fillStyle = "#120c06";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.clip();
    if (img) drawCover(ctx, img, x, y, cw, ch);
    const shine = ctx.createLinearGradient(x, y, x, y + ch * 0.4);
    shine.addColorStop(0, "rgba(255,230,160,0.25)");
    shine.addColorStop(1, "rgba(255,230,160,0)");
    ctx.fillStyle = shine;
    ctx.fillRect(x, y, cw, ch * 0.4);
    ctx.restore();
    ctx.save();
    roundRect(ctx, x, y, cw, ch, 10);
    ctx.lineWidth = 2.5;
    const edge = ctx.createLinearGradient(x, y, x, y + ch);
    edge.addColorStop(0, "#fff1c4");
    edge.addColorStop(0.5, "#f0b43c");
    edge.addColorStop(1, "#a8690f");
    ctx.strokeStyle = edge;
    ctx.stroke();
    ctx.restore();
  });
  // Accessories in one floating row between the cards and the brackets.
  {
    const list = [...p.decorations.filter((e) => e.d.kind !== "KILL"), ...p.decorations.filter((e) => e.d.kind === "KILL")];
    const h = 52;
    const lt: T = { size: 20, weight: 800 };
    const labelOf = (d: (typeof list)[number]["d"]) => (d.kind === "ITEM" ? `x${Math.max(1, Math.round(d.count ?? 1)).toLocaleString("en-US")}` : "");
    const widths = list.map(({ d, img }) => (img.naturalWidth / img.naturalHeight) * h + (d.kind === "ITEM" ? width(ctx, f, labelOf(d), lt) + 4 : 0));
    let k = 1;
    const total = widths.reduce((a, b) => a + b + 12, -12);
    if (total > W - 160) k = (W - 160) / total;
    let x = W / 2 - (total * k) / 2;
    const y = 440;
    list.forEach(({ d, img }, i) => {
      const iw = (img.naturalWidth / img.naturalHeight) * h * k;
      ctx.drawImage(img, x, y + (h - h * k) / 2, iw, h * k);
      if (d.kind === "ITEM") text(ctx, f, labelOf(d), x + iw + 3 * k, y + h * 0.5 + 8 * k, { ...lt, size: lt.size * k });
      x += widths[i] * k + 12 * k;
    });
  }
  // Price inside the left bracket; win rate, matches, rank and VIP in the right one.
  if (t0(info.price)) {
    const parts: [string, T][] = info.priceOnly
      ? [[fmtNum(info.price), { size: 84, weight: 800, fill: gold, glow, stroke: outline }]]
      : [["ราคา ", { size: 38, weight: 700 }], [fmtNum(info.price), { size: 84, weight: 800, fill: gold, glow, stroke: outline }], [" บาท", { size: 38, weight: 700 }]];
    const total = parts.reduce((a, [s2, t]) => a + width(ctx, f, s2, t), 0);
    line(ctx, f, parts, Math.max(92, 282 - total / 2), 562, 390);
  }
  const right: [string, T][][] = [];
  const st: [string, T][] = [];
  if (t0(info.winRate)) st.push(["อัตราชนะ ", { size: 26, weight: 500, fill: "#f3e6c8" }], [`${info.winRate.replace(/%/g, "").trim()}%`, { size: 34, weight: 800, fill: gold, glow, stroke: outline }]);
  if (t0(info.matches)) {
    if (st.length) st.push(["   ", { size: 26 }]);
    st.push(["เล่น ", { size: 26, weight: 500, fill: "#f3e6c8" }], [fmtNum(info.matches), { size: 34, weight: 800, fill: gold, glow, stroke: outline }]);
  }
  if (st.length) right.push(st);
  const rv: [string, T][] = [];
  if (t0(info.rank)) rv.push(["แรงค์ ", { size: 26, weight: 500, fill: "#f3e6c8" }], [t0(info.rank), { size: 34, weight: 800, fill: gold, glow, stroke: outline }]);
  if (t0(info.vip)) {
    if (rv.length) rv.push(["   ", { size: 26 }]);
    rv.push(["VIP ", { size: 26, weight: 500, fill: "#f3e6c8" }], [t0(info.vip).replace(/^vip\s*/i, ""), { size: 34, weight: 800, fill: gold, glow, stroke: outline }]);
  }
  if (rv.length) right.push(rv);
  right.forEach((parts, i) => {
    const total = parts.reduce((a, [s2, t]) => a + width(ctx, f, s2, t), 0);
    const y = right.length === 1 ? 578 : 552 + i * 50;
    line(ctx, f, parts, Math.max(600, 790 - total / 2), y, 400);
  });
  // Down payment ◆ details along the bottom.
  const sub: [string, T][] = [];
  if (t0(info.installment)) sub.push([t0(info.installment), { size: 26, weight: 700, fill: GOLD }]);
  if (t0(info.detail)) {
    if (sub.length) sub.push(["  ◆  ", { size: 18, fill: GOLD }]);
    sub.push([t0(info.detail), { size: 26, weight: 700, fill: "#ffffff" }]);
  }
  if (sub.length) {
    const total = sub.reduce((a, [s2, t]) => a + width(ctx, f, s2, t), 0);
    line(ctx, f, sub, Math.max(40, W / 2 - total / 2), 690, W - 80);
  }
}

// --- โชว์สกิน (hero picture + highlighted skins + bold outlined type) ------------------

// Crisp game-poster type: white letters with a thick black outline, numbers in
// yellow, slanted, no soft shadow. Pieces are [text, highlighted?].
function poster(ctx: Ctx, face: string, pieces: [string, boolean][], cx: number, y: number, size: number, maxW: number) {
  let s = size;
  const measure = () => {
    ctx.font = `800 ${s}px ${face}`;
    return pieces.reduce((a, [t]) => a + ctx.measureText(t).width, 0);
  };
  while (s > 14 && measure() > maxW) s -= 2;
  const total = measure();
  ctx.save();
  ctx.font = `800 ${s}px ${face}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.translate(cx, y);
  ctx.transform(1, 0, -0.2, 1, 0, 0);
  ctx.translate(-cx, -y);
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  let x = cx - total / 2;
  const xs = pieces.map(([t]) => {
    const at = x;
    x += ctx.measureText(t).width;
    return at;
  });
  // Outline first for every piece (so neighbours never cover each other's edge), then the fill.
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(4, s * 0.17);
  pieces.forEach(([t], i) => ctx.strokeText(t, xs[i], y));
  pieces.forEach(([t, hi], i) => {
    ctx.fillStyle = hi ? "#ffe81a" : "#ffffff";
    ctx.fillText(t, xs[i], y);
  });
  ctx.restore();
  return s;
}

function drawShowcase(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const f = p.font;
  const info = p.design.info;
  ctx.fillStyle = "#0b0a14";
  ctx.fillRect(0, 0, W, H);
  // Highlighted skins: one full-width row along the bottom, edge to edge.
  const cards = p.cards.slice(0, 8);
  const cardH = cards.length ? Math.min(330, H * 0.37) : 0;
  const top = H - cardH;
  // The hero picture fills the space above the cards (so less of it is cut off).
  const bg = p.background ?? null;
  if (bg) drawCover(ctx, bg, 0, 0, W, top + 40);
  chars(ctx, p, W, top + 40);
  if (cards.length) {
    const gap = 6;
    const cw = (W - gap * (cards.length + 1)) / cards.length;
    // A soft dark floor under the row.
    const floor = ctx.createLinearGradient(0, top - 60, 0, H);
    floor.addColorStop(0, "rgba(8,6,16,0)");
    floor.addColorStop(0.3, "rgba(8,6,16,0.75)");
    floor.addColorStop(1, "rgba(8,6,16,0.9)");
    ctx.fillStyle = floor;
    ctx.fillRect(0, top - 60, W, cardH + 60);
    cards.forEach(({ img }, i) => {
      const x = gap + i * (cw + gap);
      const y = top + 6;
      const h = cardH - 12;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, cw, h);
      ctx.clip();
      ctx.fillStyle = "#1a1530";
      ctx.fillRect(x, y, cw, h);
      if (img) {
        // Skin cards carry their name in a strip at the bottom: leave it out, show the art.
        const sh = img.naturalHeight * 0.84;
        const k = Math.max(cw / img.naturalWidth, h / sh);
        const sw = cw / k;
        const sy = Math.max(0, (sh - h / k) * 0.25);
        ctx.drawImage(img, (img.naturalWidth - sw) / 2, sy, sw, h / k, x, y, cw, h);
      }
      ctx.restore();
      // Thin light frame with a coloured inner edge.
      ctx.save();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.strokeRect(x + 1, y + 1, cw - 2, h - 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(150,120,255,0.8)";
      ctx.strokeRect(x + 4, y + 4, cw - 8, h - 8);
      ctx.restore();
    });
  }
  // The text block, centred above the cards.
  const lines: { pieces: [string, boolean][]; size: number }[] = [];
  if (t0(info.price)) {
    const pieces: [string, boolean][] = info.priceOnly ? [[fmtNum(info.price), true]] : [["ราคา ", false], [fmtNum(info.price), true], [" บาท", false]];
    if (t0(info.installment)) pieces.push([`  ${t0(info.installment)}`, false]);
    lines.push({ pieces, size: 66 });
  }
  const count: [string, boolean][] = [];
  if (t0(info.heroCount)) count.push(["ฮีโร่ ", false], [fmtNum(info.heroCount), true], ["  |  ", false]);
  count.push(["สกิน ", false], [skinTotal(info, p.skins.length), true]);
  lines.push({ pieces: count, size: 66 });
  const stats: [string, boolean][] = [];
  if (t0(info.winRate)) stats.push(["อัตราชนะ ", false], [`${info.winRate.replace(/%/g, "").trim()}%`, true]);
  if (t0(info.matches)) stats.push([stats.length ? "  เล่น " : "เล่น ", false], [fmtNum(info.matches), true]);
  if (stats.length) lines.push({ pieces: stats, size: 46 });
  if (t0(info.detail)) lines.push({ pieces: [[t0(info.detail), false]], size: 50 });
  const gapY = 14;
  const blockH = lines.reduce((a, l) => a + l.size + gapY, -gapY);
  let y = (cards.length ? top - 40 : H - 60) - blockH;
  for (const l of lines) {
    y += l.size;
    poster(ctx, f, l.pieces, W / 2, y, l.size, W - 120);
    y += gapY;
  }
  // The ID code big at the top left.
  if (t0(info.code)) poster(ctx, f, [[t0(info.code), false]], 60 + Math.min(420, width(ctx, f, t0(info.code), { size: 78, weight: 800 })) / 2, 120, 78, 460);
}

function chars(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const list = p.characters.slice(0, 2);
  list.forEach((img, i) => {
    const h = H * 0.9;
    const w = Math.min(W * 0.55, (img.naturalWidth / img.naturalHeight) * h);
    const hh = (w / img.naturalWidth) * img.naturalHeight;
    const cx = list.length === 1 ? W * 0.62 : i === 0 ? W * 0.3 : W * 0.72;
    ctx.drawImage(img, cx - w / 2, H * 0.72 - hh, w, hh);
  });
}

// --- นีออนม่วง (purple/cyan neon frame) -------------------------------------------
//
// Laid out on the 1344x756 design it was drawn from; X()/Y() scale to the banner.

const grad = (stops: string[]): Fill => (ctx, top, bottom) => {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
};
const CYAN = grad(["#f2feff", "#a9f0ff", "#4fd0f5", "#1f8fc4"]);
const GOLDY = grad(["#fff6c2", "#ffd84a", "#f0a91a", "#b86f08"]);

function slant(ctx: Ctx, x: number, y: number, w: number, h: number, k: number) {
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - k, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
}

function drawNeon(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const f = p.font;
  const info = p.design.info;
  const X = (v: number) => (v * W) / 1344;
  const Y = (v: number) => (v * H) / 756;
  // Frame and backdrop.
  if (p.art) ctx.drawImage(p.art, 0, 0, W, H);
  else {
    ctx.fillStyle = "#120c2a";
    ctx.fillRect(0, 0, W, H);
  }
  // The hero background inside the right of the frame, fading into the left panel.
  if (p.background) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    if (g) {
      drawCover(g, p.background, X(560), Y(30), X(760), Y(700));
      g.globalCompositeOperation = "destination-in";
      const m = g.createLinearGradient(X(560), 0, X(820), 0);
      m.addColorStop(0, "rgba(0,0,0,0)");
      m.addColorStop(1, "rgba(0,0,0,0.85)");
      g.fillStyle = m;
      g.fillRect(X(560), Y(30), X(760), Y(700));
      ctx.drawImage(c, 0, 0);
    }
  }
  // Characters standing on the right.
  const chars = p.characters.slice(0, 2);
  chars.forEach((img, i) => {
    const h = Y(720);
    const w = Math.min(X(620), (img.naturalWidth / img.naturalHeight) * h);
    const hh = (w / img.naturalWidth) * img.naturalHeight;
    const cx = chars.length === 1 ? X(990) : i === 0 ? X(860) : X(1130);
    placeCharacter(ctx, img, cx - w / 2, Y(770) - hh, w, hh, {
      light: "rgba(130,90,255,0.55)",
      wash: "rgba(120,80,255,0.2)",
      rim: "rgba(110,200,255,0.85)",
      clip: [[X(560), Y(26)], [X(1318), Y(26)], [X(1318), Y(732)], [X(560), Y(732)]],
    });
  });
  // Dark glass panel behind the left column.
  ctx.save();
  const panel = ctx.createLinearGradient(0, 0, X(620), 0);
  panel.addColorStop(0, "rgba(10,8,30,0.72)");
  panel.addColorStop(1, "rgba(10,8,30,0.35)");
  ctx.fillStyle = panel;
  ctx.fillRect(X(40), Y(95), X(580), Y(470));
  ctx.restore();

  // Code, small, at the top of the panel.
  if (t0(info.code)) text(ctx, f, t0(info.code), X(70), Y(92), { size: X(26), weight: 700, fill: "#bfe9ff", italic: true });
  // Heroes / skins: labels and big gradient numbers with a slash between.
  const big = X(140);
  const hasHero = Boolean(t0(info.heroCount));
  const cols: [string, string, Fill][] = [];
  if (hasHero) cols.push(["ฮีโร่", fmtNum(info.heroCount), CYAN]);
  cols.push(["สกิน", skinTotal(info, p.skins.length), GOLDY]);
  let k = 1;
  const need = () => cols.reduce((a, [, v]) => a + width(ctx, f, v, { size: big * k, weight: 800 }), 0) + (cols.length - 1) * X(70);
  while (k > 0.4 && need() > X(540)) k -= 0.03;
  let x = X(62);
  cols.forEach(([label, value, fill], i) => {
    text(ctx, f, label, x + X(6), Y(150), { size: X(40), weight: 700, fill: i === 0 && hasHero ? CYAN : GOLDY, italic: true, stroke: "rgba(6,4,20,0.9)" });
    const vw = text(ctx, f, value, x, Y(268), { size: big * k, weight: 800, fill, italic: true, stroke: "rgba(6,4,20,0.9)" });
    x += vw + X(70);
    if (i < cols.length - 1) {
      ctx.save();
      ctx.strokeStyle = "rgba(160,200,255,0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - X(28), Y(100));
      ctx.lineTo(x - X(52), Y(282));
      ctx.stroke();
      ctx.restore();
    }
  });
  // A thin line under the numbers, then win rate • matches.
  ctx.fillStyle = "rgba(140,190,255,0.35)";
  ctx.fillRect(X(40), Y(292), X(560), 1.5);
  const st: [string, T][] = [];
  const lab: T = { size: X(26), weight: 500, fill: "#e8eaff" };
  const val: T = { size: X(26), weight: 700, fill: "#5fd6ff" };
  if (t0(info.winRate)) st.push(["อัตราชนะ ", lab], [`${info.winRate.replace(/%/g, "").trim()}%`, val]);
  if (t0(info.matches)) {
    if (st.length) st.push(["   •   ", { ...val, size: X(20) }]);
    st.push(["จำนวนเล่น ", lab], [fmtNum(info.matches), val]);
  }
  if (st.length) line(ctx, f, st, X(66), Y(334), X(540));

  // Accessories in slanted glass tiles: kill banners in two columns, small ones in pairs.
  const kills = p.decorations.filter((e) => e.d.kind === "KILL").slice(0, 4);
  const small = p.decorations.filter((e) => e.d.kind !== "KILL");
  if (kills.length || small.length) {
    const rows = 2;
    const tileH = Y(74);
    const tiles: { x: number; y: number; w: number }[] = [];
    for (let r = 0; r < rows; r++)
      [[58, 224], [282, 224], [515, 200]].forEach(([tx, tw]) => tiles.push({ x: X(tx), y: Y(375 + r * 97), w: X(tw) }));
    const tileOf = (r: number, c: number) => tiles[r * 3 + c];
    const used = new Set<number>();
    const drawTile = (t: { x: number; y: number; w: number }) => {
      ctx.save();
      slant(ctx, t.x, t.y, t.w, tileH, X(14));
      ctx.fillStyle = "rgba(20,22,60,0.6)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(120,190,255,0.45)";
      ctx.stroke();
      ctx.restore();
    };
    const fit = (img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
      const s2 = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s2;
      const dh = img.naturalHeight * s2;
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    };
    kills.forEach(({ img }, i) => {
      const t = tileOf(i % 2, Math.floor(i / 2));
      used.add(tiles.indexOf(t));
      drawTile(t);
      fit(img, t.x + X(14), t.y + Y(6), t.w - X(28), tileH - Y(12));
    });
    // Small ones: two per tile, filling the third column first, then any free tiles.
    const free = [2, 5, 1, 4, 0, 3].map((i) => tiles[i]).filter((t) => !used.has(tiles.indexOf(t)));
    for (let i = 0; i < small.length && Math.floor(i / 2) < free.length; i += 2) {
      const t = free[Math.floor(i / 2)];
      drawTile(t);
      const pair = small.slice(i, i + 2);
      const cw = (t.w - X(30)) / 2;
      pair.forEach(({ d, img }, j) => {
        const cx = t.x + X(14) + j * (cw + X(4));
        fit(img, cx, t.y + Y(6), cw, tileH - Y(12));
        if (d.kind === "ITEM") {
          const label = `x${Math.max(1, Math.round(d.count ?? 1)).toLocaleString("en-US")}`;
          text(ctx, f, label, cx + cw - width(ctx, f, label, { size: X(16), weight: 800 }), t.y + tileH - Y(8), { size: X(16), weight: 800, stroke: "rgba(0,0,0,0.9)" });
        }
      });
    }
  }

  // Gold price ribbon along the bottom left.
  if (t0(info.price)) {
    ctx.save();
    slant(ctx, -X(10), Y(600), X(615), Y(105), X(26));
    const g = ctx.createLinearGradient(0, Y(600), 0, Y(705));
    g.addColorStop(0, "#fff1a8");
    g.addColorStop(0.35, "#f6c84a");
    g.addColorStop(0.7, "#e0a52a");
    g.addColorStop(1, "#b97c12");
    ctx.fillStyle = g;
    ctx.shadowColor = "rgba(255,190,60,0.6)";
    ctx.shadowBlur = 24;
    ctx.fill();
    ctx.restore();
    // Glossy highlight on the top half.
    ctx.save();
    slant(ctx, -X(10), Y(600), X(615), Y(48), X(12));
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fill();
    ctx.restore();
    const brown = "#5a3203";
    const parts: [string, T][] = info.priceOnly
      ? [[fmtNum(info.price), { size: X(96), weight: 800, fill: brown, glow: "rgba(0,0,0,0)" }]]
      : [
          ["ราคา ", { size: X(52), weight: 700, fill: brown, glow: "rgba(0,0,0,0)" }],
          [fmtNum(info.price), { size: X(96), weight: 800, fill: brown, glow: "rgba(0,0,0,0)" }],
          [" บาท", { size: X(52), weight: 700, fill: brown, glow: "rgba(0,0,0,0)" }],
        ];
    line(ctx, f, parts, X(58), Y(688), X(520));
  }
  // Details under the ribbon.
  const sub = [t0(info.installment), t0(info.detail)].filter(Boolean).join("  •  ");
  if (sub) line(ctx, f, [[sub, { size: X(24), weight: 600, fill: "#e8eaff" }]], X(58), Y(738), X(560));

  // Rank emblems (accessories of the "อื่นๆ" / "เม็ด" kinds) along the bottom right.
  const emblems = p.decorations.filter((e) => e.d.kind === "OTHER" || e.d.kind === "BEAD").slice(0, 5);
  emblems.forEach(({ img }, i) => {
    const size = Y(108);
    const s2 = Math.min(size / img.naturalWidth, size / img.naturalHeight);
    const cx = X(680) + i * X(125);
    ctx.drawImage(img, cx - (img.naturalWidth * s2) / 2, Y(712) - img.naturalHeight * s2, img.naturalWidth * s2, img.naturalHeight * s2);
  });
}

// --- Characters that sit in the scene --------------------------------------------
//
// A cut-out pasted on top looks stuck on. To sit in the picture it gets: a light
// behind it in the template's colour, a colour wash from the same light, a rim of
// light around its edge, and its bottom fading into the frame (and it can be
// clipped to the frame's window).
type Look = { light: string; wash: string; rim: string; clip?: [number, number][] };

function placeCharacter(ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, look: Look) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const g = c.getContext("2d");
  if (!g) return;
  g.drawImage(img, 0, 0, c.width, c.height);
  // Colour wash from the scene's light, stronger towards the top.
  g.globalCompositeOperation = "source-atop";
  const wash = g.createLinearGradient(0, 0, 0, c.height);
  wash.addColorStop(0, look.wash);
  wash.addColorStop(1, "rgba(0,0,0,0.28)");
  g.fillStyle = wash;
  g.fillRect(0, 0, c.width, c.height);
  // Bottom fades away into the frame.
  g.globalCompositeOperation = "destination-out";
  const fade = g.createLinearGradient(0, c.height * 0.8, 0, c.height);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, "rgba(0,0,0,1)");
  g.fillStyle = fade;
  g.fillRect(0, c.height * 0.8, c.width, c.height * 0.2);
  ctx.save();
  if (look.clip) {
    ctx.beginPath();
    look.clip.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.clip();
  }
  // Light behind the figure.
  const cx = x + w / 2;
  const cy = y + h * 0.4;
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.6);
  halo.addColorStop(0, look.light);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = halo;
  ctx.fillRect(cx - Math.max(w, h), cy - Math.max(w, h), Math.max(w, h) * 2, Math.max(w, h) * 2);
  ctx.globalCompositeOperation = "source-over";
  // Rim light, then the figure.
  ctx.shadowColor = look.rim;
  ctx.shadowBlur = Math.max(10, w * 0.05);
  ctx.drawImage(c, x, y, w, h);
  ctx.shadowBlur = 0;
  ctx.restore();
}

// --- Shared by แดงเพลิง / ทองหรู ---------------------------------------------------

// The hero background clipped to a shape (or faded in from the left), then the characters.
function heroInto(ctx: Ctx, p: TemplateParts, W: number, H: number, opts: { clip?: [number, number][]; fadeFrom?: number; area: { x: number; w: number }; look: Look }) {
  if (p.background) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    if (g) {
      drawCover(g, p.background, opts.area.x, 0, opts.area.w, H);
      g.globalCompositeOperation = "destination-in";
      if (opts.clip) {
        g.beginPath();
        opts.clip.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fillStyle = "#000";
        g.fill();
      } else {
        const from = opts.fadeFrom ?? opts.area.x;
        const m = g.createLinearGradient(from, 0, from + W * 0.2, 0);
        m.addColorStop(0, "rgba(0,0,0,0)");
        m.addColorStop(1, "rgba(0,0,0,0.9)");
        g.fillStyle = m;
        g.fillRect(0, 0, W, H);
      }
      ctx.drawImage(c, 0, 0);
    }
  }
  const chars = p.characters.slice(0, 2);
  chars.forEach((img, i) => {
    const h = H * 0.98;
    const w = Math.min(opts.area.w * 0.95, (img.naturalWidth / img.naturalHeight) * h);
    const hh = (w / img.naturalWidth) * img.naturalHeight;
    const cx = opts.area.x + opts.area.w * (chars.length === 1 ? 0.55 : i === 0 ? 0.35 : 0.75);
    placeCharacter(ctx, img, cx - w / 2, H - hh + H * 0.04, w, hh, opts.look);
  });
}

function fitImg(ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * k;
  const dh = img.naturalHeight * k;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  return { x: x + (w - dw) / 2, y: y + (h - dh) / 2, w: dw, h: dh };
}

// Accessories along rows: kill banners first (wide), then the small ones; item counts as "x999".
// Accessories along rows: kill banners first (wide), then the small ones; item
// counts as "x999". Everything the customer picked is shown: when it does not
// fit, all pieces shrink together (and a third row is used) until it does.
function rowsOfDecos(ctx: Ctx, f: string, list: TemplateParts["decorations"], plates: { x: number; y: number; w: number; h: number }[], countColour: string) {
  const ordered = [...list.filter((e) => e.d.kind === "KILL"), ...list.filter((e) => e.d.kind !== "KILL")];
  if (!ordered.length || !plates.length) return;
  const gapOf = (h: number) => h * 0.16;
  const widthOf = (kill: boolean, img: HTMLImageElement, h: number) => (img.naturalWidth / img.naturalHeight) * (kill ? h * 0.86 : h);
  // Lay the pieces into lines of height h (n lines per plate); true if all fit.
  const lay = (n: number, h: number, draw: boolean) => {
    const lines = plates.flatMap((pl) => Array.from({ length: n }, (_, i) => ({ x: pl.x, w: pl.w, y: pl.y + (pl.h / n) * i + (pl.h / n - h) / 2 })));
    let li = 0;
    let x = lines[0].x;
    for (const { d, img } of ordered) {
      const kill = d.kind === "KILL";
      const w = widthOf(kill, img, h);
      if (x + w > lines[li].x + lines[li].w && x > lines[li].x) {
        li++;
        if (!lines[li]) return false;
        x = lines[li].x;
      }
      if (w > lines[li].w) return false;
      if (draw) {
        const ih = kill ? h * 0.86 : h;
        const box = fitImg(ctx, img, x, lines[li].y + (h - ih) / 2, w, ih);
        if (d.kind === "ITEM") {
          const label = `x${Math.max(1, Math.round(d.count ?? 1)).toLocaleString("en-US")}`;
          const t: T = { size: Math.max(11, h * 0.26), weight: 800, fill: countColour, stroke: "rgba(0,0,0,0.9)" };
          text(ctx, f, label, box.x + box.w - width(ctx, f, label, t) + 2, box.y + box.h, t);
        }
      }
      x += w + gapOf(h);
    }
    return true;
  };
  // The largest pieces that show everything: try 1, 2 or 3 lines per plate.
  let best = { n: 1, h: 0 };
  for (const n of [1, 2, 3]) {
    let h = (plates[0].h / n) * 0.84;
    while (h > 8 && !lay(n, h, false)) h *= 0.95;
    if (h > best.h) best = { n, h };
  }
  if (best.h > 8) lay(best.n, best.h, true);
}

function emblemRow(p: TemplateParts) {
  return p.decorations.filter((e) => e.d.kind === "OTHER" || e.d.kind === "BEAD");
}

// --- แดงเพลิง ------------------------------------------------------------------------

function drawEmber(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const f = p.font;
  const info = p.design.info;
  const X = (v: number) => (v * W) / 1344;
  const Y = (v: number) => (v * H) / 756;
  if (p.art) ctx.drawImage(p.art, 0, 0, W, H);
  heroInto(ctx, p, W, H, {
    clip: [[X(885), 0], [W, 0], [W, Y(230)], [X(1160), H], [X(612), H]],
    area: { x: X(640), w: X(704) },
    look: {
      light: "rgba(255,90,40,0.55)",
      wash: "rgba(255,60,30,0.22)",
      rim: "rgba(255,120,60,0.85)",
      clip: [[X(885), 0], [W, 0], [W, Y(230)], [X(1160), H], [X(612), H]],
    },
  });
  const OUT = "rgba(30,4,0,0.95)";
  if (t0(info.code)) text(ctx, f, t0(info.code), X(62), Y(72), { size: X(30), weight: 800, fill: GOLDY, italic: true, stroke: OUT });
  // 123 huge, "ฮีโร่" beside it; 999 under-right with "สกิน".
  const hero = t0(info.heroCount) ? fmtNum(info.heroCount) : "";
  const skins = skinTotal(info, p.skins.length);
  let x = X(58);
  if (hero) {
    const hw = text(ctx, f, hero, x, Y(240), { size: X(190), weight: 800, fill: GOLDY, italic: true, stroke: OUT });
    text(ctx, f, "ฮีโร่", x + hw + X(14), Y(150), { size: X(62), weight: 700, fill: GOLDY, italic: true, stroke: OUT });
    x += hw + X(8);
  }
  const sw = text(ctx, f, skins, hero ? x : X(58), Y(hero ? 272 : 240), { size: X(hero ? 150 : 190), weight: 800, fill: GOLDY, italic: true, stroke: OUT });
  text(ctx, f, "สกิน", (hero ? x : X(58)) + sw + X(12), Y(hero ? 270 : 240), { size: X(56), weight: 700, fill: GOLDY, italic: true, stroke: OUT });
  // Stats on a dark slanted plate.
  const st: [string, T][] = [];
  const lab: T = { size: X(26), weight: 600, fill: "#ffffff" };
  const val: T = { size: X(26), weight: 700, fill: "#f6c443" };
  if (t0(info.winRate)) st.push(["อัตราชนะ ", lab], [`${info.winRate.replace(/%/g, "").trim()}%`, val]);
  if (t0(info.matches)) {
    if (st.length) st.push(["   ◆   ", { ...val, size: X(18) }]);
    st.push(["จำนวนเล่น ", lab], [fmtNum(info.matches), val]);
  }
  if (st.length) {
    ctx.save();
    slant(ctx, X(45), Y(300), X(510), Y(50), X(18));
    ctx.fillStyle = "rgba(10,6,6,0.82)";
    ctx.fill();
    ctx.strokeStyle = "rgba(246,196,67,0.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    line(ctx, f, st, X(82), Y(335), X(450));
  }
  // Accessory plates with gold arrow ends.
  const deco = p.decorations.filter((e) => e.d.kind !== "OTHER" && e.d.kind !== "BEAD");
  if (deco.length) {
    const plates = [Y(375), Y(485)];
    const need = deco.length > 3 ? 2 : 1;
    plates.slice(0, need).forEach((y) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(X(60), y);
      ctx.lineTo(X(700), y);
      ctx.lineTo(X(722), y + Y(47));
      ctx.lineTo(X(700), y + Y(94));
      ctx.lineTo(X(60), y + Y(94));
      ctx.lineTo(X(38), y + Y(47));
      ctx.closePath();
      ctx.fillStyle = "rgba(12,8,8,0.85)";
      ctx.fill();
      ctx.strokeStyle = "#d9a33a";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    });
    rowsOfDecos(ctx, f, deco, plates.slice(0, need).map((y) => ({ x: X(78), y, w: X(620), h: Y(94) })), "#ffffff");
  }
  // Price on a red plate with a gold edge.
  if (t0(info.price)) {
    ctx.save();
    slant(ctx, X(62), Y(615), X(465), Y(95), X(20));
    const g = ctx.createLinearGradient(0, Y(615), 0, Y(710));
    g.addColorStop(0, "#e0262b");
    g.addColorStop(1, "#8e0b10");
    ctx.fillStyle = g;
    ctx.shadowColor = "rgba(255,60,40,0.6)";
    ctx.shadowBlur = 20;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#e7b44a";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    const parts: [string, T][] = info.priceOnly
      ? [[fmtNum(info.price), { size: X(90), weight: 800, stroke: OUT }]]
      : [
          ["ราคา ", { size: X(44), weight: 700, stroke: OUT }],
          [fmtNum(info.price), { size: X(90), weight: 800, stroke: OUT }],
          [" บาท", { size: X(44), weight: 700, stroke: OUT }],
        ];
    line(ctx, f, parts, X(95), Y(695), X(410));
  }
  const sub = [t0(info.installment), t0(info.detail)].filter(Boolean).join("  ◆  ");
  if (sub) line(ctx, f, [[sub, { size: X(24), weight: 600, fill: "#ffe4a8", stroke: OUT }]], X(70), Y(742), X(560));
  // Rank emblems bottom right.
  emblemRow(p).slice(0, 4).forEach(({ img }, i) => fitImg(ctx, img, X(750) + i * X(130), Y(600), X(115), Y(110)));
}

// --- ทองหรู -------------------------------------------------------------------------

function drawRegal(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const f = p.font;
  const info = p.design.info;
  const X = (v: number) => (v * W) / 1344;
  const Y = (v: number) => (v * H) / 756;
  if (p.art) ctx.drawImage(p.art, 0, 0, W, H);
  ctx.save();
  ctx.beginPath();
  ctx.rect(X(30), Y(30), X(1284), Y(696));
  ctx.clip();
  heroInto(ctx, p, W, H, {
    fadeFrom: X(640),
    area: { x: X(640), w: X(674) },
    look: { light: "rgba(255,190,70,0.5)", wash: "rgba(255,190,80,0.2)", rim: "rgba(255,210,110,0.8)" },
  });
  ctx.restore();
  const OUT = "rgba(20,12,0,0.95)";
  if (t0(info.code)) text(ctx, f, t0(info.code), X(70), Y(84), { size: X(28), weight: 700, fill: GOLDY, stroke: OUT });
  // Numbers with the labels under them, right-aligned, a gold divider between.
  const cols: [string, string][] = [];
  if (t0(info.heroCount)) cols.push([fmtNum(info.heroCount), "ฮีโร่"]);
  cols.push([skinTotal(info, p.skins.length), "สกิน"]);
  let k = 1;
  const big = X(170);
  const need = () => cols.reduce((a, [v]) => a + width(ctx, f, v, { size: big * k, weight: 800 }), 0) + (cols.length - 1) * X(60);
  while (k > 0.45 && need() > X(600)) k -= 0.03;
  let x = X(66);
  cols.forEach(([v, label], i) => {
    const vw = text(ctx, f, v, x, Y(222), { size: big * k, weight: 800, fill: GOLDY, stroke: OUT });
    const lt: T = { size: X(48), weight: 700, fill: GOLDY, stroke: OUT };
    text(ctx, f, label, x + vw - width(ctx, f, label, lt), Y(278), lt);
    x += vw + X(60);
    if (i < cols.length - 1) {
      const g = ctx.createLinearGradient(0, Y(100), 0, Y(280));
      g.addColorStop(0, "rgba(240,190,80,0)");
      g.addColorStop(0.5, "rgba(240,190,80,0.9)");
      g.addColorStop(1, "rgba(240,190,80,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - X(30), Y(100), 2, Y(180));
    }
  });
  const st: [string, T][] = [];
  const lab: T = { size: X(26), weight: 600, fill: "#ffffff" };
  const val: T = { size: X(26), weight: 700, fill: "#f0c252" };
  if (t0(info.winRate)) st.push(["อัตราชนะ ", lab], [`${info.winRate.replace(/%/g, "").trim()}%`, val]);
  if (t0(info.matches)) {
    if (st.length) st.push(["  •  ", lab]);
    st.push(["จำนวนเล่น ", lab], [fmtNum(info.matches), val]);
  }
  if (st.length) {
    line(ctx, f, st, X(70), Y(322), X(560));
    const g = ctx.createLinearGradient(X(66), 0, X(640), 0);
    g.addColorStop(0, "rgba(240,190,80,0.7)");
    g.addColorStop(1, "rgba(240,190,80,0)");
    ctx.fillStyle = g;
    ctx.fillRect(X(66), Y(342), X(570), 1.5);
  }
  const deco = p.decorations.filter((e) => e.d.kind !== "OTHER" && e.d.kind !== "BEAD");
  if (deco.length) rowsOfDecos(ctx, f, deco, [{ x: X(66), y: Y(365), w: X(630), h: Y(78) }, { x: X(66), y: Y(452), w: X(630), h: Y(78) }], "#ffffff");
  // Price in a dark capsule with a double gold edge and pointed ends.
  if (t0(info.price)) {
    const x0 = X(66);
    const x1 = X(525);
    const y0 = Y(588);
    const y1 = Y(702);
    const m = (y0 + y1) / 2;
    const cap = (inset: number) => {
      ctx.beginPath();
      ctx.moveTo(x0 + inset, m);
      ctx.lineTo(x0 + X(40) + inset, y0 + inset);
      ctx.lineTo(x1 - X(40) - inset, y0 + inset);
      ctx.lineTo(x1 - inset, m);
      ctx.lineTo(x1 - X(40) - inset, y1 - inset);
      ctx.lineTo(x0 + X(40) + inset, y1 - inset);
      ctx.closePath();
    };
    ctx.save();
    cap(0);
    ctx.fillStyle = "rgba(10,8,4,0.92)";
    ctx.shadowColor = "rgba(255,200,80,0.45)";
    ctx.shadowBlur = 22;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    const eg = ctx.createLinearGradient(x0, 0, x1, 0);
    eg.addColorStop(0, "#a8701a");
    eg.addColorStop(0.5, "#ffe08a");
    eg.addColorStop(1, "#a8701a");
    ctx.strokeStyle = eg;
    ctx.stroke();
    cap(9);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "rgba(240,190,80,0.6)";
    ctx.stroke();
    ctx.restore();
    const parts: [string, T][] = info.priceOnly
      ? [[fmtNum(info.price), { size: X(84), weight: 800, fill: GOLDY, stroke: OUT }]]
      : [
          ["ราคา ", { size: X(42), weight: 700, stroke: OUT }],
          [fmtNum(info.price), { size: X(84), weight: 800, fill: GOLDY, stroke: OUT }],
          [" บาท", { size: X(42), weight: 700, stroke: OUT }],
        ];
    const tw = parts.reduce((a, [s2, t]) => a + width(ctx, f, s2, t), 0);
    line(ctx, f, parts, Math.max(x0 + X(50), (x0 + x1) / 2 - tw / 2), Y(676), x1 - x0 - X(100));
  }
  const sub = [t0(info.installment), t0(info.detail)].filter(Boolean).join("  •  ");
  if (sub) line(ctx, f, [[sub, { size: X(24), weight: 600, fill: "#f3e3bd", stroke: OUT }]], X(70), Y(736), X(560));
  emblemRow(p).slice(0, 4).forEach(({ img }, i) => fitImg(ctx, img, X(760) + i * X(125), Y(600), X(110), Y(105)));
}

// --- OSCAR สายฟ้า (our own: violet + gold, lightning) -----------------------------

function rand(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

// A jagged lightning bolt from (x0,y0) to (x1,y1), glowing.
function bolt(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, width: number, colour: string, r: () => number) {
  const pts: [number, number][] = [[x0, y0]];
  const n = 9;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const off = (r() - 0.5) * len * 0.12;
    pts.push([x0 + dx * t + (-dy / len) * off, y0 + dy * t + (dx / len) * off]);
  }
  pts.push([x1, y1]);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.lineJoin = "miter";
  ctx.lineCap = "round";
  for (const [w, c, blur] of [
    [width * 4, colour, width * 6],
    [width, "#ffffff", width * 2],
  ] as [number, string, number][]) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.shadowColor = colour;
    ctx.shadowBlur = blur;
    ctx.globalAlpha = w > width ? 0.45 : 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawThunder(ctx: Ctx, p: TemplateParts, W: number, H: number) {
  const f = p.font;
  const info = p.design.info;
  const VIOLET = "#8b5cff";
  const OUT = "rgba(18,6,40,0.95)";
  const GOLD_T = grad(["#fff6c8", "#ffdd55", "#f5b21c", "#c07a06"]);
  const seed = rand(1234);
  // 1. Picture: the hero background (or deep violet), darkened towards the left.
  const bgc = ctx.createLinearGradient(0, 0, W, H);
  bgc.addColorStop(0, "#160a33");
  bgc.addColorStop(1, "#05030c");
  ctx.fillStyle = bgc;
  ctx.fillRect(0, 0, W, H);
  if (p.background) drawCover(ctx, p.background, W * 0.3, 0, W * 0.7, H);
  const shade = ctx.createLinearGradient(0, 0, W, 0);
  shade.addColorStop(0, "rgba(10,4,26,1)");
  shade.addColorStop(0.38, "rgba(10,4,26,0.92)");
  shade.addColorStop(0.62, "rgba(10,4,26,0.35)");
  shade.addColorStop(1, "rgba(10,4,26,0.15)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
  // 2. A violet beam across the picture and a soft glow where the character stands.
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const glow = ctx.createRadialGradient(W * 0.74, H * 0.45, 0, W * 0.74, H * 0.45, W * 0.42);
  glow.addColorStop(0, "rgba(139,92,255,0.55)");
  glow.addColorStop(1, "rgba(139,92,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.beginPath();
  ctx.moveTo(W * 0.52, 0);
  ctx.lineTo(W * 0.6, 0);
  ctx.lineTo(W * 0.44, H);
  ctx.lineTo(W * 0.36, H);
  ctx.closePath();
  const beam = ctx.createLinearGradient(W * 0.36, 0, W * 0.6, 0);
  beam.addColorStop(0, "rgba(139,92,255,0)");
  beam.addColorStop(0.5, "rgba(170,130,255,0.35)");
  beam.addColorStop(1, "rgba(139,92,255,0)");
  ctx.fillStyle = beam;
  ctx.fill();
  ctx.restore();
  // 3. Lightning behind the character.
  bolt(ctx, W * 0.66, 0, W * 0.58, H * 0.62, 2.2, VIOLET, seed);
  bolt(ctx, W * 0.98, H * 0.05, W * 0.84, H * 0.7, 1.6, "#5ec8ff", seed);
  // 4. The character in the light.
  const chars = p.characters.slice(0, 2);
  chars.forEach((img, i) => {
    const h = H * 1.02;
    const w = Math.min(W * 0.46, (img.naturalWidth / img.naturalHeight) * h);
    const hh = (w / img.naturalWidth) * img.naturalHeight;
    const cx = chars.length === 1 ? W * 0.75 : i === 0 ? W * 0.64 : W * 0.86;
    placeCharacter(ctx, img, cx - w / 2, H - hh + H * 0.05, w, hh, {
      light: "rgba(139,92,255,0.5)",
      wash: "rgba(139,92,255,0.16)",
      rim: "rgba(190,160,255,0.9)",
    });
  });
  // 5. Gold corner brackets and a thin violet frame.
  ctx.save();
  ctx.strokeStyle = "rgba(139,92,255,0.55)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.fillStyle = "#f5c242";
  for (const [x, y, sx, sy] of [[14, 14, 1, 1], [W - 14, 14, -1, 1], [14, H - 14, 1, -1], [W - 14, H - 14, -1, -1]]) {
    ctx.fillRect(sx > 0 ? x : x - 54, y - (sy > 0 ? 0 : 4), 54, 4);
    ctx.fillRect(x - (sx > 0 ? 0 : 4), sy > 0 ? y : y - 54, 4, 54);
  }
  ctx.restore();

  const L = W * 0.05;
  // Code: a violet chip with a lightning mark.
  let top = H * 0.115;
  if (t0(info.code)) {
    const ct: T = { size: W * 0.024, weight: 700, fill: "#ffffff" };
    const cw = width(ctx, f, t0(info.code), ct) + W * 0.05;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(L, top - W * 0.026, cw, W * 0.036, W * 0.018);
    const cg = ctx.createLinearGradient(L, 0, L + cw, 0);
    cg.addColorStop(0, "#6d3ff0");
    cg.addColorStop(1, "#b05cff");
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.restore();
    text(ctx, f, "⚡", L + W * 0.01, top, { size: W * 0.02, weight: 700, fill: "#ffe066", glow: "rgba(0,0,0,0)" });
    text(ctx, f, t0(info.code), L + W * 0.033, top, ct);
    top += H * 0.06;
  }
  // Heroes | skins: small labels, big gold numbers glowing violet.
  const cols: [string, string][] = [];
  if (t0(info.heroCount)) cols.push(["ฮีโร่", fmtNum(info.heroCount)]);
  cols.push(["สกิน", skinTotal(info, p.skins.length)]);
  const big = W * 0.12;
  let k = 1;
  const need = () => cols.reduce((a, [, v]) => a + width(ctx, f, v, { size: big * k, weight: 800 }), 0) + (cols.length - 1) * W * 0.05;
  while (k > 0.45 && need() > W * 0.45) k -= 0.03;
  let x = L;
  const numY = top + H * 0.18;
  cols.forEach(([label, v], i) => {
    text(ctx, f, label, x + 4, top + H * 0.035, { size: W * 0.024, weight: 600, fill: "#cbb8ff" });
    const vw = text(ctx, f, v, x, numY, { size: big * k, weight: 800, fill: GOLD_T, stroke: OUT, glow: "rgba(139,92,255,0.7)" });
    x += vw + W * 0.05;
    if (i < cols.length - 1) bolt(ctx, x - W * 0.018, top + H * 0.02, x - W * 0.032, numY + 4, 1.2, VIOLET, seed);
  });
  // Stats as two outlined pills.
  let sy = numY + H * 0.05;
  const pills: [string, string][] = [];
  if (t0(info.winRate)) pills.push(["อัตราชนะ", `${info.winRate.replace(/%/g, "").trim()}%`]);
  if (t0(info.matches)) pills.push(["จำนวนเล่น", fmtNum(info.matches)]);
  let px = L;
  const ph = H * 0.06;
  for (const [label, v] of pills) {
    const lt: T = { size: W * 0.018, weight: 500, fill: "#d9ccff" };
    const vt: T = { size: W * 0.021, weight: 700, fill: "#ffd54a" };
    const pw = width(ctx, f, `${label} `, lt) + width(ctx, f, v, vt) + W * 0.03;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, sy, pw, ph, ph / 2);
    ctx.fillStyle = "rgba(40,20,90,0.55)";
    ctx.fill();
    ctx.strokeStyle = "rgba(160,120,255,0.65)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    line(ctx, f, [[`${label} `, lt], [v, vt]], px + W * 0.015, sy + ph * 0.68, pw);
    px += pw + W * 0.012;
  }
  if (pills.length) sy += ph + H * 0.03;
  // Accessories: two rows on the dark side; item counts in gold.
  const deco = p.decorations.filter((e) => e.d.kind !== "OTHER" && e.d.kind !== "BEAD");
  if (deco.length) {
    const rh = H * 0.105;
    rowsOfDecos(ctx, f, deco, [{ x: L, y: sy, w: W * 0.46, h: rh }, { x: L, y: sy + rh + H * 0.015, w: W * 0.46, h: rh }], "#ffd54a");
  }
  // Price: a violet capsule with a gold rim and a lightning tip.
  if (t0(info.price)) {
    const y0 = H * 0.79;
    const ch = H * 0.15;
    const parts: [string, T][] = info.priceOnly
      ? [[fmtNum(info.price), { size: W * 0.068, weight: 800, fill: GOLD_T, stroke: OUT }]]
      : [
          ["ราคา ", { size: W * 0.032, weight: 700, stroke: OUT }],
          [fmtNum(info.price), { size: W * 0.068, weight: 800, fill: GOLD_T, stroke: OUT }],
          [" บาท", { size: W * 0.032, weight: 700, stroke: OUT }],
        ];
    const tw = parts.reduce((a, [s2, t]) => a + width(ctx, f, s2, t), 0);
    const cw = Math.min(W * 0.5, tw + W * 0.09);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(L - W * 0.01, y0, cw, ch, ch / 2);
    const g = ctx.createLinearGradient(L, y0, L + cw, y0 + ch);
    g.addColorStop(0, "#5b2fe0");
    g.addColorStop(1, "#b05cff");
    ctx.fillStyle = g;
    ctx.shadowColor = "rgba(139,92,255,0.8)";
    ctx.shadowBlur = 26;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    const rim = ctx.createLinearGradient(L, 0, L + cw, 0);
    rim.addColorStop(0, "#c07a06");
    rim.addColorStop(0.5, "#fff1a8");
    rim.addColorStop(1, "#c07a06");
    ctx.strokeStyle = rim;
    ctx.stroke();
    ctx.restore();
    line(ctx, f, parts, L + W * 0.03, y0 + ch * 0.72, cw - W * 0.05);
  }
  const sub = [t0(info.installment), t0(info.detail)].filter(Boolean).join("  ⚡  ");
  if (sub) line(ctx, f, [[sub, { size: W * 0.019, weight: 600, fill: "#e6dcff", stroke: OUT }]], L, H * 0.765, W * 0.5);
  // Rank emblems along the bottom right, on a soft violet floor.
  const emblems = emblemRow(p).slice(0, 4);
  if (emblems.length) {
    const floor = ctx.createLinearGradient(0, H * 0.78, 0, H);
    floor.addColorStop(0, "rgba(10,4,26,0)");
    floor.addColorStop(1, "rgba(10,4,26,0.85)");
    ctx.fillStyle = floor;
    ctx.fillRect(W * 0.55, H * 0.78, W * 0.45, H * 0.22);
    emblems.forEach(({ img }, i) => fitImg(ctx, img, W * 0.6 + i * W * 0.095, H * 0.8, W * 0.085, H * 0.15));
  }
}

export function drawCodeTemplate(ctx: Ctx, key: CodeTemplateKey, p: TemplateParts, W: number, H: number) {
  if (key === "thunder") {
    drawThunder(ctx, p, W, H);
    return;
  }
  if (key === "ember") drawEmber(ctx, p, W, H);
  else if (key === "regal") drawRegal(ctx, p, W, H);
  else if (key === "neon") drawNeon(ctx, p, W, H);
  else if (key === "lumen") drawLumen(ctx, p, W, H);
  else drawShowcase(ctx, p, W, H);
}

// (earlier experiments, kept for reference but not offered)
void drawNoir;
void drawArena;
