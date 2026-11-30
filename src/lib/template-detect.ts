// Green screen: ChatGPT paints the window for the hero picture flat green
// (#00FF00). Turns it see-through (soft edges, green spill removed) and returns
// the new picture, or null when the picture has no green window.
export function keyGreen(img: HTMLImageElement, maxW = 1600): HTMLCanvasElement | null {
  const k = Math.min(1, maxW / img.naturalWidth);
  const w = Math.round(img.naturalWidth * k);
  const h = Math.round(img.naturalHeight * k);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  let green = 0;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i];
    const g = px[i + 1];
    const b = px[i + 2];
    const spill = g - Math.max(r, b);
    if (g > 120 && spill > 90) {
      px[i + 3] = 0;
      green++;
    } else if (g > 90 && spill > 35) {
      // Edge: partly see-through, and no green tint left.
      px[i + 3] = Math.round(255 * Math.max(0, Math.min(1, 1 - (spill - 35) / 55)));
      px[i + 1] = Math.max(r, b);
    }
  }
  if (green < w * h * 0.03) return null;
  ctx.putImageData(data, 0, 0);
  return c;
}

// Finds the empty plates in a template picture (dark glass panels inside bright
// borders) and suggests what goes in each, so the admin only has to adjust.
// Runs in the browser on a small copy of the picture.
import type { TemplateSlot } from "@/lib/banner-template";

type Box = { x: number; y: number; w: number; h: number };

// Plates in a mask (1 = plate pixel): each area, trimmed where it leaked out,
// kept when it is plate-shaped. solid: the mask includes the plates' borders.
function findBoxes(mask: Uint8Array, W: number, H: number, solid: boolean): Box[] {
  let dark = mask;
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
    if (solid) {
      // Solid piece = plate with its border: keep the inside.
      const b = Math.max(1, Math.round(Math.min(bw, bh) * 0.12));
      boxes.push({ x: (x0 + b - E) / W, y: (y0 + b - E) / H, w: (bw - 2 * b + 2 * E) / W, h: (bh - 2 * b + 2 * E) / H });
    } else {
      boxes.push({ x: (x0 - E) / W, y: (y0 - E) / H, w: (bw + 2 * E) / W, h: (bh + 2 * E) / H });
    }
  }
  return boxes;
}


// The picture shrunk to W pixels wide, as RGBA.
function sample(img: HTMLImageElement | HTMLCanvasElement, iw: number, ih: number, W: number) {
  const H = Math.max(1, Math.round((ih * W) / iw));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, W, H);
  return { W, H, px: ctx.getImageData(0, 0, W, H).data };
}

export function detectSlots(img: HTMLImageElement | HTMLCanvasElement): TemplateSlot[] {
  const iw = img instanceof HTMLImageElement ? img.naturalWidth : img.width;
  const ih = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
  const small = sample(img, iw, ih, 320);
  if (!small) return [];
  const { W, H, px } = small;
  // Dark, not colourful, solid pixels: the inside of a glass plate. See-through
  // pixels are the window for the hero picture.
  const dark = new Uint8Array(W * H);
  let x0w = W, y0w = H, x1w = -1, y1w = -1;
  let clear = 0;
  for (let i = 0; i < W * H; i++) {
    const r = px[i * 4];
    const g = px[i * 4 + 1];
    const b = px[i * 4 + 2];
    const a = px[i * 4 + 3];
    if (a < 40) {
      clear++;
      const x = i % W;
      const y = (i - x) / W;
      if (x < x0w) x0w = x;
      if (x > x1w) x1w = x;
      if (y < y0w) y0w = y;
      if (y > y1w) y1w = y;
    }
    dark[i] = a > 200 && 0.2126 * r + 0.7152 * g + 0.0722 * b < 60 && Math.max(r, g, b) < 150 ? 1 : 0;
  }
  // A window for the hero picture (not a picture that is see-through all round).
  const hole = clear > W * H * 0.03 && clear < W * H * 0.6 ? { x: x0w / W, y: y0w / H, w: (x1w - x0w + 1) / W, h: (y1w - y0w + 1) / H } : null;
  let boxes = findBoxes(dark, W, H, false);
  let look = small;
  // A frame on a see-through background (green screen): every solid piece is a
  // plate with its border, which finds plates that shine too much to look dark.
  // Looked at larger, so the thin gaps between plates stay open.
  if (clear > W * H * 0.08) {
    const big = sample(img, iw, ih, 640);
    if (big) {
      const solidMask = new Uint8Array(big.W * big.H);
      for (let i = 0; i < big.W * big.H; i++) solidMask[i] = big.px[i * 4 + 3] > 160 ? 1 : 0;
      const solidBoxes = findBoxes(solidMask, big.W, big.H, true);
      if (solidBoxes.length >= boxes.length) {
        boxes = solidBoxes;
        look = big;
      }
    }
  }
  // A plate split in two by a bright line down its middle (two cells: win rate | matches).
  const divided = (b: Box) => {
    const { W: w, H: h, px: p } = look;
    const x0 = Math.round(b.x * w), y0 = Math.round((b.y + b.h * 0.2) * h), x1 = Math.round((b.x + b.w) * w), y1 = Math.round((b.y + b.h * 0.8) * h);
    for (let x = Math.round(x0 + (x1 - x0) * 0.25); x <= Math.round(x0 + (x1 - x0) * 0.75); x++) {
      let bright = 0;
      for (let y = y0; y < y1; y++) {
        const i = (y * w + x) * 4;
        if (0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2] > 80) bright++;
      }
      if (bright > (y1 - y0) * 0.6) return true;
    }
    return false;
  };
  const slots = suggest(boxes, iw / ih, divided);
  // The characters stand in the see-through window, on its bottom edge.
  if (hole) slots.unshift({ id: "character", kind: "character", x: +hole.x.toFixed(4), y: +hole.y.toFixed(4), w: +hole.w.toFixed(4), h: +(1 - hole.y).toFixed(4) });
  return slots;
}

// What each plate is for, from its shape and place (our banner's layout):
// tall ones hold the highlighted skin cards, a long thin strip the accessories;
// of the other plates the biggest low one holds the price, the biggest high one
// the hero and skin count, the small one above it the ID code, a long thin one
// the stats, and the small ones the rest of the details, top to bottom.
function suggest(boxes: Box[], ratio: number, divided: (b: Box) => boolean = () => false): TemplateSlot[] {
  const aspect = (b: Box) => (b.w * ratio) / b.h;
  const area = (b: Box) => b.w * b.h;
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
  boxes.filter(isStrip).forEach((b, i) => slots.push({ id: `icons${i + 1}`, kind: "icons", ...round(b) }));

  let rest = boxes.filter((b) => aspect(b) >= 0.9 && !isStrip(b));
  const text = (id: string, b: Box, field: TemplateSlot["field"], style: TemplateSlot["style"], italic = false) =>
    slots.push({ id, kind: "text", field, style, align: "center", italic, ...round(inset(b, 0.04)) });
  const take = (b: Box | undefined) => {
    if (b) rest = rest.filter((x) => x !== b);
    return b;
  };
  const biggest = (list: Box[]) => [...list].sort((a, b) => area(b) - area(a))[0];
  // Hero and skin count: the biggest plate in the upper part.
  const high = rest.filter((b) => b.y + b.h / 2 <= 0.5);
  const title = take(biggest(high));
  if (title) text("title", title, "title", "gold", true);
  // ID code: a small plate above the title.
  const code = title ? take([...rest].filter((b) => b.y + b.h <= title.y + title.h * 0.3).sort((a, b) => area(a) - area(b))[0]) : undefined;
  if (code) text("code", code, "code", "neon");
  // A plate split down the middle: win rate | matches.
  const split = take(rest.find((b) => b.y + b.h / 2 > 0.5 && aspect(b) > 1.8 && divided(b)));
  if (split) {
    text("winRate", { ...split, w: split.w / 2 }, "winRate", "white");
    text("matches", { ...split, x: split.x + split.w / 2, w: split.w / 2 }, "matches", "white");
  }
  // Price: the biggest plate in the lower half (the left one of two alike side by side).
  const low = rest.filter((b) => b.y + b.h / 2 > 0.5);
  let price = biggest(low.length ? low : rest);
  const twin = price && !split && rest.find((b) => b !== price && Math.abs(b.y - price!.y) < price!.h * 0.5 && area(b) > area(price!) * 0.6);
  if (twin && twin.x < price.x) price = twin;
  take(price);
  if (price) text("price", price, "price", "gold", true);
  // A twin plate beside the price: ID code (if not placed yet) and stats.
  const pair = price && !split && rest.find((b) => Math.abs(b.y - price!.y) < price!.h * 0.5 && area(b) > area(price!) * 0.6);
  if (pair) {
    take(pair);
    if (code) text("stats", pair, "stats", "white");
    else {
      text("code", { ...pair, h: pair.h / 2 }, "code", "neon");
      text("stats", { ...pair, y: pair.y + pair.h / 2, h: pair.h / 2 }, "stats", "white");
    }
  } else if (!split) {
    // Stats: the longest thin plate left.
    const stats = take([...rest].filter((b) => aspect(b) >= 3.5).sort((a, b) => aspect(b) - aspect(a))[0]);
    if (stats) text("stats", stats, "stats", "white");
  }
  // The small plates left: the other details, top to bottom, left to right.
  const fields: TemplateSlot["field"][] = ["rank", "vip", "nameCards", "coupons", "extraItem", "installment", "detail"];
  rest
    .sort((a, b) => (Math.abs(a.y - b.y) < 0.03 ? a.x - b.x : a.y - b.y))
    .forEach((b, i) => {
      if (fields[i]) text(`detail${i + 1}`, b, fields[i], "gold");
    });
  return slots;
}
