"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { PictureField, prepareImage } from "@/components/ShopAdmin";
import { addDecorationsAction, deleteDecorationAction, renameDecorationsAction } from "@/lib/actions/decorations";
import { DECORATION_KINDS, type DecorationKind, type DecorationPick } from "@/lib/decorations";

// A name from a file name: "Nakroth_Dimension.png" -> "Nakroth Dimension".
const nameFromFile = (file: File) => file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();

export function DecorationAdmin({ items }: { items: DecorationPick[] }) {
  const [tab, setTab] = useState<DecorationKind>("BUTTON");
  const label = DECORATION_KINDS.find((k) => k.key === tab)?.label ?? "";

  // Adding: pictures with a name each, sent one by one so many fit under the upload limit.
  const [files, setFiles] = useState<File[]>([]);
  const [names, setNames] = useState<string[]>([]);
  const [busyText, setBusyText] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const busyRef = useRef(false);
  useEffect(() => {
    setNames((prev) => files.map((f, i) => prev[i] ?? nameFromFile(f)));
  }, [files]);

  const upload = async () => {
    if (busyRef.current) return;
    if (files.length === 0) {
      setMessage({ ok: false, text: "เลือกรูปก่อน" });
      return;
    }
    busyRef.current = true;
    setMessage(null);
    let done = 0;
    try {
      for (const [i, file] of files.entries()) {
        setBusyText(`กำลังอัปโหลด ${i + 1}/${files.length}`);
        const fd = new FormData();
        fd.set("kind", tab);
        fd.append("names", names[i] ?? "");
        // Empty edges of transparent pictures are cut off and big pictures made smaller;
        // round buttons are also scaled so every badge comes out the same size.
        fd.append("images", await prepareImage(file, tab === "BUTTON" ? "BUTTON" : "DECORATION"));
        const result = await addDecorationsAction(null, fd).catch(() => null);
        if (!result?.ok) {
          setMessage({ ok: false, text: `${result?.message ?? "อัปโหลดไม่สำเร็จ"} (เพิ่มแล้ว ${done} รูป)` });
          setFiles(files.slice(done));
          setNames(names.slice(done));
          return;
        }
        done++;
      }
      setMessage({ ok: true, text: `เพิ่มแล้ว ${done} รูป` });
      setFiles([]);
      setNames([]);
    } finally {
      busyRef.current = false;
      setBusyText("");
    }
  };

  // Renaming: edits are kept until "บันทึกทั้งหมด".
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, startSave] = useTransition();
  const [saveNote, setSaveNote] = useState("");
  const changed = items.filter((i) => drafts[i.id] !== undefined && drafts[i.id].trim() !== i.name);
  const saveAll = () =>
    startSave(async () => {
      const r = await renameDecorationsAction(changed.map((i) => ({ id: i.id, name: drafts[i.id] })));
      setSaveNote(r.message);
      if (r.ok) setDrafts({});
    });

  const [query, setQuery] = useState("");
  const shown = items
    .filter((i) => i.kind === tab)
    .filter((i) => !query.trim() || i.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 rounded-xl border border-border p-1" role="tablist">
        {DECORATION_KINDS.map((k) => {
          const count = items.filter((i) => i.kind === k.key).length;
          return (
            <button
              key={k.key}
              type="button"
              role="tab"
              aria-selected={tab === k.key}
              onClick={() => setTab(k.key)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm transition ${tab === k.key ? "bg-violet font-semibold text-on-accent" : "text-ink-muted hover:text-ink"}`}
            >
              {k.label} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      <section className="card space-y-3 p-4">
        <h2 className="font-semibold text-ink">เพิ่มรูปในหมวด “{label}”</h2>
        <PictureField
          label="เลือกหรือวางได้ครั้งละหลายรูป (PNG พื้นใสจะสวยที่สุด) · ชื่อไฟล์จะเป็นชื่อให้ แก้ได้ด้านล่าง"
          files={files}
          setFiles={setFiles}
          multiple
          pastedName={label}
        />
        {files.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {files.map((file, i) => (
              <label key={`${file.name}-${i}`} className="flex items-center gap-2 text-sm text-ink-muted">
                <span className="w-14 shrink-0">รูปที่ {i + 1}</span>
                <input
                  value={names[i] ?? ""}
                  onChange={(e) => setNames((all) => all.map((n, k) => (k === i ? e.target.value : n)))}
                  className="input"
                  placeholder="ชื่อ เช่น Nakroth Dimension"
                />
              </label>
            ))}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={upload} disabled={Boolean(busyText)} className="btn-primary">
            {busyText || `เพิ่ม ${files.length || ""} รูป`.replace("  ", " ")}
          </button>
          {message ? <span className={`text-sm ${message.ok ? "text-emerald-300" : "text-rose-300"}`}>{message.text}</span> : null}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`ค้นหาใน${label} (${shown.length})`}
            className="input max-w-xs"
          />
          {changed.length > 0 ? (
            <button type="button" onClick={saveAll} disabled={saving} className="btn-primary">
              บันทึกทั้งหมด ({changed.length})
            </button>
          ) : null}
          {saveNote ? <span className="text-sm text-ink-muted">{saveNote}</span> : null}
        </div>
        {shown.length === 0 ? (
          <p className="card p-8 text-center text-sm text-ink-muted">ยังไม่มีรูปในหมวดนี้ — เพิ่มได้จากช่องด้านบน</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {shown.map((item) => (
              <DecorationCard
                key={item.id}
                item={item}
                name={drafts[item.id] ?? item.name}
                changed={drafts[item.id] !== undefined && drafts[item.id].trim() !== item.name}
                onName={(name) => setDrafts((all) => ({ ...all, [item.id]: name }))}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function DecorationCard({
  item,
  name,
  changed,
  onName,
}: {
  item: DecorationPick;
  name: string;
  changed: boolean;
  onName: (name: string) => void;
}) {
  const [busy, start] = useTransition();
  return (
    <div className={`card space-y-2 p-2.5 ${changed ? "border-gold/60" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.imageUrl}
        alt={item.name}
        loading="lazy"
        className={`w-full rounded-lg bg-[repeating-conic-gradient(#2a2a35_0_25%,#202029_0_50%)] bg-[length:14px_14px] object-contain p-1 ${item.kind === "KILL" ? "aspect-[3/1]" : "aspect-square"}`}
      />
      <input value={name} onChange={(e) => onName(e.target.value)} className="input py-1.5 text-sm" aria-label="ชื่อ" />
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (confirm(`ลบ "${item.name}"?`)) start(() => deleteDecorationAction(item.id));
        }}
        className="w-full rounded-lg py-1 text-xs text-rose-300 hover:bg-rose-500/10"
      >
        {busy ? "กำลังลบ…" : "ลบ"}
      </button>
    </div>
  );
}
