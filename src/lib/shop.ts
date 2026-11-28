// Shop items customers can put on their banner (price added to the download).
export const SHOP_KINDS = [
  { key: "BACKGROUND", label: "พื้นหลัง" },
  { key: "HERO", label: "รูปฮีโร่" },
  { key: "FRAME", label: "กรอบรูป" },
] as const;

export type ShopKind = (typeof SHOP_KINDS)[number]["key"];

export type ShopPick = { id: string; kind: ShopKind; name: string; category: string; imageUrl: string; priceCents: number };

export function isShopKind(value: string): value is ShopKind {
  return SHOP_KINDS.some((k) => k.key === value);
}
