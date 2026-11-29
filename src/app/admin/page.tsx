import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCoins } from "@/lib/coins";
import { RANGES, EXPENSE_CATEGORIES, baht, bucketIndex, bucketsOf, change, periodOf } from "@/lib/report";
import { IncomeChart, type ChartRow } from "@/components/IncomeChart";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ConfirmButton } from "@/components/MemberAdmin";
import { deleteExpenseAction } from "@/lib/actions/expenses";
import { after } from "next/server";
import { purgeExpiredBannersQuietly } from "@/lib/banner-cleanup";

export const metadata: Metadata = { title: "แดชบอร์ดแอดมิน" };

function Delta({ value, goodWhenUp = true }: { value: number | null; goodWhenUp?: boolean }) {
  if (value === null) return <span className="text-xs text-ink-muted">ไม่มีข้อมูลช่วงก่อนให้เทียบ</span>;
  if (value === 0) return <span className="text-xs text-ink-muted">เท่ากับช่วงก่อน</span>;
  const good = value > 0 === goodWhenUp;
  return (
    <span className={`text-xs ${good ? "text-emerald-300" : "text-rose-300"}`}>
      {value > 0 ? "▲" : "▼"} {Math.abs(value)}% <span className="text-ink-muted">จากช่วงก่อน</span>
    </span>
  );
}

function Kpi({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-ink sm:text-3xl">{value}</p>
      <div className="mt-1 min-h-4">{children}</div>
    </div>
  );
}

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  after(purgeExpiredBannersQuietly);
  const { range } = await searchParams;
  const [firstPay, firstExp] = await Promise.all([
    prisma.payment.findFirst({ where: { status: "APPROVED", reviewedAt: { not: null } }, orderBy: { reviewedAt: "asc" }, select: { reviewedAt: true } }),
    prisma.expense.findFirst({ orderBy: { date: "asc" }, select: { date: true } }),
  ]);
  const firsts = [firstPay?.reviewedAt, firstExp?.date].filter((d): d is Date => Boolean(d)).sort((a, b) => a.getTime() - b.getTime());
  const period = periodOf(range, firsts[0] ?? null);
  const inRange = { gte: period.start, lt: period.end };
  const prev = period.prev ? { gte: period.prev.start, lt: period.prev.end } : null;
  const now = new Date();

  const [
    payments,
    expenses,
    downloads,
    planDownloads,
    coinLogs,
    newMembers,
    prevIncome,
    prevExpense,
    prevDownloads,
    memberCount,
    activePlans,
    suspended,
    pending,
    outstanding,
    recent,
    topRaw,
  ] = await Promise.all([
    prisma.payment.findMany({ where: { status: "APPROVED", reviewedAt: inRange }, select: { amount: true, reviewedAt: true } }),
    prisma.expense.findMany({ where: { date: inRange }, orderBy: { date: "desc" } }),
    prisma.download.aggregate({ where: { createdAt: inRange }, _count: true, _sum: { costCents: true, itemsCents: true, skinCount: true } }),
    prisma.download.count({ where: { createdAt: inRange, costCents: 0 } }),
    prisma.coinLog.groupBy({ by: ["kind"], where: { createdAt: inRange }, _sum: { deltaCents: true } }),
    prisma.user.count({ where: { role: "MEMBER", createdAt: inRange } }),
    prev ? prisma.payment.aggregate({ where: { status: "APPROVED", reviewedAt: prev }, _sum: { amount: true } }) : null,
    prev ? prisma.expense.aggregate({ where: { date: prev }, _sum: { amountCents: true } }) : null,
    prev ? prisma.download.count({ where: { createdAt: prev } }) : null,
    prisma.user.count({ where: { role: "MEMBER" } }),
    prisma.user.count({ where: { role: "MEMBER", paidUntil: { gt: now } } }),
    prisma.user.count({ where: { role: "MEMBER", suspended: true } }),
    prisma.payment.aggregate({ where: { status: "PENDING" }, _count: true, _sum: { amount: true } }),
    prisma.user.aggregate({ where: { role: "MEMBER" }, _sum: { coinCents: true } }),
    prisma.payment.findMany({
      where: { status: "APPROVED", reviewedAt: inRange },
      orderBy: { reviewedAt: "desc" },
      take: 8,
      select: { id: true, amount: true, reviewedAt: true, user: { select: { id: true, name: true, email: true } } },
    }),
    prisma.payment.groupBy({
      by: ["userId"],
      where: { status: "APPROVED", reviewedAt: inRange },
      _sum: { amount: true },
      _count: true,
      orderBy: { _sum: { amount: "desc" } },
      take: 5,
    }),
  ]);
  const topUsers = await prisma.user.findMany({
    where: { id: { in: topRaw.map((t) => t.userId) } },
    select: { id: true, name: true, email: true },
  });

  // Money (satang) and coins (hundredths) for the period.
  const income = payments.reduce((s, p) => s + p.amount, 0) * 100;
  const expense = expenses.reduce((s, e) => s + e.amountCents, 0);
  const profit = income - expense;
  const prevProfit = prevIncome && prevExpense ? (prevIncome._sum.amount ?? 0) * 100 - (prevExpense._sum.amountCents ?? 0) : null;
  const logSum = (kind: string) => coinLogs.find((l) => l.kind === kind)?._sum.deltaCents ?? 0;
  const itemsCoins = downloads._sum.itemsCents ?? 0;
  const skinCoins = (downloads._sum.costCents ?? 0) - itemsCoins;
  const planCoins = -logSum("PLAN");
  const usage = [
    { label: "ค่าสกินและลายน้ำ", value: skinCoins },
    { label: "ของในร้าน (พื้นหลัง ตัวละคร กรอบ)", value: itemsCoins },
    { label: "รายเดือน", value: planCoins },
  ];
  const usageTotal = usage.reduce((s, u) => s + u.value, 0);
  const downloadCount = downloads._count;
  const avgSkins = downloadCount ? Math.round((downloads._sum.skinCount ?? 0) / downloadCount) : 0;

  const buckets = bucketsOf(period);
  const rows: ChartRow[] = buckets.map((b) => ({ label: b.label, full: b.full, income: 0, expense: 0 }));
  for (const p of payments) {
    const i = p.reviewedAt ? bucketIndex(buckets, p.reviewedAt) : -1;
    if (i >= 0) rows[i].income += p.amount;
  }
  for (const e of expenses) {
    const i = bucketIndex(buckets, e.date);
    if (i >= 0) rows[i].expense += e.amountCents / 100;
  }
  const byCategory = EXPENSE_CATEGORIES.map((c) => ({ c, v: expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amountCents, 0) }))
    .concat(
      [...new Set(expenses.map((e) => e.category).filter((c) => !EXPENSE_CATEGORIES.includes(c)))].map((c) => ({
        c,
        v: expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amountCents, 0),
      }))
    )
    .filter((x) => x.v > 0)
    .sort((a, b) => b.v - a.v);
  const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  const dateText = (d: Date) => d.toLocaleDateString("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" });
  const lastDay = new Date(period.end.getTime() - 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">แดชบอร์ด</h1>
          <p className="mt-1 text-sm text-ink-muted">
            สรุปรายรับรายจ่าย {period.label} · {dateText(period.start)} – {dateText(lastDay)}
          </p>
        </div>
        <a href={`/admin/export?range=${period.key}`} className="btn-secondary text-sm">
          ส่งออก CSV
        </a>
      </div>

      {/* Shortcuts to the everyday jobs, with waiting slips first */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          {
            href: "/admin/payments",
            title: "ตรวจสลิป",
            note: pending._count > 0 ? `${pending._count} รายการรอตรวจ` : "ไม่มีสลิปค้าง",
            urgent: pending._count > 0,
            d: "M2 7.5A2.5 2.5 0 0 1 4.5 5h15A2.5 2.5 0 0 1 22 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 16.5zM2 10h20M6 15h4",
          },
          { href: "/admin/members", title: "สมาชิก", note: `${memberCount.toLocaleString("th-TH")} คน`, d: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M22 20a7 7 0 0 0-4-6.3" },
          { href: "/admin/skins", title: "เพิ่มสกิน", note: "คลังสกิน", d: "M12 5v14M5 12h14" },
          { href: "/admin/shop", title: "เพิ่มพื้นหลัง", note: "ตัวละคร / กรอบ", d: "M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5zM21 16l-5-5-9 9" },
          { href: "/admin/decorations", title: "อุปกรณ์เสริม", note: "ปุ่ม / ป้ายคิล", d: "M12 2l2.9 6.3L22 9.2l-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.2l7.1-.9z" },
          { href: "/admin/settings", title: "ตั้งราคา", note: "ตั้งค่าร้าน", d: "M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" },
        ].map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`card flex items-center gap-3 p-3 transition hover:-translate-y-0.5 hover:border-violet-soft ${
              t.urgent ? "border-rose-500/60 bg-rose-500/[0.06]" : ""
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                t.urgent ? "bg-rose-500 text-white" : "bg-violet/10 text-violet-soft"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={t.d} />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">{t.title}</span>
              <span className={`block truncate text-xs ${t.urgent ? "font-semibold text-rose-300" : "text-ink-muted"}`}>{t.note}</span>
            </span>
          </Link>
        ))}
      </div>

      <nav className="flex flex-wrap gap-1.5" aria-label="ช่วงเวลา">
        {RANGES.map((r) => (
          <Link
            key={r.key}
            href={`/admin?range=${r.key}`}
            className={`rounded-lg border px-3 py-1.5 text-sm transition ${
              period.key === r.key ? "border-violet bg-violet font-semibold text-on-accent" : "border-border bg-card text-ink-muted hover:text-ink"
            }`}
          >
            {r.label}
          </Link>
        ))}
      </nav>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="รายรับ (เงินเติมเข้า)" value={baht(income)}>
          <Delta value={change(income, prevIncome ? (prevIncome._sum.amount ?? 0) * 100 : null)} />
        </Kpi>
        <Kpi label="รายจ่าย" value={baht(expense)}>
          <Delta value={change(expense, prevExpense ? prevExpense._sum.amountCents ?? 0 : null)} goodWhenUp={false} />
        </Kpi>
        <Kpi label="กำไรสุทธิ" value={`${profit < 0 ? "−" : ""}${baht(Math.abs(profit))}`}>
          <Delta value={change(profit, prevProfit)} />
        </Kpi>
        <Kpi label="ดาวน์โหลดป้าย" value={downloadCount.toLocaleString("th-TH")}>
          <Delta value={change(downloadCount, prevDownloads)} />
        </Kpi>
      </div>

      <section className="card space-y-3 p-5">
        <div>
          <h2 className="font-semibold text-ink">รายรับและรายจ่าย</h2>
          <p className="text-xs text-ink-muted">{period.end.getTime() - period.start.getTime() > 62 * 86_400_000 ? "รายเดือน" : "รายวัน"} (บาท) · แตะหรือชี้ที่แท่งเพื่อดูยอด</p>
        </div>
        <IncomeChart rows={rows} />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-4 p-5">
          <div>
            <h2 className="font-semibold text-ink">การใช้โทเคนของลูกค้า</h2>
            <p className="text-xs text-ink-muted">บริการที่ส่งมอบแล้วในช่วงนี้ รวม {formatCoins(usageTotal)} โทเคน</p>
          </div>
          <div className="space-y-3">
            {usage.map((u) => (
              <div key={u.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-ink-muted">{u.label}</span>
                  <span className="font-semibold tabular-nums text-ink">{formatCoins(u.value)}</span>
                </div>
                <div className="h-2 rounded-full bg-bg-soft">
                  <div
                    className="h-2 rounded-full"
                    style={{ width: `${usageTotal ? Math.max(u.value > 0 ? 2 : 0, (u.value / usageTotal) * 100) : 0}%`, background: "#9887ef" }}
                  />
                </div>
              </div>
            ))}
          </div>
          <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
            <div>
              <dt className="text-xs text-ink-muted">สกินเฉลี่ยต่อป้าย</dt>
              <dd className="font-semibold text-ink">{avgSkins.toLocaleString("th-TH")}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">ดาวน์โหลดด้วยรายเดือน</dt>
              <dd className="font-semibold text-ink">{planDownloads.toLocaleString("th-TH")} ครั้ง</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">โบนัสสมัครที่แจก</dt>
              <dd className="font-semibold text-ink">{formatCoins(logSum("BONUS"))} โทเคน</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">แอดมินปรับโทเคน (สุทธิ)</dt>
              <dd className="font-semibold text-ink">{formatCoins(logSum("ADJUST"))} โทเคน</dd>
            </div>
          </dl>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-semibold text-ink">ภาพรวมร้าน</h2>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            {[
              ["สมาชิกทั้งหมด", memberCount.toLocaleString("th-TH")],
              ["สมาชิกใหม่ในช่วงนี้", newMembers.toLocaleString("th-TH")],
              ["รายเดือนที่ใช้งานอยู่", activePlans.toLocaleString("th-TH")],
              ["บัญชีที่ถูกระงับ", suspended.toLocaleString("th-TH")],
              ["โทเคนคงค้างของลูกค้า", `${formatCoins(outstanding._sum.coinCents ?? 0)} โทเคน`],
              ["สลิปรอตรวจ", `${pending._count.toLocaleString("th-TH")} รายการ · ${baht((pending._sum.amount ?? 0) * 100)}`],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-ink-muted">{k}</dt>
                <dd className="mt-0.5 text-lg font-semibold tabular-nums text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-border pt-3 text-xs text-ink-muted">
            โทเคนคงค้าง = เงินที่ลูกค้าเติมแล้วแต่ยังไม่ได้ใช้ (ยังต้องให้บริการ)
            {pending._count > 0 ? (
              <>
                {" · "}
                <Link href="/admin/payments" className="text-gold hover:underline">
                  ไปตรวจสลิป →
                </Link>
              </>
            ) : null}
          </p>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-3 p-5">
          <h2 className="font-semibold text-ink">เงินเข้าล่าสุด</h2>
          {recent.length === 0 ? <p className="text-sm text-ink-muted">ยังไม่มีรายการในช่วงนี้</p> : null}
          <div className="divide-y divide-border">
            {recent.map((p) => (
              <Link key={p.id} href={`/admin/members/${p.user.id}`} className="flex items-center gap-3 py-2 text-sm hover:text-gold">
                <span className="w-24 shrink-0 text-xs text-ink-muted">{p.reviewedAt ? dateText(p.reviewedAt) : "-"}</span>
                <span className="min-w-0 flex-1 truncate text-ink">{p.user.name} · {p.user.email}</span>
                <span className="font-semibold tabular-nums text-ink">{baht(p.amount * 100)}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="card space-y-3 p-5">
          <h2 className="font-semibold text-ink">ลูกค้าเติมเงินสูงสุด</h2>
          {topRaw.length === 0 ? <p className="text-sm text-ink-muted">ยังไม่มีรายการในช่วงนี้</p> : null}
          <ol className="divide-y divide-border">
            {topRaw.map((t, i) => {
              const u = topUsers.find((x) => x.id === t.userId);
              return (
                <li key={t.userId}>
                  <Link href={`/admin/members/${t.userId}`} className="flex items-center gap-3 py-2 text-sm hover:text-gold">
                    <span className="w-5 text-xs text-ink-muted">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-ink">{u ? `${u.name} · ${u.email}` : "-"}</span>
                    <span className="text-xs text-ink-muted">{t._count} ครั้ง</span>
                    <span className="font-semibold tabular-nums text-ink">{baht((t._sum.amount ?? 0) * 100)}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <section className="card space-y-4 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold text-ink">รายจ่าย</h2>
          <p className="text-sm text-ink-muted">
            รวม {period.label} <span className="font-semibold text-ink">{baht(expense)}</span>
          </p>
        </div>
        <ExpenseForm categories={EXPENSE_CATEGORIES} today={today} />
        {byCategory.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {byCategory.map((x) => (
              <span key={x.c} className="rounded-lg border border-border px-2.5 py-1 text-xs text-ink-muted">
                {x.c} <span className="font-semibold text-ink">{baht(x.v)}</span>
              </span>
            ))}
          </div>
        ) : null}
        <div className="divide-y divide-border">
          {expenses.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
              <span className="w-24 shrink-0 text-xs text-ink-muted">{dateText(e.date)}</span>
              <span className="text-ink">{e.category}</span>
              <span className="min-w-0 flex-1 truncate text-xs text-ink-muted">{e.note}</span>
              <span className="font-semibold tabular-nums text-ink">{baht(e.amountCents)}</span>
              <ConfirmButton action={deleteExpenseAction.bind(null, e.id)} label="ลบ" confirm="ลบรายจ่ายนี้?" />
            </div>
          ))}
          {expenses.length === 0 ? <p className="py-2 text-sm text-ink-muted">ยังไม่มีรายจ่ายในช่วงนี้</p> : null}
        </div>
      </section>
    </div>
  );
}
