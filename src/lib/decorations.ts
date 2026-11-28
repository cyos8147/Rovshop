// In-game decorations a customer can add to the banner next to the skins.
// Priced like skins (one item each). Shared by server and browser code.

export const DECORATION_KINDS = [
  { key: "KILL", label: "ป้ายคิล" },
  { key: "BUTTON", label: "ปุ่ม" },
  { key: "FRAME", label: "กรอบ" },
  { key: "BEAD", label: "เม็ด" },
  { key: "OTHER", label: "อื่นๆ" },
] as const;

export type DecorationKind = (typeof DECORATION_KINDS)[number]["key"];

export type DecorationPick = { id: string; kind: DecorationKind; name: string; imageUrl: string };

export const MAX_DECORATIONS = 300;

export function isDecorationKind(value: string): value is DecorationKind {
  return DECORATION_KINDS.some((k) => k.key === value);
}

export function decorationLabel(kind: string): string {
  return DECORATION_KINDS.find((k) => k.key === kind)?.label ?? kind;
}
