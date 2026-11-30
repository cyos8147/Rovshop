// In-game decorations a customer can add to the banner next to the skins.
// Priced like skins (one item each). Shared by server and browser code.

export const DECORATION_KINDS = [
  { key: "KILL", label: "ป้ายคิล" },
  { key: "BUTTON", label: "ปุ่ม" },
  { key: "FRAME", label: "กรอบ" },
  // Items shown with a quantity (e.g. a red orb ×2,821): the customer sets how many.
  { key: "ITEM", label: "ไอเทม" },
  { key: "BEAD", label: "เม็ด" },
  { key: "OTHER", label: "อื่นๆ" },
] as const;

export type DecorationKind = (typeof DECORATION_KINDS)[number]["key"];

// count: only for ITEM pictures, how many the customer has (drawn as "×N").
export type DecorationPick = { id: string; kind: DecorationKind; name: string; imageUrl: string; count?: number };

export const MAX_ITEM_COUNT = 999999;

export const MAX_DECORATIONS = 300;

export function isDecorationKind(value: string): value is DecorationKind {
  return DECORATION_KINDS.some((k) => k.key === value);
}

export function decorationLabel(kind: string): string {
  return DECORATION_KINDS.find((k) => k.key === kind)?.label ?? kind;
}
