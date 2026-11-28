"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/uploads";
import { OSCAR_SETS, isShopKind } from "@/lib/shop";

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
  if (kind === "SET") return addSetAction(formData, category, name, price);
  if (!isShopKind(kind)) return { ok: false, message: "เลือกประเภทก่อน" };
  if (price === null) return { ok: false, message: "ราคาไม่ถูกต้อง" };
  if (files.length === 0) return { ok: false, message: "เลือกรูปก่อน" };
  if (files.length > 10) return { ok: false, message: "เพิ่มได้ครั้งละไม่เกิน 10 รูป" };
  let added = 0;
  for (const [i, file] of files.entries()) {
    try {
      const fallback = file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "รูป";
      const itemName = name ? (files.length > 1 ? `${name} ${i + 1}` : name) : fallback;
      // Sent again within a minute (a double tap): already added, skip it.
      const recent = await prisma.shopItem.findFirst({
        where: { kind, category, name: itemName, createdAt: { gt: new Date(Date.now() - 60_000) } },
        select: { id: true },
      });
      if (recent) {
        added++;
        continue;
      }
      const imageUrl = await saveUploadedImage(file);
      await prisma.shopItem.create({ data: { kind, category, name: itemName, imageUrl, priceCents: price } });
      added++;
    } catch (error) {
      return { ok: false, message: `${error instanceof Error ? error.message : "อัปโหลดไม่สำเร็จ"} (เพิ่มแล้ว ${added} รูป)` };
    }
  }
  revalidatePath("/admin/shop");
  revalidatePath("/sort");
  return { ok: true, message: `เพิ่มแล้ว ${added} รูป` };
}

// One splash art split in two: the background (character removed) and the
// character on a transparent background, sold separately under one category.
async function addSetAction(formData: FormData, category: string, name: string, bgPrice: number | null): Promise<ShopFormState> {
  const heroPrice = priceCents(formData.get("heroPrice"));
  const bg = formData.get("bgImage");
  const hero = formData.get("heroImage");
  if (bgPrice === null || heroPrice === null) return { ok: false, message: "ราคาไม่ถูกต้อง" };
  if (!(bg instanceof File) || bg.size === 0 || !(hero instanceof File) || hero.size === 0) {
    return { ok: false, message: "เลือกทั้งรูปพื้นหลังและรูปตัวละคร" };
  }
  const title = name || category || "ชุด";
  try {
    const [bgUrl, heroUrl] = [await saveUploadedImage(bg), await saveUploadedImage(hero)];
    await prisma.shopItem.createMany({
      data: [
        { kind: "BACKGROUND", category, name: title, imageUrl: bgUrl, priceCents: bgPrice },
        { kind: "HERO", category, name: title, imageUrl: heroUrl, priceCents: heroPrice },
      ],
    });
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "อัปโหลดไม่สำเร็จ" };
  }
  revalidatePath("/admin/shop");
  revalidatePath("/sort");
  return { ok: true, message: "เพิ่มพื้นหลังและตัวละครแล้ว" };
}

// OSCAR's own frames (public/frames, drawn from design/frames/*.svg), added to the
// shop once as free items; the admin sets their prices afterwards.


export async function addOscarItemsAction(kind: "FRAME" | "BACKGROUND"): Promise<ShopFormState> {
  await requireAdmin();
  const set = OSCAR_SETS[kind];
  if (!set) return { ok: false, message: "ไม่พบชุดนี้" };
  const urls = set.items.map((f) => set.url(f.file));
  const existing = new Set(
    (await prisma.shopItem.findMany({ where: { imageUrl: { in: urls } }, select: { imageUrl: true } })).map((i) => i.imageUrl)
  );
  const missing = set.items.filter((f) => !existing.has(set.url(f.file)));
  if (missing.length === 0) return { ok: true, message: `มี${set.label} OSCAR ครบแล้ว` };
  await prisma.shopItem.createMany({
    data: missing.map((f) => ({ kind, category: "OSCAR", name: f.name, imageUrl: set.url(f.file), priceCents: 0 })),
  });
  revalidatePath("/admin/shop");
  revalidatePath("/sort");
  return { ok: true, message: `เพิ่ม${set.label} OSCAR ${missing.length} แบบแล้ว ตั้งราคาได้ในแท็บ${kind === "FRAME" ? "กรอบรูป" : "พื้นหลัง"}` };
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

// "บันทึกทั้งหมด": every edited item at once (all or nothing).
export async function updateShopItemsAction(
  items: { id: string; name: string; category: string; price: string }[]
): Promise<{ ok: true; count: number } | { ok: false; message: string }> {
  await requireAdmin();
  if (!Array.isArray(items) || items.length === 0 || items.length > 500) return { ok: false, message: "ไม่มีรายการที่แก้" };
  const rows = items.map((i) => ({ id: String(i.id), name: String(i.name ?? "").trim().slice(0, 80), category: String(i.category ?? "").trim().slice(0, 60), price: priceCents(i.price) }));
  const bad = rows.find((r) => !r.name || r.price === null);
  if (bad) return { ok: false, message: `ข้อมูลไม่ถูกต้อง: ${bad.name || "ไม่มีชื่อ"}` };
  await prisma.$transaction(
    rows.map((r) => prisma.shopItem.update({ where: { id: r.id }, data: { name: r.name, category: r.category, priceCents: r.price! } }))
  );
  revalidatePath("/admin/shop");
  revalidatePath("/sort");
  return { ok: true, count: rows.length };
}

export async function deleteShopItemAction(id: string) {
  await requireAdmin();
  await prisma.shopItem.deleteMany({ where: { id } });
  revalidatePath("/admin/shop");
  revalidatePath("/sort");
}
