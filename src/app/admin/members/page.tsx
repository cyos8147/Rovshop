import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCoins } from "@/lib/coins";
import { ChevronRight } from "lucide-react";

export const metadata: Metadata = { title: "สมาชิก" };

// Quick filters above the list.
const FILTERS = {
  all: { label: "ทั้งหมด" },
  coins: { label: "มีโทเคน" },
  plan: { label: "รายเดือน" },
  suspended: { label: "ถูกระงับ" },
} as const;
type FilterKey = keyof typeof FILTERS;

export default async function AdminMembersPage({ searchParams }: { searchParams: Promise<{ q?: string; f?: string }> }) {
  const { q, f } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const filter: FilterKey = f && f in FILTERS ? (f as FilterKey) : "all";
  const now = new Date();
  const whereOf = (key: FilterKey) =>
    key === "coins"
      ? { coinCents: { gt: 0 } }
      : key === "plan"
        ? { paidUntil: { gt: now } }
        : key === "suspended"
          ? { suspended: true }
          : {};
  const counts = await Promise.all(
    (Object.keys(FILTERS) as FilterKey[]).map((k) => prisma.user.count({ where: { role: "MEMBER", ...whereOf(k) } })),
  );

  const members = await prisma.user.findMany({
    where: {
      role: "MEMBER",
      ...whereOf(filter),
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
          กดที่สมาชิกเพื่อจัดการบัญชี: แก้ข้อมูล ตั้งรหัสผ่านใหม่ ปรับโทเคน เพิ่มวันรายเดือน ดูประวัติ ระงับ หรือปิดบัญชี
        </p>
      </div>
      <form className="flex gap-2">
        <input name="q" defaultValue={query} placeholder="ค้นหาอีเมล ชื่อ หรือเบอร์โทร" className="input" />
        {filter !== "all" ? <input type="hidden" name="f" value={filter} /> : null}
        <button type="submit" className="btn-primary shrink-0">
          ค้นหา
        </button>
      </form>
      <nav className="flex flex-wrap gap-1.5" aria-label="กรองสมาชิก">
        {(Object.keys(FILTERS) as FilterKey[]).map((k, i) => {
          const params = new URLSearchParams({ ...(query ? { q: query } : {}), ...(k !== "all" ? { f: k } : {}) }).toString();
          return (
            <Link
              key={k}
              href={`/admin/members${params ? `?${params}` : ""}`}
              className={`rounded-full border px-3 py-1.5 text-sm transition ${
                filter === k ? "border-violet bg-violet font-semibold text-on-accent" : "border-border bg-card text-ink-muted hover:text-ink"
              }`}
            >
              {FILTERS[k].label} <span className="opacity-70">({counts[i].toLocaleString("th-TH")})</span>
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2">
        {members.map((m) => (
          <Link
            key={m.id}
            href={`/admin/members/${m.id}`}
            className="card flex flex-wrap items-center gap-3 p-3 text-sm transition hover:border-violet-soft"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet/10 font-bold uppercase text-violet-soft">
              {(m.name || m.email).slice(0, 1)}
            </span>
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
            <span className="font-semibold text-gold-ink">{formatCoins(m.coinCents)} โทเคน</span>
            <span className="inline-flex items-center gap-0.5 rounded-full border border-violet/40 py-1 pl-3 pr-2 text-xs font-semibold text-violet-soft">จัดการ <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden /></span>
          </Link>
        ))}
        {members.length === 0 ? <p className="py-6 text-center text-ink-muted">ไม่พบสมาชิก</p> : null}
      </div>
    </div>
  );
}
