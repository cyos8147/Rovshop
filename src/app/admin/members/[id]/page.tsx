import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCoins } from "@/lib/coins";
import { formatTHB } from "@/lib/format";
import { adjustCoinsAction } from "@/lib/actions/membership";
import {
  closeMemberAction,
  setMemberPasswordAction,
  setMemberPlanAction,
  setMemberSuspendedAction,
  updateMemberAction,
} from "@/lib/actions/accounts";
import { CoinAdjustForm } from "@/components/MembershipAdmin";
import { ConfirmButton, MemberPasswordForm, MemberPlanForm, MemberProfileForm } from "@/components/MemberAdmin";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = { title: "จัดการสมาชิก" };

const STATUS: Record<string, string> = { PENDING: "รอตรวจ", APPROVED: "อนุมัติแล้ว", REJECTED: "ไม่อนุมัติ" };
const LOG: Record<string, string> = { PLAN: "ซื้อรายเดือน", BONUS: "โบนัสสมัคร", ADJUST: "แอดมินปรับโทเคน" };

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const member = await prisma.user.findFirst({
    where: { id, role: "MEMBER" },
    include: {
      payments: { orderBy: { createdAt: "desc" }, take: 50 },
      downloads: { orderBy: { createdAt: "desc" }, take: 50 },
      coinLogs: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });
  if (!member) notFound();

  const [toppedUp, spent] = await Promise.all([
    prisma.payment.aggregate({ where: { userId: id, status: "APPROVED" }, _sum: { amount: true } }),
    prisma.download.aggregate({ where: { userId: id }, _sum: { costCents: true }, _count: true }),
  ]);
  const planActive = Boolean(member.paidUntil && member.paidUntil.getTime() > Date.now());

  // One timeline of everything that moved money or coins on this account.
  const timeline = [
    ...member.payments.map((p) => ({
      at: p.createdAt,
      label: `เติมเงิน (${STATUS[p.status] ?? p.status})`,
      detail: p.senderName ?? p.note ?? "",
      amount: `${formatTHB(p.amount)}`,
      tone: p.status === "APPROVED" ? "text-emerald-300" : p.status === "REJECTED" ? "text-rose-300" : "text-gold-ink",
    })),
    ...member.downloads.map((d) => ({
      at: d.createdAt,
      label: "ดาวน์โหลดป้าย",
      detail: `${d.skinCount} สกิน${d.itemsCents ? ` · ของในร้าน ${formatCoins(d.itemsCents)}` : ""}`,
      amount: `-${formatCoins(d.costCents)} โทเคน`,
      tone: "text-ink",
    })),
    ...member.coinLogs.map((l) => ({
      at: l.createdAt,
      label: LOG[l.kind] ?? l.kind,
      detail: l.note,
      amount: `${l.deltaCents > 0 ? "+" : ""}${formatCoins(l.deltaCents)} โทเคน`,
      tone: l.deltaCents > 0 ? "text-emerald-300" : "text-ink",
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 60);

  const card = "card space-y-3 p-5";
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/members" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-gold-ink">
          <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden />
          สมาชิกทั้งหมด
        </Link>
        <h1 className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-bold text-ink">
          {member.name}
          {member.suspended ? <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-xs text-rose-300">ระงับอยู่</span> : null}
          {planActive ? <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300">รายเดือน</span> : null}
        </h1>
        <p className="text-sm text-ink-muted">
          {member.email} · สมัคร {member.createdAt.toLocaleDateString("th-TH", { dateStyle: "medium" })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["โทเคนคงเหลือ", formatCoins(member.coinCents)],
          ["เติมเงินรวม", formatTHB(toppedUp._sum.amount ?? 0)],
          ["ใช้ดาวน์โหลดรวม", `${formatCoins(spent._sum.costCents ?? 0)} โทเคน`],
          ["ดาวน์โหลด", `${spent._count.toLocaleString("th-TH")} ครั้ง`],
        ].map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="text-xs text-ink-muted">{label}</p>
            <p className="mt-1 text-xl font-bold text-gold-ink">{value}</p>
          </div>
        ))}
      </div>

      <section className={card}>
        <h2 className="font-semibold text-ink">ข้อมูลบัญชี</h2>
        <MemberProfileForm action={updateMemberAction.bind(null, id)} member={member} />
      </section>

      <section className={card}>
        <h2 className="font-semibold text-ink">รหัสผ่าน</h2>
        <p className="text-xs text-ink-muted">
          รหัสผ่านเก็บแบบเข้ารหัสจึงไม่มีใครเห็นรหัสเดิม (รวมถึงแอดมิน) ตั้งรหัสใหม่ให้ลูกค้าได้ที่นี่ แล้วแจ้งรหัสใหม่ให้ลูกค้า
        </p>
        <MemberPasswordForm action={setMemberPasswordAction.bind(null, id)} />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="font-semibold text-ink">โทเคน</h2>
          <p className="text-xs text-ink-muted">เพิ่มโทเคน (เช่น ชดเชย รับเงินช่องทางอื่น) หรือใส่ติดลบเพื่อหัก</p>
          <CoinAdjustForm action={adjustCoinsAction.bind(null, id)} />
        </section>
        <section className={card}>
          <h2 className="font-semibold text-ink">รายเดือน</h2>
          <p className="text-xs text-ink-muted">
            {planActive
              ? `ใช้ได้ถึง ${member.paidUntil!.toLocaleDateString("th-TH", { dateStyle: "medium" })}`
              : "ยังไม่ได้สมัครรายเดือน"}
          </p>
          <MemberPlanForm action={setMemberPlanAction.bind(null, id)} />
        </section>
      </div>

      <section className={card}>
        <h2 className="font-semibold text-ink">ประวัติล่าสุด</h2>
        {timeline.length === 0 ? <p className="text-sm text-ink-muted">ยังไม่มีรายการ</p> : null}
        <div className="divide-y divide-border">
          {timeline.map((t, i) => (
            <div key={i} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 py-2 text-sm">
              <span className="w-36 shrink-0 text-xs text-ink-muted">
                {t.at.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" })}
              </span>
              <span className="text-ink">{t.label}</span>
              <span className="min-w-0 flex-1 truncate text-xs text-ink-muted">{t.detail}</span>
              <span className={`font-semibold ${t.tone}`}>{t.amount}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={card}>
        <h2 className="font-semibold text-ink">สถานะบัญชี</h2>
        <div className="flex flex-wrap gap-2">
          {member.suspended ? (
            <ConfirmButton action={setMemberSuspendedAction.bind(null, id, false)} label="เปิดใช้บัญชีอีกครั้ง" confirm="เปิดใช้บัญชีนี้อีกครั้ง?" />
          ) : (
            <ConfirmButton
              action={setMemberSuspendedAction.bind(null, id, true)}
              label="ระงับบัญชี"
              confirm="ระงับบัญชีนี้? ลูกค้าจะเข้าสู่ระบบ เติมเงิน และดาวน์โหลดไม่ได้"
            />
          )}
          <ConfirmButton
            action={closeMemberAction.bind(null, id)}
            label="ปิดบัญชีถาวร"
            danger
            confirm="ปิดบัญชีนี้ถาวร? ข้อมูลส่วนตัวและโทเคนคงเหลือจะถูกลบ (ประวัติการเงินยังอยู่ในรายงาน) ย้อนกลับไม่ได้"
          />
        </div>
      </section>
    </div>
  );
}
