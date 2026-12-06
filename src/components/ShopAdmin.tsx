"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { addOscarItemsAction, addShopItemsAction, deleteShopItemAction, updateShopItemsAction, updateShopItemAction, type ShopFormState } from "@/lib/actions/shop";
import { Upload, X } from "lucide-react";
import { OSCAR_SETS, SHOP_KINDS } from "@/lib/shop";
import { keyGreen } from "@/lib/template-detect";

type Item = { id: string; kind: string; category: string; name: string; imageUrl: string; priceCents: number };
// What the admin typed for an item, kept until it is saved.
type Draft = { name: string; category: string; price: string };
const draftOf = (item: Item): Draft => ({ name: item.name, category: item.category, price: String(item.priceCents / 100) });
const isChanged = (item: Item, d: Draft | undefined) =>
  Boolean(d) && (d!.name !== item.name || d!.category !== item.category || Math.round(Number(d!.price) * 100) !== item.priceCents);

// Backgrounds and characters are added per hero (HeroPictures); this form adds frames.
const FRAME_HINT = "PNG ตรงกลางใส หรือกรอบบนพื้นเขียวล้วน (#00FF00 เช่นจาก ChatGPT) ระบบลบเขียวให้เอง ปรับเป็น 1080×600 วางทับส่วนหัวป้าย";

export function ShopAdmin({ items, heroNames }: { items: Item[]; heroNames: string[] }) {
  const [state, setState] = useState<ShopFormState>(null);
  const kind = "FRAME";
  const formRef = useRef<HTMLFormElement>(null);
  // "กำลังอัปโหลด 3/8" while pictures go up one by one.
  const [busyText, setBusyText] = useState("");
  // Chosen or pasted pictures (kept here so a pasted picture can be sent too).
  const [files, setFiles] = useState<File[]>([]);
  // Pictures go up one at a time (each made smaller, characters' empty edges cut off),
  // so many can be added at once without hitting the upload size limit.
  // A second tap while pictures are still going up must not add them again.
  const busyRef = useRef(false);
  const submit = async (formData: FormData) => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      await upload(formData);
    } finally {
      busyRef.current = false;
    }
  };
  const upload = async (formData: FormData) => {
    const category = String(formData.get("category") ?? "");
    const name = String(formData.get("name") ?? "").trim();
    const price = String(formData.get("price") ?? "0");
    const jobs = files.map((file, i) => ({ kind, file, n: i + 1, count: files.length, price }));
    if (jobs.length === 0) {
      setState({ ok: false, message: "เลือกรูปก่อน" });
      return;
    }
    setState(null);
    setBusyText(`กำลังอัปโหลด 1/${jobs.length}`);
    let done = 0;
    for (const job of jobs) {
      setBusyText(`กำลังอัปโหลด ${done + 1}/${jobs.length}`);
      const fd = new FormData();
      fd.set("kind", job.kind);
      fd.set("category", category);
      fd.set("price", job.price);
      const base = name || category;
      fd.set("name", base ? (job.count > 1 ? `${base} ${job.n}` : base) : "");
      fd.append("images", await prepareImage(job.file, job.kind));
      const result = await addShopItemsAction(null, fd).catch(() => null);
      if (!result?.ok) {
        setBusyText("");
        setState({ ok: false, message: `${result?.message ?? "อัปโหลดไม่สำเร็จ"} (เพิ่มแล้ว ${done} รูป)` });
        return;
      }
      done++;
    }
    setBusyText("");
    setState({ ok: true, message: `เพิ่มแล้ว ${done} รูป` });
    setFiles([]);
  };
  // List tabs: backgrounds and characters together (grouped by hero), and frames.
  const [tab, setTab] = useState<"SET" | "FRAME">("SET");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [bulkPrice, setBulkPrice] = useState("");
  const [saveNote, setSaveNote] = useState("");
  const [saving, startSave] = useTransition();
  const changed = items.filter((i) => isChanged(i, drafts[i.id]));
  const setDraft = (id: string, d: Draft) => setDrafts((all) => ({ ...all, [id]: d }));
  const saveAll = () =>
    startSave(async () => {
      const r = await updateShopItemsAction(changed.map((i) => ({ id: i.id, ...drafts[i.id] })));
      setSaveNote(r.ok ? `บันทึกแล้ว ${r.count} รายการ` : r.message);
      if (r.ok) setDrafts({});
    });
  const inTab = (i: Item) => (tab === "SET" ? i.kind === "BACKGROUND" || i.kind === "HERO" : i.kind === "FRAME");
  // Backgrounds before characters within each hero.
  const shown = items.filter(inTab).sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "BACKGROUND" ? -1 : 1));
  const groups = [...new Set(shown.map((i) => i.category))].sort((a, b) => a.localeCompare(b, "th", { sensitivity: "base" }));

  return (
    <div className="space-y-6">
      <HeroPictures heroNames={heroNames} items={items} />

      <form
        ref={formRef}
        onSubmit={(event) => {
          // A plain handler (not a form action), so "กำลังอัปโหลด" shows at once.
          event.preventDefault();
          void submit(new FormData(event.currentTarget));
        }}
        className="card space-y-3 p-5"
      >
        <h2 className="font-semibold text-ink">เพิ่มกรอบรูป</h2>
        <p className="text-xs text-ink-muted">{FRAME_HINT}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm text-ink-muted">
            หมวด
            <input name="category" className="input mt-1" placeholder="เช่น ทอง" />
          </label>
          <label className="text-sm text-ink-muted">
            ชื่อ (เว้นว่าง = ใช้ชื่อไฟล์)
            <input name="name" className="input mt-1" />
          </label>
          <label className="text-sm text-ink-muted">
            ราคา (โทเคน ต่อการใช้ 1 ครั้ง)
            <input name="price" type="number" min="0" step="0.5" defaultValue="0" className="input mt-1" />
          </label>
        </div>
        <datalist id="shop-heroes">
          {heroNames.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <PictureField label="รูปกรอบ (หลายรูปได้)" files={files} setFiles={setFiles} multiple pastedName="กรอบ" />
        {state ? <p className={`text-sm ${state.ok ? "text-emerald-300" : "text-rose-300"}`}>{state.message}</p> : null}
        <button type="submit" disabled={Boolean(busyText)} className="btn-primary">
          {busyText || "เพิ่ม"}
        </button>
      </form>


      <OscarCollection kind="FRAME" />

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "SET", label: "พื้นหลัง & ตัวละคร", count: items.filter((i) => i.kind === "BACKGROUND" || i.kind === "HERO").length },
              { key: "FRAME", label: "กรอบรูป", count: items.filter((i) => i.kind === "FRAME").length },
            ] as const
          ).map((k) => (
            <button key={k.key} type="button" onClick={() => setTab(k.key)} className={tab === k.key ? "btn-primary" : "btn-secondary"}>
              {k.label} ({k.count})
            </button>
          ))}
        </div>
        {shown.length === 0 ? <p className="text-sm text-ink-muted">ยังไม่มีรูปในหมวดนี้</p> : null}
        {shown.length > 0 ? (
          <div className="card sticky top-[72px] z-10 flex flex-wrap items-center gap-2 p-3 text-sm">
            <span className="text-ink-muted">ตั้งราคาทุกชิ้นในแท็บนี้</span>
            <input
              type="number"
              min="0"
              step="0.5"
              value={bulkPrice}
              onChange={(e) => setBulkPrice(e.target.value)}
              placeholder="โทเคน"
              aria-label="ราคาสำหรับทุกชิ้น"
              className="input w-24 py-1.5"
            />
            <button
              type="button"
              disabled={bulkPrice === "" || Number(bulkPrice) < 0}
              onClick={() =>
                setDrafts((all) => {
                  const next = { ...all };
                  for (const i of shown) next[i.id] = { ...(next[i.id] ?? draftOf(i)), price: bulkPrice };
                  return next;
                })
              }
              className="btn-secondary px-3 py-1.5 text-sm"
            >
              ใช้กับทุกชิ้น
            </button>
            <button type="button" disabled={saving || changed.length === 0} onClick={saveAll} className="btn-primary ml-auto px-4 py-1.5 text-sm">
              {saving ? "กำลังบันทึก..." : `บันทึกทั้งหมด${changed.length ? ` (${changed.length})` : ""}`}
            </button>
            {saveNote ? <span className="w-full text-right text-xs text-emerald-300">{saveNote}</span> : null}
          </div>
        ) : null}
        {groups.map((group) => (
          <section key={group} className="space-y-2">
            <h3 className="text-sm font-semibold text-gold-ink">{group || "ไม่มีหมวด"}</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shown
                .filter((i) => i.category === group)
                .map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    draft={drafts[item.id] ?? draftOf(item)}
                    changed={isChanged(item, drafts[item.id])}
                    onChange={(d) => setDraft(item.id, d)}
                  />
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

// Backgrounds and character pictures, filed by hero: pick a hero, then add or
// remove that hero's pictures. Customers see them the same way (hero first).
function HeroPictures({ heroNames, items }: { heroNames: string[]; items: Item[] }) {
  const [hero, setHero] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const pictures = items.filter((i) => i.kind === "BACKGROUND" || i.kind === "HERO");
  const key = (name: string) => name.trim().toLowerCase();
  // Roster heroes, plus any group the pictures are filed under that is not in the roster.
  const known = new Set(heroNames.map(key));
  const extra = [...new Set(pictures.map((i) => i.category.trim()))].filter((c) => c && !known.has(key(c)));
  const names = [...heroNames, ...extra].sort((a, b) => a.localeCompare(b, "th", { sensitivity: "base" }));
  const ofHero = (name: string) => pictures.filter((i) => key(i.category) === key(name));
  const mine = hero ? ofHero(hero) : [];
  const pick = (name: string) => {
    setHero(name);
    requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <section className="card space-y-4 p-5">
      <div>
        <h2 className="font-semibold text-ink">พื้นหลังและภาพตัวละคร (ตามฮีโร่)</h2>
        <p className="mt-1 text-xs text-ink-muted">
          เลือกฮีโร่ แล้วเพิ่มภาพตัวละครและพื้นหลังของฮีโร่นั้น ลูกค้าจะเลือกฮีโร่ก่อน แล้วเห็นเฉพาะรูปของฮีโร่นั้น
        </p>
      </div>
      <div ref={panelRef} className="scroll-mt-24 space-y-4">
        <label className="block space-y-1 text-sm text-ink-muted">
          <span>ฮีโร่</span>
          <select value={hero} onChange={(e) => setHero(e.target.value)} className="input py-2.5 text-base font-semibold text-ink" aria-label="เลือกฮีโร่">
            <option value="">— เลือกฮีโร่ —</option>
            {names.map((n) => {
              const list = ofHero(n);
              const chars = list.filter((i) => i.kind === "HERO").length;
              return (
                <option key={n} value={n}>
                  {n}
                  {list.length ? ` · ตัวละคร ${chars} · พื้นหลัง ${list.length - chars}` : ""}
                </option>
              );
            })}
          </select>
        </label>
        {hero ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <HeroSlot
              kind="HERO"
              title="ภาพตัวละคร"
              hint="PNG พื้นใส ขอบใสถูกตัดให้เอง · บน iPad: แตะค้างที่ตัวละครในแอปรูปภาพ > คัดลอก แล้วกด วางรูป"
              hero={hero}
              items={mine.filter((i) => i.kind === "HERO")}
            />
            <HeroSlot
              kind="BACKGROUND"
              title="พื้นหลัง"
              hint="ภาพแนวนอน จะถูกครอปให้พอดีส่วนหัวป้าย (1080×600)"
              hero={hero}
              items={mine.filter((i) => i.kind === "BACKGROUND")}
            />
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-sm text-ink-muted">
            เลือกฮีโร่ด้านบน หรือแตะชื่อในรายชื่อด้านล่าง
          </p>
        )}
      </div>
      <HeroRoster heroNames={names} items={items} selected={hero} onPick={pick} />
    </section>
  );
}

// One hero's characters or backgrounds: what is there, and a tile to add more.
function HeroSlot({ kind, title, hint, hero, items }: { kind: "HERO" | "BACKGROUND"; title: string; hint: string; hero: string; items: Item[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [price, setPrice] = useState("0");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const busyRef = useRef(false);
  const character = kind === "HERO";
  // New pictures are numbered after the highest number already used for this hero.
  const nextNumber = () =>
    items.reduce((max, i) => {
      const m = i.name.match(/(\d+)\s*$/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, items.length) + 1;
  const add = async (files: File[]) => {
    if (busyRef.current || files.length === 0) return;
    busyRef.current = true;
    setNote(null);
    const list = files.slice(0, 20);
    const first = nextNumber();
    let done = 0;
    try {
      for (const [i, file] of list.entries()) {
        setBusy(`กำลังอัปโหลด ${i + 1}/${list.length}`);
        const fd = new FormData();
        fd.set("kind", kind);
        fd.set("category", hero);
        fd.set("price", price || "0");
        fd.set("name", `${hero} ${first + i}`);
        fd.append("images", await prepareImage(file, kind));
        const r = await addShopItemsAction(null, fd).catch(() => null);
        if (!r?.ok) {
          setNote({ ok: false, text: `${r?.message ?? "อัปโหลดไม่สำเร็จ"} (เพิ่มแล้ว ${done} รูป)` });
          return;
        }
        done++;
      }
      setNote({ ok: true, text: `เพิ่ม${title}แล้ว ${done} รูป` });
    } finally {
      busyRef.current = false;
      setBusy("");
    }
  };
  const paste = async () => {
    try {
      if (!navigator.clipboard?.read) {
        setNote({ ok: false, text: "เบราว์เซอร์นี้วางรูปด้วยปุ่มไม่ได้ ให้แตะช่องนี้แล้วกด Ctrl+V หรือเลือกไฟล์" });
        return;
      }
      const found: File[] = [];
      for (const entry of await navigator.clipboard.read()) {
        const type = entry.types.find((t) => t === "image/png") ?? entry.types.find((t) => t.startsWith("image/"));
        if (type) found.push(new File([await entry.getType(type)], `${title}.png`, { type }));
      }
      if (found.length === 0) setNote({ ok: false, text: "ในคลิปบอร์ดไม่มีรูป ให้คัดลอกรูปก่อน" });
      else await add(found);
    } catch {
      setNote({ ok: false, text: "วางรูปไม่สำเร็จ ลองอีกครั้ง หรือเลือกไฟล์แทน" });
    }
  };

  return (
    <div
      tabIndex={-1}
      onPaste={(event) => {
        const pasted = Array.from(event.clipboardData.files).filter((f) => f.type.startsWith("image/"));
        if (pasted.length === 0) return;
        event.preventDefault();
        void add(pasted);
      }}
      className="space-y-2 rounded-xl border border-border bg-bg-soft/40 p-3 outline-none"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">
          {title} <span className="font-normal text-ink-muted">({items.length})</span>
        </h3>
        <button type="button" onClick={paste} disabled={Boolean(busy)} className="text-xs font-semibold text-violet-soft hover:underline">
          วางรูป
        </button>
      </div>
      <p className="text-[11px] text-ink-muted">{hint}</p>
      <div className={`grid gap-2 ${character ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3"}`}>
        {items.map((item) => (
          <SlotPicture key={item.id} item={item} character={character} />
        ))}
        <button
          type="button"
          disabled={Boolean(busy)}
          onClick={() => inputRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-violet/50 bg-violet/5 p-2 text-violet-soft transition hover:border-violet ${
            character ? "aspect-square" : "aspect-[1080/600]"
          }`}
        >
          <Upload className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          <span className="text-center text-xs font-semibold">{busy || "อัปโหลด"}</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        className="hidden"
        aria-label={`เพิ่ม${title} ${hero}`}
        onChange={(event) => {
          void add(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      <label className="flex items-center gap-2 text-xs text-ink-muted">
        ราคารูปที่จะเพิ่ม
        <input
          type="number"
          min="0"
          step="0.5"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="input w-20 py-1 text-sm"
          aria-label={`ราคา${title}ที่จะเพิ่ม (โทเคน)`}
        />
        โทเคน/ครั้ง
      </label>
      {note ? <p className={`text-xs ${note.ok ? "text-emerald-400" : "text-rose-400"}`}>{note.text}</p> : null}
    </div>
  );
}

// A picture already in the shop: its price can be changed and it can be removed.
function SlotPicture({ item, character }: { item: Item; character: boolean }) {
  const [price, setPrice] = useState(String(item.priceCents / 100));
  const [busy, start] = useTransition();
  const save = () => {
    if (Math.round(Number(price) * 100) === item.priceCents) return;
    start(async () => {
      const r = await updateShopItemAction(item.id, { name: item.name, category: item.category, price });
      if (!r.ok) setPrice(String(item.priceCents / 100));
    });
  };
  return (
    <figure className={`relative overflow-hidden rounded-xl border border-border bg-card ${busy ? "opacity-60" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.imageUrl}
        alt={item.name}
        loading="lazy"
        className={`w-full ${
          character ? "aspect-square bg-[repeating-conic-gradient(#3332_0_25%,#0000_0_50%)] bg-[length:14px_14px] object-contain p-1" : "aspect-[1080/600] object-cover"
        }`}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (confirm(`ลบ "${item.name}"?`)) start(() => deleteShopItemAction(item.id));
        }}
        aria-label={`ลบ ${item.name}`}
        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white hover:bg-rose-600"
      >
        <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
      </button>
      <figcaption className="flex items-center gap-1 px-1.5 py-1">
        <span className="min-w-0 flex-1 truncate text-[11px] text-ink-muted">{item.name}</span>
        <input
          type="number"
          min="0"
          step="0.5"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          aria-label={`ราคา ${item.name} (โทเคน)`}
          title="ราคา (โทเคน)"
          className="w-12 rounded-md border border-border bg-bg px-1 py-0.5 text-right text-[11px] text-ink"
        />
      </figcaption>
    </figure>
  );
}

// Every hero in the skin catalogue, with how many backgrounds and characters each
// has in the shop. Tapping one opens that hero's pictures above.
function HeroRoster({ heroNames, items, selected, onPick }: { heroNames: string[]; items: Item[]; selected: string; onPick: (name: string) => void }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "missing" | "done">("all");
  const counts = new Map<string, { bg: number; hero: number }>();
  for (const i of items) {
    if (i.kind !== "BACKGROUND" && i.kind !== "HERO") continue;
    const key = i.category.trim().toLowerCase();
    const c = counts.get(key) ?? { bg: 0, hero: 0 };
    if (i.kind === "BACKGROUND") c.bg++;
    else c.hero++;
    counts.set(key, c);
  }
  const rows = heroNames.map((name) => ({ name, ...(counts.get(name.trim().toLowerCase()) ?? { bg: 0, hero: 0 }) }));
  const withPictures = rows.filter((r) => r.bg + r.hero > 0).length;
  const q = query.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (!q || r.name.toLowerCase().includes(q)) &&
      (filter === "all" || (filter === "missing" ? r.bg + r.hero === 0 : r.bg + r.hero > 0))
  );
  return (
    <div className="space-y-3 border-t border-border pt-4">
      <div>
        <h3 className="text-sm font-semibold text-ink">รายชื่อฮีโร่ทั้งหมด</h3>
        <p className="mt-1 text-xs text-ink-muted">มีรูปแล้ว {withPictures} จาก {rows.length} ฮีโร่ · แตะชื่อเพื่อเพิ่มหรือดูรูปของฮีโร่นั้น</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาฮีโร่" className="input max-w-xs py-1.5" />
        {(
          [
            ["all", "ทั้งหมด"],
            ["missing", "ยังไม่มีรูป"],
            ["done", "มีรูปแล้ว"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-full border px-3 py-1 text-sm ${filter === key ? "border-violet bg-violet text-on-accent" : "border-border bg-card text-ink-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid max-h-[28rem] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((r) => {
          const empty = r.bg + r.hero === 0;
          return (
            <button
              key={r.name}
              type="button"
              onClick={() => onPick(r.name)}
              aria-pressed={r.name === selected}
              className={`rounded-xl border px-3 py-2 text-left transition hover:border-violet-soft ${
                r.name === selected ? "border-violet ring-2 ring-violet/30" : empty ? "border-dashed border-border" : "border-border bg-bg-soft"
              }`}
            >
              <span className="block truncate font-names text-sm font-bold text-ink">{r.name}</span>
              <span className={`block text-xs ${empty ? "text-ink-muted" : "text-violet-soft"}`}>
                {empty ? "ยังไม่มีรูป · แตะเพื่อเพิ่ม" : `พื้นหลัง ${r.bg} · ตัวละคร ${r.hero}`}
              </span>
            </button>
          );
        })}
        {shown.length === 0 ? <p className="col-span-full py-4 text-center text-sm text-ink-muted">ไม่พบฮีโร่</p> : null}
      </div>
    </div>
  );
}

// One tap adds OSCAR's own designs (backgrounds made by code, frames) to the shop.
function OscarCollection({ kind }: { kind: "FRAME" }) {
  const set = OSCAR_SETS[kind];
  const [note, setNote] = useState("");
  const [busy, start] = useTransition();
  return (
    <div className="card space-y-3 p-5">
      <div>
        <h2 className="font-semibold text-ink">{set.label} OSCAR สำเร็จรูป</h2>
        <p className="mt-1 text-xs text-ink-muted">
          {set.label}ที่ทำขึ้นใหม่ให้ร้านเรา {set.items.length} แบบ (ไม่ได้ใช้รูปของใคร) กดเพิ่มเข้าร้าน (เพิ่มเฉพาะแบบที่ยังไม่มี) แล้วไปตั้งราคาในแท็บกรอบรูป
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {set.items.map((f) => (
          <figure key={f.file} className="space-y-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={set.url(f.file)}
              alt=""
              loading="lazy"
              className={`aspect-[1080/600] w-full rounded-lg ${kind === "FRAME" ? "bg-gradient-to-br from-[#2a1d4a] to-[#0c0a14] object-contain" : "object-cover"}`}
            />
            <figcaption className="truncate text-[11px] text-ink-muted">{f.name.replace("OSCAR ", "")}</figcaption>
          </figure>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={busy}
          className="btn-primary"
          onClick={() =>
            start(async () => {
              const r = await addOscarItemsAction(kind);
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

function ItemCard({
  item,
  draft,
  changed,
  onChange,
}: {
  item: Item;
  draft: Draft;
  changed: boolean;
  onChange: (d: Draft) => void;
}) {
  const { name, category, price } = draft;
  const [note, setNote] = useState("");
  const [busy, start] = useTransition();
  return (
    <div className="card relative space-y-2 p-3">
      <span className="absolute left-5 top-5 z-10 rounded-md bg-bg/85 px-2 py-0.5 text-[11px] font-semibold text-ink">
        {SHOP_KINDS.find((k) => k.key === item.kind)?.label ?? item.kind}
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.imageUrl}
        alt={item.name}
        className={`w-full rounded-lg object-contain ${item.kind === "BACKGROUND" ? "aspect-[1080/600] object-cover" : "aspect-[1080/600] bg-[repeating-conic-gradient(#333_0_25%,#222_0_50%)] bg-[length:16px_16px]"}`}
      />
      <input value={name} onChange={(e) => onChange({ ...draft, name: e.target.value })} className="input" aria-label="ชื่อ" />
      <div className="flex gap-2">
        <input
          value={category}
          onChange={(e) => onChange({ ...draft, category: e.target.value })}
          list="shop-heroes"
          className="input"
          aria-label="หมวด"
          placeholder="หมวด"
        />
        <input
          value={price}
          onChange={(e) => onChange({ ...draft, price: e.target.value })}
          type="number"
          min="0"
          step="0.5"
          className="input w-24"
          aria-label="ราคา (โทเคน)"
        />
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
        <span className="text-xs text-ink-muted">{changed ? <span className="text-gold-ink">ยังไม่บันทึก</span> : note}</span>
      </div>
    </div>
  );
}

// --- Picture input: choose a file, or paste one (a character copied on the iPad) ---------

export function PictureField({
  label,
  files,
  setFiles,
  multiple = false,
  pastedName,
}: {
  label: string;
  files: File[];
  setFiles: (files: File[]) => void;
  multiple?: boolean;
  pastedName: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  const [previews, setPreviews] = useState<string[]>([]);
  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);
  const add = (added: File[]) => {
    if (added.length === 0) return;
    setNote("");
    setFiles(multiple ? [...files, ...added].slice(0, 30) : [added[0]]);
  };
  const named = (blob: Blob, n: number) => {
    const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
    return new File([blob], `${pastedName} ${n}.${ext}`, { type: blob.type });
  };
  // The paste button: the browser asks to allow reading the clipboard (on the iPad a "Paste" bubble).
  const pasteFromClipboard = async () => {
    try {
      if (!navigator.clipboard?.read) {
        setNote("เบราว์เซอร์นี้วางรูปด้วยปุ่มไม่ได้ ให้แตะช่องนี้แล้วกดวาง (Ctrl+V)");
        return;
      }
      const found: File[] = [];
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((t) => t === "image/png") ?? item.types.find((t) => t.startsWith("image/"));
        if (type) found.push(named(await item.getType(type), files.length + found.length + 1));
      }
      if (found.length === 0) setNote("ในคลิปบอร์ดไม่มีรูป ให้คัดลอกรูปก่อน");
      add(found);
    } catch {
      setNote("วางรูปไม่สำเร็จ ลองกดวางอีกครั้ง หรือเลือกไฟล์แทน");
    }
  };

  return (
    <div
      tabIndex={0}
      onPaste={(event) => {
        const pasted = Array.from(event.clipboardData.files).filter((f) => f.type.startsWith("image/"));
        if (pasted.length === 0) return;
        event.preventDefault();
        add(pasted.map((f, i) => named(f, files.length + i + 1)));
      }}
      className="space-y-2 rounded-xl border border-dashed border-border p-3 text-sm text-ink-muted outline-none focus:border-gold"
    >
      <p>{label}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={pasteFromClipboard} className="btn-primary px-3 py-1.5 text-sm">
          วางรูป
        </button>
        <button type="button" onClick={() => inputRef.current?.click()} className="btn-secondary px-3 py-1.5 text-sm">
          เลือกไฟล์
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          add(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      {previews.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {previews.map((url, i) => (
            <div key={url} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt=""
                className="h-20 w-32 rounded-lg bg-[repeating-conic-gradient(#333_0_25%,#222_0_50%)] bg-[length:12px_12px] object-contain"
              />
              <button
                type="button"
                onClick={() => setFiles(files.filter((_, k) => k !== i))}
                className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-bg text-xs text-ink shadow"
                aria-label="เอารูปออก"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs">คัดลอกรูปแล้วกด &quot;วางรูป&quot; (หรือแตะช่องนี้แล้วกด Ctrl+V) หรือเลือกไฟล์</p>
      )}
      {note ? <p className="text-xs text-rose-300">{note}</p> : null}
    </div>
  );
}

// --- Picture preparation (in the browser, before upload) ---------------------------------

// Backgrounds: JPEG at most 1920 px wide. Characters: PNG with the empty
// transparent edges cut off, at most 1600 px. Frames are kept as they are.
// Each stays under the 4 MB upload limit.
// Round button badges: find the badge's solid round body (thin tips and
// sparkles sticking out are ignored) and draw it 224px wide, centred on a 320px
// transparent square, matching the built-in buttons so all show the same size.
async function normaliseBadge(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k0 = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * k0));
    const h = Math.max(1, Math.round(img.naturalHeight * k0));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    let mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) mask[i] = data[i * 4 + 3] > 128 ? 1 : 0;
    // Opening (erode then dilate) with a square of radius r, done as two 1-D passes each.
    const r = Math.max(2, Math.round((8 * Math.max(w, h)) / 320));
    const pass = (src: Uint8Array, horizontal: boolean, keepIfAll: boolean) => {
      const out = new Uint8Array(w * h);
      const [outer, inner] = horizontal ? [h, w] : [w, h];
      const at = (o: number, i: number) => (horizontal ? o * w + i : i * w + o);
      const sums = new Int32Array(inner + 1);
      for (let o = 0; o < outer; o++) {
        for (let i = 0; i < inner; i++) sums[i + 1] = sums[i] + src[at(o, i)];
        for (let i = 0; i < inner; i++) {
          const a = Math.max(0, i - r);
          const b = Math.min(inner, i + r + 1);
          const n = sums[b] - sums[a];
          out[at(o, i)] = keepIfAll ? (n === b - a ? 1 : 0) : n > 0 ? 1 : 0;
        }
      }
      return out;
    };
    mask = pass(pass(mask, true, true), false, true);
    mask = pass(pass(mask, true, false), false, false);
    let [minX, minY, maxX, maxY] = [w, h, -1, -1];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (mask[y * w + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
    if (maxX < minX) return prepareImage(file, "DECORATION");
    const d = Math.max(maxX - minX + 1, maxY - minY + 1);
    const s = 224 / d;
    const cx = (minX + maxX + 1) / 2;
    const cy = (minY + maxY + 1) / 2;
    const out = document.createElement("canvas");
    out.width = 320;
    out.height = 320;
    out.getContext("2d")?.drawImage(c, 160 - cx * s, 160 - cy * s, w * s, h * s);
    const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/png"));
    return blob ? new File([blob], file.name.replace(/\.[^.]+$/, "") + ".png", { type: "image/png" }) : file;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Header frames: a frame drawn on flat green (e.g. by ChatGPT) gets its green made
// see-through and is sized to the header (1080x600) as a PNG.
async function prepareFrame(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const keyed = keyGreen(img, 2160);
    const out = document.createElement("canvas");
    out.width = 1080;
    out.height = 600;
    const ctx = out.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(keyed ?? img, 0, 0, 1080, 600);
    const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/png"));
    return blob ? new File([blob], file.name.replace(/\.[^.]+$/, "") + ".png", { type: "image/png" }) : file;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepareImage(file: File, kind: string): Promise<File> {
  if (kind === "BUTTON") return normaliseBadge(file);
  if (kind === "FRAME") return prepareFrame(file);
  // DECORATION: like HERO (transparent edges cut off, PNG) but kept small, as they show small on the banner.
  const transparent = kind === "HERO" || kind === "DECORATION";
  if (kind !== "BACKGROUND" && !transparent) return file;
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let [sx, sy, sw, sh] = [0, 0, img.naturalWidth, img.naturalHeight];
    if (transparent) {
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
    const type = transparent ? "image/png" : "image/jpeg";
    let k = Math.min(1, (kind === "DECORATION" ? 640 : kind === "HERO" ? 1600 : 1920) / Math.max(sw, sh));
    for (;;) {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(sw * k));
      c.height = Math.max(1, Math.round(sh * k));
      c.getContext("2d")?.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
      const blob = await new Promise<Blob | null>((resolve) => c.toBlob(resolve, type, 0.9));
      if (!blob) return file;
      if (blob.size <= 3.9 * 1024 * 1024 || k < 0.3) {
        return new File([blob], file.name.replace(/\.[^.]+$/, "") + (transparent ? ".png" : ".jpg"), { type });
      }
      k *= 0.8;
    }
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}
