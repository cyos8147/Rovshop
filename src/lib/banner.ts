import type { ShopPick } from "@/lib/shop";
import type { DecorationPick } from "@/lib/decorations";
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
// Set per render from design.auraLevel: 0 = no glow (the default), up to 1 = full.
let auraScale = 0;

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
  // Old on/off switch for the text glow, no longer read (kept so saved designs still load).
  textAura?: boolean;
  // Glowing "aura" and metallic shine on the big text: 0 = none (default), up to 1 = full.
  auraLevel?: number;
  // Accessories (kill banners, buttons, ...) drawn on the header, each movable.
  decorations?: DecorationPick[];
  // Showcase of the priciest skins: their ids (up to MAX_FEATURED, in order),
  // drawn as big framed cards in a row under the header (they stay in the grid too).
  featured?: string[];
  featuredFrame?: FeaturedFrame;
  // Decorative effects over the header picture (bubbles, sparkles, ...), how
  // many (1 few, 2 some, 3 lots) and the seed that places them.
  effects?: EffectKey[];
  effectAmount?: number;
  effectSeed?: number;
};

// Effects scattered over the header: drawn over the background, characters and
// accessories, under the text. Placed by a seeded random so the preview and
// the downloaded picture match; "สุ่มใหม่" just changes the seed.
export const EFFECTS = {
  bubbles: "ฟองสบู่",
  sparkles: "ประกายดาว",
  bokeh: "แสงโบเก้",
  sakura: "กลีบซากุระ",
  snow: "หิมะ",
  rays: "ลำแสง",
} as const;
export type EffectKey = keyof typeof EFFECTS;

function seeded(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawEffects(ctx: CanvasRenderingContext2D, design: BannerDesign, theme: (typeof BANNER_THEMES)[BannerThemeKey], W: number, H: number) {
  const list = (design.effects ?? []).filter((e) => e in EFFECTS);
  if (!list.length) return;
  const k = [0.6, 1, 1.7][Math.min(2, Math.max(0, (design.effectAmount ?? 2) - 1))];
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  list.forEach((effect, n) => {
    const rnd = seeded((design.effectSeed ?? 7) * 97 + n * 1013 + 1);
    const between = (a: number, b: number) => a + (b - a) * rnd();
    if (effect === "rays") {
      // Soft beams from the top-right corner.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const beams = Math.round(3 * k) + 2;
      for (let i = 0; i < beams; i++) {
        const angle = between(Math.PI * 0.55, Math.PI * 0.95);
        const spread = between(0.03, 0.08);
        const len = W * 1.4;
        const ox = W * between(0.75, 1.02);
        const oy = -20;
        const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(angle) * len, oy + Math.sin(angle) * len);
        g.addColorStop(0, "rgba(255,245,220,0.18)");
        g.addColorStop(1, "rgba(255,245,220,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(angle - spread) * len, oy + Math.sin(angle - spread) * len);
        ctx.lineTo(ox + Math.cos(angle + spread) * len, oy + Math.sin(angle + spread) * len);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (effect === "bokeh") {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const count = Math.round(16 * k);
      for (let i = 0; i < count; i++) {
        const r = between(14, 64);
        const x = between(0, W);
        const y = between(0, H);
        const color = [theme.accent, theme.accent2, "#ffffff"][Math.floor(rnd() * 3)];
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color + "40");
        g.addColorStop(0.7, color + "26");
        g.addColorStop(1, color + "00");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (effect === "bubbles") {
      // Soap bubbles: clear middle, rainbow rim, a bright highlight.
      const count = Math.round(14 * k);
      for (let i = 0; i < count; i++) {
        const r = between(10, 46);
        const x = between(0, W);
        const y = between(0, H);
        ctx.save();
        const body = ctx.createRadialGradient(x, y, r * 0.55, x, y, r);
        body.addColorStop(0, "rgba(255,255,255,0.02)");
        body.addColorStop(0.85, "rgba(190,230,255,0.16)");
        body.addColorStop(1, "rgba(255,255,255,0.32)");
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        const rim = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
        rim.addColorStop(0, "rgba(255,150,220,0.75)");
        rim.addColorStop(0.5, "rgba(255,255,255,0.55)");
        rim.addColorStop(1, "rgba(120,220,255,0.75)");
        ctx.strokeStyle = rim;
        ctx.lineWidth = Math.max(1, r * 0.05);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.12, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.arc(x + r * 0.42, y + r * 0.4, r * 0.07, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (effect === "sparkles") {
      const count = Math.round(14 * k);
      for (let i = 0; i < count; i++) {
        const big = rnd() < 0.25;
        const r = big ? between(16, 30) : between(5, 12);
        const x = between(0, W);
        const y = between(0, H);
        sparkle(ctx, x, y, r, i % 4 === 0 ? theme.accent : "#ffffff");
        if (big) {
          // A thin cross flare through the larger stars.
          ctx.save();
          ctx.strokeStyle = "rgba(255,255,255,0.5)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - r * 2.2, y);
          ctx.lineTo(x + r * 2.2, y);
          ctx.moveTo(x, y - r * 2.2);
          ctx.lineTo(x, y + r * 2.2);
          ctx.stroke();
          ctx.restore();
        }
      }
    } else if (effect === "sakura") {
      const count = Math.round(18 * k);
      for (let i = 0; i < count; i++) {
        const s = between(7, 16);
        const x = between(0, W);
        const y = between(0, H);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(between(0, Math.PI * 2));
        const g = ctx.createLinearGradient(0, -s, 0, s);
        g.addColorStop(0, "rgba(255,214,230,0.95)");
        g.addColorStop(1, "rgba(255,140,185,0.9)");
        ctx.fillStyle = g;
        ctx.shadowColor = "rgba(255,120,170,0.5)";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(s * 0.9, s * 0.4, s * 0.7, -s * 0.8, s * 0.15, -s);
        ctx.lineTo(0, -s * 0.7);
        ctx.lineTo(-s * 0.15, -s);
        ctx.bezierCurveTo(-s * 0.7, -s * 0.8, -s * 0.9, s * 0.4, 0, s);
        ctx.fill();
        ctx.restore();
      }
    } else if (effect === "snow") {
      const count = Math.round(40 * k);
      for (let i = 0; i < count; i++) {
        const r = rnd() < 0.15 ? between(4, 7) : between(1.2, 3.2);
        const x = between(0, W);
        const y = between(0, H);
        ctx.save();
        ctx.fillStyle = `rgba(255,255,255,${between(0.55, 0.95).toFixed(2)})`;
        ctx.shadowColor = "rgba(255,255,255,0.8)";
        ctx.shadowBlur = r * 2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  });
  ctx.restore();
}

// Frames for the showcase cards: border colours (top-left to bottom-right),
// the glow around the card and the name plate's colours.
export const FEATURED_FRAMES = {
  gold: { label: "ทองหรู", stops: ["#fff3c4", "#e8b64a", "#9c6b16", "#f6d98a"], glow: "rgba(232,182,74,0.85)", plate: ["#5a3a08", "#c8922e"] },
  neon: { label: "นีออน", stops: ["#5ef0ff", "#a855f7", "#ff4fd8", "#5ef0ff"], glow: "rgba(94,240,255,0.9)", plate: ["#14103a", "#6d28d9"] },
  diamond: { label: "เพชร", stops: ["#ffffff", "#c9ecff", "#7aa7d8", "#ffffff"], glow: "rgba(180,225,255,0.9)", plate: ["#1c3557", "#5b86b8"] },
  fire: { label: "เพลิง", stops: ["#ffe08a", "#ff7a1a", "#d6201f", "#ffb347"], glow: "rgba(255,110,30,0.9)", plate: ["#4a0d06", "#c2410c"] },
  violet: { label: "ม่วง OSCAR", stops: ["#e3d8ff", "#8b5cff", "#3b1594", "#b49cff"], glow: "rgba(124,77,255,0.9)", plate: ["#22104f", "#6d3ff0"] },
  rainbow: { label: "รุ้งโฮโลแกรม", stops: ["#ff5f6d", "#ffc371", "#47e891", "#36c5ff", "#a66bff", "#ff5fd2"], glow: "rgba(255,255,255,0.75)", plate: ["#2a1446", "#7c3aed"] },
} as const;
export type FeaturedFrame = keyof typeof FEATURED_FRAMES;
export const MAX_FEATURED = 8;

// Four-point sparkle.
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = r * 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.15, y - r * 0.15, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.15, y + r * 0.15, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.15, y + r * 0.15, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.15, y - r * 0.15, x, y - r);
  ctx.fill();
  ctx.restore();
}

// One showcase card: the skin picture in a rounded card with a glowing
// gradient border, a thin inner highlight, a gem on top, corner sparkles and a
// name plate at the bottom.
function drawFeaturedCard(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  skin: BannerSkin,
  x: number,
  y: number,
  w: number,
  h: number,
  style: FeaturedFrame,
  font: string
) {
  const f = FEATURED_FRAMES[style];
  const r = Math.max(10, w * 0.08);
  const border = ctx.createLinearGradient(x, y, x + w, y + h);
  f.stops.forEach((c, i) => border.addColorStop(i / (f.stops.length - 1), c));

  // Glow and dark base
  ctx.save();
  ctx.shadowColor = f.glow;
  ctx.shadowBlur = Math.max(14, w * 0.12);
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = "#0b0b13";
  ctx.fill();
  ctx.restore();

  // Picture
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.clip();
  if (img) drawCover(ctx, img, x, y, w, h);
  else {
    const hue = hashHue(skin.heroName + skin.name);
    const fill = ctx.createLinearGradient(x, y, x + w, y + h);
    fill.addColorStop(0, `hsl(${hue},55%,30%)`);
    fill.addColorStop(1, `hsl(${(hue + 50) % 360},55%,12%)`);
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  // Shine across the top and shade at the bottom for the name plate
  const shine = ctx.createLinearGradient(x, y, x, y + h * 0.35);
  shine.addColorStop(0, "rgba(255,255,255,0.22)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = shine;
  ctx.fillRect(x, y, w, h * 0.35);
  const shade = ctx.createLinearGradient(0, y + h * 0.6, 0, y + h);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,0.7)");
  ctx.fillStyle = shade;
  ctx.fillRect(x, y + h * 0.6, w, h * 0.4);
  ctx.restore();

  // Border: gradient frame, then a thin light line just inside it
  const bw = Math.max(4, w * 0.035);
  ctx.save();
  ctx.lineWidth = bw;
  ctx.strokeStyle = border;
  ctx.shadowColor = f.glow;
  ctx.shadowBlur = bw * 2;
  roundRect(ctx, x + bw / 2, y + bw / 2, w - bw, h - bw, r - bw / 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  roundRect(ctx, x + bw + 2, y + bw + 2, w - bw * 2 - 4, h - bw * 2 - 4, Math.max(4, r - bw - 2));
  ctx.stroke();
  ctx.restore();

  // Gem on the top edge
  const gem = Math.max(7, w * 0.06);
  ctx.save();
  ctx.translate(x + w / 2, y + bw / 2);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = border;
  ctx.shadowColor = f.glow;
  ctx.shadowBlur = gem;
  ctx.fillRect(-gem / 2, -gem / 2, gem, gem);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.strokeRect(-gem / 2, -gem / 2, gem, gem);
  ctx.restore();

  // Sparkles on two corners
  sparkle(ctx, x + w - bw * 1.6, y + bw * 1.8, Math.max(6, w * 0.07), "#ffffff");
  sparkle(ctx, x + bw * 1.8, y + h - bw * 1.6 - h * 0.2, Math.max(4, w * 0.045), "#ffffff");

  // Name plate
  const size = Math.max(12, Math.min(26, Math.round(w * 0.1)));
  ctx.save();
  ctx.font = `700 ${size}px ${font}`;
  const lines = wrapTwoLines(ctx, skin.name, w * 0.8);
  const lineH = Math.round(size * 1.12);
  const ph = lines.length * lineH + size * 0.6;
  const pw = Math.min(w - bw * 2 - 6, Math.max(...lines.map((l) => ctx.measureText(l).width)) + size * 1.4);
  const px = x + (w - pw) / 2;
  const py = y + h - bw - ph - Math.max(4, h * 0.025);
  const plate = ctx.createLinearGradient(px, 0, px + pw, 0);
  plate.addColorStop(0, f.plate[0]);
  plate.addColorStop(0.5, f.plate[1]);
  plate.addColorStop(1, f.plate[0]);
  roundRect(ctx, px, py, pw, ph, ph / 2);
  ctx.fillStyle = plate;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = border;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 4;
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, py + size * 0.3 + (i + 1) * lineH - size * 0.18));
  ctx.restore();
}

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
export type LayoutKey = keyof typeof LAYOUT_LABELS | `pic-${string}` | `chr-${string}` | `deco-${string}`;

export const MAX_SHOP_HEROES = 4;

export function layoutLabel(key: LayoutKey, design?: BannerDesign) {
  if (key.startsWith("deco-")) {
    return design?.decorations?.find((d) => `deco-${d.id}` === key)?.name ?? "อุปกรณ์เสริม";
  }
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
  const glow = aura * auraScale;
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
  stickers: { id: string; img: HTMLImageElement }[] = [],
  extras: { d: DecorationPick; img: HTMLImageElement }[] = []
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

  // Accessories (อุปกรณ์เสริม), each movable like the text. To start with, round
  // ones (buttons, ...) sit in rows at the top right and kill banners stack in
  // a column (or two or three, as many as fit best) below them, right of the text.
  const left = 650;
  const right = WIDTH - 24;
  const small = extras.filter((x) => x.d.kind !== "KILL");
  const kills = extras.filter((x) => x.d.kind === "KILL");
  const icon = 84;
  const perRow = Math.max(1, Math.floor((right - left + 10) / (icon + 10)));
  small.forEach(({ d, img }, i) => {
    const k = Math.min(icon / img.naturalWidth, icon / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    const x = left + (i % perRow) * (icon + 10) + (icon - w) / 2;
    const y = 24 + Math.floor(i / perRow) * (icon + 10) + (icon - h) / 2;
    place(`deco-${d.id}`, x, y, () => {
      ctx.drawImage(img, x, y, w, h);
      return { x, y, w, h };
    });
  });
  const killTop = small.length ? 24 + Math.ceil(small.length / perRow) * (icon + 10) + 4 : 176;
  if (kills.length) {
    const room = Math.max(160, H - 36 - killTop);
    const gap = 10;
    // Width that fits every banner: with c columns, the tallest column decides.
    let best = { cols: 1, w: 0 };
    for (let cols = 1; cols <= 3; cols++) {
      const colW = Math.min(320, (right - left - (cols - 1) * 12) / cols);
      const per = Math.ceil(kills.length / cols);
      let worst = 0;
      for (let c = 0; c < cols; c++) {
        const part = kills.slice(c * per, (c + 1) * per);
        worst = Math.max(worst, part.reduce((sum, { img }) => sum + img.naturalHeight / img.naturalWidth, 0));
      }
      const w = Math.min(colW, (room - (per - 1) * gap) / Math.max(0.01, worst));
      if (w > best.w) best = { cols, w };
    }
    const per = Math.ceil(kills.length / best.cols);
    kills.forEach(({ d, img }, i) => {
      const col = Math.floor(i / per);
      const before = kills.slice(col * per, i).reduce((sum, k) => sum + (best.w * k.img.naturalHeight) / k.img.naturalWidth + gap, 0);
      const w = best.w;
      const h = (w * img.naturalHeight) / img.naturalWidth;
      const x = left + col * (best.w + 12);
      const y = killTop + before;
      place(`deco-${d.id}`, x, y, () => {
        ctx.drawImage(img, x, y, w, h);
        return { x, y, w, h };
      });
    });
  }

  // Bubbles, sparkles and other effects over the picture, under the text.
  drawEffects(ctx, design, theme, WIDTH, H);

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
    // Big price text on its own: no plate or dark outline behind it (the soft
    // shadow every text gets keeps it readable; glow comes from the aura level).
    place("price", PAD, H - 196, () => runsBox(runs, PAD, H - 58, 118, 800, 1));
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
  // Showcase row of the priciest skins, between the header and the grid.
  const byId = new Map(skins.map((s, i) => [s.id, i]));
  const featured = (design.featured ?? [])
    .map((id) => byId.get(id))
    .filter((i): i is number => i !== undefined)
    .slice(0, MAX_FEATURED);
  const fGap = 14;
  const fSide = 24;
  const fCardW = featured.length
    ? Math.min(250, (WIDTH - fSide * 2 - fGap * (featured.length - 1)) / featured.length)
    : 0;
  const fCardH = Math.round(fCardW / 0.62);
  const featuredH = featured.length ? fCardH + 44 : 0;
  const gridTop = headerH + featuredH;
  const gridH = rows * tileH;
  const footerH = info.contact.trim() || info.note.trim() ? 130 : watermark ? 60 : 0;
  const height = headerH + featuredH + gridH + footerH;

  canvas.width = WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];

  // Page background below the header
  ctx.fillStyle = theme.bgBottom;
  ctx.fillRect(0, 0, WIDTH, height);

  textGlow = isLightTheme(design.theme) ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.8)";
  auraScale = Math.min(1, Math.max(0, design.auraLevel ?? 0));
  const stickers = (design.stickers ?? [])
    .map((st, i) => ({ id: st.id, img: stickerImages[i] }))
    .filter((st): st is { id: string; img: HTMLImageElement } => Boolean(st.img));
  const heroes = (await heroImages)
    .map((img, i) => ({ id: shopHeroes[i].id, img }))
    .filter((h): h is { id: string; img: HTMLImageElement } => Boolean(h.img));
  const extras = (await decorationImages)
    .map((img, i) => ({ d: decorations[i], img }))
    .filter((x): x is { d: DecorationPick; img: HTMLImageElement } => Boolean(x.img));
  const boxes = drawHeader(ctx, design, skins, bgImage, font, heroes, stickers, extras);
  if (frameImage) ctx.drawImage(frameImage, 0, 0, WIDTH, BANNER_HEADER_HEIGHT);

  // Showcase row
  if (featured.length) {
    const total = featured.length * fCardW + (featured.length - 1) * fGap;
    const x0 = (WIDTH - total) / 2;
    const style: FeaturedFrame = design.featuredFrame && design.featuredFrame in FEATURED_FRAMES ? design.featuredFrame : "gold";
    featured.forEach((i, k) => {
      drawFeaturedCard(ctx, images[i], skins[i], Math.round(x0 + k * (fCardW + fGap)), headerH + 22, Math.round(fCardW), fCardH, style, font);
    });
  }

  // Skin grid
  const nameSize = Math.max(12, Math.min(34, Math.round(tileW * 0.115)));

  skins.forEach((skin, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = Math.round((col * WIDTH) / cols);
    const w = Math.round(((col + 1) * WIDTH) / cols) - x;
    const y = gridTop + row * tileH;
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


  if (skins.length === 0 && decorations.length === 0) {
    ctx.fillStyle = theme.muted;
    ctx.font = `400 32px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ยังไม่ได้เลือกสกิน", WIDTH / 2, gridTop + tileH / 2);
    ctx.textAlign = "left";
  }

  // Footer
  let fy = gridTop + gridH + 50;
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

// --- Smart arrangement ("AI จัดเรียงให้อัตโนมัติ") ------------------------------------
//
// Given where every header part sits in the automatic layout (boxes from a
// render with no layout), place them the way a designer would:
//   - the text in a column on the left: code, title, stats and chips from the
//     top; instalment, price and details from the bottom; each shrunk to fit;
//   - kill banners filling the gap between those two groups, in one or two columns;
//   - the characters together in the right-hand side, standing on the bottom edge;
//   - buttons and other small accessories in a row in the top-right corner;
//   - pasted pictures in the left gap when there are no kill banners.
export function smartLayout(boxes: BannerBox[], design: BannerDesign): NonNullable<BannerDesign["layout"]> {
  const W = BANNER_WIDTH;
  const H = BANNER_HEADER_HEIGHT;
  const layout: NonNullable<BannerDesign["layout"]> = {};
  const byKey = new Map(boxes.map((b) => [b.key, b]));
  // Placement that puts box b with its top-left at (x, y), scaled by s.
  const put = (b: BannerBox, x: number, y: number, s: number) => {
    layout[b.key] = { scale: Math.round(s * 1000) / 1000, dx: x - b.ax - (b.x - b.ax) * s, dy: y - b.ay - (b.y - b.ay) * s };
  };
  const kindOf = (key: string) => design.decorations?.find((d) => `deco-${d.id}` === key)?.kind;
  const chars = boxes.filter((b) => b.key.startsWith("chr-"));
  const pics = boxes.filter((b) => b.key.startsWith("pic-"));
  const kills = boxes.filter((b) => b.key.startsWith("deco-") && kindOf(b.key) === "KILL");
  const smalls = boxes.filter((b) => b.key.startsWith("deco-") && kindOf(b.key) !== "KILL");

  // Text column
  const colRight = chars.length ? W * 0.58 : W * 0.62;
  const maxW = colRight - PAD;
  let top = 26;
  for (const key of ["code", "title", "stats", "chips"] as const) {
    const b = byKey.get(key);
    if (!b) continue;
    const s = Math.min(1, maxW / b.w);
    put(b, PAD, top, s);
    top += b.h * s + 2;
  }
  let bottom = H - 16;
  for (const key of ["detail", "price", "installment"] as const) {
    const b = byKey.get(key);
    if (!b) continue;
    const s = Math.min(1, maxW / b.w);
    bottom -= b.h * s;
    put(b, PAD, bottom, s);
    bottom -= 2;
  }
  const band = { top: top + 10, bottom: bottom - 10 };
  const bandH = band.bottom - band.top;

  // Kill banners in the gap, in one or two columns, as large as fits (up to 360px wide).
  let leftGapUsed = false;
  if (kills.length && bandH >= 70) {
    const gap = 10;
    let best = { cols: 1, w: 0 };
    for (let cols = 1; cols <= 2; cols++) {
      const rows = Math.ceil(kills.length / cols);
      const cellW = Math.min(360, (maxW - (cols - 1) * gap) / cols);
      let ratio = 0; // sum over rows of the tallest banner's height per pixel of width
      for (let r = 0; r < rows; r++) {
        ratio += Math.max(...kills.slice(r * cols, r * cols + cols).map((b) => b.h / b.w));
      }
      const w = Math.min(cellW, (bandH - (rows - 1) * gap) / ratio);
      if (w > best.w) best = { cols, w };
    }
    if (best.w >= 140) {
      const rows = Math.ceil(kills.length / best.cols);
      const rowH = Array.from({ length: rows }, (_, r) =>
        Math.max(...kills.slice(r * best.cols, r * best.cols + best.cols).map((b) => (b.h / b.w) * best.w))
      );
      const used = rowH.reduce((a, h) => a + h, 0) + (rows - 1) * gap;
      let y = band.top + (bandH - used) / 2;
      for (let r = 0; r < rows; r++) {
        kills.slice(r * best.cols, r * best.cols + best.cols).forEach((b, c) => {
          const s = best.w / b.w;
          put(b, PAD + c * (best.w + gap), y + (rowH[r] - b.h * s) / 2, s);
        });
        y += rowH[r] + gap;
      }
      leftGapUsed = true;
    }
  }
  // Pasted pictures in the gap when the kill banners did not take it.
  if (!leftGapUsed && pics.length && bandH >= 90) {
    const gap = 12;
    const cellW = (maxW - (pics.length - 1) * gap) / pics.length;
    pics.forEach((b, i) => {
      const s = Math.min(cellW / b.w, bandH / b.h, 1.4);
      put(b, PAD + i * (cellW + gap), band.top + (bandH - b.h * s) / 2, s);
    });
  }

  // Characters: together on the right, standing on the bottom edge, as large as
  // the room right of the left-hand content allows (their pictures have
  // transparent edges, so they may tuck a little behind it).
  if (chars.length) {
    const u = {
      x: Math.min(...chars.map((b) => b.x)),
      y: Math.min(...chars.map((b) => b.y)),
      r: Math.max(...chars.map((b) => b.x + b.w)),
      b: Math.max(...chars.map((b) => b.y + b.h)),
    };
    const leftParts = boxes.filter((b) => layout[b.key] && !b.key.startsWith("chr-") && (layout[b.key]!.dx + b.x) < W / 2);
    const contentRight = Math.max(
      PAD + 200,
      ...leftParts.map((b) => {
        const p = layout[b.key]!;
        return b.ax + p.dx + (b.x - b.ax) * p.scale + b.w * p.scale;
      })
    );
    const roomW = W - (contentRight - 110) - 8;
    const s = Math.min(1, roomW / (u.r - u.x), H / (u.b - u.y));
    const left = W - 8 - (u.r - u.x) * s;
    const topY = H - (u.b - u.y) * s;
    for (const b of chars) put(b, left + (b.x - u.x) * s, topY + (b.y - u.y) * s, s);
  }

  // Small accessories: one row in the top-right corner.
  if (smalls.length) {
    const size = 76;
    const gap = 8;
    const perRow = Math.max(1, Math.floor((W - 20 - colRight + gap) / (size + gap)));
    smalls.forEach((b, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, smalls.length - row * perRow);
      const k = i % perRow;
      const s = Math.min(size / b.w, size / b.h);
      const x = W - 20 - (inRow - k) * (size + gap) + gap + (size - b.w * s) / 2;
      put(b, x, 20 + row * (size + gap) + (size - b.h * s) / 2, s);
    });
  }
  return layout;
}
