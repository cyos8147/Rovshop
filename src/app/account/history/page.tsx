import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatCoins } from "@/lib/coins";
import { signedPrivateUrl } from "@/lib/uploads";

export const metadata: Metadata = { title: "ประวัติการซื้อ" };

// Banners the member paid for, with their pictures to download again (links last an hour).
export default async function PurchaseHistoryPage() {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login?callbackUrl=/account/history");

  const downloads = await prisma.download.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: { id: true, createdAt: true, skinCount: true, costCents: true, imagePath: true },
  });
  const rows = await Promise.all(
    downloads.map(async (d) => {
      const stamp = d.createdAt.toISOString().slice(0, 10);
      return {
        ...d,
        view: d.imagePath ? await signedPrivateUrl(d.imagePath) : null,
        file: d.imagePath ? await signedPrivateUrl(d.imagePath, `oscar-banner-${stamp}-${d.id.slice(-5)}.jpg`) : null,
      };
    })
  );
  const when = (d: Date) => d.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok" });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/account" className="text-sm text-ink-muted hover:text-gold">
        ← บัญชีของฉัน
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-ink">ประวัติการซื้อ</h1>
      <p className="mt-1 text-sm text-ink-muted">ป้ายที่เคยซื้อ ดาวน์โหลดซ้ำได้ทุกเครื่อง ไม่เสียโทเคนเพิ่ม</p>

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
                ไม่มีรูปเก็บไว้ (ซื้อก่อนเปิดระบบประวัติ)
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
                <a href={r.file} className="btn-primary block w-full text-center">
                  ดาวน์โหลดอีกครั้ง
                </a>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
