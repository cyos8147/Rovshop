import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ShopAdmin } from "@/components/ShopAdmin";

export const metadata: Metadata = { title: "ร้านพื้นหลังและกรอบ" };

export default async function AdminShopPage() {
  const [items, heroes] = await Promise.all([
    prisma.shopItem.findMany({ orderBy: [{ kind: "asc" }, { category: "asc" }, { createdAt: "asc" }] }),
    prisma.hero.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">ร้านพื้นหลัง รูปฮีโร่ และกรอบรูป</h1>
        <p className="mt-1 text-sm text-ink-muted">
          ของที่ลูกค้าเลือกใส่ป้ายได้ในขั้นพื้นหลัง ราคาจะบวกเข้าไปในค่าดาวน์โหลดป้ายแต่ละครั้ง (0 = ไม่คิดเงิน)
        </p>
      </div>
      <ShopAdmin
        items={items.map((i) => ({ id: i.id, kind: i.kind, category: i.category, name: i.name, imageUrl: i.imageUrl, priceCents: i.priceCents }))}
        heroNames={heroes.map((h) => h.name)}
      />
    </div>
  );
}
