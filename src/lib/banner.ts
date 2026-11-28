import type { ShopPick } from "@/lib/shop";
import { DECORATION_KINDS, type DecorationPick } from "@/lib/decorations";
// Client-side banner renderer for the skin sorter. Everything is drawn on a
// <canvas> in the visitor's browser, so generating a banner costs the server
// nothing beyond serving the skin images.


export type BannerSkin = {
  id: string;
  name: string;
  heroName: string;
  imageUrl: string | null;
};

export type BannerInfo = {
  // product / account details
  code: string;
  heroCount: string;
  skinCount: string; // blank = number of selected skins
  winRate: string;
  matches: string;
  // price
  price: string;
  priceOnly: boolean; // show just the number, without "ราคา" / "บาท"
  installment: string;
  detail: string;
  // rank & extras
  rank: string;
  vip: string;
  nameCards: string;
  coupons: string;
  extraItem: string;
  // footer
  contact: string;
  note: string;
};

export const EMPTY_INFO: BannerInfo = {
  code: "",
  heroCount: "",
  skinCount: "",
  winRate: "",
  matches: "",
  price: "",
  priceOnly: false,
  installment: "",
  detail: "",
  rank: "",
  vip: "",
  nameCards: "",
  coupons: "",
  extraItem: "",
  contact: "",
  note: "",
};

export const BANNER_THEMES = {
  royal: {
    label: "Royal",
    bgTop: "#1a1033",
    bgBottom: "#07070f",
    accent: "#e8b64a",
    accent2: "#7c5cff",
    text: "#f2f2f7",
    muted: "#a5a5c0",
    tile: "#181828",
  },
  inferno: {
    label: "Inferno",
    bgTop: "#2a0a08",
    bgBottom: "#0a0505",
    accent: "#ff7a1a",
    accent2: "#ff3d3d",
    text: "#fff4ec",
    muted: "#c9a896",
    tile: "#221212",
  },
  frost: {
    label: "Frost",
    bgTop: "#06223a",
    bgBottom: "#030b14",
    accent: "#4fd8ff",
    accent2: "#7c9bff",
    text: "#eef8ff",
    muted: "#93b3c9",
    tile: "#0d1d2c",
  },
  emerald: {
    label: "Emerald",
    bgTop: "#062a1f",
    bgBottom: "#03100b",
    accent: "#3ee08f",
    accent2: "#16b39a",
    text: "#effff7",
    muted: "#93c4ad",
    tile: "#0b1f17",
  },
  sakura: {
    label: "Sakura",
    bgTop: "#3a0f2a",
    bgBottom: "#12050d",
    accent: "#ff8cc6",
    accent2: "#c45cff",
    text: "#fff0f8",
    muted: "#d2a3bd",
    tile: "#24101c",
  },
  neon: {
    label: "Neon",
    bgTop: "#0a0f2e",
    bgBottom: "#04050f",
    accent: "#22f0ff",
    accent2: "#ff2bd6",
    text: "#f0fbff",
    muted: "#9aa6d6",
    tile: "#0e1230",
  },
  sunset: {
    label: "Sunset",
    bgTop: "#3a1530",
    bgBottom: "#0f0610",
    accent: "#ffb347",
    accent2: "#ff5e7e",
    text: "#fff5ec",
    muted: "#d1a9a0",
    tile: "#241320",
  },
  ruby: {
    label: "Ruby",
    bgTop: "#330611",
    bgBottom: "#0e0306",
    accent: "#ff4d6d",
    accent2: "#ff9eb0",
    text: "#fff0f3",
    muted: "#d39aa6",
    tile: "#220a10",
  },
  gold: {
    label: "Gold",
    bgTop: "#2a2108",
    bgBottom: "#0c0a04",
    accent: "#ffd36b",
    accent2: "#b8860b",
    text: "#fffaf0",
    muted: "#cbb98a",
    tile: "#1f1a0c",
  },
  violet: {
    label: "Violet",
    bgTop: "#24104a",
    bgBottom: "#0a0618",
    accent: "#b69bff",
    accent2: "#7c5cff",
    text: "#f6f2ff",
    muted: "#b1a6d6",
    tile: "#1a1233",
  },
  silver: {
    label: "Silver",
    bgTop: "#23262e",
    bgBottom: "#0b0c10",
    accent: "#d7dde8",
    accent2: "#7f8ea3",
    text: "#ffffff",
    muted: "#aab3c2",
    tile: "#181b22",
  },
  blackGold: {
    label: "Black Gold",
    bgTop: "#141414",
    bgBottom: "#030303",
    accent: "#e8b64a",
    accent2: "#8a6d2b",
    text: "#ffffff",
    muted: "#a3a3a3",
    tile: "#0d0d0d",
  },
  blackRed: {
    label: "Black Red",
    bgTop: "#141414",
    bgBottom: "#030303",
    accent: "#ff3b3b",
    accent2: "#7a1010",
    text: "#ffffff",
    muted: "#a3a3a3",
    tile: "#0d0d0d",
  },
  blackBlue: {
    label: "Black Blue",
    bgTop: "#141414",
    bgBottom: "#030303",
    accent: "#38bdf8",
    accent2: "#1e40af",
    text: "#ffffff",
    muted: "#a3a3a3",
    tile: "#0d0d0d",
  },
  blackPurple: {
    label: "Black Purple",
    bgTop: "#141414",
    bgBottom: "#030303",
    accent: "#b69bff",
    accent2: "#5b21b6",
    text: "#ffffff",
    muted: "#a3a3a3",
    tile: "#0d0d0d",
  },
  blackGreen: {
    label: "Black Green",
    bgTop: "#141414",
    bgBottom: "#030303",
    accent: "#4ade80",
    accent2: "#166534",
    text: "#ffffff",
    muted: "#a3a3a3",
    tile: "#0d0d0d",
  },
  blackPink: {
    label: "Black Pink",
    bgTop: "#141414",
    bgBottom: "#030303",
    accent: "#ff7ac8",
    accent2: "#9d174d",
    text: "#ffffff",
    muted: "#a3a3a3",
    tile: "#0d0d0d",
  },
  mono: {
    label: "Mono",
    bgTop: "#1c1c1c",
    bgBottom: "#050505",
    accent: "#ffffff",
    accent2: "#8a8a8a",
    text: "#ffffff",
    muted: "#a3a3a3",
    tile: "#161616",
  },
} as const;

export type BannerThemeKey = keyof typeof BANNER_THEMES;

// A theme with dark text on a bright header (none at the moment; kept for later).
// Black-background themes (Black Gold ... Black Pink, and Mono).
export function isBlackTheme(key: BannerThemeKey) {
  return key.startsWith("black") || key === "mono";
}

export function isLightTheme(key: BannerThemeKey) {
  const hex = (BANNER_THEMES[key] ?? BANNER_THEMES.royal).bgBottom.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5;
}

// Soft glow behind text so it reads over any picture: dark under light text, light under dark text.
let textGlow = "rgba(0,0,0,0.8)";
// Set per render from design.textAura.
let auraOn = true;

// A colour moved toward white (amount > 0) or black (amount < 0).
function tint(hex: string, amount: number) {
  const h = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(h)) return hex;
  const target = amount < 0 ? 0 : 255;
  const k = Math.min(1, Math.abs(amount));
  return (
    "#" +
    [0, 2, 4]
      .map((i) => parseInt(h.slice(i, i + 2), 16))
      .map((v) => Math.round(v + (target - v) * k).toString(16).padStart(2, "0"))
      .join("")
  );
}

// Everything the visitor can design (as opposed to what is being sold).
export type BannerDesign = {
  info: BannerInfo;
  theme: BannerThemeKey;
  showNames: boolean;
  // Header picture the visitor uploaded (cropped data URL), or null.
  background: string | null;
  // Skins per row; 0 = choose automatically from the number of skins.
  skinsPerRow: number;
  // Items from the shop (price added to the download): a background, character
  // pictures (up to MAX_SHOP_HEROES) standing on the right of the header, and a frame over it.
  items?: { background: ShopPick | null; heroes: ShopPick[]; frame: ShopPick | null };
  // Where the visitor dragged each part of the header (offset in banner pixels and size).
  layout?: Partial<Record<LayoutKey, Placement>>;
  // The visitor's own pictures pasted onto the header (e.g. the in-game player
  // profile or kill banners), cropped data URLs kept in this browser only.
  stickers?: { id: string; src: string }[];
  // How much a background picture is faded (0-0.8) so the text stands out.
  bgDim?: number;
  // Glowing "aura" and metallic shine on the big text (default on).
  textAura?: boolean;
  // In-game decorations (kill banners, buttons, ...) drawn under the skins, grouped by kind.
  decorations?: DecorationPick[];
};

export const DEFAULT_BG_DIM = 0.35;

// Parts of the header the visitor can drag and resize on the preview.
export const LAYOUT_LABELS = {
  code: "รหัสสินค้า",
  title: "จำนวนฮีโร่/สกิน",
  stats: "อัตราชนะ/จำนวนเล่น",
  chips: "แรงค์และไอเทม",
  price: "ราคา",
  installment: "รายละเอียดการผ่อน",
  detail: "รายละเอียดเพิ่มเติม",
} as const;
// Fixed parts, one "pic-<id>" per pasted picture and one "chr-<id>" per shop character.
export type LayoutKey = keyof typeof LAYOUT_LABELS | `pic-${string}` | `chr-${string}`;

export const MAX_SHOP_HEROES = 4;

export function layoutLabel(key: LayoutKey, design?: BannerDesign) {
  if (key.startsWith("chr-")) {
    const heroes = design?.items?.heroes ?? [];
    const n = heroes.findIndex((h) => `chr-${h.id}` === key);
    return heroes.length > 1 && n >= 0 ? `ตัวละคร ${n + 1}` : "ตัวละคร";
  }
  if (key.startsWith("pic-")) {
    const n = (design?.stickers ?? []).findIndex((st) => `pic-${st.id}` === key);
    return `รูปที่แปะ ${n >= 0 ? n + 1 : ""}`.trim();
  }
  return LAYOUT_LABELS[key as keyof typeof LAYOUT_LABELS];
}
export type Placement = { dx: number; dy: number; scale: number };
// x/y/w/h: where the part is now; ax/ay: the point it is moved and scaled from.
export type BannerBox = { key: LayoutKey; x: number; y: number; w: number; h: number; ax: number; ay: number };
export const NO_PLACEMENT: Placement = { dx: 0, dy: 0, scale: 1 };

export const NO_ITEMS: NonNullable<BannerDesign["items"]> = { background: null, heroes: [], frame: null };

export function itemsOf(design: BannerDesign): ShopPick[] {
  const items = design.items ?? NO_ITEMS;
  return [items.background, ...(items.heroes ?? []), items.frame].filter((i): i is ShopPick => Boolean(i));
}

export const DEFAULT_DESIGN: BannerDesign = {
  info: EMPTY_INFO,
  theme: "royal",
  // Pictures cut from skin cards already carry their name, so it is not drawn again by default.
  showNames: false,
  background: null,
  skinsPerRow: 0,
  items: NO_ITEMS,
};

export type BannerOptions = {
  design: BannerDesign;
  skins: BannerSkin[];
  fontFamily: string;
  watermark: BannerWatermark | null;
  // Until a banner is paid for, the on-screen copy gets a tiled "ตัวอย่าง"
  // overlay so the preview can't simply be screenshotted instead of paying.
  preview: boolean;
};

export type BannerWatermark = { text: string; brand: string; suffix: string };

export const BANNER_WIDTH = 1080;
// Header is a fixed 1080x600 so the background cropper can match it exactly.
export const BANNER_HEADER_HEIGHT = 600;
const WIDTH = BANNER_WIDTH;
const PAD = 48;

function columnsFor(count: number) {
  if (count <= 6) return Math.max(3, count); // a single row fills the width
  if (count <= 42) return 6;
  if (count <= 80) return 8;
  if (count <= 150) return 10;
  return 12;
}

function hashHue(text: string) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return hash % 360;
}

// --- Image loading (cached across re-renders) ------------------------------

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadImage(url: string): Promise<HTMLImageElement | null> {
  const cached = imageCache.get(url);
  if (cached) return cached;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    // Needed so images from Supabase Storage (another origin, served with
    // CORS headers) don't taint the canvas and block the PNG export.
    img.crossOrigin = "anonymous";
    const timer = window.setTimeout(() => resolve(null), 10_000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
  imageCache.set(url, promise);
  return promise;
}

// --- Drawing helpers -------------------------------------------------------

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ctx.measureText(text.slice(0, mid) + "…").width <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return text.slice(0, lo) + "…";
}

// Splits text on spaces into at most two lines that fit maxWidth; the second
// line is shortened with "…" if it still does not fit.
function wrapTwoLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  if (ctx.measureText(text).width <= maxWidth || words.length < 2) return [fitText(ctx, text, maxWidth)];
  let first = words[0];
  let i = 1;
  while (i < words.length && ctx.measureText(`${first} ${words[i]}`).width <= maxWidth) {
    first += ` ${words[i]}`;
    i++;
  }
  const rest = words.slice(i).join(" ");
  return rest ? [fitText(ctx, first, maxWidth), fitText(ctx, rest, maxWidth)] : [first];
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  // Bias the crop upward: skin art usually has the face near the top.
  const sx = (img.naturalWidth - sw) / 2;
  const sy = Math.max(0, (img.naturalHeight - sh) * 0.3);
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawChip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  value: string,
  color: string,
  textColor: string,
  font: string
) {
  ctx.font = `400 22px ${font}`;
  const labelW = ctx.measureText(label).width;
  ctx.font = `600 26px ${font}`;
  const valueW = ctx.measureText(value).width;
  const w = labelW + valueW + 44;
  const h = 48;

  roundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = textGlow.startsWith("rgba(0") ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.textBaseline = "middle";
  ctx.font = `400 22px ${font}`;
  ctx.fillStyle = textColor;
  ctx.globalAlpha = 0.7;
  ctx.fillText(label, x + 18, y + h / 2 + 1);
  ctx.globalAlpha = 1;
  ctx.font = `600 26px ${font}`;
  ctx.fillStyle = color;
  ctx.fillText(value, x + 26 + labelW, y + h / 2 + 1);
  return w;
}

// --- Header helpers ----------------------------------------------------------

const digitsOnly = (value: string) => value.replace(/[^0-9]/g, "");

// "1290" -> "1,290"; non-numeric text is left as typed (never "NaN").
function fmtNum(value: string): string {
  const d = digitsOnly(value);
  if (!d || d.length > 12) return value.trim();
  return Number(d).toLocaleString("en-US");
}

type Run = { text: string; color: string; scale?: number };

// Draws coloured pieces on one baseline with a soft shadow so the text stays
// readable over any picture; shrinks the size until the line fits maxW.
function drawRuns(
  ctx: CanvasRenderingContext2D,
  runs: Run[],
  x: number,
  y: number,
  size: number,
  maxW: number,
  font: string,
  weight = 700,
  outline: string | null = null,
  // 0 = plain; up to 1 = a strong glow in the text's own colour plus a metallic shine.
  aura = 0
) {
  let s = size;
  const measure = () => {
    let w = 0;
    for (const r of runs) {
      ctx.font = `${weight} ${Math.round(s * (r.scale ?? 1))}px ${font}`;
      w += ctx.measureText(r.text).width;
    }
    return w;
  };
  while (s > 22 && measure() > maxW) s -= 2;
  const glow = auraOn ? aura : 0;
  if (glow > 0) {
    // Aura: the text blurred in its own colour, twice (wide and close), behind the letters.
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    let gx = x;
    for (const r of runs) {
      ctx.font = `${weight} ${Math.round(s * (r.scale ?? 1))}px ${font}`;
      ctx.fillStyle = r.color;
      ctx.shadowColor = r.color;
      ctx.globalAlpha = 0.7 * glow;
      ctx.shadowBlur = s * 0.7 * glow;
      ctx.fillText(r.text, gx, y);
      ctx.globalAlpha = 0.7 * glow;
      ctx.shadowBlur = s * 0.22 * glow;
      ctx.fillText(r.text, gx, y);
      gx += ctx.measureText(r.text).width;
    }
    ctx.restore();
  }
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.shadowColor = textGlow;
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 2;
  let cx = x;
  for (const r of runs) {
    ctx.font = `${weight} ${Math.round(s * (r.scale ?? 1))}px ${font}`;
    if (outline) {
      ctx.lineWidth = Math.max(3, s * 0.07);
      ctx.lineJoin = "round";
      ctx.strokeStyle = outline;
      ctx.strokeText(r.text, cx, y);
    }
    if (glow > 0) {
      // Metallic shine: lighter at the top, deeper at the bottom.
      const size = s * (r.scale ?? 1);
      const shine = ctx.createLinearGradient(0, y - size * 0.85, 0, y + size * 0.1);
      shine.addColorStop(0, tint(r.color, 0.55));
      shine.addColorStop(0.5, r.color);
      shine.addColorStop(1, tint(r.color, -0.3));
      ctx.fillStyle = shine;
    } else {
      ctx.fillStyle = r.color;
    }
    ctx.fillText(r.text, cx, y);
    cx += ctx.measureText(r.text).width;
  }
  ctx.restore();
  return cx;
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  design: BannerDesign,
  skins: BannerSkin[],
  bg: HTMLImageElement | null,
  font: string,
  heroImgs: { id: string; img: HTMLImageElement }[] = [],
  stickers: { id: string; img: HTMLImageElement }[] = []
) {
  const { info } = design;
  const theme = BANNER_THEMES[design.theme] ?? BANNER_THEMES.royal;
  const H = BANNER_HEADER_HEIGHT;
  const innerW = WIDTH - PAD * 2;

  // Background: the visitor's picture, or a themed gradient with soft glows.
  if (bg) {
    drawCover(ctx, bg, 0, 0, WIDTH, H);
    const shade = ctx.createLinearGradient(0, 0, WIDTH, 0);
    // Darkens (or, for dark text, lightens) the text side of the picture.
    const tone = isLightTheme(design.theme) ? "255,255,255" : "0,0,0";
    shade.addColorStop(0, `rgba(${tone},0.72)`);
    shade.addColorStop(0.55, `rgba(${tone},0.35)`);
    shade.addColorStop(1, `rgba(${tone},0.05)`);
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, WIDTH, H);
    // Fades the whole picture (dark themes darker, light themes lighter).
    const dim = Math.min(0.8, Math.max(0, design.bgDim ?? DEFAULT_BG_DIM));
    if (dim > 0) {
      ctx.fillStyle = `rgba(${tone},${dim})`;
      ctx.fillRect(0, 0, WIDTH, H);
    }
  } else {
    const g = ctx.createLinearGradient(0, 0, WIDTH, H);
    g.addColorStop(0, theme.bgTop);
    g.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, H);
    const glow = ctx.createRadialGradient(WIDTH * 0.85, H * 0.25, 0, WIDTH * 0.85, H * 0.25, 520);
    glow.addColorStop(0, theme.accent2 + "66");
    glow.addColorStop(1, theme.accent2 + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, WIDTH, H);
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    for (let i = -H; i < WIDTH; i += 46) {
      ctx.beginPath();
      ctx.moveTo(i, H);
      ctx.lineTo(i + H, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Fade the bottom into the page so the skin grid joins smoothly.
  const fade = ctx.createLinearGradient(0, H - 170, 0, H);
  fade.addColorStop(0, `${theme.bgBottom}00`);
  fade.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = fade;
  ctx.fillRect(0, H - 170, WIDTH, 170);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Each group is drawn moved/resized by the visitor's layout; its box (in banner
  // pixels) is returned so the preview can tell what was touched.
  const boxes: BannerBox[] = [];
  type Rect = { x: number; y: number; w: number; h: number };
  const place = (key: LayoutKey, ax: number, ay: number, draw: () => Rect | null) => {
    const p = design.layout?.[key] ?? NO_PLACEMENT;
    ctx.save();
    // Never spills out of the header.
    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, H);
    ctx.clip();
    ctx.translate(ax + p.dx, ay + p.dy);
    ctx.scale(p.scale, p.scale);
    ctx.translate(-ax, -ay);
    const b = draw();
    ctx.restore();
    if (b) {
      boxes.push({ key, ax, ay, x: ax + p.dx + (b.x - ax) * p.scale, y: ay + p.dy + (b.y - ay) * p.scale, w: b.w * p.scale, h: b.h * p.scale });
    }
  };
  const runsBox = (runs: Run[], x: number, y: number, size: number, weight: number, aura = 0): Rect => {
    const end = drawRuns(ctx, runs, x, y, size, innerW, font, weight, null, aura);
    return { x, y: y - size * 1.05, w: end - x, h: size * 1.35 };
  };

  // Character pictures (transparent PNG) on the right, standing on the bottom
  // edge. One fills the right side; several stand side by side, a little
  // smaller and overlapping, the first picked in front on the right.
  const n = heroImgs.length;
  const region = WIDTH * (n > 1 ? 0.7 : 0.62);
  const sizeK = [1, 1, 0.9, 0.84, 0.78][Math.min(n, 4)];
  for (let i = n - 1; i >= 0; i--) {
    const { id, img } = heroImgs[i];
    const h = H * 0.96 * sizeK;
    const w = Math.min(n > 1 ? (region / n) * 1.45 : region, (img.naturalWidth / img.naturalHeight) * h);
    const hh = (w / img.naturalWidth) * img.naturalHeight;
    const right = WIDTH - PAD * 0.5 - (n > 1 ? (region - (region / n) * 1.45) * (i / Math.max(1, n - 1)) : 0);
    const x = right - w;
    const y = H - hh;
    place(`chr-${id}`, x, y, () => {
      ctx.drawImage(img, x, y, w, hh);
      return { x, y, w, h: hh };
    });
  }

  // Pasted pictures: centred to start with (each a little lower and to the right of
  // the one before), over the character and under the text.
  stickers.forEach(({ id, img }, i) => {
    const k = Math.min((WIDTH * 0.46) / img.naturalWidth, (H * 0.78) / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    const x = WIDTH * 0.5 - w / 2 + i * 36;
    const y = (H - h) / 2 + i * 28;
    place(`pic-${id}`, x, y, () => {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.drawImage(img, x, y, w, h);
      ctx.restore();
      return { x, y, w, h };
    });
  });

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Product code
  if (info.code.trim()) {
    place("code", PAD, 34, () => runsBox([{ text: info.code.trim(), color: theme.accent }], PAD, 70, 36, 700, 0.6));
  }

  // Big line: heroes & skins
  const skinTotal = info.skinCount.trim() ? fmtNum(info.skinCount) : String(skins.length);
  const bigRuns: Run[] = [];
  if (info.heroCount.trim()) {
    bigRuns.push({ text: "ฮีโร่ ", color: theme.text }, { text: `${fmtNum(info.heroCount)}  `, color: theme.accent });
  }
  bigRuns.push({ text: "สกิน ", color: theme.text }, { text: skinTotal, color: theme.accent });
  place("title", PAD, 72, () => runsBox(bigRuns, PAD, 160, 88, 800, 1));

  // Win rate & matches
  const statRuns: Run[] = [];
  if (info.winRate.trim()) {
    statRuns.push(
      { text: "อัตราชนะ ", color: theme.text },
      { text: `${info.winRate.replace(/%/g, "").trim()}%`, color: theme.accent },
      { text: "   ", color: theme.text }
    );
  }
  if (info.matches.trim()) {
    statRuns.push({ text: "จำนวนเล่น ", color: theme.text }, { text: fmtNum(info.matches), color: theme.accent });
  }
  if (statRuns.length) place("stats", PAD, 176, () => runsBox(statRuns, PAD, 216, 40, 600, 0.45));

  // Rank / VIP / items as chips, wrapping onto a second row if needed
  const chips: [string, string][] = [];
  if (info.rank.trim()) chips.push(["แรงค์", info.rank.trim()]);
  if (info.vip.trim()) chips.push(["VIP", info.vip.trim()]);
  if (info.nameCards.trim()) chips.push(["บัตรเปลี่ยนชื่อ", `${fmtNum(info.nameCards)} ใบ`]);
  if (info.coupons.trim()) chips.push(["คูปอง", `${fmtNum(info.coupons)} ใบ`]);
  if (info.extraItem.trim()) chips.push(["", info.extraItem.trim()]);
  if (chips.length) {
    place("chips", PAD, 250, () => {
      let cx = PAD;
      let cy = 250;
      let right = PAD;
      for (const [label, value] of chips) {
        ctx.font = `400 22px ${font}`;
        const labelW = label ? ctx.measureText(label).width : 0;
        ctx.font = `600 26px ${font}`;
        const w = labelW + ctx.measureText(value).width + 44;
        if (cx + w > WIDTH - PAD && cx > PAD) {
          cx = PAD;
          cy += 58;
        }
        cx += drawChip(ctx, cx, cy, label, value, theme.accent, theme.text, font) + 12;
        right = Math.max(right, cx - 12);
      }
      return { x: PAD, y: 250, w: right - PAD, h: cy + 48 - 250 };
    });
  }

  // Bottom-left of the header: the instalment line, the price and the extra
  // details, each moved and resized on its own.
  if (info.installment.trim()) {
    place("installment", PAD, H - 184, () =>
      runsBox([{ text: info.installment.trim(), color: theme.text }], PAD, H - 150, 32, 600)
    );
  }
  if (info.price.trim()) {
    const num = fmtNum(info.price);
    const runs: Run[] = info.priceOnly
      ? [{ text: num, color: theme.accent }]
      : [
          { text: "ราคา ", color: theme.text, scale: 0.6 },
          { text: num, color: theme.accent },
          { text: " บาท", color: theme.text, scale: 0.6 },
        ];
    place("price", PAD, H - 196, () => {
      const size = 118;
      const baseline = H - 58;
      // Fit like drawRuns does, then measure the plate around the text.
      let s = size;
      const width = () =>
        runs.reduce((w, r) => {
          ctx.font = `800 ${Math.round(s * (r.scale ?? 1))}px ${font}`;
          return w + ctx.measureText(r.text).width;
        }, 0);
      while (s > 22 && width() > innerW - 44) s -= 2;
      const plate = { x: PAD - 22, y: baseline - s * 0.98 - 10, w: width() + 44, h: s * 1.2 + 20 };
      ctx.save();
      roundRect(ctx, plate.x, plate.y, plate.w, plate.h, 24);
      const fill = ctx.createLinearGradient(0, plate.y, 0, plate.y + plate.h);
      fill.addColorStop(0, "rgba(0,0,0,0.72)");
      fill.addColorStop(1, "rgba(0,0,0,0.45)");
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 26;
      ctx.lineWidth = 3;
      ctx.strokeStyle = theme.accent;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      ctx.moveTo(plate.x + 24, plate.y + 6);
      ctx.lineTo(plate.x + plate.w - 24, plate.y + 6);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      drawRuns(ctx, runs, PAD, baseline, s, innerW, font, 800, "rgba(0,0,0,0.55)", 1);
      return plate;
    });
  }
  if (info.detail.trim()) {
    place("detail", PAD, H - 48, () => runsBox([{ text: info.detail.trim(), color: theme.muted }], PAD, H - 18, 28, 500));
  }
  return boxes;
}

// --- Main entry ------------------------------------------------------------

export async function renderBanner(canvas: HTMLCanvasElement, options: BannerOptions): Promise<BannerBox[]> {
  const { design, skins, fontFamily: font, watermark } = options;
  const { info, showNames } = design;
  const theme = BANNER_THEMES[design.theme] ?? BANNER_THEMES.royal;

  // Load all pictures before touching the canvas so the visible preview
  // never flashes half-drawn.
  const shopBg = design.items?.background?.imageUrl ?? null;
  const stickerImages = await Promise.all((design.stickers ?? []).map((st) => loadImage(st.src)));
  const decorations = design.decorations ?? [];
  const decorationImages = Promise.all(decorations.map((d) => loadImage(d.imageUrl)));
  const shopHeroes = design.items?.heroes ?? [];
  const heroImages = Promise.all(shopHeroes.map((h) => loadImage(h.imageUrl)));
  const [bgImage, frameImage, ...images] = await Promise.all([
    shopBg ? loadImage(shopBg) : design.background ? loadImage(design.background) : null,
    design.items?.frame ? loadImage(design.items.frame.imageUrl) : null,
    ...skins.map((skin) => (skin.imageUrl ? loadImage(skin.imageUrl) : null)),
  ]);

  // The grid runs edge to edge with no gaps. Each tile takes the shape of the
  // skin pictures themselves (the middle shape if they differ), so nothing
  // gets cropped much; skins without a picture use a typical card shape.
  const cols = design.skinsPerRow > 0 ? Math.min(12, Math.max(3, design.skinsPerRow)) : columnsFor(skins.length);
  const shapes = images
    .filter((img): img is HTMLImageElement => Boolean(img))
    .map((img) => img.naturalWidth / img.naturalHeight)
    .sort((x, y) => x - y);
  const tileAspect = shapes.length ? Math.min(1.2, Math.max(0.55, shapes[Math.floor(shapes.length / 2)])) : 0.72;
  const tileW = WIDTH / cols;
  const tileH = Math.round(tileW / tileAspect);
  // With only decorations picked there is no skin grid at all.
  const rows = skins.length ? Math.ceil(skins.length / cols) : decorations.length ? 0 : 1;

  const headerH = BANNER_HEADER_HEIGHT;
  const gridH = rows * tileH;
  const decoGroups = layoutDecorations(decorations, await decorationImages);
  const decoH = decoGroups.reduce((sum, g) => sum + g.height, 0) + (decoGroups.length ? DECO_GAP : 0);
  const footerH = info.contact.trim() || info.note.trim() ? 130 : watermark ? 60 : 0;
  const height = headerH + gridH + decoH + footerH;

  canvas.width = WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];

  // Page background below the header
  ctx.fillStyle = theme.bgBottom;
  ctx.fillRect(0, 0, WIDTH, height);

  textGlow = isLightTheme(design.theme) ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.8)";
  auraOn = design.textAura !== false;
  const stickers = (design.stickers ?? [])
    .map((st, i) => ({ id: st.id, img: stickerImages[i] }))
    .filter((st): st is { id: string; img: HTMLImageElement } => Boolean(st.img));
  const heroes = (await heroImages)
    .map((img, i) => ({ id: shopHeroes[i].id, img }))
    .filter((h): h is { id: string; img: HTMLImageElement } => Boolean(h.img));
  const boxes = drawHeader(ctx, design, skins, bgImage, font, heroes, stickers);
  if (frameImage) ctx.drawImage(frameImage, 0, 0, WIDTH, BANNER_HEADER_HEIGHT);

  // Skin grid
  const nameSize = Math.max(12, Math.min(34, Math.round(tileW * 0.115)));

  skins.forEach((skin, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = Math.round((col * WIDTH) / cols);
    const w = Math.round(((col + 1) * WIDTH) / cols) - x;
    const y = headerH + row * tileH;
    const h = tileH;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const img = images[index];
    if (img) {
      drawCover(ctx, img, x, y, w, h);
    } else {
      const hue = hashHue(skin.heroName + skin.name);
      const fill = ctx.createLinearGradient(x, y, x + w, y + h);
      fill.addColorStop(0, `hsl(${hue},55%,28%)`);
      fill.addColorStop(1, `hsl(${(hue + 50) % 360},55%,12%)`);
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.font = `700 ${Math.round(w * 0.42)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(skin.heroName.slice(0, 1).toUpperCase(), x + w / 2, y + h * 0.42);
    }

    if (showNames) {
      const shade = ctx.createLinearGradient(0, y + h * 0.62, 0, y + h);
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(1, "rgba(0,0,0,0.85)");
      ctx.fillStyle = shade;
      ctx.fillRect(x, y + h * 0.62, w, h * 0.38);

      // Skin name centred at the bottom, wrapped to at most two lines.
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#ffffff";
      ctx.font = `600 ${nameSize}px ${font}`;
      const lines = wrapTwoLines(ctx, skin.name, w - 12);
      const lineH = Math.round(nameSize * 1.15);
      lines.forEach((line, i) => {
        ctx.fillText(line, x + w / 2, y + h - 10 - (lines.length - 1 - i) * lineH);
      });
    }
    ctx.restore();
    ctx.textAlign = "left";
  });

  drawDecorations(ctx, decoGroups, headerH + gridH + DECO_GAP, theme, font);

  if (skins.length === 0 && decorations.length === 0) {
    ctx.fillStyle = theme.muted;
    ctx.font = `400 32px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ยังไม่ได้เลือกสกิน", WIDTH / 2, headerH + tileH / 2);
    ctx.textAlign = "left";
  }

  // Footer
  let fy = headerH + gridH + decoH + 50;
  ctx.textBaseline = "alphabetic";
  if (info.contact.trim()) {
    ctx.font = `600 32px ${font}`;
    ctx.fillStyle = theme.accent;
    ctx.fillText(fitText(ctx, `ติดต่อ: ${info.contact.trim()}`, WIDTH - PAD * 2), PAD, fy + 10);
    fy += 46;
  }
  if (info.note.trim()) {
    ctx.font = `400 26px ${font}`;
    ctx.fillStyle = theme.text;
    ctx.fillText(fitText(ctx, info.note.trim(), WIDTH - PAD * 2), PAD, fy + 6);
  }

  if (watermark) {
    // Drawn right-aligned, piece by piece: "ทำป้ายที่ OSCAR Gaming images"
    // with OSCAR bold in the accent colour.
    const parts: [string, string, string][] = [
      [`${watermark.text} `, `400 20px ${font}`, theme.muted],
      [watermark.brand, `900 26px ${font}`, theme.accent],
      [` ${watermark.suffix}`, `400 16px ${font}`, theme.muted],
    ];
    const widths = parts.map(([text, f]) => {
      ctx.font = f;
      return ctx.measureText(text).width;
    });
    let wx = WIDTH - PAD - widths.reduce((a, b) => a + b, 0);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    parts.forEach(([text, f, color], i) => {
      ctx.font = f;
      ctx.fillStyle = color;
      ctx.fillText(text, wx, height - 28);
      wx += widths[i];
    });
  }

  if (options.preview) {
    ctx.save();
    ctx.translate(WIDTH / 2, height / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.font = `900 64px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lightPage = isLightTheme(design.theme);
    ctx.fillStyle = lightPage ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.16)";
    ctx.strokeStyle = lightPage ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.25)";
    ctx.lineWidth = 2;
    const span = Math.hypot(WIDTH, height);
    for (let y = -span / 2; y < span / 2; y += 170) {
      for (let x = -span / 2; x < span / 2; x += 560) {
        const offset = (Math.round(y / 170) % 2) * 280;
        ctx.strokeText("ตัวอย่าง · OSCAR", x + offset, y);
        ctx.fillText("ตัวอย่าง · OSCAR", x + offset, y);
      }
    }
    ctx.restore();
  }
  return boxes;
}

// --- Decorations: one section per kind under the skins ---------------------------------

const DECO_GAP = 16; // space between the skins and the first section
const DECO_HEAD = 64; // section title row
const DECO_NAME = 54; // up to two name lines under each picture

type DecoGroup = {
  label: string;
  items: { d: DecorationPick; img: HTMLImageElement | null }[];
  cols: number;
  picH: number;
  height: number;
};

// Pictures keep their own shape: wide kill banners get 2-3 per row, round
// buttons about 6. The middle shape of each kind decides the tile size.
function layoutDecorations(decorations: DecorationPick[], images: (HTMLImageElement | null)[]): DecoGroup[] {
  return DECORATION_KINDS.map((kind) => {
    const items = decorations.map((d, i) => ({ d, img: images[i] })).filter((x) => x.d.kind === kind.key);
    const shapes = items
      .map((x) => (x.img ? x.img.naturalWidth / x.img.naturalHeight : null))
      .filter((v): v is number => v !== null)
      .sort((a, b) => a - b);
    const aspect = Math.min(5, Math.max(0.5, shapes.length ? shapes[Math.floor(shapes.length / 2)] : kind.key === "KILL" ? 3 : 1));
    const cols = Math.min(8, Math.max(2, Math.round(WIDTH / (175 * Math.max(1, aspect)))));
    const picH = Math.round((WIDTH / cols - 24) / aspect);
    const rows = Math.ceil(items.length / cols);
    return { label: kind.label, items, cols, picH, height: DECO_HEAD + rows * (picH + DECO_NAME + 16) };
  }).filter((g) => g.items.length > 0);
}

function drawDecorations(
  ctx: CanvasRenderingContext2D,
  groups: DecoGroup[],
  top: number,
  theme: (typeof BANNER_THEMES)[BannerThemeKey],
  font: string
) {
  let y = top;
  for (const group of groups) {
    // Title: "ปุ่ม 12" with a thin line to the right edge.
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `700 34px ${font}`;
    ctx.fillStyle = theme.accent;
    const title = group.label;
    ctx.fillText(title, PAD, y + DECO_HEAD / 2);
    let tx = PAD + ctx.measureText(title).width + 12;
    ctx.font = `600 26px ${font}`;
    ctx.fillStyle = theme.muted;
    ctx.fillText(String(group.items.length), tx, y + DECO_HEAD / 2 + 2);
    tx += ctx.measureText(String(group.items.length)).width + 18;
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(tx, y + DECO_HEAD / 2, WIDTH - PAD - tx, 2);
    ctx.globalAlpha = 1;
    y += DECO_HEAD;

    const tileH = group.picH + DECO_NAME + 16;
    const nameSize = Math.max(15, Math.min(22, Math.round(WIDTH / group.cols / 8.5)));
    group.items.forEach(({ d, img }, i) => {
      const col = i % group.cols;
      const row = Math.floor(i / group.cols);
      const x = Math.round((col * WIDTH) / group.cols);
      const w = Math.round(((col + 1) * WIDTH) / group.cols) - x;
      const ty = y + row * tileH;
      // Soft panel behind each picture.
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.beginPath();
      ctx.roundRect(x + 6, ty + 4, w - 12, tileH - 8, 14);
      ctx.fill();
      if (img) {
        const boxW = w - 24;
        const boxH = group.picH - 8;
        const k = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight);
        const dw = img.naturalWidth * k;
        const dh = img.naturalHeight * k;
        ctx.drawImage(img, x + (w - dw) / 2, ty + 10 + (boxH - dh) / 2, dw, dh);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 ${nameSize}px ${font}`;
      ctx.fillStyle = theme.text;
      const lines = wrapTwoLines(ctx, d.name, w - 18);
      const lineH = Math.round(nameSize * 1.15);
      const nameTop = ty + group.picH + 6 + (DECO_NAME - lines.length * lineH) / 2 + lineH / 2;
      lines.forEach((line, li) => ctx.fillText(line, x + w / 2, nameTop + li * lineH));
    });
    y += Math.ceil(group.items.length / group.cols) * tileH;
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}
