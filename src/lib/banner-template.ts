// Ready-made banners ("ป้ายสำเร็จรูป"): a picture drawn by a designer (or an
// AI) with empty plates, and "slots" saying what goes on each plate. The
// customer only fills in their details; nothing is dragged. The skin grid,
// footer and watermark below are drawn by renderBanner as usual.
import { drawCover, fmtNum, roundRect, type BannerDesign, type BannerSkin } from "@/lib/banner";
import type { DecorationPick } from "@/lib/decorations";
import { CODE_TEMPLATES, drawCodeTemplate, type CodeTemplateKey } from "@/lib/banner-code-templates";

// The built-in, code-drawn ready-made banners (offered before the uploaded ones).
export const BUILT_IN_TEMPLATES: ReadyTemplate[] = (Object.keys(CODE_TEMPLATES) as CodeTemplateKey[]).map((key) => ({
  id: `code-${key}`,
  name: CODE_TEMPLATES[key].name,
  imageUrl: CODE_TEMPLATES[key].light,
  width: CODE_TEMPLATES[key].width,
  height: CODE_TEMPLATES[key].height,
  slots: [],
  priceCents: 0,
  code: key,
}));

// What a slot shows.
export const SLOT_KINDS = { text: "ข้อความ", card: "การ์ดสกิน", icons: "ไอเทม/อุปกรณ์เสริม", character: "ตัวละคร" } as const;
export type SlotKind = keyof typeof SLOT_KINDS;
// Only what the customer fills in (step 3), plus "fixed" for words the admin types (e.g. the shop name).
export const TEXT_FIELDS = {
  title: "ฮีโร่ + สกิน",
  heroes: "จำนวนฮีโร่",
  skins: "จำนวนสกิน",
  price: "ราคา",
  stats: "อัตราชนะ + จำนวนเล่น",
  winRate: "อัตราชนะ",
  matches: "จำนวนเล่น",
  code: "รหัสไอดี",
  rank: "แรงค์",
  vip: "VIP",
  nameCards: "บัตรเปลี่ยนชื่อ",
  coupons: "คูปอง",
  extraItem: "ไอเทมอื่นๆ",
  installment: "ผ่อน",
  detail: "รายละเอียดเพิ่มเติม",
  contact: "ติดต่อ",
  note: "หมายเหตุ",
  fixed: "ข้อความที่แอดมินพิมพ์",
} as const;
export type TextField = keyof typeof TEXT_FIELDS;
export const TEXT_STYLES = { gold: "ทองเงา", white: "ขาว", neon: "นีออนม่วงฟ้า", fire: "แดงเพลิง", silver: "เงิน" } as const;
export type TextStyle = keyof typeof TEXT_STYLES;
export type SlotAlign = "left" | "center" | "right";

// x, y, w, h are fractions (0-1) of the picture, so the same slots work at any size.
export type TemplateSlot = {
  id: string;
  kind: SlotKind;
  x: number;
  y: number;
  w: number;
  h: number;
  field?: TextField;
  style?: TextStyle;
  italic?: boolean;
  align?: SlotAlign;
  // For "fixed": the words shown (other fields show only what the customer filled in).
  text?: string;
};
// overlay: the picture is only the frame and the plates on a see-through background
// (made from a green-screen picture): the customer's hero picture shows behind it,
// and a plate is shown only when the customer has something to put on it.
export type ReadyTemplate = {
  id: string;
  name: string;
  imageUrl: string;
  width: number;
  height: number;
  slots: TemplateSlot[];
  priceCents: number;
  overlay?: boolean;
  // A layout drawn in code (no picture): see src/lib/banner-code-templates.ts.
  code?: CodeTemplateKey;
};

const clamp01 = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

// Slots from the database (or the admin's editor), cleaned up.
export function parseSlots(raw: unknown): TemplateSlot[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 40).flatMap((s, i): TemplateSlot[] => {
    if (!s || typeof s !== "object") return [];
    const o = s as Record<string, unknown>;
    const kind = typeof o.kind === "string" && o.kind in SLOT_KINDS ? (o.kind as SlotKind) : null;
    if (!kind) return [];
    const slot: TemplateSlot = {
      id: typeof o.id === "string" && o.id ? o.id.slice(0, 40) : `s${i}`,
      kind,
      x: clamp01(o.x),
      y: clamp01(o.y),
      w: Math.max(0.01, clamp01(o.w)),
      h: Math.max(0.01, clamp01(o.h)),
    };
    if (kind === "text") {
      slot.field = typeof o.field === "string" && o.field in TEXT_FIELDS ? (o.field as TextField) : "fixed";
      slot.style = typeof o.style === "string" && o.style in TEXT_STYLES ? (o.style as TextStyle) : "gold";
      slot.italic = o.italic === true;
      slot.align = o.align === "left" || o.align === "right" ? o.align : "center";
      if (typeof o.text === "string" && o.text.trim()) slot.text = o.text.trim().slice(0, 60);
    }
    return [slot];
  });
}

export function templateHeaderHeight(t: Pick<ReadyTemplate, "width" | "height">, W: number) {
  return Math.round((W * t.height) / Math.max(1, t.width));
}

export type TemplateParts = {
  design: BannerDesign;
  skins: BannerSkin[];
  font: string;
  art: HTMLImageElement | null;
  // The hero background the customer picked (shows through the template's see-through window).
  background: HTMLImageElement | null;
  characters: HTMLImageElement[];
  decorations: { d: DecorationPick; img: HTMLImageElement }[];
  // Skins for the card slots: the highlighted ones the customer picked.
  cards: { skin: BannerSkin; img: HTMLImageElement | null }[];
};

// --- Drawing helpers -------------------------------------------------------------

type Ctx = CanvasRenderingContext2D;
const GOLD = { hi: "#fff8d6", light: "#ffe07a", mid: "#f0b43c", deep: "#a8690f", dark: "#5a3405" };

// --- Slots --------------------------------------------------------------------

type Piece = [string, "label" | "value"];

function piecesFor(slot: TemplateSlot, info: BannerDesign["info"], skinCount: number): Piece[] {
  const t = (v: string) => v.trim();
  let out: Piece[] = [];
  switch (slot.field) {
    case "title": {
      if (t(info.heroCount)) out.push(["ฮีโร่ ", "label"], [fmtNum(info.heroCount), "value"], ["  ", "label"]);
      out.push(["สกิน ", "label"], [t(info.skinCount) ? fmtNum(info.skinCount) : String(skinCount), "value"]);
      break;
    }
    case "heroes":
      if (t(info.heroCount)) out = [["ฮีโร่ ", "label"], [fmtNum(info.heroCount), "value"]];
      break;
    case "skins":
      out = [["สกิน ", "label"], [t(info.skinCount) ? fmtNum(info.skinCount) : String(skinCount), "value"]];
      break;
    case "price":
      if (t(info.price)) out = info.priceOnly ? [[fmtNum(info.price), "value"]] : [["ราคา ", "label"], [fmtNum(info.price), "value"], [" บาท", "label"]];
      break;
    case "stats":
      if (t(info.winRate)) out.push(["อัตราชนะ ", "label"], [`${info.winRate.replace(/%/g, "").trim()}%`, "value"]);
      if (t(info.matches)) out.push([out.length ? "  เล่น " : "เล่น ", "label"], [fmtNum(info.matches), "value"]);
      break;
    case "winRate":
      if (t(info.winRate)) out = [["อัตราชนะ ", "label"], [`${info.winRate.replace(/%/g, "").trim()}%`, "value"]];
      break;
    case "matches":
      if (t(info.matches)) out = [["จำนวนเล่น ", "label"], [fmtNum(info.matches), "value"]];
      break;
    case "nameCards":
      if (t(info.nameCards)) out = [["บัตรเปลี่ยนชื่อ ", "label"], [fmtNum(info.nameCards), "value"], [" ใบ", "label"]];
      break;
    case "coupons":
      if (t(info.coupons)) out = [["คูปอง ", "label"], [fmtNum(info.coupons), "value"], [" ใบ", "label"]];
      break;
    case "extraItem":
      if (t(info.extraItem)) out = [[t(info.extraItem), "value"]];
      break;
    case "note":
      if (t(info.note)) out = [[t(info.note), "label"]];
      break;
    case "code":
      if (t(info.code)) out = [[t(info.code), "value"]];
      break;
    case "rank":
      if (t(info.rank)) out = [["แรงค์ ", "label"], [t(info.rank), "value"]];
      break;
    case "vip":
      if (t(info.vip)) out = [["VIP ", "label"], [t(info.vip).replace(/^vip\s*/i, ""), "value"]];
      break;
    case "detail":
      if (t(info.detail)) out = [[t(info.detail), "label"]];
      break;
    case "installment":
      if (t(info.installment)) out = [[t(info.installment), "label"]];
      break;
    case "contact":
      if (t(info.contact)) out = [[t(info.contact), "label"]];
      break;
    default:
      break;
  }
  if (slot.field === "fixed" && slot.text) out = [[slot.text, "value"]];
  return out;
}

const STYLE_GLOW: Record<TextStyle, string> = {
  gold: "rgba(255,170,40,0.75)",
  white: "rgba(160,120,255,0.7)",
  neon: "rgba(170,90,255,0.95)",
  fire: "rgba(255,60,30,0.9)",
  silver: "rgba(190,220,255,0.7)",
};

function styleFill(ctx: Ctx, style: TextStyle, top: number, bottom: number) {
  if (style === "white") return "#ffffff";
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  const stops: Record<Exclude<TextStyle, "white">, string[]> = {
    gold: [GOLD.hi, GOLD.light, GOLD.mid, GOLD.deep, "#ffd98a"],
    neon: ["#f4e9ff", "#c59bff", "#8a5cff", "#4fd2ff", "#e3f7ff"],
    fire: ["#fff2c0", "#ffb347", "#ff5a1f", "#c4101a", "#ff9a5a"],
    silver: ["#ffffff", "#e6ecf5", "#a9b4c6", "#6d7890", "#dfe6f2"],
  };
  const list = stops[style];
  list.forEach((c, i) => g.addColorStop([0, 0.3, 0.55, 0.75, 1][i], c));
  return g;
}

// One text slot: the pieces fitted into the slot (labels white and smaller,
// values in the slot's style), big, outlined, glowing and optionally slanted.
function drawTextSlot(ctx: Ctx, font: string, slot: TemplateSlot, pieces: Piece[], r: { x: number; y: number; w: number; h: number }) {
  const style = slot.style ?? "gold";
  const valueOnly = pieces.every(([, k]) => k === "value");
  const labelK = 0.68;
  let size = r.h * (valueOnly ? 0.78 : 0.9);
  const widthAt = (s: number) =>
    pieces.reduce((sum, [text, kind]) => {
      ctx.font = `900 ${Math.round(kind === "label" ? s * labelK : s)}px ${font}`;
      return sum + ctx.measureText(text).width;
    }, 0);
  const maxW = r.w * 0.92;
  while (size > 10 && widthAt(size) > maxW) size -= 1;
  const total = widthAt(size);
  const align = slot.align ?? "center";
  let x = align === "left" ? r.x + r.w * 0.05 : align === "right" ? r.x + r.w * 0.95 - total : r.x + (r.w - total) / 2;
  const base = r.y + r.h / 2 + size * 0.36;
  ctx.save();
  if (slot.italic) {
    // Slant around the slot's middle so it stays in place.
    const cx = r.x + r.w / 2;
    ctx.translate(cx, base);
    ctx.transform(1, 0, -0.2, 1, 0, 0);
    ctx.translate(-cx, -base);
  }
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  for (const [text, kind] of pieces) {
    const s = Math.round(kind === "label" ? size * labelK : size);
    ctx.font = `900 ${s}px ${font}`;
    const w = ctx.measureText(text).width;
    const isValue = kind === "value";
    // Glow, outline, fill, then a bright edge on metal.
    ctx.shadowColor = isValue ? STYLE_GLOW[style] : "rgba(0,0,0,0.85)";
    ctx.shadowBlur = s * (isValue ? 0.5 : 0.3);
    ctx.lineWidth = Math.max(3, s * 0.12);
    ctx.strokeStyle = "rgba(14,6,0,0.95)";
    ctx.strokeText(text, x, base);
    ctx.shadowBlur = 0;
    ctx.fillStyle = isValue ? styleFill(ctx, style, base - s * 0.85, base + s * 0.1) : "#ffffff";
    ctx.fillText(text, x, base);
    if (isValue && style !== "white") {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(text, x, base - Math.max(1, s * 0.025));
      ctx.restore();
    }
    x += w;
  }
  ctx.restore();
}

// The dark glass inside a card frame, found from the middle of the slot outwards
// (dark, solid pixels, stopping at the bright border), made see-through on the
// template copy. Returns the box it covered, or null if it found no glass.
function cutGlass(c2: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, W: number, H: number) {
  const pad = Math.round(Math.min(r.w, r.h) * 0.12);
  const x0 = Math.max(0, Math.floor(r.x - pad));
  const y0 = Math.max(0, Math.floor(r.y - pad));
  const x1 = Math.min(W, Math.ceil(r.x + r.w + pad));
  const y1 = Math.min(H, Math.ceil(r.y + r.h + pad));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w < 4 || h < 4) return null;
  let data: ImageData;
  try {
    data = c2.getImageData(x0, y0, w, h);
  } catch {
    return null;
  }
  const p = data.data;
  // The glass from the middle outwards, stopping at the bright border. Glass often
  // gets lighter towards its edges, so try a generous limit first and a stricter
  // one if that leaks out of the frame.
  const seen = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  const start = Math.floor(h / 2) * w + Math.floor(w / 2);
  let found = false;
  for (const limit of [215, 185, 150, 125]) {
    const glass = (i: number) => p[i * 4 + 3] > 150 && Math.max(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) < limit;
    seen.fill(0);
    head = 0;
    tail = 0;
    if (!glass(start)) continue;
    queue[tail++] = start;
    seen[start] = 1;
    let leak = false;
    while (head < tail) {
      const i = queue[head++];
      const x = i % w;
      const y = (i - x) / w;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) leak = true;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < w * h && !seen[j] && glass(j)) {
          seen[j] = 1;
          queue[tail++] = j;
        }
      }
    }
    if (!leak && tail >= r.w * r.h * 0.4) {
      found = true;
      break;
    }
  }
  if (!found) return null;
  let bx0 = w, by0 = h, bx1 = 0, by1 = 0;
  for (let i = 0; i < w * h; i++) {
    if (!seen[i]) continue;
    const x = i % w;
    const y = (i - x) / w;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // Shine streaks on the glass are lighter than the glass: anything the outside
  // can't reach without crossing the glass is inside the frame too.
  const outside = new Uint8Array(w * h);
  head = 0;
  tail = 0;
  for (let x = 0; x < w; x++)
    for (const y of [0, h - 1]) {
      const i = y * w + x;
      if (!seen[i] && !outside[i]) {
        outside[i] = 1;
        queue[tail++] = i;
      }
    }
  for (let y = 0; y < h; y++)
    for (const x of [0, w - 1]) {
      const i = y * w + x;
      if (!seen[i] && !outside[i]) {
        outside[i] = 1;
        queue[tail++] = i;
      }
    }
  while (head < tail) {
    const i = queue[head++];
    const x = i % w;
    for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
      if (j >= 0 && j < w * h && !seen[j] && !outside[j]) {
        outside[j] = 1;
        queue[tail++] = j;
      }
    }
  }
  // Glass, or a bright bit inside it that is not part of the frame's own border.
  const bright = (i: number) => Math.max(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) > 200;
  for (let i = 0; i < w * h; i++) {
    if (seen[i] || (!outside[i] && !bright(i))) {
      seen[i] = 1;
      p[i * 4 + 3] = 0;
    }
  }
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!seen[i] && (seen[i - 1] || seen[i + 1] || seen[i - w] || seen[i + w]) && Math.max(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) < 160) p[i * 4 + 3] = 0;
    }
  c2.putImageData(data, x0, y0);
  return { x: x0 + bx0 - 1, y: y0 + by0 - 1, w: bx1 - bx0 + 3, h: by1 - by0 + 3 };
}

function drawCardSlot(
  ctx: Ctx,
  font: string,
  card: TemplateParts["cards"][number] | undefined,
  r: { x: number; y: number; w: number; h: number },
  showName: boolean,
  radius?: number
) {
  if (!card) return;
  const rad = radius ?? Math.max(4, r.w * 0.05);
  ctx.save();
  if (rad > 0) {
    roundRect(ctx, r.x, r.y, r.w, r.h, rad);
    ctx.clip();
  }
  if (card.img) drawCover(ctx, card.img, r.x, r.y, r.w, r.h);
  else {
    ctx.fillStyle = "#1b1030";
    ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  const shine = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  shine.addColorStop(0, "rgba(255,255,255,0.18)");
  shine.addColorStop(0.35, "rgba(255,255,255,0)");
  ctx.fillStyle = shine;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  if (showName) {
    const shade = ctx.createLinearGradient(0, r.y + r.h * 0.7, 0, r.y + r.h);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(0,0,0,0.88)");
    ctx.fillStyle = shade;
    ctx.fillRect(r.x, r.y + r.h * 0.7, r.w, r.h * 0.3);
    let size = Math.max(10, Math.round(r.w * 0.11));
    ctx.font = `700 ${size}px ${font}`;
    while (size > 9 && ctx.measureText(card.skin.name).width > r.w * 0.92) ctx.font = `700 ${(size -= 1)}px ${font}`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(card.skin.name, r.x + r.w / 2, r.y + r.h - r.h * 0.04);
  }
  ctx.restore();
}

// Accessories in one row (or two when they don't fit), centred in the slot.
// The template's own border colour around a slot: the average of the bright,
// colourful pixels just outside it (red on a red design, gold on a gold one).
function accentNear(c2: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, W: number, H: number) {
  const pad = Math.max(6, r.h * 0.4);
  const x0 = Math.max(0, Math.floor(r.x - pad));
  const y0 = Math.max(0, Math.floor(r.y - pad));
  const w = Math.min(W, Math.ceil(r.x + r.w + pad)) - x0;
  const h = Math.min(H, Math.ceil(r.y + r.h + pad)) - y0;
  if (w < 2 || h < 2) return null;
  let p: Uint8ClampedArray;
  try {
    p = c2.getImageData(x0, y0, w, h).data;
  } catch {
    return null;
  }
  let R = 0, G = 0, B = 0, n = 0;
  for (let i = 0; i < p.length; i += 4) {
    const mx = Math.max(p[i], p[i + 1], p[i + 2]);
    const mn = Math.min(p[i], p[i + 1], p[i + 2]);
    if (p[i + 3] > 200 && mx > 150 && mx - mn > 70) {
      R += p[i];
      G += p[i + 1];
      B += p[i + 2];
      n++;
    }
  }
  if (n < 20) return null;
  return `rgb(${Math.round(R / n)},${Math.round(G / n)},${Math.round(B / n)})`;
}

function drawIconsSlot(ctx: Ctx, font: string, list: TemplateParts["decorations"], r: { x: number; y: number; w: number; h: number }, accent = GOLD.light) {
  if (!list.length) return;
  const ordered = [...list.filter((e) => e.d.kind !== "KILL"), ...list.filter((e) => e.d.kind === "KILL")];
  // Icons may stand a little taller than a thin strip, so they stay readable.
  // Icons fill the strip but stay inside its border.
  // Tiles a bit taller than a thin strip (as on sale banners), centred on it.
  const tall = r.h * (r.h < 70 ? 1.45 : 0.9);
  const gap = r.h * 0.22;
  const layout = (rows: number) => {
    const h = (tall - (rows - 1) * gap) / rows;
    const per = Math.ceil(ordered.length / rows);
    const widths = ordered.map(({ img }) => (img.naturalWidth / img.naturalHeight) * h);
    let widest = 0;
    for (let i = 0; i < rows; i++) widest = Math.max(widest, widths.slice(i * per, (i + 1) * per).reduce((a, b) => a + b + gap, -gap));
    const k = Math.min(1, (r.w * 0.94) / Math.max(1, widest));
    return { h: h * k, per, k };
  };
  const one = layout(1);
  const two = ordered.length > 3 ? layout(2) : one;
  const use = two.h > one.h * 1.15 ? { ...two, rows: 2 } : { ...one, rows: 1 };
  for (let row = 0; row < use.rows; row++) {
    const items = ordered.slice(row * use.per, (row + 1) * use.per);
    const widths = items.map(({ img }) => (img.naturalWidth / img.naturalHeight) * use.h);
    const rowW = widths.reduce((a, b) => a + b, 0) + gap * use.k * (items.length - 1);
    let x = r.x + (r.w - rowW) / 2;
    const y = r.y + (r.h - (use.rows * use.h + (use.rows - 1) * gap)) / 2 + row * (use.h + gap);
    // (centred on the strip, so taller icons stick out evenly above and below)
    items.forEach(({ d, img }, i) => {
      const w = widths[i];
      if (d.kind !== "KILL") {
        // Each item and button in its own small framed tile, in the template's colour.
        const t = Math.max(1.5, use.h * 0.06);
        ctx.save();
        roundRect(ctx, x - t, y - t, w + t * 2, use.h + t * 2, use.h * 0.18);
        const g = ctx.createLinearGradient(0, y, 0, y + use.h);
        g.addColorStop(0, "rgba(40,36,52,0.95)");
        g.addColorStop(1, "rgba(8,8,14,0.95)");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = t;
        ctx.strokeStyle = accent;
        ctx.shadowColor = accent;
        ctx.shadowBlur = use.h * 0.25;
        ctx.stroke();
        ctx.restore();
        const inset = use.h * 0.08;
        ctx.drawImage(img, x + inset, y + inset, w - inset * 2, use.h - inset * 2);
      } else {
        ctx.drawImage(img, x, y, w, use.h);
      }
      if (d.kind === "ITEM") {
        const label = `×${Math.max(1, Math.round(d.count ?? 1)).toLocaleString("en-US")}`;
        ctx.save();
        ctx.font = `800 ${Math.round(use.h * 0.3)}px ${font}`;
        const pw = ctx.measureText(label).width + use.h * 0.2;
        const ph = use.h * 0.36;
        const px = x + w - pw + use.h * 0.08;
        const py = y + use.h - ph;
        roundRect(ctx, px, py, pw, ph, ph / 2);
        ctx.fillStyle = "rgba(8,6,18,0.92)";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = accent;
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, px + pw / 2, py + ph / 2 + 1);
        ctx.restore();
      }
      x += w + gap * use.k;
    });
  }
}

function drawCharacterSlot(ctx: Ctx, chars: HTMLImageElement[], r: { x: number; y: number; w: number; h: number }) {
  const list = chars.slice(0, 3);
  list.forEach((img, i) => {
    const n = list.length;
    const h = r.h * (n === 1 ? 1 : 0.9);
    const w = Math.min(r.w / (n === 1 ? 1 : 0.75 * n), (img.naturalWidth / img.naturalHeight) * h);
    const hh = (w / img.naturalWidth) * img.naturalHeight;
    const cx = r.x + r.w / 2 + (n === 1 ? 0 : (i - (n - 1) / 2) * (r.w / n) * 0.8);
    ctx.save();
    ctx.shadowColor = "rgba(255,220,160,0.6)";
    ctx.shadowBlur = 22;
    ctx.drawImage(img, cx - w / 2, r.y + r.h - hh, w, hh);
    ctx.restore();
  });
}

// Nothing for this slot: no such detail filled in, no highlighted skin for this
// card, no accessories, no character.
function isEmptySlot(s: TemplateSlot, parts: TemplateParts) {
  if (s.kind === "text") return piecesFor(s, parts.design.info, parts.skins.length).length === 0;
  if (s.kind === "icons") return parts.decorations.length === 0;
  if (s.kind === "character") return parts.characters.length === 0;
  const index = parts.design.template?.slots.filter((x) => x.kind === "card").indexOf(s) ?? -1;
  return index < 0 || index >= parts.cards.length;
}

export function drawTemplateHeader(ctx: Ctx, t: ReadyTemplate, parts: TemplateParts, W: number) {
  const H = templateHeaderHeight(t, W);
  if (t.code) {
    drawCodeTemplate(ctx, t.code, parts, W, H);
    return;
  }
  const px = (s: TemplateSlot) => ({ x: s.x * W, y: s.y * H, w: s.w * W, h: s.h * H });
  // Under the template: the hero background (or a dark glow), then the characters,
  // so they show through the template's see-through window; the frame and plates go on top.
  if (parts.background) drawCover(ctx, parts.background, 0, 0, W, H);
  else {
    const g = ctx.createRadialGradient(W * 0.6, H * 0.45, 0, W * 0.6, H * 0.45, W * 0.7);
    g.addColorStop(0, "#3a1d6e");
    g.addColorStop(1, "#0b0614");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  const charSlots = t.slots.filter((s) => s.kind === "character");
  if (charSlots.length) for (const s of charSlots) drawCharacterSlot(ctx, parts.characters, px(s));
  else if (t.overlay) drawCharacterSlot(ctx, parts.characters, { x: W * 0.42, y: 0, w: W * 0.58, h: H });
  const cardSlots = t.slots.filter((s) => s.kind === "card");
  const accents = new Map<string, string>();
  if (parts.art) {
    const copy = document.createElement("canvas");
    copy.width = W;
    copy.height = H;
    const c2 = copy.getContext("2d", { willReadFrequently: true });
    if (c2) {
      c2.drawImage(parts.art, 0, 0, W, H);
      // Overlay templates: plates with nothing to show are left out (erased with a
      // margin for their border; overlapping margins stay erased).
      if (t.overlay) {
        for (const s of t.slots.filter((x) => isEmptySlot(x, parts))) {
          const r = px(s);
          const pad = Math.max(16, Math.min(r.w, r.h) * 0.32);
          c2.clearRect(r.x - pad, r.y - pad, r.w + pad * 2, r.h + pad * 2);
        }
      }
      // Skin cards go UNDER the template: the dark glass inside each card frame is
      // cut out, so the frame's own border (and its corners) overlap the picture.
      cardSlots.forEach((s, i) => {
        const card = parts.cards[i];
        if (!card) return;
        const r = px(s);
        const hole = cutGlass(c2, r, W, H);
        ctx.save();
        if (hole) {
          ctx.beginPath();
          ctx.rect(hole.x, hole.y, hole.w, hole.h);
          ctx.clip();
          drawCardSlot(ctx, parts.font, card, hole, parts.design.showNames, 0);
        } else {
          drawCardSlot(ctx, parts.font, card, r, parts.design.showNames);
        }
        ctx.restore();
      });
      ctx.drawImage(copy, 0, 0);
      for (const s of t.slots) if (s.kind === "icons") accents.set(s.id, accentNear(c2, px(s), W, H) ?? GOLD.light);
    } else {
      ctx.drawImage(parts.art, 0, 0, W, H);
    }
  } else {
    cardSlots.forEach((s, i) => drawCardSlot(ctx, parts.font, parts.cards[i], px(s), parts.design.showNames));
  }
  // Then the accessories and the text on the plates.
  for (const s of t.slots) if (s.kind === "icons") drawIconsSlot(ctx, parts.font, parts.decorations, px(s), accents.get(s.id));
  for (const s of t.slots) {
    if (s.kind !== "text") continue;
    const pieces = piecesFor(s, parts.design.info, parts.skins.length);
    if (pieces.length) drawTextSlot(ctx, parts.font, s, pieces, px(s));
  }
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
