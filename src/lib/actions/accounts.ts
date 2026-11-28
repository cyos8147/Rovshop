"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { deleteMemberBanners } from "@/lib/banner-cleanup";
import type { AdminFormState } from "@/lib/actions/membership";

// Admin tools for a customer's account. Passwords are never stored in a
// readable form: the admin sets a new one and tells the customer.

const DAY_MS = 24 * 60 * 60 * 1000;

function refresh(userId: string) {
  revalidatePath("/admin/members");
  revalidatePath(`/admin/members/${userId}`);
}

const profileSchema = z.object({
  name: z.string().trim().min(1, "ใส่ชื่อ").max(80),
  email: z.string().trim().toLowerCase().email("อีเมลไม่ถูกต้อง").max(120),
  phone: z.string().trim().max(30),
  adminNote: z.string().trim().max(1000),
});

export async function updateMemberAction(userId: string, _prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = profileSchema.safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    adminNote: formData.get("adminNote") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  try {
    await prisma.user.update({
      where: { id: userId, role: "MEMBER" },
      data: { ...parsed.data, phone: parsed.data.phone || null, adminNote: parsed.data.adminNote || null },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "อีเมลนี้มีบัญชีอื่นใช้อยู่แล้ว" };
    }
    return { error: "บันทึกไม่สำเร็จ" };
  }
  refresh(userId);
  return { success: "บันทึกข้อมูลแล้ว" };
}

export async function setMemberPasswordAction(userId: string, _prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const password = String(formData.get("password") ?? "");
  if (password.length < 8 || password.length > 72) return { error: "รหัสผ่านต้องยาว 8–72 ตัวอักษร" };
  const { count } = await prisma.user.updateMany({
    where: { id: userId, role: "MEMBER" },
    data: { passwordHash: await bcrypt.hash(password, 10) },
  });
  if (count === 0) return { error: "ไม่พบสมาชิก" };
  refresh(userId);
  return { success: `ตั้งรหัสผ่านใหม่แล้ว: ${password} — แจ้งลูกค้าให้เข้าสู่ระบบด้วยรหัสนี้` };
}

export async function setMemberSuspendedAction(userId: string, suspended: boolean) {
  await requireAdmin();
  await prisma.user.updateMany({ where: { id: userId, role: "MEMBER" }, data: { suspended } });
  refresh(userId);
}

// Days > 0 extend the monthly plan (from today or its current end); 0 ends it now.
export async function setMemberPlanAction(userId: string, _prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const days = z.coerce.number().int().min(0).max(3650).safeParse(formData.get("days"));
  if (!days.success) return { error: "จำนวนวันไม่ถูกต้อง" };
  const user = await prisma.user.findFirst({ where: { id: userId, role: "MEMBER" }, select: { paidUntil: true } });
  if (!user) return { error: "ไม่พบสมาชิก" };
  const paidUntil =
    days.data === 0 ? null : new Date(Math.max(Date.now(), user.paidUntil?.getTime() ?? 0) + days.data * DAY_MS);
  await prisma.user.update({ where: { id: userId }, data: { paidUntil } });
  refresh(userId);
  return {
    success: paidUntil ? `รายเดือนใช้ได้ถึง ${paidUntil.toLocaleDateString("th-TH", { dateStyle: "medium" })}` : "ยกเลิกรายเดือนแล้ว",
  };
}

// Closing an account removes the personal details and blocks sign-in, but keeps
// its payments and downloads so the income reports stay right.
export async function closeMemberAction(userId: string) {
  await requireAdmin();
  const user = await prisma.user.findFirst({ where: { id: userId, role: "MEMBER" }, select: { coinCents: true } });
  if (!user) redirect("/admin/members");
  if (user.coinCents > 0) {
    await prisma.coinLog.create({ data: { userId, kind: "ADJUST", deltaCents: -user.coinCents, note: "ปิดบัญชี" } });
  }
  await prisma.user.updateMany({
    where: { id: userId, role: "MEMBER" },
    data: {
      name: "บัญชีที่ปิดแล้ว",
      email: `closed-${userId}@closed.invalid`,
      phone: null,
      adminNote: null,
      passwordHash: await bcrypt.hash(randomBytes(24).toString("hex"), 10),
      suspended: true,
      coinCents: 0,
      paidUntil: null,
    },
  });
  // Their stored banners go too; if storage is down the 90-day clean-up still removes them later.
  await deleteMemberBanners(userId).catch((e) => console.error("Closing account: banner delete failed", e instanceof Error ? e.message : e));
  revalidatePath("/admin/members");
  redirect("/admin/members");
}
