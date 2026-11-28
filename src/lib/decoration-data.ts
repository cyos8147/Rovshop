import "server-only";
import { prisma } from "@/lib/prisma";
import { isDecorationKind, type DecorationPick } from "@/lib/decorations";

// Every decoration, by kind and then name (case-insensitive, so "dolia" sits with "Dolia").
export async function loadDecorations(): Promise<DecorationPick[]> {
  const rows = await prisma.decoration.findMany({ select: { id: true, kind: true, name: true, imageUrl: true } });
  return rows
    .filter((r): r is DecorationPick => isDecorationKind(r.kind))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true }));
}
