import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SkinSorter } from "@/components/SkinSorter";
import { getWallet } from "@/lib/wallet";
import { getSettings } from "@/lib/settings";
import { isShopKind, type ShopKind } from "@/lib/shop";
import { loadDecorations } from "@/lib/decoration-data";
import { loadTemplates } from "@/lib/template-data";
import { BUILT_IN_TEMPLATES } from "@/lib/banner-template";
import { CODE_TEMPLATES } from "@/lib/banner-code-templates";

export const metadata: Metadata = {
  title: "เรียงสกินทำป้าย Rov",
  description: "เลือกสกิน Rov ที่มี จัดเรียง แล้วสร้างเป็นภาพป้ายภาพเดียว ใช้ได้ทั้งมือถือและคอม จ่ายเฉพาะตอนดาวน์โหลด",
};

export default async function SortPage() {
  const [heroes, wallet, settings, shop, decorations, templates] = await Promise.all([
    prisma.hero.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        role: true,
        skins: { select: { id: true, name: true, imageUrl: true } },
      },
    }),
    getWallet(),
    getSettings(),
    prisma.shopItem.findMany({
      orderBy: [{ category: "asc" }, { createdAt: "asc" }],
      select: { id: true, kind: true, name: true, category: true, imageUrl: true, priceCents: true },
    }),
    loadDecorations(),
    loadTemplates(),
  ]);

  const skinCount = heroes.reduce((sum, hero) => sum + hero.skins.length, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          ทำป้ายสกิน Rov
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          เลือกสกิน ตกแต่ง ให้ AI จัดเรียงให้สวยในคลิกเดียว แล้วดาวน์โหลดเป็นภาพเดียวพร้อมโพสต์ ดูตัวอย่างก่อน แล้วจ่ายตอนดาวน์โหลด
          มี {heroes.length} ฮีโร่ {skinCount.toLocaleString("th-TH")} สกินให้เลือก
        </p>
      </div>
      <SkinSorter
        heroes={heroes}
        shop={shop.filter((i): i is typeof i & { kind: ShopKind } => isShopKind(i.kind))}
        decorations={decorations}
        templates={[...BUILT_IN_TEMPLATES.filter((t) => t.code && CODE_TEMPLATES[t.code].live), ...templates.map(({ active: _a, sortOrder: _s, ...t }) => t)]}
        watermark={{ text: "ทำป้ายที่", brand: "OSCAR", suffix: "Gaming images" }}
        wallet={{
          state: wallet.state,
          balanceCents: wallet.balanceCents,
          skinPriceCents: settings.skinPriceCents,
          noWatermarkCents: settings.noWatermarkCents,
          skinPriceFullCents: settings.skinPriceFullCents,
          noWatermarkFullCents: settings.noWatermarkFullCents,
          planFullPrice: settings.planFullPrice,
          signupBonusCents: settings.signupBonusCents,
          planUntil: wallet.state === "member" ? wallet.planUntil : null,
          planPrice: settings.planPrice,
        }}
      />
    </div>
  );
}
