// Finds the empty plates in a template picture (dark glass panels inside bright
// borders) and suggests what goes in each, so the admin only has to adjust.
// Runs in the browser on a small copy of the picture.
import type { TemplateSlot } from "@/lib/banner-template";

type Box = { x: number; y: number; w: number; h: number };

export function detectSlots(img: HTMLImageElement): TemplateSlot[] {
  const W = 320;
  const H = Math.max(1, Math.round((img.naturalHeight * W) / img.naturalWidth));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, W, H);
  const px = ctx.getImageData(0, 0, W, H).data;
  // Dark, not colourful pixels: the inside of a glass plate.
  let dark = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = px[i * 4];
    const g = px[i * 4 + 1];
    const b = px[i * 4 + 2];
    dark[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b < 60 && Math.max(r, g, b) < 150 ? 1 : 0;
  }
  // Shrink twice, so plates touching the background only by a thin line come apart.
  const E = 2;
  for (let n = 0; n < E; n++) {
    const next = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        next[i] = dark[i] && dark[i - 1] && dark[i + 1] && dark[i - W] && dark[i + W] ? 1 : 0;
      }
    dark = next;
  }
  // Each dark area in turn (label = its number), measured after trimming the
  // rows and columns that are mostly not part of it (where it leaked into the
  // background through a gap in the border).
  const label = new Int32Array(W * H);
  const boxes: Box[] = [];
  const queue = new Int32Array(W * H);
  let id = 0;
  for (let start = 0; start < W * H; start++) {
    if (!dark[start] || label[start]) continue;
    id++;
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    label[start] = id;
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    while (head < tail) {
      const i = queue[head++];
      const x = i % W;
      const y = (i - x) / W;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (const j of [i - 1, i + 1, i - W, i + W]) {
        if (j >= 0 && j < W * H && dark[j] && !label[j]) {
          label[j] = id;
          queue[tail++] = j;
        }
      }
    }
    if (tail < W * H * 0.006) continue;
    const mine = (x: number, y: number) => (label[y * W + x] === id ? 1 : 0);
    const rowFull = (y: number) => {
      let n = 0;
      for (let x = x0; x <= x1; x++) n += mine(x, y);
      return n / (x1 - x0 + 1);
    };
    const colFull = (x: number) => {
      let n = 0;
      for (let y = y0; y <= y1; y++) n += mine(x, y);
      return n / (y1 - y0 + 1);
    };
    for (let pass = 0; pass < 2; pass++) {
      while (y1 > y0 && rowFull(y1) < 0.5) y1--;
      while (y0 < y1 && rowFull(y0) < 0.5) y0++;
      while (x1 > x0 && colFull(x1) < 0.5) x1--;
      while (x0 < x1 && colFull(x0) < 0.5) x0++;
    }
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    let inside = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) inside += mine(x, y);
    // Too small, too ragged, or the open background (huge): not a plate.
    if (inside < W * H * 0.006 || inside / (bw * bh) < 0.6 || bw * bh > W * H * 0.35) continue;
    // Cut off by the picture's edge: background, not a plate.
    if (x0 <= E + 1 || y0 <= E + 1 || x1 >= W - E - 2 || y1 >= H - E - 2) continue;
    boxes.push({ x: (x0 - E) / W, y: (y0 - E) / H, w: (bw + 2 * E) / W, h: (bh + 2 * E) / H });
  }
  return suggest(boxes, img.naturalWidth / img.naturalHeight);
}

// What each plate is for, from its shape and place: tall ones hold skin cards,
// a long thin strip holds the accessories, the top plate the hero/skin count,
// the biggest the price, the next the ID code and stats, small ones badges.
function suggest(boxes: Box[], ratio: number): TemplateSlot[] {
  const aspect = (b: Box) => (b.w * ratio) / b.h;
  const slots: TemplateSlot[] = [];
  const inset = (b: Box, k: number): Box => ({ x: b.x + b.w * k, y: b.y + b.h * k, w: b.w * (1 - 2 * k), h: b.h * (1 - 2 * k) });
  const round = (b: Box) => ({ x: +b.x.toFixed(4), y: +b.y.toFixed(4), w: +b.w.toFixed(4), h: +b.h.toFixed(4) });
  // Card slots come in a set of the same size: drop odd ones out (a crystal, a shadow).
  const tall = boxes.filter((b) => aspect(b) < 0.9);
  const mid = [...tall].sort((a, b) => a.h - b.h)[Math.floor(tall.length / 2)];
  // In reading order: row by row (same row = tops within half a card), left to right.
  const cards = tall
    .filter((b) => mid && Math.abs(b.h - mid.h) < mid.h * 0.15)
    .sort((a, b) => (Math.abs(a.y - b.y) < (mid?.h ?? 0) * 0.5 ? a.x - b.x : a.y - b.y));
  cards.forEach((b, i) => slots.push({ id: `card${i + 1}`, kind: "card", ...round(inset(b, 0.01)) }));
  // A long, thin strip holds icons; a long but tall plate is for text.
  const isStrip = (b: Box) => aspect(b) >= 7 && b.h < 0.08;
  const strips = boxes.filter(isStrip);
  strips.forEach((b, i) => slots.push({ id: `icons${i + 1}`, kind: "icons", ...round(b) }));
  let texts = boxes.filter((b) => aspect(b) >= 0.9 && !isStrip(b));
  const text = (id: string, b: Box, field: TemplateSlot["field"], style: TemplateSlot["style"], extra: Partial<TemplateSlot> = {}) =>
    slots.push({ id, kind: "text", field, style, align: "center", ...round(inset(b, 0.04)), ...extra });
  const top = [...texts].sort((a, b) => a.y - b.y)[0];
  if (top && top.y < 0.25 && aspect(top) > 3) {
    text("title", top, "title", "gold", { italic: true });
    texts = texts.filter((b) => b !== top);
  }
  const byArea = [...texts].sort((a, b) => b.w * b.h - a.w * a.h);
  // Two similar big plates side by side: the left one holds the price.
  if (byArea[1] && Math.abs(byArea[1].y - byArea[0].y) < byArea[0].h * 0.5 && byArea[1].w * byArea[1].h > byArea[0].w * byArea[0].h * 0.6 && byArea[1].x < byArea[0].x) {
    [byArea[0], byArea[1]] = [byArea[1], byArea[0]];
  }
  const price = byArea[0];
  if (price) text("price", price, "price", "gold", { italic: true });
  const second = byArea[1];
  if (second && price && second.h > price.h * 0.6) {
    // A big second plate: the ID code on top, the stats under it.
    text("code", { ...second, h: second.h / 2 }, "code", "neon");
    text("stats", { ...second, y: second.y + second.h / 2, h: second.h / 2 }, "stats", "white");
  } else if (second) {
    text("stats", second, "stats", "white");
  }
  const rest = byArea.slice(second && price && second.h > price.h * 0.6 ? 2 : second ? 2 : 1).sort((a, b) => a.y - b.y || a.x - b.x);
  const badges: [TemplateSlot["field"], string][] = [
    ["rank", "ปลอดภัย 100%"],
    ["vip", "ส่งไวทันใจ"],
    ["detail", "บริการดีเยี่ยม"],
  ];
  rest.forEach((b, i) => {
    const [field, fallback] = badges[i] ?? ["fixed", ""];
    text(`badge${i + 1}`, b, field, "gold", { text: fallback || undefined });
  });
  return slots;
}
