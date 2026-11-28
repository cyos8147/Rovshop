import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatCoins } from "@/lib/coins";
import { signedPrivateUrl } from "@/lib/uploads";
import { BANNER_KEEP_DAYS, bannerDaysLeft, bannerExpiresAt } from "@/lib/retention";
import { purgeExpiredBannersQuietly } from "@/lib/banner-cleanup";

export const metadata: Metadata = { title: "ประวัติการซื้อ" };

const SOON_DAYS = 7;

// Banners the member paid for, with their pictures to download again (links
// last an hour). Pictures are kept BANNER_KEEP_DAYS days, then deleted.
export default async function PurchaseHistoryPage() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login?callbackUrl=/account/history");
  after(purgeExpiredBannersQuietly);

  const downloads = await prisma.download.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: { id: true, createdAt: true, skinCount: true, costCents: true, imagePath: true },
  });
  const now = Date.now();
  const rows = await Promise.all(
    downloads.map(async (d) => {
      const stamp = d.createdAt.toISOString().slice(0, 10);
      const daysLeft = bannerDaysLeft(d.createdAt, now);
      // Past the limit the picture is never offered, even before the clean-up has run.
      const path = daysLeft > 0 ? d.imagePath : null;
      return {
        ...d,
        daysLeft,
        view: path ? await signedPrivateUrl(path) : null,
        file: path ? await signedPrivateUrl(path, `oscar-banner-${stamp}-${d.id.slice(-5)}.jpg`) : null,
      };
    })
  );
  const when = (d: Date) => d.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok" });
  const day = (d: Date) => d.toLocaleDateString("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/account" className="text-sm text-ink-muted hover:text-gold">
        ← บัญชีของฉัน
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-ink">ประวัติการซื้อ</h1>
      <p className="mt-1 text-sm text-ink-muted">ป้ายที่เคยซื้อ ดาวน์โหลดซ้ำได้ทุกเครื่อง ไม่เสียโทเคนเพิ่ม</p>
      <p className="mt-3 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-ink">
        เก็บรูปป้ายไว้ <b className="text-gold">{BANNER_KEEP_DAYS} วัน</b> นับจากวันที่ซื้อ แล้วระบบจะลบอัตโนมัติ
        กรุณาดาวน์โหลดเก็บไว้ในเครื่องด้วย
      </p>

      {rows.length === 0 ? (
        <div className="card mt-6 p-8 text-center text-ink-muted">
          ยังไม่มีป้ายที่ซื้อ ·{" "}
          <Link href="/sort" className="text-gold hover:underline">
            ไปทำป้าย
          </Link>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <div key={r.id} className="card overflow-hidden">
            {r.view ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.view} alt="ป้ายที่ซื้อ" loading="lazy" className="aspect-[4/5] w-full bg-bg-soft object-cover object-top" />
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center bg-bg-soft p-6 text-center text-sm text-ink-muted">
                {r.daysLeft <= 0 ? `ลบรูปแล้ว (เกิน ${BANNER_KEEP_DAYS} วัน)` : "ไม่มีรูปเก็บไว้ (ซื้อก่อนเปิดระบบประวัติ)"}
              </div>
            )}
            <div className="space-y-3 p-4">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-ink-muted">{when(r.createdAt)}</span>
                <span className="font-semibold text-ink">
                  {r.skinCount} สกิน · {r.costCents > 0 ? `${formatCoins(r.costCents)} โทเคน` : "รายเดือน"}
                </span>
              </div>
              {r.file ? (
                <>
                  <p className={`text-xs ${r.daysLeft <= SOON_DAYS ? "font-semibold text-rose-300" : "text-ink-muted"}`}>
                    ดาวน์โหลดได้ถึง {day(bannerExpiresAt(r.createdAt))} · เหลือ {r.daysLeft} วัน
                  </p>
                  <a href={r.file} className="btn-primary block w-full text-center">
                    ดาวน์โหลดอีกครั้ง
                  </a>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
