"use client";

import { startTransition, useActionState, useState, useTransition } from "react";
import { addOscarFramesAction, addShopItemsAction, deleteShopItemAction, updateShopItemAction, type ShopFormState } from "@/lib/actions/shop";
import { SHOP_KINDS } from "@/lib/shop";

type Item = { id: string; kind: string; category: string; name: string; imageUrl: string; priceCents: number };

// Upload choices: a set (one splash art split into background + character) or one kind.
const FORM_KINDS = [{ key: "SET", label: "ชุด: พื้นหลัง + ตัวละคร" }, ...SHOP_KINDS];

const HINTS: Record<string, string> = {
  SET: "จากภาพสกินภาพเดียว: รูปฉากที่เอาตัวละครออกแล้ว + รูปตัวละครพื้นใส (PNG) ลูกค้าเลือกใส่แยกกันได้ ขอบใสรอบตัวละครจะถูกตัดออกให้เอง",
  BACKGROUND: "ภาพแนวนอน จะถูกครอปให้พอดีส่วนหัวป้าย (1080×600)",
  HERO: "ไฟล์ PNG พื้นใส จะวางด้านขวาของส่วนหัวป้าย (ลูกค้าลากย้าย ย่อ ขยายได้) · ตัดตัวละครออกจากฉากบน iPad: เปิดรูปในแอปรูปภาพ แตะค้างที่ตัวละคร > แชร์ > บันทึกเป็นรูป แล้วเลือกรูปนั้นมาใส่",
  FRAME: "ไฟล์ PNG ขนาด 1080×600 ตรงกลางใส จะวางทับส่วนหัวป้าย",
};

export function ShopAdmin({ items, heroNames }: { items: Item[]; heroNames: string[] }) {
  const [state, formAction, pending] = useActionState<ShopFormState, FormData>(addShopItemsAction, null);
  const [kind, setKind] = useState<string>("SET");
  const [preparing, setPreparing] = useState(false);
  // Pictures are made smaller (and the character's empty edges cut off) before upload.
  const submit = async (formData: FormData) => {
    setPreparing(true);
    try {
      const prepared = await prepareForm(formData);
      startTransition(() => formAction(prepared));
    } finally {
      setPreparing(false);
    }
  };
  const [tab, setTab] = useState<string>("BACKGROUND");
  const shown = items.filter((i) => i.kind === tab);
  const groups = [...new Set(shown.map((i) => i.category))];

  return (
    <div className="space-y-6">
      <form action={submit} className="card space-y-3 p-5">
        <h2 className="font-semibold text-ink">เพิ่มรูป</h2>
        <div className="flex flex-wrap gap-2">
          {FORM_KINDS.map((k) => (
            <label key={k.key} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm ${kind === k.key ? "border-gold text-ink" : "border-border text-ink-muted"}`}>
              <input type="radio" name="kind" value={k.key} checked={kind === k.key} onChange={() => setKind(k.key)} className="sr-only" />
              {k.label}
            </label>
          ))}
        </div>
        <p className="text-xs text-ink-muted">{HINTS[kind]}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm text-ink-muted">
            หมวด (เช่น ชื่อฮีโร่)
            <input name="category" list="shop-heroes" className="input mt-1" placeholder="เช่น Butterfly" />
          </label>
          <label className="text-sm text-ink-muted">
            ชื่อ (เว้นว่าง = ใช้ชื่อไฟล์)
            <input name="name" className="input mt-1" />
          </label>
          <label className="text-sm text-ink-muted">
            {kind === "SET" ? "ราคาพื้นหลัง (คอยน์/ครั้ง)" : "ราคา (คอยน์ ต่อการใช้ 1 ครั้ง)"}
            <input name="price" type="number" min="0" step="0.5" defaultValue="0" className="input mt-1" />
          </label>
          {kind === "SET" ? (
            <label className="text-sm text-ink-muted">
              ราคาตัวละคร (คอยน์/ครั้ง)
              <input name="heroPrice" type="number" min="0" step="0.5" defaultValue="0" className="input mt-1" />
            </label>
          ) : null}
        </div>
        <datalist id="shop-heroes">
          {heroNames.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        {kind === "SET" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-ink-muted">
              รูปพื้นหลัง (ฉากที่ไม่มีตัวละคร)
              <input name="bgImage" type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 block text-sm" />
            </label>
            <label className="text-sm text-ink-muted">
              รูปตัวละคร (PNG พื้นใส)
              <input name="heroImage" type="file" accept="image/png,image/webp" className="mt-1 block text-sm" />
            </label>
          </div>
        ) : (
          <input name="images" type="file" accept="image/png,image/jpeg,image/webp" multiple className="block text-sm text-ink-muted" />
        )}
        {state ? <p className={`text-sm ${state.ok ? "text-emerald-300" : "text-rose-300"}`}>{state.message}</p> : null}
        <button type="submit" disabled={pending || preparing} className="btn-primary">
          {preparing ? "กำลังเตรียมรูป..." : pending ? "กำลังอัปโหลด..." : "เพิ่ม"}
        </button>
      </form>

      <OscarFrames />

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {SHOP_KINDS.map((k) => (
            <button key={k.key} type="button" onClick={() => setTab(k.key)} className={tab === k.key ? "btn-primary" : "btn-secondary"}>
              {k.label} ({items.filter((i) => i.kind === k.key).length})
            </button>
          ))}
        </div>
        {shown.length === 0 ? <p className="text-sm text-ink-muted">ยังไม่มีรูปในหมวดนี้</p> : null}
        {groups.map((group) => (
          <section key={group} className="space-y-2">
            <h3 className="text-sm font-semibold text-gold-soft">{group || "ไม่มีหมวด"}</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shown
                .filter((i) => i.category === group)
                .map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

// One tap adds OSCAR's own frame designs to the shop.
function OscarFrames() {
  const [note, setNote] = useState("");
  const [busy, start] = useTransition();
  return (
    <div className="card space-y-3 p-5">
      <div>
        <h2 className="font-semibold text-ink">กรอบ OSCAR สำเร็จรูป</h2>
        <p className="mt-1 text-xs text-ink-muted">กรอบที่ออกแบบไว้ให้ร้านเรา 4 แบบ กดเพิ่มเข้าร้านแล้วไปตั้งราคาในแท็บกรอบรูป</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {["edge", "crest", "twin", "corners"].map((f) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={f}
            src={`/frames/oscar-${f}.png`}
            alt=""
            className="aspect-[1080/600] w-full rounded-lg bg-gradient-to-br from-[#2a1d4a] to-[#0c0a14] object-contain"
          />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={busy}
          className="btn-primary"
          onClick={() =>
            start(async () => {
              const r = await addOscarFramesAction();
              setNote(r?.message ?? "");
            })
          }
        >
          เพิ่มเข้าร้าน
        </button>
        <span className="text-sm text-ink-muted">{note}</span>
      </div>
    </div>
  );
}

function ItemCard({ item }: { item: Item }) {
  const [name, setName] = useState(item.name);
  const [category, setCategory] = useState(item.category);
  const [price, setPrice] = useState(String(item.priceCents / 100));
  const [note, setNote] = useState("");
  const [busy, start] = useTransition();
  return (
    <div className="card space-y-2 p-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.imageUrl}
        alt={item.name}
        className={`w-full rounded-lg object-contain ${item.kind === "BACKGROUND" ? "aspect-[1080/600] object-cover" : "aspect-[1080/600] bg-[repeating-conic-gradient(#333_0_25%,#222_0_50%)] bg-[length:16px_16px]"}`}
      />
      <input value={name} onChange={(e) => setName(e.target.value)} className="input" aria-label="ชื่อ" />
      <div className="flex gap-2">
        <input value={category} onChange={(e) => setCategory(e.target.value)} list="shop-heroes" className="input" aria-label="หมวด" placeholder="หมวด" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="0" step="0.5" className="input w-24" aria-label="ราคา" />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={busy}
          className="btn-secondary"
          onClick={() =>
            start(async () => {
              const r = await updateShopItemAction(item.id, { name, category, price });
              setNote(r.ok ? "บันทึกแล้ว" : "ข้อมูลไม่ถูกต้อง");
            })
          }
        >
          บันทึก
        </button>
        <button
          type="button"
          disabled={busy}
          className="btn-secondary text-rose-300"
          onClick={() => {
            if (confirm(`ลบ "${item.name}"?`)) start(() => deleteShopItemAction(item.id));
          }}
        >
          ลบ
        </button>
        <span className="text-xs text-ink-muted">{note}</span>
      </div>
    </div>
  );
}

// --- Picture preparation (in the browser, before upload) ---------------------------------

async function prepareForm(formData: FormData): Promise<FormData> {
  const kind = String(formData.get("kind") ?? "");
  const out = new FormData();
  for (const [key, value] of formData.entries()) {
    if (!(value instanceof File)) out.append(key, value);
    else if (value.size === 0) continue;
    else if (key === "bgImage") out.append(key, await prepareImage(value, "BACKGROUND"));
    else if (key === "heroImage") out.append(key, await prepareImage(value, "HERO"));
    else out.append(key, await prepareImage(value, kind));
  }
  return out;
}

// Backgrounds: JPEG at most 1920 px wide. Characters: PNG with the empty
// transparent edges cut off, at most 1600 px. Frames are kept as they are.
// Each stays under the 4 MB upload limit.
async function prepareImage(file: File, kind: string): Promise<File> {
  if (kind !== "BACKGROUND" && kind !== "HERO") return file;
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let [sx, sy, sw, sh] = [0, 0, img.naturalWidth, img.naturalHeight];
    if (kind === "HERO") {
      const c = document.createElement("canvas");
      c.width = sw;
      c.height = sh;
      const ctx = c.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, sw, sh).data;
        let [minX, minY, maxX, maxY] = [sw, sh, -1, -1];
        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            if (data[(y * sw + x) * 4 + 3] > 8) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX >= minX) [sx, sy, sw, sh] = [minX, minY, maxX - minX + 1, maxY - minY + 1];
      }
    }
    const type = kind === "HERO" ? "image/png" : "image/jpeg";
    let k = Math.min(1, (kind === "HERO" ? 1600 : 1920) / Math.max(sw, sh));
    for (;;) {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(sw * k));
      c.height = Math.max(1, Math.round(sh * k));
      c.getContext("2d")?.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
      const blob = await new Promise<Blob | null>((resolve) => c.toBlob(resolve, type, 0.9));
      if (!blob) return file;
      if (blob.size <= 3.9 * 1024 * 1024 || k < 0.3) {
        return new File([blob], file.name.replace(/\.[^.]+$/, "") + (kind === "HERO" ? ".png" : ".jpg"), { type });
      }
      k *= 0.8;
    }
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}
