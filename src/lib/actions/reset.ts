"use server";

import { createHash, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { isMailConfigured, sendMail } from "@/lib/mail";

const LINK_MINUTES = 30;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export type ResetRequestState = { ok?: boolean; error?: string } | null;

// "ลืมรหัสผ่าน": emails a one-time link. The answer is the same whether or not
// the email has an account, so the form can't be used to find out who is a member.
export async function requestPasswordResetAction(_prev: ResetRequestState, formData: FormData): Promise<ResetRequestState> {
  if (!isMailConfigured()) return { error: "ระบบส่งอีเมลยังไม่เปิด กรุณาติดต่อแอดมินเพื่อตั้งรหัสผ่านใหม่" };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!z.string().email().max(200).safeParse(email).success) return { error: "อีเมลไม่ถูกต้อง" };
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`reset-ip:${ip}`, 5, 60 * 60 * 1000) || !rateLimit(`reset:${email}`, 3, 60 * 60 * 1000)) {
    return { error: "ขอบ่อยเกินไป กรุณาลองใหม่ภายหลัง" };
  }

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, suspended: true } });
  if (user && !user.suspended) {
    const token = randomBytes(32).toString("base64url");
    await prisma.passwordReset.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + LINK_MINUTES * 60_000) },
    });
    const base = (process.env.NEXTAUTH_URL || "").replace(/\/+$/, "");
    const link = `${base}/reset?token=${token}`;
    try {
      await sendMail(
        email,
        "ตั้งรหัสผ่านใหม่ · OSCAR Gaming Images",
        `กดลิงก์นี้เพื่อตั้งรหัสผ่านใหม่ (ใช้ได้ ${LINK_MINUTES} นาที ครั้งเดียว):\n${link}\n\nถ้าคุณไม่ได้ขอ ไม่ต้องทำอะไร รหัสผ่านเดิมยังใช้ได้`,
        `<div style="font-family:sans-serif;font-size:15px;line-height:1.6">
          <p>มีคำขอตั้งรหัสผ่านใหม่สำหรับบัญชีนี้</p>
          <p><a href="${link}" style="display:inline-block;background:#6d3ff0;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:bold">ตั้งรหัสผ่านใหม่</a></p>
          <p style="color:#666;font-size:13px">ลิงก์ใช้ได้ ${LINK_MINUTES} นาที ครั้งเดียว ถ้าคุณไม่ได้ขอ ไม่ต้องทำอะไร รหัสผ่านเดิมยังใช้ได้</p>
        </div>`
      );
    } catch (error) {
      console.error("reset mail failed", error);
      return { error: "ส่งอีเมลไม่สำเร็จ กรุณาลองใหม่ หรือติดต่อแอดมิน" };
    }
  }
  return { ok: true };
}

const resetSchema = z
  .object({
    token: z.string().min(20).max(200),
    password: z.string().min(8, "รหัสผ่านอย่างน้อย 8 ตัวอักษร").max(100),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "ยืนยันรหัสผ่านไม่ตรงกัน", path: ["confirm"] });

export type ResetState = { ok?: boolean; error?: string } | null;

export async function resetPasswordAction(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const parsed = resetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  const row = await prisma.passwordReset.findUnique({ where: { tokenHash: hashToken(parsed.data.token) } });
  if (!row || row.usedAt || row.expiresAt.getTime() < Date.now()) {
    return { error: "ลิงก์นี้หมดอายุหรือถูกใช้ไปแล้ว กรุณาขอลิงก์ใหม่" };
  }
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  // Mark used only if still unused, so two tabs can't both use one link.
  const claimed = await prisma.passwordReset.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: new Date() } });
  if (claimed.count !== 1) return { error: "ลิงก์นี้ถูกใช้ไปแล้ว กรุณาขอลิงก์ใหม่" };
  await prisma.$transaction([
    prisma.user.update({ where: { id: row.userId }, data: { passwordHash } }),
    // Any other links sent before are no longer needed.
    prisma.passwordReset.deleteMany({ where: { userId: row.userId, id: { not: row.id } } }),
  ]);
  return { ok: true };
}
