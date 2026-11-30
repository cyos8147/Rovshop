"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/uploads";
import { parseSlots } from "@/lib/banner-template";

const refresh = () => {
  revalidatePath("/admin/templates");
  revalidatePath("/sort");
};
const priceCents = (v: unknown) => {
  const n = Number(String(v ?? "").trim() || "0");
  return Number.isFinite(n) && n >= 0 && n <= 10000 ? Math.round(n * 100) : null;
};

// A new template from an uploaded picture, with the slots the browser suggested.
export async function createTemplateAction(formData: FormData): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  await requireAdmin();
  const file = formData.get("image");
  const width = Math.round(Number(formData.get("width")));
  const height = Math.round(Number(formData.get("height")));
  const name = String(formData.get("name") ?? "").trim().slice(0, 60) || "แบบใหม่";
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "เลือกรูปก่อน" };
  if (!(width > 50 && height > 50 && width < 10000 && height < 10000)) return { ok: false, message: "อ่านขนาดรูปไม่ได้" };
  let slots: unknown = [];
  try {
    slots = JSON.parse(String(formData.get("slots") ?? "[]"));
  } catch {
    slots = [];
  }
  try {
    const imageUrl = await saveUploadedImage(file);
    const last = await prisma.bannerTemplate.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
    const row = await prisma.bannerTemplate.create({
      data: {
        name,
        imageUrl,
        width,
        height,
        slots: parseSlots(slots),
        overlay: formData.get("overlay") === "1",
        active: false,
        sortOrder: (last?.sortOrder ?? 0) + 1,
      },
    });
    refresh();
    return { ok: true, id: row.id };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "อัปโหลดไม่สำเร็จ" };
  }
}

export async function updateTemplateAction(
  id: string,
  data: { name: string; price: string; active: boolean; overlay: boolean; sortOrder: number; slots: unknown }
): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  const price = priceCents(data.price);
  const name = String(data.name ?? "").trim().slice(0, 60);
  if (price === null || !name) return { ok: false, message: "ชื่อหรือราคาไม่ถูกต้อง" };
  await prisma.bannerTemplate.update({
    where: { id: String(id) },
    data: {
      name,
      priceCents: price,
      active: Boolean(data.active),
      overlay: Boolean(data.overlay),
      sortOrder: Number.isFinite(data.sortOrder) ? Math.round(data.sortOrder) : 0,
      slots: parseSlots(data.slots),
    },
  });
  refresh();
  return { ok: true, message: "บันทึกแล้ว" };
}

export async function deleteTemplateAction(id: string) {
  await requireAdmin();
  await prisma.bannerTemplate.deleteMany({ where: { id: String(id) } });
  refresh();
}
