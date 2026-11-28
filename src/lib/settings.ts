import { prisma } from "@/lib/prisma";

export const SETTINGS_ID = "main";

export async function getSettings() {
  const settings = await prisma.settings.findUnique({ where: { id: SETTINGS_ID } });
  return (
    settings ?? {
      id: SETTINGS_ID,
      contactUrl: "",
      promptpayId: "",
      promptpayName: "",
      skinPriceCents: 30,
      noWatermarkCents: 2000,
      skinPriceFullCents: 0,
      noWatermarkFullCents: 0,
      planFullPrice: 0,
      signupBonusCents: 0,
      minTopup: 20,
      maxTopup: 5000,
      topupPresets: "20,50,100,300",
      planPrice: 199,
      planDays: 30,
      heroArtUrl: null as string | null,
      updatedAt: new Date(),
    }
  );
}

// Quick top-up amounts (baht) within the allowed range, in order.
export function topupPresetsOf(settings: { topupPresets: string; minTopup: number; maxTopup: number }) {
  return [...new Set(settings.topupPresets.split(",").map((v) => Math.floor(Number(v.trim()))))]
    .filter((n) => Number.isFinite(n) && n >= settings.minTopup && n <= settings.maxTopup)
    .sort((a, b) => a - b)
    .slice(0, 8);
}
