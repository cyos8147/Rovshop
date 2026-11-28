"use client";

import { useActionState, useState, useTransition } from "react";
import { addShopItemsAction, deleteShopItemAction, updateShopItemAction, type ShopFormState } from "@/lib/actions/shop";
import { SHOP_KINDS } from "@/lib/shop";

type Item = { id: string; kind: string; category: string; name: string; imageUrl: string; priceCents: number };

const HINTS: Record<string, string> = {
  BACKGROUND: "ภาพแนวนอน จะถูกครอปให้พอดีส่วนหัวป้าย (1080×600)",
  HERO: "ไฟล์ PNG พื้นใส จะวางด้านขวาของส่วนหัวป้าย · ตัดตัวละครออกจากฉากบน iPad: เปิดรูปในแอปรูปภาพ แตะค้างที่ตัวละคร > แชร์ > บันทึกเป็นรูป แล้วเลือกรูปนั้นมาใส่",
  FRAME: "ไฟล์ PNG ขนาด 1080×600 ตรงกลางใส จะวางทับส่วนหัวป้าย",
};

export function ShopAdmin({ items, heroNames }: { items: Item[]; heroNames: string[] }) {
  const [state, formAction, pending] = useActionState<ShopFormState, FormData>(addShopItemsAction, null);
  const [kind, setKind] = useState<string>("BACKGROUND");
  const [tab, setTab] = useState<string>("BACKGROUND");
  const shown = items.filter((i) => i.kind === tab);
  const groups = [...new Set(shown.map((i) => i.category))];

  return (
    <div className="space-y-6">
      <form action={formAction} className="card space-y-3 p-5">
        <h2 className="font-semibold text-ink">เพิ่มรูป</h2>
        <div className="flex flex-wrap gap-2">
          {SHOP_KINDS.map((k) => (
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
            ราคา (คอยน์ ต่อการใช้ 1 ครั้ง)
            <input name="price" type="number" min="0" step="0.5" defaultValue="0" className="input mt-1" />
          </label>
        </div>
        <datalist id="shop-heroes">
          {heroNames.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <input name="images" type="file" accept="image/png,image/jpeg,image/webp" multiple className="block text-sm text-ink-muted" />
        {state ? <p className={`text-sm ${state.ok ? "text-emerald-300" : "text-rose-300"}`}>{state.message}</p> : null}
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "กำลังอัปโหลด..." : "เพิ่ม"}
        </button>
      </form>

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
