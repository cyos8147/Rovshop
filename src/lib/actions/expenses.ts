"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import type { AdminFormState } from "@/lib/actions/membership";

const schema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "เลือกวันที่"),
  category: z.string().trim().min(1, "เลือกหมวด").max(40),
  amount: z.coerce.number().positive("ใส่จำนวนเงิน").max(10_000_000),
  note: z.string().trim().max(200),
});

export async function addExpenseAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = schema.safeParse({
    date: formData.get("date"),
    category: formData.get("category"),
    amount: formData.get("amount"),
    note: formData.get("note") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  // Noon Thai time, so the day never shifts across time zones.
  const date = new Date(`${parsed.data.date}T12:00:00+07:00`);
  await prisma.expense.create({
    data: { date, category: parsed.data.category, amountCents: Math.round(parsed.data.amount * 100), note: parsed.data.note },
  });
  revalidatePath("/admin");
  return { success: "บันทึกรายจ่ายแล้ว" };
}

export async function deleteExpenseAction(id: string) {
  await requireAdmin();
  await prisma.expense.deleteMany({ where: { id } });
  revalidatePath("/admin");
}
