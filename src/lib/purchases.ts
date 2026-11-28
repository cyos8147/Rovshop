import "server-only";
import { prisma } from "@/lib/prisma";
import { signedPrivateUrl } from "@/lib/uploads";
import { BANNER_KEEP_DAYS, bannerDaysLeft } from "@/lib/retention";

export type PurchasedBanner = {
  id: string;
  createdAt: Date;
  skinCount: number;
  costCents: number;
  daysLeft: number;
  /** Signed links (1 hour) to show and to download the picture; null once expired or never stored. */
  view: string | null;
  file: string | null;
};

// A member's purchased banners, newest first. With availableOnly, only those
// whose picture can still be downloaded (stored and under BANNER_KEEP_DAYS days).
export async function memberBanners(userId: string, { take = 60, availableOnly = false } = {}): Promise<PurchasedBanner[]> {
  const now = Date.now();
  const downloads = await prisma.download.findMany({
    where: {
      userId,
      ...(availableOnly
        ? { imagePath: { not: null }, createdAt: { gt: new Date(now - BANNER_KEEP_DAYS * 24 * 60 * 60 * 1000) } }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take,
    select: { id: true, createdAt: true, skinCount: true, costCents: true, imagePath: true },
  });
  return Promise.all(
    downloads.map(async ({ imagePath, ...d }) => {
      const daysLeft = bannerDaysLeft(d.createdAt, now);
      // Past the limit the picture is never offered, even before the clean-up has run.
      const path = daysLeft > 0 ? imagePath : null;
      const stamp = d.createdAt.toISOString().slice(0, 10);
      const [view, file] = path
        ? await Promise.all([signedPrivateUrl(path), signedPrivateUrl(path, `oscar-banner-${stamp}-${d.id.slice(-5)}.jpg`)])
        : [null, null];
      return { ...d, daysLeft, view, file };
    })
  );
}
