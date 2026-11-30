import "server-only";
import { prisma } from "@/lib/prisma";
import { parseSlots, type ReadyTemplate } from "@/lib/banner-template";

// Templates customers can pick, in the admin's order.
export async function loadTemplates(includeHidden = false): Promise<(ReadyTemplate & { active: boolean; sortOrder: number })[]> {
  const rows = await prisma.bannerTemplate.findMany({
    where: includeHidden ? {} : { active: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    imageUrl: r.imageUrl,
    width: r.width,
    height: r.height,
    slots: parseSlots(r.slots),
    priceCents: r.priceCents,
    overlay: r.overlay,
    active: r.active,
    sortOrder: r.sortOrder,
  }));
}
