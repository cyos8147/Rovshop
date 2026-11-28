import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCoins } from "@/lib/coins";

export const metadata: Metadata = { title: "สมาชิก" };

export default async function AdminMembersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";

  const members = await prisma.user.findMany({
    where: {
      role: "MEMBER",
      ...(query
        ? {
            OR: [
              { email: { contains: query, mode: "insensitive" } },
              { name: { contains: query, mode: "insensitive" } },
              { phone: { contains: query } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      coinCents: true,
      paidUntil: true,
      suspended: true,
      createdAt: true,
      _count: { select: { downloads: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">สมาชิก</h1>
        <p className="mt-1 text-sm text-ink-muted">
          กดที่สมาชิกเพื่อจัดการบัญชี: แก้ข้อมูล ตั้งรหัสผ่านใหม่ ปรับคอยน์ เพิ่มวันรายเดือน ดูประวัติ ระงับ หรือปิดบัญชี
        </p>
      </div>
      <form className="flex gap-2">
        <input name="q" defaultValue={query} placeholder="ค้นหาอีเมล ชื่อ หรือเบอร์โทร" className="input" />
        <button type="submit" className="btn-secondary">
          ค้นหา
        </button>
      </form>
      <div className="space-y-2">
        {members.map((m) => (
          <Link
            key={m.id}
            href={`/admin/members/${m.id}`}
            className="card flex flex-wrap items-center gap-3 p-3 text-sm transition hover:border-gold"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink">
                {m.name} <span className="font-normal text-ink-muted">· {m.email}</span>
              </p>
              <p className="text-xs text-ink-muted">
                สมัคร {m.createdAt.toLocaleDateString("th-TH", { dateStyle: "medium" })} · ดาวน์โหลด {m._count.downloads} ครั้ง
                {m.phone ? ` · ${m.phone}` : ""}
              </p>
            </div>
            {m.suspended ? <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-xs text-rose-300">ระงับ</span> : null}
            {m.paidUntil && m.paidUntil.getTime() > Date.now() ? (
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300">
                รายเดือนถึง {m.paidUntil.toLocaleDateString("th-TH", { dateStyle: "medium" })}
              </span>
            ) : null}
            <span className="font-semibold text-gold">{formatCoins(m.coinCents)} คอยน์</span>
            <span className="text-ink-muted">จัดการ →</span>
          </Link>
        ))}
        {members.length === 0 ? <p className="py-6 text-center text-ink-muted">ไม่พบสมาชิก</p> : null}
      </div>
    </div>
  );
}
