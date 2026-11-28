"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/uploads";
import { isDecorationKind } from "@/lib/decorations";

export type DecorationFormState = { ok: boolean; message: string } | null;

const cleanName = (value: unknown) => String(value ?? "").trim().replace(/\s+/g, " ").slice(0, 80);

function refresh() {
  revalidatePath("/admin/decorations");
  revalidatePath("/sort");
}

// Adds pictures to one kind. Each picture is named from its name field, or
// from its file name (underscores and dashes become spaces).
export async function addDecorationsAction(_prev: DecorationFormState, formData: FormData): Promise<DecorationFormState> {
  await requireAdmin();
  const kind = String(formData.get("kind") ?? "");
  if (!isDecorationKind(kind)) return { ok: false, message: "เลือกหมวดก่อน" };
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  const names = formData.getAll("names").map(cleanName);
  if (files.length === 0) return { ok: false, message: "เลือกรูปก่อน" };
  if (files.length > 30) return { ok: false, message: "เพิ่มได้ครั้งละไม่เกิน 30 รูป" };
  let added = 0;
  for (const [i, file] of files.entries()) {
    const name = names[i] || cleanName(file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ")) || "ไม่มีชื่อ";
    try {
      // Sent again within a minute (a double tap): already added, skip it.
      const recent = await prisma.decoration.findFirst({
        where: { kind, name, createdAt: { gt: new Date(Date.now() - 60_000) } },
        select: { id: true },
      });
      if (!recent) {
        const imageUrl = await saveUploadedImage(file);
        await prisma.decoration.create({ data: { kind, name, imageUrl } });
      }
      added++;
    } catch (error) {
      refresh();
      return { ok: false, message: `${error instanceof Error ? error.message : "อัปโหลดไม่สำเร็จ"} (เพิ่มแล้ว ${added} รูป)` };
    }
  }
  refresh();
  return { ok: true, message: `เพิ่มแล้ว ${added} รูป` };
}

// Saves renamed items in one go.
export async function renameDecorationsAction(changes: { id: string; name: string }[]): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  if (!Array.isArray(changes) || changes.length > 500) return { ok: false, message: "ข้อมูลไม่ถูกต้อง" };
  const valid = changes
    .filter((c) => c && typeof c.id === "string")
    .map((c) => ({ id: c.id, name: cleanName(c.name) }))
    .filter((c) => c.name);
  if (valid.length === 0) return { ok: false, message: "ชื่อว่างไม่ได้" };
  await prisma.$transaction(valid.map((c) => prisma.decoration.update({ where: { id: c.id }, data: { name: c.name } })));
  refresh();
  return { ok: true, message: `บันทึกแล้ว ${valid.length} รายการ` };
}

export async function deleteDecorationAction(id: string): Promise<void> {
  await requireAdmin();
  await prisma.decoration.deleteMany({ where: { id: String(id) } });
  refresh();
}
