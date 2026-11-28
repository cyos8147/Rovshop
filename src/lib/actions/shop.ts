"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/uploads";
import { isShopKind } from "@/lib/shop";

export type ShopFormState = { ok: boolean; message: string } | null;

function priceCents(value: FormDataEntryValue | null) {
  const n = Number(String(value ?? "").trim() || "0");
  return Number.isFinite(n) && n >= 0 && n <= 10000 ? Math.round(n * 100) : null;
}

export async function addShopItemsAction(_prev: ShopFormState, formData: FormData): Promise<ShopFormState> {
  await requireAdmin();
  const kind = String(formData.get("kind") ?? "");
  const category = String(formData.get("category") ?? "").trim().slice(0, 60);
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const price = priceCents(formData.get("price"));
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (!isShopKind(kind)) return { ok: false, message: "เลือกประเภทก่อน" };
  if (price === null) return { ok: false, message: "ราคาไม่ถูกต้อง" };
  if (files.length === 0) return { ok: false, message: "เลือกรูปก่อน" };
  if (files.length > 10) return { ok: false, message: "เพิ่มได้ครั้งละไม่เกิน 10 รูป" };
  let added = 0;
  for (const [i, file] of files.entries()) {
    try {
      const imageUrl = await saveUploadedImage(file);
      const fallback = file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "รูป";
      await prisma.shopItem.create({
        data: { kind, category, name: name ? (files.length > 1 ? `${name} ${i + 1}` : name) : fallback, imageUrl, priceCents: price },
      });
      added++;
    } catch (error) {
      return { ok: false, message: `${error instanceof Error ? error.message : "อัปโหลดไม่สำเร็จ"} (เพิ่มแล้ว ${added} รูป)` };
    }
  }
  revalidatePath("/admin/shop");
  revalidatePath("/sort");
  return { ok: true, message: `เพิ่มแล้ว ${added} รูป` };
}

export async function updateShopItemAction(id: string, data: { name: string; category: string; price: string }) {
  await requireAdmin();
  const price = priceCents(data.price);
  if (price === null || !data.name.trim()) return { ok: false };
  await prisma.shopItem.update({
    where: { id },
    data: { name: data.name.trim().slice(0, 80), category: data.category.trim().slice(0, 60), priceCents: price },
  });
  revalidatePath("/admin/shop");
  revalidatePath("/sort");
  return { ok: true };
}

export async function deleteShopItemAction(id: string) {
  await requireAdmin();
  await prisma.shopItem.deleteMany({ where: { id } });
  revalidatePath("/admin/shop");
  revalidatePath("/sort");
}
