"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ShopPick } from "@/lib/shop";
import { DECORATION_KINDS, MAX_DECORATIONS, MAX_ITEM_COUNT, type DecorationKind, type DecorationPick } from "@/lib/decorations";
import { SkinOrderGrid } from "@/components/SkinOrderGrid";
import { BACKGROUND_KEY, STICKER_PREFIX, BackgroundStep, DetailsStep, FoldCard, PayStep, type SorterWallet } from "@/components/BannerBuilder";
import { loadUserImages } from "@/lib/user-images";
import {
  BANNER_THEMES,
  DEFAULT_DESIGN,
  EMPTY_INFO,
  EFFECTS,
  FEATURED_FRAMES,
  FEATURED_SIZES,
  MAX_FEATURED,
  type EffectKey,
  type BannerDesign,
  type BannerSkin,
  type BannerWatermark,
  type FeaturedFrame,
} from "@/lib/banner";
import type { ReadyTemplate } from "@/lib/banner-template";
import { ArrowLeft, Check, Star, X } from "lucide-react";


export type SorterHero = {
  id: string;
  name: string;
  skins: { id: string; name: string; imageUrl: string | null }[];
};

type SortMode = "hero" | "manual";
type Tab = "pick" | "background" | "details" | "pay";
type PickView = "pick" | "order";

const STEPS: { key: Tab; label: string; short: string }[] = [
  { key: "pick", label: "1. เลือกสกิน", short: "พื้นหลัง & อุปกรณ์เสริม" },
  { key: "background", label: "2. พื้นหลัง & อุปกรณ์เสริม", short: "ข้อมูลไอดี" },
  { key: "details", label: "3. ข้อมูลไอดี", short: "ชำระเงิน" },
  { key: "pay", label: "4. ชำระเงิน", short: "" },
];

export type { SorterWallet };

const STORAGE_KEY = "rovshop:skin-sorter:v1";

type Saved = {
  selected: string[];
  sortMode: SortMode;
  info: Record<string, unknown>;
  theme: string;
  template?: string | null;
  showNames: boolean;
  skinsPerRow: number;
  bgDim?: number;
  auraLevel?: number;
  decorations?: string[];
  decoCounts?: Record<string, number>;
  featured?: string[];
  featuredFrame?: string;
  featuredSize?: number;
  effects?: string[];
  effectAmount?: number;
  effectSeed?: number;
};

function readSaved(): Partial<Saved> | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<Saved>) : null;
  } catch {
    return null;
  }
}

export function SkinSorter({
  heroes,
  watermark,
  wallet,
  shop = [],
  decorations = [],
  templates = [],
}: {
  heroes: SorterHero[];
  watermark: BannerWatermark;
  wallet: SorterWallet;
  shop?: ShopPick[];
  decorations?: DecorationPick[];
  // Ready-made banners ("ป้ายสำเร็จรูป") the customer can pick.
  templates?: ReadyTemplate[];
}) {
  // Flat lookup of every skin with its hero name attached.
  const skinById = useMemo(() => {
    const map = new Map<string, BannerSkin & { heroId: string }>();
    for (const hero of heroes) {
      for (const skin of hero.skins) {
        map.set(skin.id, { ...skin, heroName: hero.name, heroId: hero.id });
      }
    }
    return map;
  }, [heroes]);

  // The header background the visitor uploaded earlier is kept in this
  // browser only (IndexedDB); skin pictures come from the catalog.
  useEffect(() => {
    loadUserImages().then((all) => {
      const background = all[BACKGROUND_KEY];
      // Pictures pasted onto the header earlier, oldest first (ids start with the time).
      const stickers = Object.entries(all)
        .filter(([key]) => key.startsWith(STICKER_PREFIX))
        .map(([key, src]) => ({ id: key.slice(STICKER_PREFIX.length), src }))
        .sort((a, b) => a.id.localeCompare(b.id));
      if (background || stickers.length) {
        setDesign((d) => ({ ...d, ...(background ? { background } : {}), ...(stickers.length ? { stickers } : {}) }));
      }
    });
  }, []);

  const [tab, setTab] = useState<Tab>("pick");
  const [selected, setSelected] = useState<string[]>([]);
  // Decorations picked, in the order they were tapped.
  const [decoSelected, setDecoSelected] = useState<string[]>([]);
  // How many of each ITEM accessory the customer has (default 1).
  const [decoCounts, setDecoCounts] = useState<Record<string, number>>({});
  // Skins shown big in the showcase row (ids, in the order picked).
  const [featured, setFeatured] = useState<string[]>([]);
  // The ready-made banner picked ("ป้ายสำเร็จรูป"), or null for the free-form one.
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("hero");
  const [pickView, setPickView] = useState<PickView>("pick");
  const [design, setDesign] = useState<BannerDesign>(DEFAULT_DESIGN);
  const [loaded, setLoaded] = useState(false);

  const [query, setQuery] = useState("");
  const [onlySelected, setOnlySelected] = useState(false);

  // Restore the previous session after mount (localStorage isn't available
  // during server render, and reading it there would break hydration).
  useEffect(() => {
    const saved = readSaved();
    if (saved) {
      if (Array.isArray(saved.selected)) setSelected(saved.selected.filter((id) => typeof id === "string"));
      if (Array.isArray(saved.decorations)) setDecoSelected(saved.decorations.filter((id) => typeof id === "string"));
      if (saved.decoCounts && typeof saved.decoCounts === "object") {
        setDecoCounts(
          Object.fromEntries(Object.entries(saved.decoCounts).filter(([, n]) => typeof n === "number" && n >= 1 && n <= MAX_ITEM_COUNT))
        );
      }
      if (typeof saved.template === "string") setTemplateId(saved.template);
      if (Array.isArray(saved.featured)) setFeatured(saved.featured.filter((id) => typeof id === "string").slice(0, MAX_FEATURED));
      // (an older "by rarity" choice becomes "by hero name")
      if (saved.sortMode === "manual") setSortMode("manual");
      setDesign((d) => ({
        ...d,
        theme: saved.theme && saved.theme in BANNER_THEMES ? (saved.theme as BannerDesign["theme"]) : d.theme,
        showNames: typeof saved.showNames === "boolean" ? saved.showNames : d.showNames,
        skinsPerRow: typeof saved.skinsPerRow === "number" ? saved.skinsPerRow : d.skinsPerRow,
        bgDim: typeof saved.bgDim === "number" ? saved.bgDim : d.bgDim,
        auraLevel: typeof saved.auraLevel === "number" ? saved.auraLevel : d.auraLevel,
        featuredFrame:
          saved.featuredFrame && saved.featuredFrame in FEATURED_FRAMES ? (saved.featuredFrame as FeaturedFrame) : d.featuredFrame,
        featuredSize: typeof saved.featuredSize === "number" ? saved.featuredSize : d.featuredSize,
        effects: Array.isArray(saved.effects) ? (saved.effects.filter((e) => e in EFFECTS) as EffectKey[]) : d.effects,
        effectAmount: typeof saved.effectAmount === "number" ? saved.effectAmount : d.effectAmount,
        effectSeed: typeof saved.effectSeed === "number" ? saved.effectSeed : d.effectSeed,
        // keep only fields the current form knows (older versions had others)
        info: saved.info
          ? { ...EMPTY_INFO, ...Object.fromEntries(Object.entries(saved.info).filter(([k]) => k in EMPTY_INFO)) }
          : d.info,
      }));
    } else if (templates.length) {
      // First visit: start with a ready-made banner (switch to "แต่งเอง" any time).
      setTemplateId(templates[0].id);
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      const data: Saved = {
        selected,
        sortMode,
        info: design.info,
        theme: design.theme,
        template: templateId,
        showNames: design.showNames,
        skinsPerRow: design.skinsPerRow,
        bgDim: design.bgDim,
        auraLevel: design.auraLevel,
        decorations: decoSelected,
        decoCounts,
        featured,
        featuredFrame: design.featuredFrame,
        featuredSize: design.featuredSize,
        effects: design.effects,
        effectAmount: design.effectAmount,
        effectSeed: design.effectSeed,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Private mode / storage full: the sorter still works, it just won't
      // remember the selection.
    }
  }, [loaded, selected, decoSelected, decoCounts, featured, sortMode, templateId, design.info, design.theme, design.showNames, design.skinsPerRow, design.bgDim, design.auraLevel, design.featuredFrame, design.featuredSize, design.effects, design.effectAmount, design.effectSeed]);

  // Picked decorations (ones an admin has since deleted are dropped) go onto
  // the design every later step draws from.
  const pickedDecorations = useMemo(() => {
    const byId = new Map(decorations.map((d) => [d.id, d]));
    return decoSelected
      .map((id) => byId.get(id))
      .filter((d): d is DecorationPick => Boolean(d))
      .map((d) => (d.kind === "ITEM" ? { ...d, count: decoCounts[d.id] ?? 1 } : d));
  }, [decorations, decoSelected, decoCounts]);
  const bannerDesign = useMemo(
    () => ({
      ...design,
      decorations: pickedDecorations,
      featured: featured.filter((id) => selected.includes(id)),
      template: templates.find((t) => t.id === templateId) ?? null,
    }),
    [design, pickedDecorations, featured, selected, templates, templateId]
  );
  const toggleDecoration = useCallback((id: string) => {
    setDecoSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, MAX_DECORATIONS)));
  }, []);

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  // Skins in the order they'll appear on the banner. Ids of skins an admin
  // has since deleted are silently dropped.
  const ordered = useMemo(() => {
    const list = selected.map((id) => skinById.get(id)).filter((s): s is NonNullable<typeof s> => !!s);
    if (sortMode === "hero") {
      list.sort((a, b) => a.heroName.localeCompare(b.heroName) || a.name.localeCompare(b.name));
    }
    return list;
  }, [selected, skinById, sortMode]);

  const toggle = useCallback((id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const toggleHero = (hero: SorterHero) => {
    const ids = hero.skins.map((s) => s.id);
    const allOn = ids.every((id) => selectedSet.has(id));
    setSelected((prev) =>
      allOn ? prev.filter((id) => !ids.includes(id)) : [...prev, ...ids.filter((id) => !prev.includes(id))]
    );
  };

  const applySort = (mode: SortMode) => {
    if (mode === "manual") setSelected(ordered.map((s) => s.id));
    setSortMode(mode);
  };

  const filteredHeroes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return heroes
      .map((hero) => {
        const heroMatch = q && hero.name.toLowerCase().includes(q);
        const skins = hero.skins
          .filter((skin) => !onlySelected || selectedSet.has(skin.id))
          .filter((skin) => !q || heroMatch || skin.name.toLowerCase().includes(q))
          .sort((a, b) => a.name.localeCompare(b.name));
        return { ...hero, skins };
      })
      .filter((hero) => hero.skins.length > 0);
  }, [heroes, query, onlySelected, selectedSet]);

  const totalSkins = skinById.size;
  const stepIndex = STEPS.findIndex((step) => step.key === tab);
  // Nothing to make a banner from yet: stay on step 1 and say why.
  const [stepNote, setStepNote] = useState("");
  const goTo = (key: Tab) => {
    if (key !== "pick" && ordered.length === 0) {
      setTab("pick");
      setStepNote("เลือกสกินอย่างน้อย 1 ตัวก่อน แล้วค่อยไปขั้นตอนถัดไป");
      return;
    }
    setStepNote("");
    setTab(key);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="pb-28">
      {/* Steps */}
      <div className="sticky top-[72px] z-30 -mx-4 border-b border-border bg-bg/95 px-4 py-2 backdrop-blur">
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-bg-soft p-1 text-xs leading-tight sm:text-sm">
          {STEPS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => goTo(key)}
              aria-current={tab === key ? "step" : undefined}
              className={`rounded-lg px-1 py-2 font-medium transition ${
                tab === key ? "bg-violet font-semibold text-on-accent shadow-[0_0_16px_rgb(var(--violet)/0.45)]" : "text-ink-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "pick" ? (
        <div className="mt-3 flex gap-2 text-sm">
          {(
            [
              ["pick", "เลือกสกิน"],
              ["order", `จัดเรียง (${ordered.length})`],
            ] as [PickView, string][]
          ).map(([view, label]) => (
            <button
              key={view}
              type="button"
              onClick={() => setPickView(view)}
              className={`rounded-lg border px-3 py-1.5 transition ${
                pickView === view ? "border-violet-soft bg-violet/15 text-violet-soft" : "border-border text-ink-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {tab === "pick" && pickView === "pick" ? (
        <div className="mt-4 space-y-4">
          <div className="card space-y-3 p-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`ค้นหาฮีโร่หรือสกิน (${totalSkins.toLocaleString("th-TH")} สกิน)`}
              className="input"
            />
            <div className="flex flex-wrap gap-2">
              <label className="flex items-center gap-2 rounded-xl border border-border px-3 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={onlySelected}
                  onChange={(e) => setOnlySelected(e.target.checked)}
                  className="accent-violet"
                />
                เฉพาะที่เลือก
              </label>
            </div>
          </div>

          <NamePicker
            heroes={filteredHeroes}
            allHeroes={heroes}
            selectedSet={selectedSet}
            forceOpen={Boolean(query.trim()) || onlySelected}
            onToggle={toggle}
            onToggleHero={toggleHero}
          />
          {filteredHeroes.length === 0 ? (
            <p className="py-12 text-center text-ink-muted">
              {totalSkins === 0 ? "ยังไม่มีสกินในคลัง" : "ไม่พบสกินที่ค้นหา"}
            </p>
          ) : null}
        </div>
      ) : null}


      {tab === "pick" && pickView === "order" ? (
        <div className="mt-4 space-y-4">
          <div className="card flex flex-wrap items-center gap-2 p-3 text-sm">
            <span className="text-ink-muted">เรียงตาม:</span>
            {(
              [
                ["hero", "ชื่อฮีโร่"],
                ["manual", "กำหนดเอง"],
              ] as [SortMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => applySort(mode)}
                className={`rounded-lg border px-3 py-1.5 transition ${
                  sortMode === mode ? "border-violet-soft bg-violet/15 text-violet-soft" : "border-border text-ink-muted"
                }`}
              >
                {label}
              </button>
            ))}
            {selected.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("ล้างสกินที่เลือกทั้งหมด?")) setSelected([]);
                }}
                className="ml-auto rounded-lg px-3 py-1.5 text-rose-300 hover:bg-rose-500/10"
              >
                ล้างทั้งหมด
              </button>
            ) : null}
          </div>
          <p className="text-xs text-ink-muted">
            กดค้างที่รูปแล้วลากไปวางตำแหน่งที่ต้องการ (บนคอมกดแล้วลากได้เลย) · ระบบจะเปลี่ยนเป็นโหมด “กำหนดเอง” ให้อัตโนมัติ
          </p>
          <SkinOrderGrid
            skins={ordered}
            onReorder={(ids) => {
              setSelected(ids);
              setSortMode("manual");
            }}
            onRemove={toggle}
          />
          {ordered.length === 0 ? (
            <p className="py-12 text-center text-ink-muted">ยังไม่ได้เลือกสกิน — ไปที่แท็บ “เลือกสกิน” ก่อน</p>
          ) : null}
        </div>
      ) : null}

      {tab === "background" ? (
        <BackgroundStep
          design={bannerDesign}
          setDesign={setDesign}
          skins={ordered}
          watermark={watermark}
          shop={shop}
          templates={templates}
          onTemplate={setTemplateId}
          extras={
            <>
            <FeaturedPicker
              skins={ordered}
              featured={bannerDesign.featured ?? []}
              frame={design.featuredFrame ?? "gold"}
              size={design.featuredSize ?? 2}
              onSize={(v) => setDesign((d) => ({ ...d, featuredSize: v }))}
              onToggle={(id) =>
                setFeatured((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.filter((x) => selected.includes(x)), id].slice(0, MAX_FEATURED)
                )
              }
              onClear={() => setFeatured([])}
              onFrame={(f) => setDesign((d) => ({ ...d, featuredFrame: f }))}
            />
            <DecorationPicker
              items={decorations}
              selected={decoSelected}
              counts={decoCounts}
              onCount={(id, n) => setDecoCounts((prev) => ({ ...prev, [id]: n }))}
              onToggle={toggleDecoration}
              onClear={(ids) => setDecoSelected((prev) => prev.filter((id) => !ids.includes(id)))}
            />
            </>
          }
        />
      ) : null}
      {tab === "details" ? (
        <DetailsStep design={bannerDesign} setDesign={setDesign} skins={ordered} watermark={watermark} />
      ) : null}
      {tab === "pay" ? (
        <PayStep design={bannerDesign} skins={ordered} watermark={watermark} wallet={wallet} />
      ) : null}

      {/* Bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 backdrop-blur">
        {stepNote ? (
          <p role="alert" className="mx-auto max-w-6xl px-4 pt-2 text-center text-sm font-semibold text-rose-500">
            {stepNote}
          </p>
        ) : null}
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <p className="text-sm text-ink-muted">
            เลือกแล้ว <span className="text-lg font-bold text-gold-ink">{ordered.length}</span> สกิน
            {pickedDecorations.length ? (
              <>
                {" "}
                · <span className="font-bold text-gold-ink">{pickedDecorations.length}</span> อุปกรณ์เสริม
              </>
            ) : null}
          </p>
          <div className="flex items-center gap-2">
            {stepIndex > 0 ? (
              <button type="button" onClick={() => goTo(STEPS[stepIndex - 1].key)} className="btn-secondary inline-flex items-center gap-1 px-4 py-2 text-sm">
                <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden />
                ย้อนกลับ
              </button>
            ) : null}
            {stepIndex < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => goTo(STEPS[stepIndex + 1].key)}
                aria-disabled={ordered.length === 0}
                className={`btn-primary ${ordered.length === 0 ? "opacity-50" : ""}`}
              >
                ถัดไป: {STEPS[stepIndex].short}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function SkinTile({
  name,
  heroName,
  imageUrl,
  active,
  onClick,
}: {
  name: string;
  heroName: string;
  imageUrl: string | null;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={`${heroName} — ${name}`}
      className={`group relative aspect-[4/5] overflow-hidden rounded-xl border-2 text-left transition ${
        active ? "scale-[0.97] border-gold" : "border-transparent opacity-80 hover:opacity-100"
      }`}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-violet/40 to-bg-soft text-3xl font-bold text-white/20">
          {heroName.slice(0, 1)}
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent px-1.5 pb-1 pt-7">
        <p className="truncate font-names text-xs font-bold leading-tight tracking-wide text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.9)]">{name}</p>
      </div>
      {active ? (
        <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-xs font-bold text-on-gold">
          <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
        </span>
      ) : null}
    </button>
  );
}

function NamePicker({
  heroes,
  allHeroes,
  selectedSet,
  forceOpen,
  onToggle,
  onToggleHero,
}: {
  heroes: SorterHero[];
  allHeroes: SorterHero[];
  selectedSet: Set<string>;
  forceOpen: boolean;
  onToggle: (id: string) => void;
  onToggleHero: (hero: SorterHero) => void;
}) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const letterOf = (name: string) => (/[A-Z]/i.test(name.charAt(0)) ? name.charAt(0).toUpperCase() : "#");
  const groups = new Map<string, SorterHero[]>();
  for (const hero of heroes) groups.set(letterOf(hero.name), [...(groups.get(letterOf(hero.name)) ?? []), hero]);
  const letters = [...groups.keys()].sort((a, b) => (a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b)));
  const flip = (id: string) =>
    setOpen((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-4">
      {letters.length > 1 ? (
        <nav className="sticky top-[119px] z-20 -mx-1 flex flex-wrap gap-1 bg-bg/95 px-1 py-2 backdrop-blur">
          {letters.map((l) => (
            <a key={l} href={`#name-${l}`} className="rounded-md border border-border px-2 py-0.5 text-sm text-ink-muted hover:border-gold hover:text-ink">
              {l}
            </a>
          ))}
        </nav>
      ) : null}
      {letters.map((letter) => (
        <section key={letter} id={`name-${letter}`} className="scroll-mt-40">
          <h3 className="mb-2 flex items-center gap-3 font-names text-base font-bold text-gold-ink">
            {letter}
            <span className="h-px flex-1 bg-border" />
          </h3>
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {groups.get(letter)!.map((hero) => {
              const full = allHeroes.find((h) => h.id === hero.id) ?? hero;
              const picked = full.skins.filter((s) => selectedSet.has(s.id)).length;
              const isOpen = forceOpen || open.has(hero.id);
              const allOn = picked === full.skins.length;
              return (
                <div key={hero.id}>
                  <button
                    type="button"
                    onClick={() => flip(hero.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-bg-soft"
                  >
                    <span className="min-w-0 flex-1 truncate font-names text-lg font-bold tracking-wide text-ink">{hero.name}</span>
                    {picked > 0 ? (
                      <span className="rounded-full bg-violet/20 px-2.5 py-0.5 text-xs font-semibold text-violet-soft">
                        เลือก {picked}/{full.skins.length}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-muted">{full.skins.length} สกิน</span>
                    )}
                    <span aria-hidden className={`text-ink-muted transition ${isOpen ? "rotate-180" : ""}`}>
                      ▾
                    </span>
                  </button>
                  {isOpen ? (
                    <div className="px-3 pb-4">
                      <div className="mb-2 flex justify-end">
                        <button type="button" onClick={() => onToggleHero(full)} className="rounded-lg px-2 py-1 text-xs font-semibold text-gold-ink hover:bg-bg-soft">
                          {allOn ? "ยกเลิกทั้งหมด" : "เลือกทั้งหมด"}
                        </button>
                      </div>
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
                        {hero.skins.map((skin) => (
                          <SkinTile
                            key={skin.id}
                            name={skin.name}
                            heroName={hero.name}
                            imageUrl={skin.imageUrl}
                            active={selectedSet.has(skin.id)}
                            onClick={() => onToggle(skin.id)}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

// "อุปกรณ์เสริม" at the top of step 2: decorations by kind (tabs), each a picture with its name;
// tap to add or remove. The pictures scroll inside the card so the background controls stay close.
// Showcase of the priciest skins (ไฮไลท์ตัวแพง): pick up to MAX_FEATURED of the chosen
// skins to show big, in a framed row under the banner header, and the frame style.
function FeaturedPicker({
  skins,
  featured,
  frame,
  onToggle,
  onClear,
  onFrame,
  size,
  onSize,
}: {
  size: number;
  onSize: (v: number) => void;
  skins: { id: string; name: string; heroName: string; imageUrl: string | null }[];
  featured: string[];
  frame: FeaturedFrame;
  onToggle: (id: string) => void;
  onClear: () => void;
  onFrame: (f: FeaturedFrame) => void;
}) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const byId = new Map(skins.map((s) => [s.id, s]));
  const q = query.trim().toLowerCase();
  // Skins already highlighted are shown in the row above, not again in the list.
  const matches = skins.filter((s) => !featured.includes(s.id) && (!q || s.name.toLowerCase().includes(q) || s.heroName.toLowerCase().includes(q)));
  const shown = showAll || q ? matches.slice(0, 60) : matches.slice(0, 12);
  const full = featured.length >= MAX_FEATURED;
  if (skins.length === 0) return null;
  return (
    <FoldCard
      id="featured"
      title={
        <span className="inline-flex items-center gap-2">
          <Star className="h-4 w-4 text-gold-ink" strokeWidth={2} aria-hidden />
          ไฮไลท์สกินตัวแพง
        </span>
      }
      summary={`เลือกแล้ว ${featured.length}/${MAX_FEATURED}`}
      hint="สกินที่เลือกจะขึ้นเป็นการ์ดมีกรอบสวยๆ ที่มุมขวาล่างของส่วนหัวป้าย เลือกขนาดการ์ดได้ ใส่มากจะเรียงหลายแถวให้พอดี ลากย้าย ย่อ ขยายได้ (ยังอยู่ในตารางสกินด้วย) ไม่คิดเงินเพิ่ม"
    >

      {/* Card size */}
      <div className="flex items-center gap-2 text-sm">
        <span className="text-ink-muted">ขนาดการ์ด</span>
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-border p-1" role="radiogroup" aria-label="ขนาดการ์ดไฮไลท์">
          {FEATURED_SIZES.map((f) => (
            <button
              key={f.value}
              type="button"
              role="radio"
              aria-checked={size === f.value}
              onClick={() => onSize(f.value)}
              className={`rounded-lg px-3 py-1 ${size === f.value ? "bg-violet font-semibold text-on-accent" : "text-ink-muted hover:text-ink"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Frame style */}
      <div className="grid grid-cols-3 gap-2">
        {(Object.keys(FEATURED_FRAMES) as FeaturedFrame[]).map((key) => {
          const f = FEATURED_FRAMES[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onFrame(key)}
              aria-pressed={frame === key}
              className={`rounded-xl border-2 p-1 text-xs transition ${frame === key ? "border-violet" : "border-transparent hover:border-border"}`}
            >
              <span
                className="block h-8 rounded-lg p-[3px]"
                style={{ background: `linear-gradient(135deg, ${f.stops.join(", ")})`, boxShadow: `0 0 10px ${f.glow}` }}
              >
                <span className="block h-full rounded-md bg-[#0b0b13]" />
              </span>
              <span className="mt-1 block text-ink-muted">{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Chosen, in order */}
      {featured.length ? (
        <div className="flex flex-wrap items-center gap-2">
          {featured.map((id, i) => {
            const s = byId.get(id);
            if (!s) return null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onToggle(id)}
                title={`เอา ${s.name} ออก`}
                className="relative h-16 w-12 overflow-hidden rounded-lg border-2 border-gold"
              >
                {s.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.imageUrl} alt={s.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center bg-bg-soft text-[10px] text-ink-muted">{s.name}</span>
                )}
                <span className="absolute left-0.5 top-0.5 rounded bg-bg/85 px-1 text-[10px] font-bold text-ink">{i + 1}</span>
                <span className="absolute right-0.5 top-0.5 rounded-full bg-bg/85 p-0.5 text-rose-300">
                  <X className="h-2.5 w-2.5" strokeWidth={3} aria-hidden />
                </span>
              </button>
            );
          })}
          <button type="button" onClick={onClear} className="text-xs text-ink-muted underline hover:text-ink">
            ล้างทั้งหมด
          </button>
        </div>
      ) : null}

      {/* Pick from the chosen skins */}
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`ค้นหาสกินที่เลือกไว้ (${skins.length})`} className="input" />
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-4">
        {shown.map((s) => {
          const on = featured.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onToggle(s.id)}
              disabled={!on && full}
              aria-pressed={on}
              className={`relative overflow-hidden rounded-lg border-2 text-left transition disabled:opacity-40 ${on ? "border-gold" : "border-transparent hover:border-border"}`}
            >
              {s.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.imageUrl} alt={s.name} loading="lazy" className="aspect-[5/7] w-full object-cover" />
              ) : (
                <span className="flex aspect-[5/7] items-center justify-center bg-bg-soft p-1 text-center text-[10px] text-ink-muted">{s.name}</span>
              )}
              {on ? (
                <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-on-gold">
                  <Star className="h-3 w-3" strokeWidth={3} fill="currentColor" aria-hidden />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {!q && !showAll && matches.length > 12 ? (
        <button type="button" onClick={() => setShowAll(true)} className="btn-secondary w-full py-2 text-sm">
          แสดงเพิ่ม (ทั้งหมด {matches.length} สกิน ค้นหาชื่อได้)
        </button>
      ) : null}
      {full ? <p className="text-xs text-ink-muted">ครบ {MAX_FEATURED} ตัวแล้ว แตะตัวที่เลือกเพื่อเอาออกก่อน</p> : null}
    </FoldCard>
  );
}

function DecorationPicker({
  items,
  selected,
  counts,
  onCount,
  onToggle,
  onClear,
}: {
  items: DecorationPick[];
  selected: string[];
  counts: Record<string, number>;
  onCount: (id: string, n: number) => void;
  onToggle: (id: string) => void;
  onClear: (ids: string[]) => void;
}) {
  const [kind, setKind] = useState<DecorationKind>(() => (items.some((d) => d.kind === "KILL") ? "KILL" : "BUTTON"));
  const [query, setQuery] = useState("");
  const chosen = useMemo(() => new Set(selected), [selected]);
  const label = DECORATION_KINDS.find((k) => k.key === kind)?.label ?? "";
  const inKind = items.filter((d) => d.kind === kind);
  const q = query.trim().toLowerCase();
  const shown = q ? inKind.filter((d) => d.name.toLowerCase().includes(q)) : inKind;
  const pickedHere = inKind.filter((d) => chosen.has(d.id)).map((d) => d.id);
  const wide = kind === "KILL";

  return (
    <FoldCard
      id="accessories"
      title="อุปกรณ์เสริม"
      summary={chosen.size ? `เลือกแล้ว ${chosen.size}` : undefined}
      hint="ป้ายคิล ปุ่ม และอื่นๆ ที่ไอดีนี้มี แตะเลือกได้หลายชิ้น จะไปอยู่ส่วนบนของป้าย ลากย้าย ย่อ ขยายได้ คิดราคาเท่าสกินชิ้นละ 1 รายการ"
    >
      <div className="space-y-3">
        <div className="grid grid-cols-6 gap-1 rounded-xl border border-border p-1 text-xs sm:text-sm" role="tablist" aria-label="หมวดอุปกรณ์เสริม">
          {DECORATION_KINDS.map((k) => {
            const n = items.filter((d) => d.kind === k.key && chosen.has(d.id)).length;
            return (
              <button
                key={k.key}
                type="button"
                role="tab"
                aria-selected={kind === k.key}
                onClick={() => setKind(k.key)}
                className={`relative whitespace-nowrap rounded-lg px-0.5 py-2 transition ${kind === k.key ? "bg-violet font-semibold text-on-accent" : "text-ink-muted hover:text-ink"}`}
              >
                {k.label}
                {n ? (
                  <span className="absolute -right-0.5 -top-1 min-w-4 rounded-full bg-gold px-1 text-[10px] font-bold leading-4 text-on-gold">{n}</span>
                ) : null}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`ค้นหา${label} (${inKind.length})`}
            className="input"
          />
          {pickedHere.length ? (
            <button type="button" onClick={() => onClear(pickedHere)} className="whitespace-nowrap rounded-xl px-3 text-sm text-rose-300 hover:bg-rose-500/10">
              ล้าง {pickedHere.length}
            </button>
          ) : null}
        </div>
      </div>

      {/* Items with a quantity: set how many of each chosen item you have. */}
      {kind === "ITEM" && pickedHere.length ? (
        <div className="space-y-2 rounded-xl border border-violet/30 bg-violet/5 p-3">
          <p className="text-xs font-semibold text-ink-muted">ระบุจำนวนที่มี (แสดงเป็น ×จำนวน ข้างไอคอนบนป้าย)</p>
          {inKind
            .filter((d) => chosen.has(d.id))
            .map((d) => (
              <div key={d.id} className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.imageUrl} alt="" className="h-9 w-9 shrink-0 object-contain" />
                <span className="min-w-0 flex-1 truncate font-names text-sm font-semibold text-ink">{d.name}</span>
                <button
                  type="button"
                  aria-label={`ลดจำนวน ${d.name}`}
                  onClick={() => onCount(d.id, Math.max(1, (counts[d.id] ?? 1) - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-ink hover:border-violet-soft"
                >
                  −
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_ITEM_COUNT}
                  value={counts[d.id] ?? 1}
                  aria-label={`จำนวน ${d.name}`}
                  onChange={(e) => {
                    const n = Math.floor(Number(e.target.value));
                    if (Number.isFinite(n)) onCount(d.id, Math.min(MAX_ITEM_COUNT, Math.max(1, n)));
                  }}
                  className="input w-20 py-1 text-center tabular-nums"
                />
                <button
                  type="button"
                  aria-label={`เพิ่มจำนวน ${d.name}`}
                  onClick={() => onCount(d.id, Math.min(MAX_ITEM_COUNT, (counts[d.id] ?? 1) + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-ink hover:border-violet-soft"
                >
                  +
                </button>
              </div>
            ))}
        </div>
      ) : null}

      {/* The pictures scroll inside the card, so the background controls below stay close. */}
      <div className="max-h-[26rem] overflow-y-auto overscroll-contain pr-1">
      {inKind.length === 0 ? (
        <p className="rounded-xl bg-bg-soft p-8 text-center text-sm text-ink-muted">ยังไม่มี{label}ให้เลือก — เร็วๆ นี้</p>
      ) : shown.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-muted">ไม่พบ{label}ที่ค้นหา</p>
      ) : (
        <div className={`grid gap-2 ${wide ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-2" : "grid-cols-3 sm:grid-cols-4 md:grid-cols-3"}`}>
          {shown.map((d) => {
            const on = chosen.has(d.id);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onToggle(d.id)}
                aria-pressed={on}
                className={`relative overflow-hidden rounded-xl border bg-bg-soft text-left transition ${
                  on ? "border-gold shadow-[0_0_0_2px_rgb(var(--gold)/0.55)]" : "border-border hover:border-gold/60"
                }`}
              >
                {/* Kill banners are all 2.46:1 or wider, so in a 2.4:1 box each fills the width: same size. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={d.imageUrl}
                  alt={d.name}
                  loading="lazy"
                  className={`w-full object-contain p-2 ${wide ? "aspect-[12/5]" : "aspect-square"}`}
                />
                <span className="block truncate border-t border-border px-2 py-1.5 text-center font-names text-xs font-semibold tracking-wide text-ink">{d.name}</span>
                {on && d.kind === "ITEM" ? (
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-bg/90 px-1.5 text-[11px] font-bold tabular-nums text-ink ring-1 ring-gold">
                    ×{counts[d.id] ?? 1}
                  </span>
                ) : null}
                {on ? (
                  <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-xs font-bold text-on-gold">
                    <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
      </div>
    </FoldCard>
  );
}
