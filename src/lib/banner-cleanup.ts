import "server-only";
import { prisma } from "@/lib/prisma";
import { BANNER_KEEP_DAYS } from "@/lib/retention";
import { removePrivateFiles } from "@/lib/uploads";

const DAY_MS = 24 * 60 * 60 * 1000;
const RUN_EVERY_MS = 6 * 60 * 60 * 1000;
const BATCH = 100;
let lastRun = 0;

// Deletes stored banner pictures older than BANNER_KEEP_DAYS and clears their
// imagePath. There is no scheduler on the host, so this runs after ordinary
// requests (purchases, history and admin pages), at most once every 6 hours
// per server process; anything missed is caught up on the next run.
export async function purgeExpiredBanners(now = Date.now()): Promise<number> {
  if (now - lastRun < RUN_EVERY_MS) return 0;
  lastRun = now;
  const cutoff = new Date(now - BANNER_KEEP_DAYS * DAY_MS);
  let removed = 0;
  for (let round = 0; round < 20; round++) {
    const old = await prisma.download.findMany({
      where: { imagePath: { not: null }, createdAt: { lt: cutoff } },
      select: { id: true, imagePath: true },
      take: BATCH,
    });
    if (old.length === 0) break;
    await removePrivateFiles(old.map((d) => d.imagePath as string));
    await prisma.download.updateMany({ where: { id: { in: old.map((d) => d.id) } }, data: { imagePath: null } });
    removed += old.length;
    if (old.length < BATCH) break;
  }
  if (removed > 0) console.info(`Deleted ${removed} banner picture(s) older than ${BANNER_KEEP_DAYS} days`);
  return removed;
}

// Runs the purge without ever failing the request that triggered it.
export async function purgeExpiredBannersQuietly() {
  try {
    await purgeExpiredBanners();
  } catch (e) {
    console.error("Banner clean-up failed", e instanceof Error ? e.message : e);
  }
}

// Deletes every stored banner of one member (used when an account is closed).
export async function deleteMemberBanners(userId: string) {
  const rows = await prisma.download.findMany({
    where: { userId, imagePath: { not: null } },
    select: { id: true, imagePath: true },
  });
  if (rows.length === 0) return;
  await removePrivateFiles(rows.map((d) => d.imagePath as string));
  await prisma.download.updateMany({ where: { id: { in: rows.map((d) => d.id) } }, data: { imagePath: null } });
}
