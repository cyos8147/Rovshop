// Shop items customers can put on their banner (price added to the download).
export const SHOP_KINDS = [
  { key: "BACKGROUND", label: "พื้นหลัง" },
  { key: "HERO", label: "ตัวละคร" },
  { key: "FRAME", label: "กรอบรูป" },
] as const;

export type ShopKind = (typeof SHOP_KINDS)[number]["key"];

export type ShopPick = { id: string; kind: ShopKind; name: string; category: string; imageUrl: string; priceCents: number };

export function isShopKind(value: string): value is ShopKind {
  return SHOP_KINDS.some((k) => k.key === value);
}

// OSCAR's own frames: public/frames/oscar-<file>.png, drawn from design/frames/<file>.svg.
export const OSCAR_FRAMES = [
  { file: "edge", name: "OSCAR ขอบทอง" },
  { file: "crest", name: "OSCAR ตราสายฟ้า" },
  { file: "twin", name: "OSCAR เส้นคู่ทองม่วง" },
  { file: "corners", name: "OSCAR มุมทอง" },
  { file: "silver", name: "OSCAR เงินคลาสสิก" },
  { file: "neon", name: "OSCAR นีออน" },
  { file: "ruby", name: "OSCAR ทับทิม" },
  { file: "emerald", name: "OSCAR มรกตหกเหลี่ยม" },
  { file: "flame", name: "OSCAR เปลวไฟ" },
  { file: "sakura", name: "OSCAR ซากุระ" },
] as const;

// OSCAR's own backgrounds, made by code (design/backgrounds/make_backgrounds.py):
// public/backgrounds/oscar-<file>.jpg.
export const OSCAR_BACKGROUNDS = [
  { file: "royal-rays", name: "OSCAR แสงทองราชา" },
  { file: "hex-arena", name: "OSCAR สนามหกเหลี่ยม" },
  { file: "ember-storm", name: "OSCAR พายุประกายไฟ" },
  { file: "crystal-shards", name: "OSCAR คริสตัล" },
  { file: "synthwave", name: "OSCAR ซินธ์เวฟ" },
  { file: "aurora", name: "OSCAR แสงเหนือ" },
  { file: "nebula", name: "OSCAR เนบิวลา" },
  { file: "gold-marble", name: "OSCAR หินอ่อนทอง" },
  { file: "sakura-night", name: "OSCAR ซากุระราตรี" },
  { file: "thunder", name: "OSCAR สายฟ้า" },
] as const;

// Where each ready-made collection lives.
export const OSCAR_SETS = {
  FRAME: { items: OSCAR_FRAMES, url: (file: string) => `/frames/oscar-${file}.png`, label: "กรอบ" },
  BACKGROUND: { items: OSCAR_BACKGROUNDS, url: (file: string) => `/backgrounds/oscar-${file}.jpg`, label: "พื้นหลัง" },
} as const;
