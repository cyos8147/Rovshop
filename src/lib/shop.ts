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

// Where each ready-made collection lives. (OSCAR's code-made backgrounds were
// withdrawn; backgrounds are pictures the admin uploads.)
export const OSCAR_SETS = {
  FRAME: { items: OSCAR_FRAMES, url: (file: string) => `/frames/oscar-${file}.png`, label: "กรอบ" },
} as const;
