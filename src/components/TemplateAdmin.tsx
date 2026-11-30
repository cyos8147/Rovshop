"use client";

import { useEffect, useRef, useState, useTransition, type PointerEvent as ReactPointerEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, PencilRuler, Plus, ScanSearch, Trash2, Upload } from "lucide-react";
import { createTemplateAction, deleteTemplateAction, updateTemplateAction } from "@/lib/actions/templates";
import {
  SLOT_KINDS,
  TEXT_FIELDS,
  parseSlots,
  TEXT_STYLES,
  type ReadyTemplate,
  type SlotKind,
  type TemplateSlot,
} from "@/lib/banner-template";
import { DEFAULT_DESIGN, EMPTY_INFO, renderBanner, type BannerSkin } from "@/lib/banner";
import { detectSlots, keyGreen } from "@/lib/template-detect";
import { prepareImage } from "@/components/ShopAdmin";

export type AdminTemplate = ReadyTemplate & { active: boolean; sortOrder: number };

const KIND_COLOR: Record<SlotKind, string> = { text: "#ffb020", card: "#22d3ee", icons: "#84cc16", character: "#f472b6" };

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function TemplateAdmin({ templates }: { templates: AdminTemplate[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(templates[0]?.id ?? null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const current = templates.find((t) => t.id === editing) ?? null;

  const upload = async (file: File) => {
    setNote("");
    setBusy("กำลังเตรียมรูป...");
    try {
      // A green window (for the hero picture) becomes see-through and is kept as PNG;
      // a plain design is made a smaller JPEG.
      const srcUrl = URL.createObjectURL(file);
      const original = await loadImg(srcUrl);
      URL.revokeObjectURL(srcUrl);
      const keyed = keyGreen(original);
      let prepared: File;
      if (keyed) {
        let canvas = keyed;
        let blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
        // Keep under the 4 MB upload limit.
        while (blob && blob.size > 3.9 * 1024 * 1024 && canvas.width > 900) {
          const smaller = document.createElement("canvas");
          smaller.width = Math.round(canvas.width * 0.85);
          smaller.height = Math.round(canvas.height * 0.85);
          smaller.getContext("2d")?.drawImage(canvas, 0, 0, smaller.width, smaller.height);
          canvas = smaller;
          blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
        }
        if (!blob) throw new Error("png");
        prepared = new File([blob], file.name.replace(/\.[^.]+$/, "") + ".png", { type: "image/png" });
      } else {
        prepared = await prepareImage(file, "BACKGROUND");
      }
      const url = URL.createObjectURL(prepared);
      const img = await loadImg(url);
      setBusy("กำลังหาช่องในรูป...");
      const slots = detectSlots(img);
      URL.revokeObjectURL(url);
      setBusy("กำลังอัปโหลด...");
      const fd = new FormData();
      fd.set("image", prepared);
      fd.set("width", String(img.naturalWidth));
      fd.set("height", String(img.naturalHeight));
      fd.set("name", name || file.name.replace(/\.[^.]+$/, ""));
      fd.set("slots", JSON.stringify(slots));
      // Mostly see-through: just a frame and plates over the hero picture.
      if (keyed) fd.set("overlay", "1");
      const r = await createTemplateAction(fd);
      if (!r.ok) {
        setNote(r.message);
        return;
      }
      setName("");
      setEditing(r.id);
      setNote(
        `เพิ่มแล้ว · เจอ ${slots.length} ช่อง${keyed ? " · พื้นเขียวทำเป็นช่องใส่พื้นหลังและตัวละครแล้ว" : ""} ตรวจและปรับตำแหน่งด้านล่าง แล้วกด "เปิดให้ลูกค้าใช้"`
      );
      router.refresh();
    } catch {
      setNote("อัปโหลดไม่สำเร็จ ลองใหม่อีกครั้ง");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-6">
      <section className="card space-y-3 p-5">
        <h2 className="font-semibold text-ink">เพิ่มเทมเพลตใหม่</h2>
        <p className="text-xs text-ink-muted">
          รูปแบบว่าง (ไม่มีตัวหนังสือ) เช่นจาก ChatGPT · พื้นสีเขียวล้วน (#00FF00) ในรูปจะกลายเป็นช่องโชว์พื้นหลังฮีโร่และตัวละครที่ลูกค้าเลือก ·
          ระบบหาแผ่นป้ายให้เอง แล้วเดาว่าช่องไหนใส่อะไร ปรับต่อได้ · เทมเพลตใหม่จะยังปิดอยู่จนกว่าจะกดเปิด
        </p>
        <div className="flex flex-wrap gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อแบบ เช่น ม่วงทอง" className="input max-w-xs" />
          <button type="button" disabled={Boolean(busy)} onClick={() => fileRef.current?.click()} className="btn-primary inline-flex items-center gap-2">
            <Upload className="h-4 w-4" aria-hidden />
            {busy || "เลือกรูปเทมเพลต"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            aria-label="รูปเทมเพลต"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void upload(f);
            }}
          />
        </div>
        {note ? <p className="text-sm text-violet-soft">{note}</p> : null}
      </section>

      {templates.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {templates.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setEditing(t.id)}
              aria-pressed={editing === t.id}
              className={`overflow-hidden rounded-xl border-2 bg-card text-left transition ${editing === t.id ? "border-violet" : "border-transparent hover:border-border"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.imageUrl} alt="" className="w-full bg-black/30 object-cover" style={{ aspectRatio: `${t.width} / ${t.height}` }} />
              <span className="flex items-center justify-between gap-2 px-2 py-1.5 text-xs">
                <span className="truncate font-semibold text-ink">{t.name}</span>
                <span className={`shrink-0 rounded-full px-1.5 ${t.active ? "bg-emerald-500/15 text-emerald-500" : "bg-zinc-500/15 text-ink-muted"}`}>
                  {t.active ? "เปิด" : "ปิด"}
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-ink-muted">ยังไม่มีเทมเพลต</p>
      )}

      {current ? <TemplateEditor key={current.id} template={current} onDeleted={() => setEditing(null)} /> : null}
    </div>
  );
}

// Sample details so the admin can see how text fits.
const SAMPLE_INFO = { ...EMPTY_INFO, code: "OSCAR-888", heroCount: "123", winRate: "58.6", matches: "4520", price: "9999" };
const SAMPLE_SKINS: BannerSkin[] = Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, name: `Skin ${i + 1}`, heroName: "Hero", imageUrl: null }));
const SAMPLE_DECOS = [
  { id: "p1", kind: "ITEM" as const, name: "เพชรแดง", imageUrl: "/decorations/item/red-orb.webp", count: 2821 },
  { id: "p2", kind: "ITEM" as const, name: "บัตรเปลี่ยนชื่อ", imageUrl: "/decorations/item/name-card.webp", count: 5 },
  { id: "p3", kind: "ITEM" as const, name: "คูปอง", imageUrl: "/decorations/item/coupon.webp", count: 12 },
  { id: "p4", kind: "ITEM" as const, name: "ลูกแก้วแดง", imageUrl: "/decorations/item/red-glass-orb.webp", count: 3 },
];

function TemplateEditor({ template, onDeleted }: { template: AdminTemplate; onDeleted: () => void }) {
  const router = useRouter();
  const [name, setName] = useState(template.name);
  const [price, setPrice] = useState(String(template.priceCents / 100));
  const [active, setActive] = useState(template.active);
  const [overlay, setOverlay] = useState(Boolean(template.overlay));
  const [sortOrder, setSortOrder] = useState(template.sortOrder);
  const [slots, setSlots] = useState<TemplateSlot[]>(template.slots);
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [saving, start] = useTransition();
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; mode: "move" | "size"; px: number; py: number; s: TemplateSlot } | null>(null);
  const sel = slots.find((s) => s.id === selected) ?? null;
  const dirty =
    name !== template.name ||
    Math.round(Number(price) * 100) !== template.priceCents ||
    active !== template.active ||
    overlay !== Boolean(template.overlay) ||
    sortOrder !== template.sortOrder ||
    JSON.stringify(parseSlots(slots)) !== JSON.stringify(template.slots);

  const patch = (id: string, p: Partial<TemplateSlot>) => setSlots((all) => all.map((s) => (s.id === id ? { ...s, ...p } : s)));
  const onDown = (e: ReactPointerEvent, id: string, mode: "move" | "size") => {
    e.stopPropagation();
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const s = slots.find((x) => x.id === id);
    if (!s) return;
    setSelected(id);
    drag.current = { id, mode, px: e.clientX, py: e.clientY, s };
  };
  const onMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    const box = boxRef.current?.getBoundingClientRect();
    if (!d || !box) return;
    const dx = (e.clientX - d.px) / box.width;
    const dy = (e.clientY - d.py) / box.height;
    const r = (n: number) => Math.round(n * 10000) / 10000;
    if (d.mode === "move") {
      patch(d.id, { x: r(Math.min(1 - d.s.w, Math.max(0, d.s.x + dx))), y: r(Math.min(1 - d.s.h, Math.max(0, d.s.y + dy))) });
    } else {
      patch(d.id, { w: r(Math.min(1 - d.s.x, Math.max(0.02, d.s.w + dx))), h: r(Math.min(1 - d.s.y, Math.max(0.02, d.s.h + dy))) });
    }
  };
  const onUp = () => {
    drag.current = null;
  };
  const add = (kind: SlotKind) => {
    const id = `${kind}${Date.now().toString(36)}`;
    const slot: TemplateSlot =
      kind === "text"
        ? { id, kind, x: 0.35, y: 0.42, w: 0.3, h: 0.1, field: "fixed", style: "gold", align: "center", text: "ข้อความ" }
        : kind === "card"
          ? { id, kind, x: 0.44, y: 0.3, w: 0.1, h: 0.3 }
          : kind === "icons"
            ? { id, kind, x: 0.25, y: 0.5, w: 0.5, h: 0.06 }
            : { id, kind, x: 0.02, y: 0.1, w: 0.3, h: 0.85 };
    setSlots((all) => [...all, slot]);
    setSelected(id);
    setView("edit");
  };
  const redetect = async () => {
    if (slots.length && !confirm("แทนที่ช่องทั้งหมดด้วยช่องที่ระบบหาให้ใหม่?")) return;
    try {
      const img = await loadImg(template.imageUrl);
      const found = detectSlots(img);
      setSlots(found);
      setNote(`เจอ ${found.length} ช่อง`);
    } catch {
      setNote("อ่านรูปไม่ได้");
    }
  };
  const save = () =>
    start(async () => {
      const r = await updateTemplateAction(template.id, { name, price, active, overlay, sortOrder, slots });
      setNote(r.message);
      if (r.ok) router.refresh();
    });

  // Preview with sample details.
  useEffect(() => {
    if (view !== "preview") return;
    let stop = false;
    void (async () => {
      const canvas = document.createElement("canvas");
      await renderBanner(canvas, {
        design: {
          ...DEFAULT_DESIGN,
          info: SAMPLE_INFO,
          decorations: SAMPLE_DECOS,
          template: { id: template.id, name, imageUrl: template.imageUrl, width: template.width, height: template.height, slots, priceCents: 0, overlay },
        },
        skins: SAMPLE_SKINS,
        fontFamily: getComputedStyle(document.body).fontFamily || "sans-serif",
        watermark: null,
        preview: false,
      });
      if (!stop) setPreview(canvas.toDataURL("image/jpeg", 0.85));
    })();
    return () => {
      stop = true;
    };
  }, [view, slots, name, template, overlay]);

  const label = (s: TemplateSlot) => (s.kind === "text" ? TEXT_FIELDS[s.field ?? "fixed"] : SLOT_KINDS[s.kind]);

  return (
    <section className="card space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-ink">แก้ไข: {template.name}</h2>
        <div className="flex gap-1 rounded-xl border border-border p-1 text-sm">
          <button type="button" onClick={() => setView("edit")} className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 ${view === "edit" ? "bg-violet text-on-accent" : "text-ink-muted"}`}>
            <PencilRuler className="h-4 w-4" aria-hidden /> จัดช่อง
          </button>
          <button type="button" onClick={() => setView("preview")} className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 ${view === "preview" ? "bg-violet text-on-accent" : "text-ink-muted"}`}>
            <Eye className="h-4 w-4" aria-hidden /> ดูตัวอย่าง
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div>
          {view === "edit" ? (
            <div
              ref={boxRef}
              className="relative w-full touch-none select-none overflow-hidden rounded-xl bg-black/40"
              style={{
                aspectRatio: `${template.width} / ${template.height}`,
                // See-through parts show as a checkerboard.
                backgroundImage: `url(${template.imageUrl}), repeating-conic-gradient(#3a2a55 0 25%, #241a36 0 50%)`,
                backgroundSize: "100% 100%, 24px 24px",
              }}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerDown={() => setSelected(null)}
            >
              {slots.map((s) => (
                <div
                  key={s.id}
                  onPointerDown={(e) => onDown(e, s.id, "move")}
                  className="absolute cursor-move"
                  style={{
                    left: `${s.x * 100}%`,
                    top: `${s.y * 100}%`,
                    width: `${s.w * 100}%`,
                    height: `${s.h * 100}%`,
                    border: `2px ${selected === s.id ? "solid" : "dashed"} ${KIND_COLOR[s.kind]}`,
                    background: selected === s.id ? `${KIND_COLOR[s.kind]}33` : `${KIND_COLOR[s.kind]}14`,
                  }}
                >
                  <span className="pointer-events-none absolute left-0 top-0 max-w-full truncate px-1 text-[10px] font-bold leading-4 text-black" style={{ background: KIND_COLOR[s.kind] }}>
                    {label(s)}
                  </span>
                  <span
                    onPointerDown={(e) => onDown(e, s.id, "size")}
                    aria-label="ย่อขยาย"
                    className="absolute -bottom-1.5 -right-1.5 h-4 w-4 cursor-nwse-resize rounded-sm border-2 border-white"
                    style={{ background: KIND_COLOR[s.kind] }}
                  />
                </div>
              ))}
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview ?? template.imageUrl} alt="ตัวอย่างเทมเพลต" className="w-full rounded-xl" />
          )}
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {(Object.keys(SLOT_KINDS) as SlotKind[]).map((k) => (
              <button key={k} type="button" onClick={() => add(k)} className="btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-sm">
                <Plus className="h-4 w-4" aria-hidden />
                {SLOT_KINDS[k]}
              </button>
            ))}
            <button type="button" onClick={() => void redetect()} className="btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-sm">
              <ScanSearch className="h-4 w-4" aria-hidden />
              หาช่องอัตโนมัติ
            </button>
          </div>
          <p className="mt-2 text-xs text-ink-muted">ลากกรอบเพื่อย้าย ลากมุมขวาล่างเพื่อย่อขยาย การ์ดสกินเรียงตามลำดับช่อง (สกินเด่นก่อน)</p>
        </div>

        <div className="space-y-4">
          {sel ? (
            <div className="space-y-2 rounded-xl border border-border p-3 text-sm">
              <p className="font-semibold text-ink">ช่องที่เลือก</p>
              <label className="block text-ink-muted">
                ใส่อะไร
                <select value={sel.kind} onChange={(e) => patch(sel.id, { kind: e.target.value as SlotKind, field: sel.field ?? "fixed", style: sel.style ?? "gold", align: sel.align ?? "center" })} className="input mt-1 py-1.5">
                  {(Object.keys(SLOT_KINDS) as SlotKind[]).map((k) => (
                    <option key={k} value={k}>
                      {SLOT_KINDS[k]}
                    </option>
                  ))}
                </select>
              </label>
              {sel.kind === "text" ? (
                <>
                  <label className="block text-ink-muted">
                    ข้อมูล
                    <select value={sel.field ?? "fixed"} onChange={(e) => patch(sel.id, { field: e.target.value as TemplateSlot["field"] })} className="input mt-1 py-1.5">
                      {Object.entries(TEXT_FIELDS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-ink-muted">
                    {sel.field === "fixed" ? (
                      <>
                        ข้อความ (เช่น ชื่อร้าน)
                        <input value={sel.text ?? ""} onChange={(e) => patch(sel.id, { text: e.target.value.slice(0, 60) || undefined })} className="input mt-1 py-1.5" />
                      </>
                    ) : (
                      <span className="block text-[11px]">แสดงเฉพาะเมื่อลูกค้ากรอกข้อมูลนี้ ถ้าไม่กรอกช่องจะว่าง</span>
                    )}
                  </label>
                  <label className="block text-ink-muted">
                    สไตล์ตัวหนังสือ
                    <select value={sel.style ?? "gold"} onChange={(e) => patch(sel.id, { style: e.target.value as TemplateSlot["style"] })} className="input mt-1 py-1.5">
                      {Object.entries(TEXT_STYLES).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-ink">
                      <input type="checkbox" checked={Boolean(sel.italic)} onChange={(e) => patch(sel.id, { italic: e.target.checked })} />
                      ตัวเอียง
                    </label>
                    <select value={sel.align ?? "center"} onChange={(e) => patch(sel.id, { align: e.target.value as TemplateSlot["align"] })} className="input w-auto py-1" aria-label="จัดตำแหน่ง">
                      <option value="left">ชิดซ้าย</option>
                      <option value="center">กึ่งกลาง</option>
                      <option value="right">ชิดขวา</option>
                    </select>
                  </div>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setSlots((all) => all.filter((s) => s.id !== sel.id));
                  setSelected(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-rose-400 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden /> ลบช่องนี้
              </button>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-border p-3 text-xs text-ink-muted">แตะกรอบในรูปเพื่อแก้ว่าช่องนั้นใส่อะไร · ช่องทั้งหมด {slots.length} ช่อง</p>
          )}

          <div className="space-y-2 text-sm">
            <label className="block text-ink-muted">
              ชื่อแบบ
              <input value={name} onChange={(e) => setName(e.target.value)} className="input mt-1" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block text-ink-muted">
                ราคาเพิ่ม (โทเคน)
                <input type="number" min="0" step="0.5" value={price} onChange={(e) => setPrice(e.target.value)} className="input mt-1" />
              </label>
              <label className="block text-ink-muted">
                ลำดับ
                <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="input mt-1" />
              </label>
            </div>
            <label className="flex items-start gap-2 text-ink">
              <input type="checkbox" checked={overlay} onChange={(e) => setOverlay(e.target.checked)} className="mt-1" />
              <span>
                แผ่นป้ายขึ้นเฉพาะช่องที่ลูกค้าใส่ข้อมูล
                <span className="block text-[11px] text-ink-muted">สำหรับรูปที่มีแค่กรอบกับแผ่นป้ายบนพื้นเขียว (พื้นหลังคือรูปฮีโร่ที่ลูกค้าเลือก)</span>
              </span>
            </label>
            <label className="inline-flex items-center gap-2 text-ink">
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
              เปิดให้ลูกค้าใช้
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={saving || !dirty} onClick={save} className="btn-primary">
              {saving ? "กำลังบันทึก..." : "บันทึก"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                if (confirm(`ลบแบบ "${template.name}"?`))
                  start(async () => {
                    await deleteTemplateAction(template.id);
                    onDeleted();
                    router.refresh();
                  });
              }}
              className="btn-secondary text-rose-400"
            >
              ลบแบบนี้
            </button>
            {dirty ? <span className="text-xs text-gold-ink">ยังไม่บันทึก</span> : note ? <span className="text-xs text-emerald-500">{note}</span> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
