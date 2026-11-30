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
// Set per render from design.style.
let styleKey: BannerStyle = "classic";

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
// The look of the header and grid on top of the colour theme: plates behind the big
// text, a border around the header and lines between the skins.
export const BANNER_STYLES = {
  classic: "อิสระ",
  showcase: "โชว์เคส",
  spotlight: "สปอตไลต์",
  split: "แบ่งข้าง",
  magazine: "นิตยสาร",
  scoreboard: "สกอร์บอร์ด",
  noir: "มินิมอล",
} as const;
export type BannerStyle = keyof typeof BANNER_STYLES;

export type BannerDesign = {
  info: BannerInfo;
  theme: BannerThemeKey;
  // Header look (plates, border, grid lines); none = classic.
  style?: BannerStyle;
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
  // Extra header height in px (0-240) added by "AI จัดเรียง" when there is a lot to show.
  headerExtra?: number;
  // Old on/off switch for the text glow, no longer read (kept so saved designs still load).
  textAura?: boolean;
  // Glowing "aura" and metallic shine on the big text: 0 = none (default), up to 1 = full.
  auraLevel?: number;
  // Accessories (kill banners, buttons, ...) drawn on the header, each movable.
  decorations?: DecorationPick[];
  // Showcase of the priciest skins: their ids (up to MAX_FEATURED, in order),
  // drawn as big framed cards in the header, sized to fill the free space on
  // the right and movable as one part (they stay in the grid too).
  featured?: string[];
  featuredFrame?: FeaturedFrame;
  // Card size: 1 small, 2 medium (default), 3 large.
  featuredSize?: number;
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
  sparkles: "ประกายดาว",
  glitter: "ฝุ่นประกายทอง",
  bokeh: "แสงโบเก้",
  flare: "แสงเลนส์",
  rays: "ลำแสง",
  embers: "ประกายไฟ",
  shooting: "ดาวตก",
  mist: "หมอกเรืองแสง",
  bubbles: "ฟองสบู่",
  sakura: "กลีบซากุระ",
  snow: "หิมะ",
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

// "#rrggbb" + alpha 0-1 -> rgba()
function rgba(hex: string, a: number) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, "$1$1") : h.slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

// Effects are light, not stickers: soft, mostly drawn with "screen" so they
// brighten the picture, varied in size and strength for depth, and kept
// sparse over the left-hand text column so the words stay clean.
function drawEffects(ctx: CanvasRenderingContext2D, design: BannerDesign, theme: (typeof BANNER_THEMES)[BannerThemeKey], W: number, H: number) {
  const list = (design.effects ?? []).filter((e) => e in EFFECTS);
  if (!list.length) return;
  const k = [0.55, 1, 1.6][Math.min(2, Math.max(0, (design.effectAmount ?? 2) - 1))];
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  list.forEach((effect, n) => {
    const rnd = seeded((design.effectSeed ?? 7) * 97 + n * 1013 + 1);
    const between = (a: number, b: number) => a + (b - a) * rnd();
    // A spot on the header, avoided (mostly) over the text column on the left.
    const spot = (yFrom = 0, yTo = H) => {
      let x = between(0, W);
      let y = between(yFrom, yTo);
      for (let i = 0; i < 3 && x < W * 0.46 && y > 40 && rnd() < 0.7; i++) {
        x = between(0, W);
        y = between(yFrom, yTo);
      }
      return { x, y };
    };
    ctx.save();
    if (effect === "sparkles") {
      ctx.globalCompositeOperation = "screen";
      const count = Math.round(13 * k);
      for (let i = 0; i < count; i++) {
        const big = rnd() < 0.22;
        const r = big ? between(13, 24) : between(3.5, 9);
        const { x, y } = spot();
        ctx.globalAlpha = big ? 0.95 : between(0.45, 0.85);
        sparkle(ctx, x, y, r, i % 4 === 0 ? theme.accent : "#ffffff");
        if (big) {
          // Fine cross flare fading out from the star.
          for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
            const len = r * 3;
            const g = ctx.createLinearGradient(x - dx * len, y - dy * len, x + dx * len, y + dy * len);
            g.addColorStop(0, "rgba(255,255,255,0)");
            g.addColorStop(0.5, "rgba(255,255,255,0.55)");
            g.addColorStop(1, "rgba(255,255,255,0)");
            ctx.strokeStyle = g;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x - dx * len, y - dy * len);
            ctx.lineTo(x + dx * len, y + dy * len);
            ctx.stroke();
          }
        }
      }
    } else if (effect === "glitter") {
      // Fine gold dust drifting in a diagonal band from the top right.
      ctx.globalCompositeOperation = "screen";
      const count = Math.round(80 * k);
      for (let i = 0; i < count; i++) {
        const t = rnd();
        const off = (rnd() + rnd() + rnd() - 1.5) * 150;
        const x = W * (1.02 - t * 0.75) + off * 0.5;
        const y = H * (t * 1.05) + off;
        const r = rnd() < 0.15 ? between(2.2, 3.4) : between(0.9, 2.1);
        ctx.globalAlpha = between(0.45, 1);
        ctx.fillStyle = rnd() < 0.7 ? "#ffe3a3" : "#fff6dc";
        ctx.shadowColor = "rgba(255,210,120,0.9)";
        ctx.shadowBlur = r * 4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (effect === "bokeh") {
      ctx.globalCompositeOperation = "screen";
      const count = Math.round(10 * k);
      for (let i = 0; i < count; i++) {
        const r = between(18, 70);
        const { x, y } = spot();
        const color = rnd() < 0.65 ? theme.accent2 : theme.accent;
        const a = between(0.1, 0.22);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(color, a * 0.8));
        g.addColorStop(0.82, rgba(color, a));
        g.addColorStop(0.93, rgba(color, a * 1.5));
        g.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (effect === "flare") {
      // A soft lens flare from the top right: glow, a long thin streak and ghosts.
      ctx.globalCompositeOperation = "screen";
      const sx = W * between(0.74, 0.9);
      const sy = H * between(0.08, 0.2);
      const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 190);
      glow.addColorStop(0, `rgba(255,255,255,${(0.55 * Math.min(1, k)).toFixed(2)})`);
      glow.addColorStop(0.18, rgba(theme.accent, 0.3 * Math.min(1, k)));
      glow.addColorStop(1, rgba(theme.accent, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(sx - 200, sy - 200, 400, 400);
      const streak = ctx.createLinearGradient(sx - W * 0.32, sy, sx + W * 0.32, sy);
      streak.addColorStop(0, "rgba(255,255,255,0)");
      streak.addColorStop(0.5, `rgba(255,255,255,${(0.35 * Math.min(1, k)).toFixed(2)})`);
      streak.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = streak;
      ctx.fillRect(sx - W * 0.32, sy - 1.5, W * 0.64, 3);
      const cx = W * 0.5;
      const cy = H * 0.55;
      for (const [t, r, a] of [[0.35, 26, 0.12], [0.62, 14, 0.18], [0.9, 48, 0.08], [1.25, 22, 0.12], [1.5, 64, 0.06]] as const) {
        const gx = sx + (cx - sx) * t;
        const gy = sy + (cy - sy) * t;
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
        g.addColorStop(0, rgba(theme.accent2, a * k));
        g.addColorStop(0.85, rgba(theme.accent2, a * 0.8 * k));
        g.addColorStop(1, rgba(theme.accent2, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (effect === "rays") {
      ctx.globalCompositeOperation = "screen";
      const beams = Math.round(3 * k) + 2;
      const ox = W * between(0.82, 1.02);
      for (let i = 0; i < beams; i++) {
        const angle = between(Math.PI * 0.58, Math.PI * 0.92);
        const spread = between(0.025, 0.07);
        const len = W * 1.4;
        const g = ctx.createLinearGradient(ox, -20, ox + Math.cos(angle) * len, -20 + Math.sin(angle) * len);
        g.addColorStop(0, "rgba(255,246,225,0.16)");
        g.addColorStop(0.6, "rgba(255,246,225,0.05)");
        g.addColorStop(1, "rgba(255,246,225,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(ox, -20);
        ctx.lineTo(ox + Math.cos(angle - spread) * len, -20 + Math.sin(angle - spread) * len);
        ctx.lineTo(ox + Math.cos(angle + spread) * len, -20 + Math.sin(angle + spread) * len);
        ctx.closePath();
        ctx.fill();
      }
    } else if (effect === "embers") {
      // Glowing sparks rising from the bottom, each with a short fading trail.
      ctx.globalCompositeOperation = "screen";
      const count = Math.round(26 * k);
      for (let i = 0; i < count; i++) {
        const { x, y } = spot(H * 0.25, H);
        const r = between(1.2, 3.2);
        const color = rnd() < 0.6 ? "#ffb15a" : "#ff6a2b";
        const trail = between(10, 34);
        const drift = between(-8, 8);
        const g = ctx.createLinearGradient(x, y, x + drift, y + trail);
        g.addColorStop(0, rgba(color, 0.7));
        g.addColorStop(1, rgba(color, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = r * 0.9;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + drift, y + trail);
        ctx.stroke();
        ctx.globalAlpha = between(0.6, 1);
        ctx.fillStyle = "#fff1d6";
        ctx.shadowColor = color;
        ctx.shadowBlur = r * 5;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    } else if (effect === "shooting") {
      // A few thin streaks across the sky, bright at the head.
      ctx.globalCompositeOperation = "screen";
      const count = Math.max(2, Math.round(3 * k));
      for (let i = 0; i < count; i++) {
        const x = between(W * 0.4, W);
        const y = between(10, H * 0.55);
        const len = between(110, 240);
        const a = Math.PI * between(0.78, 0.86);
        const tx = x - Math.cos(a) * len;
        const ty = y - Math.sin(a) * len;
        const g = ctx.createLinearGradient(tx, ty, x, y);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(1, "rgba(255,255,255,0.85)");
        ctx.strokeStyle = g;
        ctx.lineWidth = between(1.2, 2.2);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = rgba(theme.accent2, 0.9);
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    } else if (effect === "mist") {
      // Coloured haze rising from the bottom edge.
      ctx.globalCompositeOperation = "screen";
      const band = ctx.createLinearGradient(0, H, 0, H * 0.5);
      band.addColorStop(0, rgba(theme.accent2, 0.26 * Math.min(1.3, k)));
      band.addColorStop(1, rgba(theme.accent2, 0));
      ctx.fillStyle = band;
      ctx.fillRect(0, H * 0.5, W, H * 0.5);
      const blobs = Math.round(4 * k) + 2;
      for (let i = 0; i < blobs; i++) {
        const x = between(-80, W + 80);
        const y = between(H * 0.72, H * 1.05);
        const r = between(120, 240);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(rnd() < 0.7 ? theme.accent2 : theme.accent, between(0.08, 0.16)));
        g.addColorStop(1, rgba(theme.accent2, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    } else if (effect === "bubbles") {
      // Clear soap bubbles: barely-there body, thin iridescent rim, a soft highlight.
      const count = Math.round(10 * k);
      for (let i = 0; i < count; i++) {
        const r = rnd() < 0.35 ? between(4, 9) : between(10, 32);
        const { x, y } = spot();
        const depth = between(0.55, 1);
        const body = ctx.createRadialGradient(x, y, r * 0.6, x, y, r);
        body.addColorStop(0, "rgba(255,255,255,0)");
        body.addColorStop(1, `rgba(220,240,255,${(0.14 * depth).toFixed(3)})`);
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        const rim = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
        rim.addColorStop(0, `rgba(255,170,230,${(0.62 * depth).toFixed(3)})`);
        rim.addColorStop(0.5, `rgba(255,255,255,${(0.38 * depth).toFixed(3)})`);
        rim.addColorStop(1, `rgba(140,220,255,${(0.62 * depth).toFixed(3)})`);
        ctx.strokeStyle = rim;
        ctx.lineWidth = Math.max(0.8, r * 0.035);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${(0.6 * depth).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(x - r * 0.4, y - r * 0.42, r * 0.17, r * 0.08, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (effect === "sakura") {
      const count = Math.round(13 * k);
      for (let i = 0; i < count; i++) {
        const near = rnd() < 0.3;
        const s = near ? between(9, 13) : between(4, 8);
        const { x, y } = spot();
        ctx.save();
        ctx.globalAlpha = near ? 0.85 : between(0.4, 0.65);
        ctx.translate(x, y);
        ctx.rotate(between(0, Math.PI * 2));
        ctx.scale(1, between(0.55, 1));
        const g = ctx.createLinearGradient(0, -s, 0, s);
        g.addColorStop(0, "#ffe1ec");
        g.addColorStop(1, "#ff9cc4");
        ctx.fillStyle = g;
        ctx.shadowColor = "rgba(255,130,180,0.45)";
        ctx.shadowBlur = near ? 6 : 2;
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
      const count = Math.round(36 * k);
      for (let i = 0; i < count; i++) {
        const near = rnd() < 0.12;
        const r = near ? between(3, 5) : between(0.8, 2.2);
        const { x, y } = spot();
        ctx.fillStyle = `rgba(255,255,255,${(near ? between(0.3, 0.45) : between(0.45, 0.85)).toFixed(2)})`;
        ctx.shadowColor = "rgba(255,255,255,0.7)";
        ctx.shadowBlur = near ? r * 3 : r * 2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  });
  ctx.restore();
}

// A small picture of one effect over the theme's colours (for its button).
// The canvas should be 9:5 or wider.
export function drawEffectPreview(canvas: HTMLCanvasElement, effect: EffectKey, themeKey: BannerThemeKey) {
  const theme = BANNER_THEMES[themeKey] ?? BANNER_THEMES.royal;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = BANNER_WIDTH;
  const H = BANNER_HEADER_HEIGHT;
  // The right half of the header (where most effects gather), enlarged.
  const s = canvas.width / (W / 2);
  ctx.setTransform(s, 0, 0, s, -(W / 2) * s, -60 * s);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, theme.bgTop);
  g.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  drawEffects(ctx, { ...DEFAULT_DESIGN, effects: [effect], effectAmount: 2, effectSeed: 11 }, theme, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// Frames for the showcase cards: border colours (top-left to bottom-right),
// and the glow around the card.
export const FEATURED_FRAMES = {
  gold: { label: "ทองหรู", stops: ["#fff3c4", "#e8b64a", "#9c6b16", "#f6d98a"], glow: "rgba(232,182,74,0.85)" },
  neon: { label: "นีออน", stops: ["#5ef0ff", "#a855f7", "#ff4fd8", "#5ef0ff"], glow: "rgba(94,240,255,0.9)" },
  diamond: { label: "เพชร", stops: ["#ffffff", "#c9ecff", "#7aa7d8", "#ffffff"], glow: "rgba(180,225,255,0.9)" },
  fire: { label: "เพลิง", stops: ["#ffe08a", "#ff7a1a", "#d6201f", "#ffb347"], glow: "rgba(255,110,30,0.9)" },
  violet: { label: "ม่วง OSCAR", stops: ["#e3d8ff", "#8b5cff", "#3b1594", "#b49cff"], glow: "rgba(124,77,255,0.9)" },
  rainbow: { label: "รุ้งโฮโลแกรม", stops: ["#ff5f6d", "#ffc371", "#47e891", "#36c5ff", "#a66bff", "#ff5fd2"], glow: "rgba(255,255,255,0.75)" },
} as const;
export type FeaturedFrame = keyof typeof FEATURED_FRAMES;
export const MAX_FEATURED = 8;
// Tallest a highlighted card may be at each size (header is 600px tall).
export const FEATURED_SIZES = [
  { value: 1, label: "เล็ก", maxH: 200 },
  { value: 2, label: "กลาง", maxH: 280 },
  { value: 3, label: "ใหญ่", maxH: 400 },
] as const;
function featuredMaxH(design: BannerDesign) {
  return (FEATURED_SIZES.find((f) => f.value === design.featuredSize) ?? FEATURED_SIZES[1]).maxH;
}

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
// gradient border, a thin inner highlight, a gem on top and corner sparkles.
// (No name plate: the skin card art already shows its name.)
function drawFeaturedCard(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  skin: BannerSkin,
  x: number,
  y: number,
  w: number,
  h: number,
  style: FeaturedFrame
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
  // Shine across the top
  const shine = ctx.createLinearGradient(x, y, x, y + h * 0.35);
  shine.addColorStop(0, "rgba(255,255,255,0.22)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = shine;
  ctx.fillRect(x, y, w, h * 0.35);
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
  sparkle(ctx, x + bw * 1.8, y + h - bw * 1.8, Math.max(4, w * 0.045), "#ffffff");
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
  featured: "ไฮไลท์สกินตัวแพง",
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
  // Draw only the background, characters and frame (for looking at the scene).
  sceneOnly?: boolean;
};

export type BannerWatermark = { text: string; brand: string; suffix: string };

export const BANNER_WIDTH = 1080;
// Header is a fixed 1080x600 so the background cropper can match it exactly.
export const BANNER_HEADER_HEIGHT = 600;
export const MAX_HEADER_EXTRA = 320;
// The header's height for a design: 600px, plus what AI arrange added.
export function headerHeight(design: { headerExtra?: number }) {
  return BANNER_HEADER_HEIGHT + Math.min(MAX_HEADER_EXTRA, Math.max(0, Math.round(design.headerExtra ?? 0)));
}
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
  aura = 0,
  // A wide soft shadow around the letters (big text), so it reads over a busy picture.
  halo = false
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
  if (halo) {
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.shadowColor = textGlow;
    ctx.shadowBlur = s * 0.4;
    ctx.fillStyle = textGlow;
    let hx = x;
    for (let pass = 0; pass < 2; pass++) {
      hx = x;
      for (const r of runs) {
        ctx.font = `${weight} ${Math.round(s * (r.scale ?? 1))}px ${font}`;
        ctx.fillText(r.text, hx, y);
        hx += ctx.measureText(r.text).width;
      }
    }
    ctx.restore();
  }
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

// --- Templates (design.style) -------------------------------------------------
//
// A template is a whole header design: where each part sits (its own
// arrangement, not just colours), the panels behind the text, the plates under
// the big numbers, the border and the lines between the skins. "classic" is the
// free-form header that "AI จัดเรียง" arranges.

type Rect = { x: number; y: number; w: number; h: number };
type PlateKind = "plaque" | "slant" | "white" | "rule";
type Theme = (typeof BANNER_THEMES)[BannerThemeKey];
type LayoutMap = Partial<Record<LayoutKey, Placement>>;

// Width of a line of runs at the size drawRuns will end up using.
function measureRuns(ctx: CanvasRenderingContext2D, runs: Run[], size: number, maxW: number, font: string, weight: number) {
  let s = size;
  const measure = () => {
    let w = 0;
    for (const r of runs) {
      ctx.font = `${weight} ${Math.round(s * (r.scale ?? 1))}px ${font}`;
      w += ctx.measureText(r.text).width;
    }
    return w;
  };
  let w = measure();
  while (s > 22 && w > maxW) {
    s -= 2;
    w = measure();
  }
  return { w, s };
}

function slantPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, skew: number) {
  ctx.beginPath();
  ctx.moveTo(x + skew, y);
  ctx.lineTo(x + w + skew, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
}

function metal(ctx: CanvasRenderingContext2D, theme: Theme, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, tint(theme.accent, 0.5));
  g.addColorStop(0.5, theme.accent);
  g.addColorStop(1, tint(theme.accent, -0.3));
  return g;
}

// The plate behind the big title or the price.
function drawPlate(ctx: CanvasRenderingContext2D, kind: PlateKind, r: Rect, theme: Theme) {
  ctx.save();
  if (kind === "plaque") {
    roundRect(ctx, r.x, r.y, r.w, r.h, 16);
    const fill = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    fill.addColorStop(0, "rgba(12,9,22,0.84)");
    fill.addColorStop(1, "rgba(12,9,22,0.62)");
    ctx.fillStyle = fill;
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 24;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = metal(ctx, theme, r.x, r.y, r.x + r.w, r.y + r.h);
    ctx.stroke();
    roundRect(ctx, r.x + 7, r.y + 7, r.w - 14, r.h - 14, 11);
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(theme.accent, 0.45);
    ctx.stroke();
  } else if (kind === "slant") {
    const skew = r.h * 0.24;
    slantPath(ctx, r.x - skew * 0.6, r.y, r.w + skew * 1.2, r.h, skew);
    ctx.fillStyle = "rgba(4,6,16,0.86)";
    ctx.fill();
    slantPath(ctx, r.x - skew * 0.6, r.y, 14, r.h, skew);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.fillRect(r.x - skew * 0.6, r.y + r.h - 6, r.w + skew * 0.8, 6);
  } else if (kind === "white") {
    ctx.fillStyle = tint(theme.accent, -0.15);
    ctx.fillRect(r.x + 12, r.y + 12, r.w, r.h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(r.x, r.y, r.w, r.h);
  } else {
    // A fine rule under the text with a small diamond at its start.
    const y = r.y + r.h - 2;
    const line = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0);
    line.addColorStop(0, rgba(theme.accent, 0.95));
    line.addColorStop(1, rgba(theme.accent, 0));
    ctx.fillStyle = line;
    ctx.fillRect(r.x, y - 1, r.w, 2);
    ctx.translate(r.x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = theme.accent;
    ctx.fillRect(-5, -5, 10, 10);
  }
  ctx.restore();
}

// A black-and-white copy of the header picture.
function grayscale(img: HTMLImageElement, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) return null;
  drawCover(g, img, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    const y = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    const v = Math.max(0, Math.min(255, (y - 128) * 1.2 + 118));
    px[i] = px[i + 1] = px[i + 2] = v;
  }
  g.putImageData(data, 0, 0);
  return c;
}

function cornerMarks(ctx: CanvasRenderingContext2D, W: number, H: number, inset: number, len: number, width: number, which = [0, 1, 2, 3]) {
  const corner = (x: number, y: number, dx: number, dy: number) => {
    ctx.fillRect(x, y, dx * len, dy * width);
    ctx.fillRect(x, y, dx * width, dy * len);
  };
  const all: [number, number, number, number][] = [
    [inset, inset, 1, 1],
    [W - inset, inset, -1, 1],
    [inset, H - inset, 1, -1],
    [W - inset, H - inset, -1, -1],
  ];
  for (const i of which) corner(...all[i]);
}

// Arrangement helpers: put a part (its box from an unarranged render) into a rect.
type Align = "left" | "center" | "right";
function putIn(layout: LayoutMap, b: BannerBox | undefined, r: Rect, align: Align = "left", vAlign: "top" | "middle" | "bottom" = "top", maxScale = 1) {
  if (!b) return 0;
  const s = Math.max(0.2, Math.min(maxScale, r.w / b.w, r.h / b.h));
  const w = b.w * s;
  const h = b.h * s;
  const x = align === "left" ? r.x : align === "center" ? r.x + (r.w - w) / 2 : r.x + r.w - w;
  const y = vAlign === "top" ? r.y : vAlign === "middle" ? r.y + (r.h - h) / 2 : r.y + r.h - h;
  layout[b.key] = { scale: Math.round(s * 1000) / 1000, dx: x - b.ax - (b.x - b.ax) * s, dy: y - b.ay - (b.y - b.ay) * s };
  return h;
}
// Parts one under another in a rect (from the top, or from the bottom), each as
// wide as fits up to maxScale, all shrunk together when they are too tall.
function stackIn(layout: LayoutMap, parts: (BannerBox | undefined)[], r: Rect, align: Align, from: "top" | "bottom" = "top", gap = 10, maxScale = 1) {
  const bs = parts.filter((b): b is BannerBox => Boolean(b));
  if (!bs.length) return { top: from === "top" ? r.y : r.y + r.h, bottom: from === "top" ? r.y : r.y + r.h };
  const sc = bs.map((b) => Math.min(maxScale, r.w / b.w));
  const tall = bs.reduce((sum, b, i) => sum + b.h * sc[i], 0);
  const room = r.h - gap * (bs.length - 1);
  const f = tall > room ? room / tall : 1;
  const total = tall * f + gap * (bs.length - 1);
  let y = from === "top" ? r.y : r.y + r.h - total;
  const top = y;
  bs.forEach((b, i) => {
    const s = sc[i] * f;
    putIn(layout, b, { x: r.x, y, w: r.w, h: b.h * s }, align, "top", s);
    y += b.h * s + gap;
  });
  return { top, bottom: top + total };
}
// Accessories and pasted pictures in rows inside a rect, as big as fit (up to
// maxH tall each), each row centred or from the left.
function packDecos(layout: LayoutMap, boxes: BannerBox[], r: Rect, align: "left" | "center" = "left", maxH = 120) {
  const bs = boxes.filter((b) => b.key.startsWith("deco-") || b.key.startsWith("pic-"));
  if (!bs.length || r.w < 40 || r.h < 30) return;
  const gap = 10;
  const rowsAt = (h: number) => {
    const rows: { b: BannerBox; w: number }[][] = [[]];
    let x = 0;
    for (const b of bs) {
      const w = Math.min(b.w * 1.4, (b.w / b.h) * h);
      if (x > 0 && x + w > r.w) {
        rows.push([]);
        x = 0;
      }
      rows[rows.length - 1].push({ b, w });
      x += w + gap;
    }
    return rows;
  };
  let h = Math.min(r.h, maxH);
  while (h > 26) {
    const n = rowsAt(h).length;
    if (n * h + (n - 1) * gap <= r.h) break;
    h -= 4;
  }
  const rows = rowsAt(h);
  const total = rows.length * h + (rows.length - 1) * gap;
  let y = r.y + (r.h - total) / 2;
  for (const row of rows) {
    const rowW = row.reduce((sum, c) => sum + c.w, 0) + gap * (row.length - 1);
    let x = align === "center" ? r.x + (r.w - rowW) / 2 : r.x;
    for (const { b, w } of row) {
      const s = w / b.w;
      putIn(layout, b, { x, y: y + (h - b.h * s) / 2, w, h: b.h * s }, "left", "top", s);
      x += w + gap;
    }
    y += h + gap;
  }
}

type TemplateDef = {
  label: string;
  desc: string;
  // Extra header height (the header is 600px + this), and more when there are accessories.
  extra: number;
  decoExtra: number;
  // Highlighted skins shown when the customer has not picked any, and the most it shows.
  cards: number;
  maxCards: number;
  plate: { title: PlateKind | null; price: PlateKind | null };
  gray?: boolean;
  // Where the highlighted cards go, and in at most how many rows.
  featured: (W: number, H: number, decos: boolean) => Rect & { rows: number };
  // Drawn over the picture, under everything else.
  panel?: (ctx: CanvasRenderingContext2D, theme: Theme, W: number, H: number) => void;
  // Drawn over the whole header at the end.
  frame?: (ctx: CanvasRenderingContext2D, theme: Theme, W: number, H: number) => void;
  grid: { color: (t: Theme) => string; width: number; under: number } | null;
  arrange: (byKey: Map<string, BannerBox>, boxes: BannerBox[], W: number, H: number, decos: boolean) => LayoutMap;
  // Colours and effects the template starts with.
  preset: Pick<BannerDesign, "theme" | "featuredFrame" | "effects" | "effectAmount" | "auraLevel">;
};

const T_ = (byKey: Map<string, BannerBox>, k: string) => byKey.get(k);

export const TEMPLATES: Record<Exclude<BannerStyle, "classic">, TemplateDef> = {
  showcase: {
    label: "โชว์เคส",
    desc: "การ์ดสกินแถวใหญ่เต็มด้านบน แถบตัวเลขและราคาด้านล่าง",
    extra: 140,
    decoExtra: 130,
    cards: 5,
    maxCards: 6,
    plate: { title: null, price: null },
    featured: (W, H, decos) => ({ x: 34, y: 74, w: W - 68, h: H - 74 - 266 - (decos ? 136 : 0), rows: 2 }),
    panel: (ctx, theme, W, H) => {
      const r = { x: 22, y: H - 252, w: W - 44, h: 230 };
      ctx.save();
      roundRect(ctx, r.x, r.y, r.w, r.h, 20);
      const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
      g.addColorStop(0, "rgba(10,8,20,0.88)");
      g.addColorStop(1, "rgba(10,8,20,0.72)");
      ctx.fillStyle = g;
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 30;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 3;
      ctx.strokeStyle = metal(ctx, theme, r.x, 0, r.x + r.w, 0);
      ctx.stroke();
      // Divider between the numbers and the price.
      ctx.fillStyle = rgba(theme.accent, 0.5);
      ctx.fillRect(W * 0.56, r.y + 30, 2, r.h - 60);
      ctx.restore();
    },
    frame: (ctx, theme, W, H) => {
      ctx.save();
      ctx.strokeStyle = metal(ctx, theme, 0, 0, W, H);
      ctx.lineWidth = 5;
      ctx.strokeRect(10, 10, W - 20, H - 20);
      ctx.restore();
    },
    grid: { color: (t) => t.accent, width: 3, under: 6 },
    arrange: (byKey, boxes, W, H) => {
      const L: LayoutMap = {};
      const y0 = H - 236;
      putIn(L, T_(byKey, "code"), { x: 40, y: 18, w: 460, h: 46 }, "left", "middle");
      stackIn(L, [T_(byKey, "title"), T_(byKey, "stats"), T_(byKey, "chips")], { x: 54, y: y0, w: W * 0.56 - 80, h: 200 }, "left", "top", 8);
      const right = { x: W * 0.56 + 26, w: W - 54 - (W * 0.56 + 26) };
      stackIn(L, [T_(byKey, "installment"), T_(byKey, "price"), T_(byKey, "detail")], { x: right.x, y: y0, w: right.w, h: 200 }, "center", "top", 6, 1.1);
      packDecos(L, boxes, { x: 40, y: H - 266 - 128, w: W - 80, h: 118 }, "center", 110);
      return L;
    },
    preset: { theme: "blackGold", featuredFrame: "gold", effects: ["sparkles", "glitter"], effectAmount: 2, auraLevel: 0.6 },
  },
  spotlight: {
    label: "สปอตไลต์",
    desc: "ทุกอย่างอยู่กลาง ตัวเลขใหญ่ด้านบน การ์ดกลางป้าย ราคาเด่นด้านล่าง",
    extra: 170,
    decoExtra: 120,
    cards: 3,
    maxCards: 5,
    plate: { title: null, price: "plaque" },
    featured: (W, H, decos) => ({ x: 70, y: 300 + (decos ? 124 : 0), w: W - 140, h: H - 300 - 210 - (decos ? 124 : 0), rows: 1 }),
    panel: (ctx, theme, W, H) => {
      ctx.save();
      const v = ctx.createRadialGradient(W / 2, H * 0.45, 80, W / 2, H * 0.45, W * 0.75);
      v.addColorStop(0, rgba(theme.accent, 0.16));
      v.addColorStop(0.45, "rgba(0,0,0,0.15)");
      v.addColorStop(1, "rgba(0,0,0,0.78)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
      // Two soft beams from the top corners toward the middle.
      ctx.globalCompositeOperation = "screen";
      for (const side of [-1, 1]) {
        const x0 = W / 2 + side * W * 0.55;
        const g = ctx.createLinearGradient(x0, 0, W / 2, H * 0.7);
        g.addColorStop(0, rgba(theme.accent, 0.28));
        g.addColorStop(1, rgba(theme.accent, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x0 - 60, 0);
        ctx.lineTo(x0 + 60, 0);
        ctx.lineTo(W / 2 + side * 140, H * 0.75);
        ctx.lineTo(W / 2 + side * 20, H * 0.75);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },
    frame: (ctx, theme, W, H) => {
      ctx.save();
      ctx.fillStyle = theme.accent;
      cornerMarks(ctx, W, H, 16, 70, 5);
      ctx.restore();
    },
    grid: { color: (t) => rgba(t.accent, 0.8), width: 2, under: 4 },
    arrange: (byKey, boxes, W, H) => {
      const L: LayoutMap = {};
      stackIn(L, [T_(byKey, "code"), T_(byKey, "title"), T_(byKey, "stats"), T_(byKey, "chips")], { x: 110, y: 26, w: W - 220, h: 262 }, "center", "top", 8, 1.15);
      stackIn(L, [T_(byKey, "installment"), T_(byKey, "price"), T_(byKey, "detail")], { x: 150, y: H - 200, w: W - 300, h: 180 }, "center", "bottom", 6, 1.1);
      packDecos(L, boxes, { x: 70, y: 302, w: W - 140, h: 112 }, "center", 104);
      return L;
    },
    preset: { theme: "blackPurple", featuredFrame: "violet", effects: ["rays", "glitter"], effectAmount: 2, auraLevel: 0.7 },
  },
  split: {
    label: "แบ่งข้าง",
    desc: "แผงทึบด้านซ้ายรวมข้อมูลทั้งหมด การ์ดสกินเต็มด้านขวา",
    extra: 100,
    decoExtra: 40,
    cards: 4,
    maxCards: 6,
    plate: { title: null, price: null },
    featured: (W, H) => ({ x: 560, y: 36, w: W - 590, h: H - 72, rows: 2 }),
    panel: (ctx, theme, W, H) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(540, 0);
      ctx.lineTo(480, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, rgba(theme.bgTop, 0.96));
      g.addColorStop(1, rgba(theme.bgBottom, 0.96));
      ctx.fillStyle = g;
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 40;
      ctx.fill();
      ctx.shadowBlur = 0;
      // Accent edge along the slant.
      ctx.beginPath();
      ctx.moveTo(540, 0);
      ctx.lineTo(552, 0);
      ctx.lineTo(492, H);
      ctx.lineTo(480, H);
      ctx.closePath();
      ctx.fillStyle = metal(ctx, theme, 540, 0, 480, H);
      ctx.fill();
      ctx.restore();
    },
    grid: { color: (t) => t.accent, width: 2, under: 6 },
    arrange: (byKey, boxes, W, H) => {
      const L: LayoutMap = {};
      const top = stackIn(L, [T_(byKey, "code"), T_(byKey, "title"), T_(byKey, "stats"), T_(byKey, "chips")], { x: 40, y: 34, w: 430, h: H * 0.5 }, "left", "top", 10);
      const bottom = stackIn(L, [T_(byKey, "installment"), T_(byKey, "price"), T_(byKey, "detail")], { x: 40, y: H * 0.56, w: 420, h: H * 0.44 - 30 }, "left", "bottom", 6);
      packDecos(L, boxes, { x: 40, y: top.bottom + 16, w: 420, h: bottom.top - top.bottom - 32 });
      return L;
    },
    preset: { theme: "blackBlue", featuredFrame: "diamond", effects: ["bokeh"], effectAmount: 2, auraLevel: 0.4 },
  },
  magazine: {
    label: "นิตยสาร",
    desc: "รหัสไอดีตัวโตเต็มหัวแบบปกนิตยสาร ราคาบนป้ายขาว การ์ดเรียงด้านขวา",
    extra: 130,
    decoExtra: 60,
    cards: 3,
    maxCards: 3,
    plate: { title: null, price: "white" },
    featured: (W, H) => ({ x: W - 400, y: 176, w: 366, h: H - 206, rows: 3 }),
    panel: (ctx, theme, W, H) => {
      ctx.save();
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, "rgba(0,0,0,0.55)");
      g.addColorStop(0.6, "rgba(0,0,0,0.1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(34, 150, W - 68, 4);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(34, 160, 220, 8);
      ctx.restore();
    },
    grid: { color: () => "#ffffff", width: 6, under: 8 },
    arrange: (byKey, boxes, W, H) => {
      const L: LayoutMap = {};
      // The product code is the masthead; without one the title takes its place.
      const code = T_(byKey, "code");
      const mast = code ?? T_(byKey, "title");
      putIn(L, mast, { x: 34, y: 14, w: W - 68, h: 128 }, "left", "bottom", 3);
      const top = stackIn(L, [code ? T_(byKey, "title") : undefined, T_(byKey, "stats"), T_(byKey, "chips")], { x: 34, y: 188, w: W - 470, h: 230 }, "left", "top", 10);
      const bottom = stackIn(L, [T_(byKey, "installment"), T_(byKey, "price"), T_(byKey, "detail")], { x: 40, y: H - 230, w: W - 480, h: 210 }, "left", "bottom", 14);
      packDecos(L, boxes, { x: 34, y: top.bottom + 14, w: W - 470, h: bottom.top - top.bottom - 28 });
      return L;
    },
    preset: { theme: "blackPink", featuredFrame: "rainbow", effects: ["flare"], effectAmount: 1, auraLevel: 0 },
  },
  scoreboard: {
    label: "สกอร์บอร์ด",
    desc: "แถบตัวเลขเต็มความกว้างด้านบน การ์ดแถวกลาง ราคาในป้ายเฉียงมุมขวา",
    extra: 130,
    decoExtra: 120,
    cards: 5,
    maxCards: 6,
    plate: { title: null, price: "slant" },
    featured: (W, H, decos) => ({ x: 40, y: 176, w: W - 80, h: H - 176 - 270 - (decos ? 120 : 0), rows: 1 }),
    panel: (ctx, theme, W) => {
      ctx.save();
      slantPath(ctx, -40, 20, W + 40, 136, 30);
      ctx.fillStyle = "rgba(4,6,16,0.86)";
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.fillRect(0, 150, W, 6);
      // Racing stripes at both ends of the band.
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.9 - i * 0.28;
        slantPath(ctx, 26 + i * 30, 34, 16, 108, 24);
        ctx.fill();
        slantPath(ctx, W - 70 - i * 30, 34, 16, 108, 24);
        ctx.fill();
      }
      ctx.restore();
    },
    frame: (ctx, theme, W, H) => {
      ctx.save();
      ctx.fillStyle = theme.accent;
      cornerMarks(ctx, W, H, 12, 100, 8, [2, 3]);
      ctx.restore();
    },
    grid: { color: (t) => rgba(t.accent, 0.9), width: 2, under: 6 },
    arrange: (byKey, boxes, W, H) => {
      const L: LayoutMap = {};
      putIn(L, T_(byKey, "title"), { x: 140, y: 30, w: W - 280, h: 116 }, "center", "middle", 1.2);
      stackIn(L, [T_(byKey, "stats"), T_(byKey, "chips"), T_(byKey, "code")], { x: 40, y: H - 250, w: 470, h: 230 }, "left", "bottom", 10);
      stackIn(L, [T_(byKey, "installment"), T_(byKey, "price"), T_(byKey, "detail")], { x: W - 520, y: H - 250, w: 480, h: 230 }, "right", "bottom", 10);
      packDecos(L, boxes, { x: 40, y: H - 270 - 112, w: W - 80, h: 104 }, "center", 100);
      return L;
    },
    preset: { theme: "blackRed", featuredFrame: "fire", effects: ["embers", "flare"], effectAmount: 2, auraLevel: 0.7 },
  },
  noir: {
    label: "มินิมอล",
    desc: "ภาพขาวดำ เส้นทองบาง ราคากลางป้าย ชื่อใหญ่ด้านล่าง การ์ดเรียงขวา",
    extra: 60,
    decoExtra: 110,
    cards: 3,
    maxCards: 3,
    gray: true,
    plate: { title: null, price: "rule" },
    featured: (W, H) => ({ x: W - 320, y: 44, w: 276, h: H - 88, rows: 3 }),
    frame: (ctx, theme, W, H) => {
      ctx.save();
      ctx.strokeStyle = rgba(theme.accent, 0.75);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(20, 20, W - 40, H - 40);
      ctx.fillStyle = theme.accent;
      cornerMarks(ctx, W, H, 12, 60, 4);
      ctx.restore();
    },
    grid: { color: (t) => rgba(t.accent, 0.6), width: 2, under: 3 },
    arrange: (byKey, boxes, W, H) => {
      const L: LayoutMap = {};
      const colW = W - 400;
      putIn(L, T_(byKey, "code"), { x: 48, y: 40, w: colW, h: 40 }, "left", "middle");
      const mid = stackIn(L, [T_(byKey, "installment"), T_(byKey, "price"), T_(byKey, "detail")], { x: 48, y: 110, w: colW, h: 220 }, "left", "top", 10, 1.15);
      const low = stackIn(L, [T_(byKey, "title"), T_(byKey, "stats"), T_(byKey, "chips")], { x: 48, y: H - 260, w: colW, h: 228 }, "left", "bottom", 8, 1.15);
      packDecos(L, boxes, { x: 48, y: mid.bottom + 14, w: colW, h: low.top - mid.bottom - 28 });
      return L;
    },
    preset: { theme: "blackGold", featuredFrame: "diamond", effects: ["mist"], effectAmount: 1, auraLevel: 0.2 },
  },
};

// Lines between the skins and under the header for a template.
function drawGridLines(ctx: CanvasRenderingContext2D, theme: Theme, count: number, cols: number, top: number, tileH: number, W: number) {
  const look = styleKey === "classic" ? null : TEMPLATES[styleKey].grid;
  if (!look || count === 0) return;
  const rows = Math.ceil(count / cols);
  ctx.save();
  ctx.fillStyle = look.color(theme);
  for (let r = 0; r < rows; r++) {
    const inRow = Math.min(cols, count - r * cols);
    const y = top + r * tileH;
    if (r > 0) ctx.fillRect(0, y - look.width / 2, W, look.width);
    for (let c = 1; c <= inRow - (inRow === cols ? 1 : 0); c++) {
      const x = Math.round((c * W) / cols);
      ctx.fillRect(x - look.width / 2, y, look.width, tileH);
    }
  }
  ctx.fillRect(0, top - look.under / 2, W, look.under);
  ctx.restore();
}

// Every part of the header put in its place for the design's template (its
// colours are left as they are).
export async function templateLayout(design: BannerDesign, skins: BannerSkin[], fontFamily: string): Promise<BannerDesign> {
  const key = design.style;
  if (!key || key === "classic" || !(key in TEMPLATES)) return design;
  const def = TEMPLATES[key];
  const decos = (design.decorations ?? []).length + (design.stickers ?? []).length > 0;
  const base: BannerDesign = { ...design, layout: {}, headerExtra: def.extra + (decos ? def.decoExtra : 0) };
  const boxes = await renderBanner(document.createElement("canvas"), { design: base, skins, fontFamily, watermark: null, preview: false });
  const layout = def.arrange(new Map(boxes.map((b) => [b.key, b])), boxes, BANNER_WIDTH, headerHeight(base), decos);
  return { ...base, layout };
}

// What picking a template does: its colours and effects, highlighted skins if
// none are picked, and every part put in its place.
export async function applyTemplate(opts: { design: BannerDesign; skins: BannerSkin[]; fontFamily: string; key: BannerStyle }): Promise<BannerDesign> {
  const { skins, fontFamily, key } = opts;
  if (key === "classic") return { ...opts.design, style: "classic", layout: {}, headerExtra: 0 };
  const def = TEMPLATES[key];
  const featured = (opts.design.featured ?? []).length ? opts.design.featured : skins.slice(0, def.cards).map((s) => s.id);
  return templateLayout({ ...opts.design, ...def.preset, style: key, featured }, skins, fontFamily);
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  design: BannerDesign,
  skins: BannerSkin[],
  bg: HTMLImageElement | null,
  font: string,
  heroImgs: { id: string; img: HTMLImageElement }[] = [],
  stickers: { id: string; img: HTMLImageElement }[] = [],
  extras: { d: DecorationPick; img: HTMLImageElement }[] = [],
  featuredCards: { skin: BannerSkin; img: HTMLImageElement | null }[] = [],
  // Only the picture and the characters (used to look at the scene before arranging).
  sceneOnly = false
) {
  const { info } = design;
  const theme = BANNER_THEMES[design.theme] ?? BANNER_THEMES.royal;
  const H = headerHeight(design);
  const innerW = WIDTH - PAD * 2;
  const tpl = styleKey === "classic" ? null : TEMPLATES[styleKey];

  // Background: the visitor's picture, or a themed gradient with soft glows.
  if (bg) {
    const gray = tpl?.gray ? grayscale(bg, WIDTH, H) : null;
    if (gray) ctx.drawImage(gray, 0, 0);
    else drawCover(ctx, bg, 0, 0, WIDTH, H);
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
  const runsBox = (runs: Run[], x: number, y: number, size: number, weight: number, aura = 0, plate: PlateKind | null = null): Rect => {
    if (plate) {
      // White plate: dark text, the accent made deep enough to read on white.
      const poster = plate === "white";
      const shown = poster
        ? runs.map((r) => ({ ...r, color: r.color === theme.accent ? tint(theme.accent, -0.35) : "#16131f" }))
        : runs;
      const { w, s } = measureRuns(ctx, shown, size, innerW, font, weight);
      const padX = plate === "rule" ? 0 : s * 0.26;
      const rect = { x: x - padX, y: y - s * 1.02, w: w + padX * 2, h: s * 1.32 };
      drawPlate(ctx, plate, rect, theme);
      drawRuns(ctx, shown, x, y, size, innerW, font, weight, null, poster ? 0 : aura, !poster && size >= 80);
      return rect;
    }
    const end = drawRuns(ctx, runs, x, y, size, innerW, font, weight, null, aura, size >= 80);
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

  if (sceneOnly) return boxes;

  tpl?.panel?.(ctx, theme, WIDTH, H);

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
  // With highlighted skins taking the right side, kill banners start under the text instead.
  let left = 650;
  let right = WIDTH - 24;
  const small = extras.filter((x) => x.d.kind !== "KILL");
  const kills = extras.filter((x) => x.d.kind === "KILL");
  // Button pictures are 320px squares with the round badge 70% wide (all the same),
  // so a 108px box shows every badge about 76px across.
  const icon = 108;
  const perRow = Math.max(1, Math.floor((right - left + 10) / (icon + 10)));
  small.forEach(({ d, img }, i) => {
    // Items (orb, name card, coupon) fill their whole square, so they are drawn a little
    // smaller than the buttons, with their quantity ("×2,821") on a pill at the corner.
    const box = d.kind === "ITEM" ? 92 : icon;
    const k = Math.min(box / img.naturalWidth, box / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    const x = left + (i % perRow) * (icon + 10) + (icon - w) / 2;
    const y = 24 + Math.floor(i / perRow) * (icon + 10) + (icon - h) / 2;
    place(`deco-${d.id}`, x, y, () => {
      ctx.drawImage(img, x, y, w, h);
      if (d.kind !== "ITEM") return { x, y, w, h };
      const label = `×${Math.max(1, Math.round(d.count ?? 1)).toLocaleString("en-US")}`;
      ctx.save();
      ctx.font = `800 ${Math.round(box * 0.32)}px ${font}`;
      const pw = ctx.measureText(label).width + 20;
      const ph = box * 0.38;
      const px = x + w - pw + 10;
      const py = y + h - ph + 6;
      roundRect(ctx, px, py, pw, ph, ph / 2);
      ctx.fillStyle = "rgba(8,8,22,0.88)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = theme.accent;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, px + pw / 2, py + ph / 2 + 1);
      ctx.restore();
      const x0 = Math.min(x, px);
      const y0 = Math.min(y, py);
      return { x: x0, y: y0, w: Math.max(x + w, px + pw) - x0, h: Math.max(y + h, py + ph) - y0 };
    });
  });
  const smallBottom = small.length ? 24 + Math.ceil(small.length / perRow) * (icon + 10) + 4 : 24;
  let killTop = small.length ? smallBottom : 176;
  if (featuredCards.length) {
    left = PAD;
    right = Math.round(WIDTH * 0.45);
    killTop = 250;
  }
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

  // Highlighted skins: framed cards in the bottom-right corner of the free space
  // on the right (below the buttons), in one to three rows, no taller than the
  // chosen card size, leaving room for everything else; moved as one part.
  // A template shows only as many cards as its place holds well.
  if (tpl) featuredCards = featuredCards.slice(0, tpl.maxCards);
  if (featuredCards.length) {
    // A template has its own place for the cards (centred there, as big as fit).
    const spot = tpl ? tpl.featured(WIDTH, H, extras.length + stickers.length > 0) : null;
    const region = spot ?? { x: Math.round(WIDTH * 0.47), y: smallBottom, w: 0, h: 0 };
    if (!spot) {
      region.w = WIDTH - 24 - region.x;
      region.h = H - 24 - region.y;
    }
    const n = featuredCards.length;
    const gap = 14;
    const aspect = 0.7;
    const maxH = spot ? spot.h : featuredMaxH(design);
    let best = { rows: 1, cols: n, w: 0 };
    for (let r = 1; r <= Math.min(spot ? spot.rows : 3, n); r++) {
      const c = Math.ceil(n / r);
      const w = Math.min(maxH * aspect, (region.w - (c - 1) * gap) / c, ((region.h - (r - 1) * gap) / r) * aspect);
      if (w > best.w) best = { rows: r, cols: c, w };
    }
    const cw = Math.floor(best.w);
    const ch = Math.round(cw / aspect);
    const gw = best.cols * cw + (best.cols - 1) * gap;
    const gh = best.rows * ch + (best.rows - 1) * gap;
    const gx = spot ? region.x + (region.w - gw) / 2 : region.x + region.w - gw;
    const gy = spot ? region.y + (region.h - gh) / 2 : region.y + region.h - gh;
    const style: FeaturedFrame = design.featuredFrame && design.featuredFrame in FEATURED_FRAMES ? design.featuredFrame : "gold";
    place("featured", gx, gy, () => {
      featuredCards.forEach(({ skin, img }, k) => {
        const row = Math.floor(k / best.cols);
        const inRow = Math.min(best.cols, n - row * best.cols);
        const rowX = gx + (gw - (inRow * cw + (inRow - 1) * gap)) / 2;
        drawFeaturedCard(ctx, img, skin, Math.round(rowX + (k % best.cols) * (cw + gap)), Math.round(gy + row * (ch + gap)), cw, ch, style);
      });
      return { x: gx, y: gy, w: gw, h: gh };
    });
  }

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
  place("title", PAD, 72, () => runsBox(bigRuns, PAD, 160, 88, 800, 1, tpl?.plate.title ?? null));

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

  // Rank / VIP / items as chips, wrapping onto more rows within the left 62%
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
        if (cx + w > WIDTH * 0.62 && cx > PAD) {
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
    place("price", PAD, H - 196, () => runsBox(runs, PAD, H - 58, 118, 800, 1, tpl?.plate.price ?? null));
  }
  if (info.detail.trim()) {
    place("detail", PAD, H - 48, () => runsBox([{ text: info.detail.trim(), color: theme.muted }], PAD, H - 18, 28, 500));
  }
  tpl?.frame?.(ctx, theme, WIDTH, H);
  return boxes;
}

// --- Main entry ------------------------------------------------------------

// The shop frame over the header. When the header is taller than 600px the
// frame is cut in three: its top and bottom (with the corner ornaments) keep their
// shape and only the middle strip is stretched.
function drawFrame(ctx: CanvasRenderingContext2D, img: HTMLImageElement, headerH: number) {
  if (headerH === BANNER_HEADER_HEIGHT) {
    ctx.drawImage(img, 0, 0, WIDTH, BANNER_HEADER_HEIGHT);
    return;
  }
  const k = img.naturalHeight / BANNER_HEADER_HEIGHT;
  const part = 260;
  ctx.drawImage(img, 0, 0, img.naturalWidth, part * k, 0, 0, WIDTH, part);
  ctx.drawImage(img, 0, part * k, img.naturalWidth, (BANNER_HEADER_HEIGHT - part * 2) * k, 0, part, WIDTH, headerH - part * 2);
  ctx.drawImage(img, 0, (BANNER_HEADER_HEIGHT - part) * k, img.naturalWidth, part * k, 0, headerH - part, WIDTH, part);
}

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

  const headerH = headerHeight(design);
  // Highlighted skins (drawn as cards in the header).
  const byId = new Map(skins.map((s, i) => [s.id, i]));
  const featured = (design.featured ?? [])
    .map((id) => byId.get(id))
    .filter((i): i is number => i !== undefined)
    .slice(0, MAX_FEATURED);
  const gridTop = headerH;
  const gridH = rows * tileH;
  const footerH = info.contact.trim() || info.note.trim() ? 130 : watermark ? 60 : 0;
  const height = headerH + gridH + footerH;

  canvas.width = WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];

  // Page background below the header
  ctx.fillStyle = theme.bgBottom;
  ctx.fillRect(0, 0, WIDTH, height);

  textGlow = isLightTheme(design.theme) ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.8)";
  auraScale = Math.min(1, Math.max(0, design.auraLevel ?? 0));
  styleKey = design.style && design.style in BANNER_STYLES ? design.style : "classic";
  const stickers = (design.stickers ?? [])
    .map((st, i) => ({ id: st.id, img: stickerImages[i] }))
    .filter((st): st is { id: string; img: HTMLImageElement } => Boolean(st.img));
  const heroes = (await heroImages)
    .map((img, i) => ({ id: shopHeroes[i].id, img }))
    .filter((h): h is { id: string; img: HTMLImageElement } => Boolean(h.img));
  const extras = (await decorationImages)
    .map((img, i) => ({ d: decorations[i], img }))
    .filter((x): x is { d: DecorationPick; img: HTMLImageElement } => Boolean(x.img));
  const featuredCards = featured.map((i) => ({ skin: skins[i], img: images[i] ?? null }));
  const boxes = drawHeader(ctx, design, skins, bgImage, font, heroes, stickers, extras, featuredCards, options.sceneOnly);
  if (frameImage) drawFrame(ctx, frameImage, headerH);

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
  drawGridLines(ctx, theme, skins.length, cols, gridTop, tileH, WIDTH);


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
//   - buttons and other small accessories in a row in the top-right corner;
//   - the highlighted skin cards filling the free space on the right, below them;
//   - pasted pictures in the left gap when there are no kill banners.
// Shop characters are background art: they keep their automatic place behind
// everything and are not moved or shrunk.
// Best grid for kill banners in a w×h box: one or two columns, each banner as
// wide as fits (up to 360px). Returns the cell width (0 if none fits).
function killGrid(kills: BannerBox[], w: number, h: number) {
  const gap = 10;
  let best = { cols: 1, w: 0, rowH: [] as number[], used: 0 };
  for (let cols = 1; cols <= 2; cols++) {
    const rows = Math.ceil(kills.length / cols);
    const cellW = Math.min(360, (w - (cols - 1) * gap) / cols);
    let ratio = 0;
    for (let r = 0; r < rows; r++) ratio += Math.max(...kills.slice(r * cols, r * cols + cols).map((b) => b.h / b.w));
    const cw = Math.min(cellW, (h - (rows - 1) * gap) / ratio);
    if (cw > best.w) {
      const rowH = Array.from({ length: rows }, (_, r) => Math.max(...kills.slice(r * cols, r * cols + cols).map((b) => (b.h / b.w) * cw)));
      best = { cols, w: cw, rowH, used: rowH.reduce((a, x) => a + x, 0) + (rows - 1) * gap };
    }
  }
  return best;
}

type Layout = NonNullable<BannerDesign["layout"]>;
// mirror: text on the right, items on the left. cardsTop: highlight cards above the
// other items in their column instead of below them.
// cardsLeft: the cards go in the left column under the text, the other items on the right.
export type ArrangeVariant = { mirror?: boolean; cardsTop?: boolean; cardsLeft?: boolean };
export type ArrangeResult = {
  layout: Layout;
  f: number; // text scale (1 = natural size)
  killMinW: number; // narrowest kill banner, px
  cardScale: number; // highlight cards' scale (1 = natural)
  invalid?: boolean; // this arrangement cannot work for this content (skip it)
};

// One arrangement of the header's parts (see the notes above); `boxes` are the
// parts where the automatic layout puts them (rendered with no layout).
export function smartLayout(boxes: BannerBox[], design: BannerDesign, opts: ArrangeVariant & { H?: number } = {}): ArrangeResult {
  const W = BANNER_WIDTH;
  const H = opts.H ?? BANNER_HEADER_HEIGHT;
  const layout: Layout = {};
  const byKey = new Map(boxes.map((b) => [b.key, b]));
  // Placement that puts box b with its top-left at (x, y), scaled by s.
  const put = (b: BannerBox, x: number, y: number, s: number) => {
    layout[b.key] = { scale: Math.round(s * 1000) / 1000, dx: x - b.ax - (b.x - b.ax) * s, dy: y - b.ay - (b.y - b.ay) * s };
  };
  const kindOf = (key: string) => design.decorations?.find((d) => `deco-${d.id}` === key)?.kind;
  const pics = boxes.filter((b) => b.key.startsWith("pic-"));
  const kills = boxes.filter((b) => b.key.startsWith("deco-") && kindOf(b.key) === "KILL");
  const smalls = boxes.filter((b) => b.key.startsWith("deco-") && kindOf(b.key) !== "KILL");
  const featuredBox = byKey.get("featured");

  // Safe area: a frame from the shop decorates the edges and corners, so keep clear of them.
  const framed = Boolean(design.items?.frame);
  const L = framed ? 66 : PAD;
  const T = framed ? 46 : 24;
  const R = W - (framed ? 50 : 20);
  const B = H - (framed ? 42 : 16);
  const GAP = 8;

  // Left column: the text, top group and bottom group. If all the text is too tall
  // for the header it shrinks evenly (never below 60%); otherwise it keeps its size.
  const colRight = featuredBox || smalls.length ? W * 0.58 : W * 0.64;
  const maxW = colRight - L;
  const topKeys = (["code", "title", "stats", "chips"] as const).map((k) => byKey.get(k)).filter((b): b is BannerBox => Boolean(b));
  const botKeys = (["installment", "price", "detail"] as const).map((k) => byKey.get(k)).filter((b): b is BannerBox => Boolean(b));
  const textH = (f: number) => [...topKeys, ...botKeys].reduce((sum, b) => sum + b.h * Math.min(1, maxW / b.w) * f + 2, 0);
  const free = (f: number) => B - T - textH(f) - 20;

  const btnSize = 112;
  const btnPerRow = Math.max(1, Math.floor((maxW + GAP) / (btnSize + GAP)));
  const btnLeftH = smalls.length ? Math.ceil(smalls.length / btnPerRow) * (btnSize + GAP) : 0;
  // How many kill banners fit in a left gap of height h at a readable size.
  const killsFitting = (h: number) => {
    for (let n = kills.length; n > 0; n--) if (h > 40 && killGrid(kills.slice(0, n), maxW, h).w >= 150) return n;
    return 0;
  };
  // Never let the top and bottom text groups meet: shrink all text to fit if needed.
  const gaps = (topKeys.length + botKeys.length) * 2 + 20;
  const fitF = Math.max(0.6, Math.min(1, (B - T - gaps) / Math.max(1, textH(1) - (topKeys.length + botKeys.length) * 2)));
  let f = fitF;
  const cardsLeft = Boolean(opts.cardsLeft && featuredBox);
  const buttonsLeft = !cardsLeft && smalls.length > 0 && killsFitting(free(f) - btnLeftH) === kills.length && free(f) - btnLeftH > 0;
  const nLeft = cardsLeft ? 0 : buttonsLeft ? kills.length : killsFitting(free(f));
  const killsL = kills.slice(0, nLeft);
  const killsR = kills.slice(nLeft);

  // Place the left column.
  let top = T;
  for (const b of topKeys) {
    const s = Math.min(1, maxW / b.w) * f;
    put(b, L, top, s);
    top += b.h * s + 2;
  }
  let bottom = B;
  for (const b of [...botKeys].reverse()) {
    const s = Math.min(1, maxW / b.w) * f;
    bottom -= b.h * s;
    put(b, L, bottom, s);
    bottom -= 2;
  }
  let bandTop = top + 10;
  const bandBottom = bottom - 10;
  if (buttonsLeft) {
    smalls.forEach((b, i) => {
      const s = Math.min(btnSize / b.w, btnSize / b.h);
      put(b, L + (i % btnPerRow) * (btnSize + GAP) + (btnSize - b.w * s) / 2, bandTop + Math.floor(i / btnPerRow) * (btnSize + GAP) + (btnSize - b.h * s) / 2, s);
    });
    bandTop += btnLeftH;
  }
  let leftGapUsed = false;
  let invalid = false;
  if (cardsLeft && featuredBox) {
    const bh = bandBottom - bandTop;
    const s = Math.min(1, maxW / featuredBox.w, bh / featuredBox.h);
    if (s < 0.5) invalid = true; // too little room under the text for cards worth showing
    put(featuredBox, L, bandTop + (bh - featuredBox.h * s) / 2, Math.max(0.2, s));
    leftGapUsed = true;
  }
  if (killsL.length) {
    const g = killGrid(killsL, maxW, bandBottom - bandTop);
    let y = bandTop + (bandBottom - bandTop - g.used) / 2;
    g.rowH.forEach((rh, r) => {
      killsL.slice(r * g.cols, r * g.cols + g.cols).forEach((b, c) => {
        const s = g.w / b.w;
        put(b, L + c * (g.w + 10), y + (rh - b.h * s) / 2, s);
      });
      y += rh + 10;
    });
    leftGapUsed = true;
  }
  // Pasted pictures in the gap when nothing else took it.
  const bandH = bandBottom - bandTop;
  if (!leftGapUsed && pics.length && bandH >= 90) {
    const gap = 12;
    const cellW = (maxW - (pics.length - 1) * gap) / pics.length;
    pics.forEach((b, i) => {
      const s = Math.min(cellW / b.w, bandH / b.h, 1.4);
      put(b, L + i * (cellW + gap), bandTop + (bandH - b.h * s) / 2, s);
    });
  }

  // Right column: highlight cards (bottom, or top for cardsTop), buttons that did
  // not fit on the left, and the kill banners that did not fit either.
  let textRight = L + 200;
  for (const b of boxes) {
    const p = layout[b.key];
    if (!p || b.key.startsWith("chr-")) continue;
    const left = b.ax + p.dx + (b.x - b.ax) * p.scale;
    if (left < W * 0.45) textRight = Math.max(textRight, left + b.w * p.scale);
  }
  const x0 = Math.min(W * 0.62, Math.max(W * 0.45, textRight + 24));
  const colW = R - x0;
  let rTop = T;
  let rBottom = B;
  const sideStuff = (smalls.length && !buttonsLeft ? 1 : 0) + (killsR.length ? 1 : 0);
  if (featuredBox && !cardsLeft) {
    const room = B - T;
    const maxFH = sideStuff ? room * 0.5 : room;
    const s = Math.min(1, colW / featuredBox.w, maxFH / featuredBox.h);
    if (opts.cardsTop) {
      put(featuredBox, R - featuredBox.w * s, T, s);
      rTop = T + featuredBox.h * s + GAP;
    } else {
      put(featuredBox, R - featuredBox.w * s, B - featuredBox.h * s, s);
      rBottom = B - featuredBox.h * s - GAP;
    }
  }
  if (smalls.length && !buttonsLeft) {
    const size = Math.min(104, Math.floor((colW + GAP) / Math.min(smalls.length, 4)) - GAP);
    const perRow = Math.max(1, Math.floor((colW + GAP) / (size + GAP)));
    smalls.forEach((b, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, smalls.length - row * perRow);
      const s = Math.min(size / b.w, size / b.h);
      put(b, R - (inRow - (i % perRow)) * (size + GAP) + GAP + (size - b.w * s) / 2, rTop + row * (size + GAP) + (size - b.h * s) / 2, s);
    });
    rTop += Math.ceil(smalls.length / perRow) * (size + GAP);
  }
  if (killsR.length) {
    const g = killGrid(killsR, colW, rBottom - rTop);
    let y = rTop + (rBottom - rTop - g.used) / 2;
    g.rowH.forEach((rh, r) => {
      killsR.slice(r * g.cols, r * g.cols + g.cols).forEach((b, c) => {
        const s = g.w / b.w;
        put(b, x0 + c * (g.w + 10), y + (rh - b.h * s) / 2, s);
      });
      y += rh + 10;
    });
  }

  // Mirror: text on the right, items on the left.
  if (opts.mirror) {
    for (const [key, p] of Object.entries(layout) as [LayoutKey, Placement][]) {
      const b = byKey.get(key);
      if (!b) continue;
      const fx = b.ax + p.dx + (b.x - b.ax) * p.scale;
      const fy = b.ay + p.dy + (b.y - b.ay) * p.scale;
      put(b, W - fx - b.w * p.scale, fy, p.scale);
    }
  }

  const killScales = kills.map((b) => (layout[b.key]?.scale ?? 1) * b.w);
  return {
    layout,
    f,
    killMinW: killScales.length ? Math.min(...killScales) : 999,
    cardScale: featuredBox ? (layout.featured?.scale ?? 1) : 1,
    invalid,
  };
}

// --- Looking at the picture ------------------------------------------------------------

// A coarse map of the header's picture (background + characters + frame): per
// 60px cell, how busy (detailed) it is and how bright, both 0-1.
export type SceneMap = { cols: number; rows: number; cell: number; busy: number[]; lum: number[]; focal: number[] };

// `withChars` is the scene with the characters; `without` the same scene without them
// (null when there are none): where the two differ is the main subject of the picture.
function readScene(canvas: HTMLCanvasElement, H: number, without: HTMLCanvasElement | null): SceneMap | null {
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const W = BANNER_WIDTH;
    const data = ctx.getImageData(0, 0, W, H).data;
    const bare = without?.getContext("2d")?.getImageData(0, 0, W, H).data ?? null;
    const lumAt = (x: number, y: number) => {
      const i = (y * W + x) * 4;
      return (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    };
    const cell = 60;
    const cols = Math.ceil(W / cell);
    const rows = Math.ceil(H / cell);
    const grad: number[] = [];
    const lum: number[] = [];
    const focal: number[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x1 = Math.min(W - 6, (c + 1) * cell);
        const y1 = Math.min(H - 6, (r + 1) * cell);
        let g = 0;
        let l = 0;
        let n = 0;
        let ch = 0;
        for (let y = r * cell; y < y1; y += 4) {
          for (let x = c * cell; x < x1; x += 4) {
            const v = lumAt(x, y);
            g += Math.abs(lumAt(x + 4, y) - v) + Math.abs(lumAt(x, y + 4) - v);
            l += v;
            n++;
            if (bare) {
              const i = (y * W + x) * 4;
              if (Math.max(Math.abs(data[i] - bare[i]), Math.abs(data[i + 1] - bare[i + 1]), Math.abs(data[i + 2] - bare[i + 2])) > 24) ch++;
            }
          }
        }
        grad.push(n ? g / n : 0);
        lum.push(n ? l / n : 0);
        focal.push(n ? ch / n : 0);
      }
    }
    // Busy = how detailed in absolute terms, blended with how detailed compared with the rest of the picture.
    const sorted = [...grad].sort((a, b) => a - b);
    const busy = grad.map((g) => 0.7 * Math.min(1, g / 0.07) + 0.3 * (sorted.indexOf(g) / Math.max(1, sorted.length - 1)));
    return { cols, rows, cell, busy, lum, focal };
  } catch {
    return null; // a picture from another site can block reading its pixels
  }
}

// Area-weighted average of a map's cells under a rectangle.
function overRect(scene: SceneMap, field: "busy" | "lum" | "focal", x: number, y: number, w: number, h: number) {
  let sum = 0;
  let area = 0;
  const c0 = Math.max(0, Math.floor(x / scene.cell));
  const c1 = Math.min(scene.cols - 1, Math.floor((x + w) / scene.cell));
  const r0 = Math.max(0, Math.floor(y / scene.cell));
  const r1 = Math.min(scene.rows - 1, Math.floor((y + h) / scene.cell));
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const ow = Math.min(x + w, (c + 1) * scene.cell) - Math.max(x, c * scene.cell);
      const oh = Math.min(y + h, (r + 1) * scene.cell) - Math.max(y, r * scene.cell);
      if (ow <= 0 || oh <= 0) continue;
      sum += scene[field][r * scene.cols + c] * ow * oh;
      area += ow * oh;
    }
  }
  return area ? sum / area : 0;
}

const TEXT_KEYS = ["code", "title", "stats", "chips", "price", "installment", "detail"];

// Final on-banner rectangle of a placed part.
function placedRect(b: BannerBox, p: Placement) {
  return { x: b.ax + p.dx + (b.x - b.ax) * p.scale, y: b.ay + p.dy + (b.y - b.ay) * p.scale, w: b.w * p.scale, h: b.h * p.scale };
}

// Lower is better. Opaque parts (cards, kill banners, buttons) cost for the
// detail and the main subject (the characters) they cover. Text costs for the
// same, and more where the picture is bright (hard to read) or is the subject.
// Plus penalties for shrunk text and small items.
function scoreLayout(res: ArrangeResult, boxes: BannerBox[], scene: SceneMap | null, H: number) {
  let cost = 0;
  if (scene) {
    for (const b of boxes) {
      const p = res.layout[b.key];
      if (!p || b.key.startsWith("chr-")) continue;
      const r = placedRect(b, p);
      const busy = overRect(scene, "busy", r.x, r.y, r.w, r.h);
      const focal = overRect(scene, "focal", r.x, r.y, r.w, r.h);
      const per = TEXT_KEYS.includes(b.key)
        ? 0.5 * busy + 1.6 * focal + 1.3 * Math.max(0, overRect(scene, "lum", r.x, r.y, r.w, r.h) - 0.4)
        : 0.55 * busy + 2.2 * focal;
      cost += (per * (r.w * r.h)) / (BANNER_WIDTH * H);
    }
    cost *= 100;
  }
  cost += (1 - res.f) * 6;
  cost += Math.max(0, (220 - res.killMinW) / 220) * 8;
  cost += Math.max(0, 0.9 - res.cardScale) * 20;
  return cost;
}

export type ArrangeOption = { layout: Layout; headerExtra: number; bgDim?: number; label: string; score: number };
export type ArrangePlan = { options: ArrangeOption[]; notes: string[] };

const VARIANTS: ArrangeVariant[] = [{}, { cardsTop: true }, { cardsLeft: true }, { mirror: true }, { mirror: true, cardsTop: true }];
const EXTRA_STEPS = [0, 90, 180];

// "AI จัดเรียง": looks at the picture, tries the header at a few heights and in a
// few arrangements, and returns them best first (the first is the one to use).
export async function planArrangement(opts: { design: BannerDesign; skins: BannerSkin[]; fontFamily: string }): Promise<ArrangePlan> {
  const { design, skins, fontFamily } = opts;
  // With a template, "AI จัดเรียง" puts the parts back in the template's places.
  if (design.style && design.style !== "classic" && design.style in TEMPLATES) {
    const t = await templateLayout(design, skins, fontFamily);
    const label = `จัดตามแบบ${TEMPLATES[design.style].label}`;
    return { options: [{ layout: t.layout ?? {}, headerExtra: t.headerExtra ?? 0, label, score: 0 }], notes: [] };
  }
  const hasFeatured = (design.featured ?? []).length > 0;
  const hasPicture = Boolean(design.background || design.items?.background);
  type Scored = ArrangeOption & { res: ArrangeResult };
  let pick: { extra: number; options: Scored[]; best: ArrangeResult } | null = null;
  for (const extra of EXTRA_STEPS) {
    const base: BannerDesign = { ...design, layout: {}, headerExtra: extra };
    const H = headerHeight(base);
    const boxes = await renderBanner(document.createElement("canvas"), { design: base, skins, fontFamily, watermark: null, preview: false });
    const sceneCanvas = document.createElement("canvas");
    await renderBanner(sceneCanvas, { design: base, skins: [], fontFamily, watermark: null, preview: false, sceneOnly: true });
    let bareCanvas: HTMLCanvasElement | null = null;
    if ((design.items?.heroes ?? []).length) {
      bareCanvas = document.createElement("canvas");
      const bareDesign: BannerDesign = { ...base, items: { background: base.items?.background ?? null, heroes: [], frame: base.items?.frame ?? null } };
      await renderBanner(bareCanvas, { design: bareDesign, skins: [], fontFamily, watermark: null, preview: false, sceneOnly: true });
    }
    const scene = readScene(sceneCanvas, H, bareCanvas);
    const seen = new Set<string>();
    const options: Scored[] = [];
    VARIANTS.forEach((v, i) => {
      const res = smartLayout(boxes, base, { ...v, H });
      if (res.invalid) return;
      const key = JSON.stringify(Object.entries(res.layout).map(([k, p]) => [k, Math.round(p?.dx ?? 0), Math.round(p?.dy ?? 0), p?.scale]));
      if (seen.has(key)) return;
      seen.add(key);
      const side = v.mirror ? "ขวา" : "ซ้าย";
      const label =
        `ตัวหนังสือ${side}` +
        (hasFeatured ? (v.cardsLeft ? " · การ์ดใต้ตัวหนังสือ" : ` · การ์ด${v.mirror ? "ซ้าย" : "ขวา"}${v.cardsTop ? "บน" : "ล่าง"}`) : "");
      // Text on a bright patch of the picture: darken the picture a little so it reads.
      let bgDim: number | undefined;
      if (scene && hasPicture && !isLightTheme(design.theme)) {
        let sum = 0;
        let area = 0;
        for (const b of boxes) {
          const p = res.layout[b.key];
          if (!p || !TEXT_KEYS.includes(b.key)) continue;
          const r = placedRect(b, p);
          sum += overRect(scene, "lum", r.x, r.y, r.w, r.h) * r.w * r.h;
          area += r.w * r.h;
        }
        const bright = area ? sum / area : 0;
        const current = design.bgDim ?? DEFAULT_BG_DIM;
        if (bright > 0.45) bgDim = Math.round(Math.min(0.62, Math.max(current, current + (bright - 0.4) * 1.1)) * 20) / 20;
      }
      // A small preference for text on the left (the usual reading side) unless the right is clearly better.
      options.push({ layout: res.layout, headerExtra: extra, bgDim, label, score: scoreLayout(res, boxes, scene, H) + i * 0.02 + (v.mirror ? 1.5 : 0), res });
    });
    options.sort((a, b) => a.score - b.score);
    const best = options[0].res;
    pick = { extra, options, best };
    if (typeof window !== "undefined" && (window as unknown as { __oscarDebug?: boolean }).__oscarDebug) {
      console.log("[arrange]", JSON.stringify({ extra, f: +best.f.toFixed(2), killMinW: Math.round(best.killMinW), cardScale: +best.cardScale.toFixed(2), scores: options.map((o) => +o.score.toFixed(2)) }));
    }
    // Enough room at this height? Otherwise try a taller header.
    if (best.f >= 0.9 && best.killMinW >= 150 && best.cardScale >= 0.55) break;
  }
  const chosen = pick!;
  const notes: string[] = [];
  if (chosen.extra > 0) notes.push(`ขยายส่วนหัวเพิ่ม ${chosen.extra}px ให้ชิ้นไม่เล็กเกินไป`);
  if (chosen.options[0].bgDim !== undefined) notes.push("ปรับความจางพื้นหลังให้ตัวหนังสืออ่านง่าย");
  return {
    options: chosen.options.map(({ res: _res, ...o }) => o),
    notes,
  };
}
