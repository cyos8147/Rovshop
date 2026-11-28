import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { periodOf } from "@/lib/report";

// CSV of the period's income (approved top-ups) and expenses, for a spreadsheet.
export async function GET(request: Request) {
  const session = await getSession();
  if (session?.user?.role !== "ADMIN") return new NextResponse("Forbidden", { status: 403 });

  const range = new URL(request.url).searchParams.get("range") ?? undefined;
  const first = await prisma.payment.findFirst({
    where: { status: "APPROVED", reviewedAt: { not: null } },
    orderBy: { reviewedAt: "asc" },
    select: { reviewedAt: true },
  });
  const period = periodOf(range, first?.reviewedAt ?? null);
  const inRange = { gte: period.start, lt: period.end };
  const [payments, expenses] = await Promise.all([
    prisma.payment.findMany({
      where: { status: "APPROVED", reviewedAt: inRange },
      orderBy: { reviewedAt: "asc" },
      select: { amount: true, reviewedAt: true, transRef: true, user: { select: { email: true } } },
    }),
    prisma.expense.findMany({ where: { date: inRange }, orderBy: { date: "asc" } }),
  ]);

  const day = (d: Date) => new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  // Quote every cell; a leading = + - @ is neutralised so a spreadsheet never runs it as a formula.
  const cell = (v: string) => `"${(/^(?:[=+@]|-(?!\d))/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const lines = [
    ["วันที่", "ประเภท", "รายการ", "รายละเอียด", "จำนวนเงิน (บาท)"],
    ...payments.map((p) => [day(p.reviewedAt!), "รายรับ", "เติมคอยน์", `${p.user.email}${p.transRef ? ` · ${p.transRef}` : ""}`, String(p.amount)]),
    ...expenses.map((e) => [day(e.date), "รายจ่าย", e.category, e.note, (-e.amountCents / 100).toFixed(2)]),
  ]
    .sort((a, b) => (a[0] === "วันที่" ? -1 : b[0] === "วันที่" ? 1 : a[0].localeCompare(b[0])))
    .map((row) => row.map(cell).join(","));

  return new NextResponse("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="oscar-${period.key}-${day(period.start)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
