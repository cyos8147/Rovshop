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

// OSCAR's own battle-arena backgrounds, made by code (design/backgrounds/make_moba.py;
// no game logos, characters or official art): public/backgrounds/oscar-<file>.jpg.
export const OSCAR_BACKGROUNDS = [
  { file: "battle-lanes", name: "OSCAR สนามสามเลน" },
  { file: "blue-vs-red", name: "OSCAR ฟ้าปะทะแดง" },
  { file: "crossed-swords", name: "OSCAR ดาบไขว้โล่ทอง" },
  { file: "rank-emblem", name: "OSCAR ตราแรงค์ทอง" },
  { file: "base-crystal", name: "OSCAR คริสตัลฐานทัพ" },
  { file: "fortress-dusk", name: "OSCAR ป้อมปราการสนธยา" },
  { file: "spell-circle", name: "OSCAR วงเวทมนตร์" },
  { file: "mystic-jungle", name: "OSCAR ป่าลึกลับ" },
  { file: "victory", name: "OSCAR แสงแห่งชัยชนะ" },
  { file: "lane-tower", name: "OSCAR ป้อมป้องกันเลน" },
] as const;

// Where each ready-made collection lives.
export const OSCAR_SETS = {
  FRAME: { items: OSCAR_FRAMES, url: (file: string) => `/frames/oscar-${file}.png`, label: "กรอบ" },
  BACKGROUND: { items: OSCAR_BACKGROUNDS, url: (file: string) => `/backgrounds/oscar-${file}.jpg`, label: "พื้นหลัง" },
} as const;
