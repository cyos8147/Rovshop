// Paid banners are kept this long for re-download from the purchase history,
// then deleted (see purgeExpiredBanners). Shared by server and browser code.
export const BANNER_KEEP_DAYS = 90;

const DAY_MS = 24 * 60 * 60 * 1000;

export function bannerExpiresAt(createdAt: Date): Date {
  return new Date(createdAt.getTime() + BANNER_KEEP_DAYS * DAY_MS);
}

export function bannerDaysLeft(createdAt: Date, now = Date.now()): number {
  return Math.ceil((bannerExpiresAt(createdAt).getTime() - now) / DAY_MS);
}
