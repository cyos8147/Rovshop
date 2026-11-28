"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ShopPick } from "@/lib/shop";
import { DECORATION_KINDS, MAX_DECORATIONS, type DecorationKind, type DecorationPick } from "@/lib/decorations";
import { SkinOrderGrid } from "@/components/SkinOrderGrid";
import { BACKGROUND_KEY, STICKER_PREFIX, BackgroundStep, DetailsStep, PayStep, type SorterWallet } from "@/components/BannerBuilder";
import { loadUserImages } from "@/lib/user-images";
import {
  BANNER_THEMES,
  DEFAULT_DESIGN,
  EMPTY_INFO,
  type BannerDesign,
  type BannerSkin,
  type BannerWatermark,
} from "@/lib/banner";


export type SorterHero = {
  id: string;
  name: string;
  skins: { id: string; name: string; imageUrl: string | null }[];
};

type SortMode = "hero" | "manual";
type Tab = "pick" | "background" | "details" | "pay";
type PickView = "pick" | "deco" | "order";

const PICK_MODE_KEY = "oscar:pick-mode";

const STEPS: { key: Tab; label: string; short: string }[] = [
  { key: "pick", label: "1. เลือกสกิน", short: "พื้นหลัง" },
  { key: "background", label: "2. พื้นหลัง", short: "ข้อมูลไอดี" },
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
  showNames: boolean;
  skinsPerRow: number;
  bgDim?: number;
  textAura?: boolean;
  decorations?: string[];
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
}: {
  heroes: SorterHero[];
  watermark: BannerWatermark;
  wallet: SorterWallet;
  shop?: ShopPick[];
  decorations?: DecorationPick[];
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
  const [sortMode, setSortMode] = useState<SortMode>("hero");
  const [pickView, setPickView] = useState<PickView>("pick");
  const [design, setDesign] = useState<BannerDesign>(DEFAULT_DESIGN);
  const [loaded, setLoaded] = useState(false);

  const [query, setQuery] = useState("");
  // Without a search, heroes are listed first; tapping one opens its skins.
  const [openHero, setOpenHero] = useState<string | null>(null);
  // Names only (quick with many skins), or pictures. Remembered in this browser.
  // "list": hero names, skins as pictures; "names": names only; "pictures": hero cards.
  const [pickMode, setPickMode] = useState<"list" | "names" | "pictures">("list");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PICK_MODE_KEY);
      if (saved === "pictures" || saved === "names" || saved === "list") setPickMode(saved);
    } catch {
      // storage unavailable: names
    }
  }, []);
  const choosePickMode = (mode: "list" | "names" | "pictures") => {
    setPickMode(mode);
    try {
      window.localStorage.setItem(PICK_MODE_KEY, mode);
    } catch {
      // ignore
    }
  };
  const [onlySelected, setOnlySelected] = useState(false);

  // Restore the previous session after mount (localStorage isn't available
  // during server render, and reading it there would break hydration).
  useEffect(() => {
    const saved = readSaved();
    if (saved) {
      if (Array.isArray(saved.selected)) setSelected(saved.selected.filter((id) => typeof id === "string"));
      if (Array.isArray(saved.decorations)) setDecoSelected(saved.decorations.filter((id) => typeof id === "string"));
      // (an older "by rarity" choice becomes "by hero name")
      if (saved.sortMode === "manual") setSortMode("manual");
      setDesign((d) => ({
        ...d,
        theme: saved.theme && saved.theme in BANNER_THEMES ? (saved.theme as BannerDesign["theme"]) : d.theme,
        showNames: typeof saved.showNames === "boolean" ? saved.showNames : d.showNames,
        skinsPerRow: typeof saved.skinsPerRow === "number" ? saved.skinsPerRow : d.skinsPerRow,
        bgDim: typeof saved.bgDim === "number" ? saved.bgDim : d.bgDim,
        textAura: typeof saved.textAura === "boolean" ? saved.textAura : d.textAura,
        // keep only fields the current form knows (older versions had others)
        info: saved.info
          ? { ...EMPTY_INFO, ...Object.fromEntries(Object.entries(saved.info).filter(([k]) => k in EMPTY_INFO)) }
          : d.info,
      }));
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
        showNames: design.showNames,
        skinsPerRow: design.skinsPerRow,
        bgDim: design.bgDim,
        textAura: design.textAura,
        decorations: decoSelected,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Private mode / storage full: the sorter still works, it just won't
      // remember the selection.
    }
  }, [loaded, selected, decoSelected, sortMode, design.info, design.theme, design.showNames, design.skinsPerRow, design.bgDim, design.textAura]);

  // Picked decorations (ones an admin has since deleted are dropped) go onto
  // the design every later step draws from.
  const pickedDecorations = useMemo(() => {
    const byId = new Map(decorations.map((d) => [d.id, d]));
    return decoSelected.map((id) => byId.get(id)).filter((d): d is DecorationPick => Boolean(d));
  }, [decorations, decoSelected]);
  const bannerDesign = useMemo(() => ({ ...design, decorations: pickedDecorations }), [design, pickedDecorations]);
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
  const goTo = (key: Tab) => {
    setTab(key);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="pb-28">
      {/* Steps */}
      <div className="sticky top-[71px] z-30 -mx-4 border-b border-border bg-bg/95 px-4 py-2 backdrop-blur">
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-bg-soft p-1 text-xs sm:text-sm">
          {STEPS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => goTo(key)}
              aria-current={tab === key ? "step" : undefined}
              className={`rounded-lg px-1 py-2 font-medium transition ${
                tab === key ? "bg-gold text-bg" : "text-ink-muted hover:text-ink"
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
              ["deco", `ของตกแต่ง${pickedDecorations.length ? ` (${pickedDecorations.length})` : ""}`],
              ["order", `จัดเรียง (${ordered.length})`],
            ] as [PickView, string][]
          ).map(([view, label]) => (
            <button
              key={view}
              type="button"
              onClick={() => setPickView(view)}
              className={`rounded-lg border px-3 py-1.5 transition ${
                pickView === view ? "border-gold bg-gold/10 text-gold" : "border-border text-ink-muted"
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
                  className="accent-[#e8b64a]"
                />
                เฉพาะที่เลือก
              </label>
              <div className="ml-auto flex rounded-xl border border-border p-0.5 text-sm" role="group" aria-label="รูปแบบการแสดง">
                {(
                  [
                    ["list", "ชื่อ+รูป"],
                    ["names", "แค่ชื่อ"],
                    ["pictures", "มีรูป"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => choosePickMode(mode)}
                    aria-pressed={pickMode === mode}
                    className={`rounded-lg px-3 py-1.5 transition ${pickMode === mode ? "bg-gold/15 font-semibold text-gold" : "text-ink-muted"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {pickMode !== "pictures" ? (
            <NamePicker
              chips={pickMode === "names"}
              heroes={filteredHeroes}
              allHeroes={heroes}
              selectedSet={selectedSet}
              forceOpen={Boolean(query.trim()) || onlySelected}
              onToggle={toggle}
              onToggleHero={toggleHero}
            />
          ) : (
            <>
          {!query.trim() && !onlySelected && !openHero ? (
            <HeroList
              heroes={filteredHeroes}
              selectedSet={selectedSet}
              onOpen={(id) => {
                setOpenHero(id);
                window.scrollTo({ top: 0 });
              }}
            />
          ) : null}
          {!query.trim() && !onlySelected && openHero ? (
            <button type="button" onClick={() => setOpenHero(null)} className="btn-secondary">
              ← รายชื่อฮีโร่
            </button>
          ) : null}

          {(() => {
            if (!query.trim() && !onlySelected) return null;
            const letterOf = (name: string) => (/[A-Z]/i.test(name.charAt(0)) ? name.charAt(0).toUpperCase() : "#");
            const letters = [...new Set(filteredHeroes.map((h) => letterOf(h.name)))].sort((a, b) =>
              a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b)
            );
            return letters.length > 1 ? (
              <nav className="sticky top-[118px] z-20 -mx-1 flex flex-wrap gap-1 bg-bg/95 px-1 py-2 backdrop-blur">
                {letters.map((l) => (
                  <a
                    key={l}
                    href={`#pick-${l}`}
                    className="rounded-md border border-border px-2 py-0.5 text-sm text-ink-muted hover:border-gold hover:text-ink"
                  >
                    {l}
                  </a>
                ))}
              </nav>
            ) : null;
          })()}

          {filteredHeroes
            .filter((hero) => query.trim() || onlySelected || hero.id === openHero)
            .map((hero, index, list) => {
            const letterOf = (name: string) => (/[A-Z]/i.test(name.charAt(0)) ? name.charAt(0).toUpperCase() : "#");
            const letter = letterOf(hero.name);
            const firstOfLetter = list.length > 1 && (index === 0 || letterOf(list[index - 1].name) !== letter);
            const fullHero = heroes.find((h) => h.id === hero.id)!;
            const picked = fullHero.skins.filter((s) => selectedSet.has(s.id)).length;
            const allOn = picked === fullHero.skins.length;
            return (
              <section key={hero.id}>
                {firstOfLetter ? (
                  <h3 id={`pick-${letter}`} className="mb-3 flex scroll-mt-40 items-center gap-3 text-sm font-semibold text-gold-soft">
                    {letter}
                    <span className="h-px flex-1 bg-border" />
                  </h3>
                ) : null}
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-ink">
                    {hero.name}{" "}
                    <span className="text-xs font-normal text-ink-muted">
                      {picked}/{fullHero.skins.length}
                    </span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => toggleHero(fullHero)}
                    className="rounded-lg px-2 py-1 text-xs text-gold hover:bg-bg-soft"
                  >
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
                      onClick={() => toggle(skin.id)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
            </>
          )}
          {filteredHeroes.length === 0 ? (
            <p className="py-12 text-center text-ink-muted">
              {totalSkins === 0 ? "ยังไม่มีสกินในคลัง" : "ไม่พบสกินที่ค้นหา"}
            </p>
          ) : null}
        </div>
      ) : null}

      {tab === "pick" && pickView === "deco" ? (
        <DecorationPicker items={decorations} selected={decoSelected} onToggle={toggleDecoration} onClear={(ids) => setDecoSelected((prev) => prev.filter((id) => !ids.includes(id)))} />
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
                  sortMode === mode ? "border-gold bg-gold/10 text-gold" : "border-border text-ink-muted"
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
        <BackgroundStep design={bannerDesign} setDesign={setDesign} skins={ordered} watermark={watermark} shop={shop} />
      ) : null}
      {tab === "details" ? (
        <DetailsStep design={bannerDesign} setDesign={setDesign} skins={ordered} watermark={watermark} />
      ) : null}
      {tab === "pay" ? (
        <PayStep design={bannerDesign} skins={ordered} watermark={watermark} wallet={wallet} />
      ) : null}

      {/* Bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <p className="text-sm text-ink-muted">
            เลือกแล้ว <span className="text-lg font-bold text-gold">{ordered.length}</span> สกิน
            {pickedDecorations.length ? (
              <>
                {" "}
                · <span className="font-bold text-gold">{pickedDecorations.length}</span> ของตกแต่ง
              </>
            ) : null}
          </p>
          <div className="flex items-center gap-2">
            {stepIndex > 0 ? (
              <button type="button" onClick={() => goTo(STEPS[stepIndex - 1].key)} className="btn-secondary px-4 py-2 text-sm">
                ← ย้อนกลับ
              </button>
            ) : null}
            {stepIndex < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => goTo(STEPS[stepIndex + 1].key)}
                disabled={tab === "pick" && ordered.length === 0 && pickedDecorations.length === 0}
                className="btn-primary"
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
        <p className="truncate text-xs font-bold leading-tight text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.9)]">{name}</p>
      </div>
      {active ? (
        <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-xs font-bold text-bg">
          ✓
        </span>
      ) : null}
    </button>
  );
}

// Heroes by first letter (with a jump bar); a tap opens the hero's skins.
function HeroList({
  heroes,
  selectedSet,
  onOpen,
}: {
  heroes: SorterHero[];
  selectedSet: Set<string>;
  onOpen: (id: string) => void;
}) {
  const letterOf = (name: string) => (/[A-Z]/i.test(name.charAt(0)) ? name.charAt(0).toUpperCase() : "#");
  const groups = new Map<string, SorterHero[]>();
  for (const hero of heroes) groups.set(letterOf(hero.name), [...(groups.get(letterOf(hero.name)) ?? []), hero]);
  const letters = [...groups.keys()].sort((a, b) => (a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b)));
  return (
    <div className="space-y-4">
      {letters.length > 1 ? (
        <nav className="sticky top-[118px] z-20 -mx-1 flex flex-wrap gap-1 bg-bg/95 px-1 py-2 backdrop-blur">
          {letters.map((l) => (
            <a key={l} href={`#hero-${l}`} className="rounded-md border border-border px-2 py-0.5 text-sm text-ink-muted hover:border-gold hover:text-ink">
              {l}
            </a>
          ))}
        </nav>
      ) : null}
      {letters.map((letter) => (
        <section key={letter} id={`hero-${letter}`} className="scroll-mt-40">
          <h3 className="mb-2 flex items-center gap-3 text-sm font-semibold text-gold-soft">
            {letter}
            <span className="h-px flex-1 bg-border" />
          </h3>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
            {groups.get(letter)!.map((hero) => {
              const picked = hero.skins.filter((s) => selectedSet.has(s.id)).length;
              const cover = hero.skins.find((s) => s.imageUrl)?.imageUrl;
              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => onOpen(hero.id)}
                  className={`overflow-hidden rounded-xl border-2 bg-bg-soft text-left transition hover:border-gold ${picked ? "border-gold/70" : "border-transparent"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cover ?? `/api/placeholder?text=${encodeURIComponent(hero.name)}&w=200&h=260`}
                    alt=""
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <span className="block truncate px-1.5 pt-1 text-sm font-medium text-ink">{hero.name}</span>
                  <span className="block px-1.5 pb-1 text-xs text-ink-muted">
                    {picked > 0 ? <span className="text-gold">เลือก {picked}</span> : null}
                    {picked > 0 ? " / " : ""}
                    {hero.skins.length} สกิน
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

// Heroes as a names-only list by first letter; tap a hero to open its skins as pictures.
function NamePicker({
  heroes,
  allHeroes,
  selectedSet,
  forceOpen,
  onToggle,
  onToggleHero,
  chips = false,
}: {
  chips?: boolean;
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
        <nav className="sticky top-[118px] z-20 -mx-1 flex flex-wrap gap-1 bg-bg/95 px-1 py-2 backdrop-blur">
          {letters.map((l) => (
            <a key={l} href={`#name-${l}`} className="rounded-md border border-border px-2 py-0.5 text-sm text-ink-muted hover:border-gold hover:text-ink">
              {l}
            </a>
          ))}
        </nav>
      ) : null}
      {letters.map((letter) => (
        <section key={letter} id={`name-${letter}`} className="scroll-mt-40">
          <h3 className="mb-2 flex items-center gap-3 text-sm font-semibold text-gold-soft">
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
                    <span className="min-w-0 flex-1 truncate text-base font-bold text-white">{hero.name}</span>
                    {picked > 0 ? (
                      <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold">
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
                        <button type="button" onClick={() => onToggleHero(full)} className="rounded-lg px-2 py-1 text-xs font-semibold text-gold hover:bg-bg-soft">
                          {allOn ? "ยกเลิกทั้งหมด" : "เลือกทั้งหมด"}
                        </button>
                      </div>
                      {chips ? (
                        <div className="flex flex-wrap gap-2">
                          {hero.skins.map((skin) => {
                            const on = selectedSet.has(skin.id);
                            return (
                              <button
                                key={skin.id}
                                type="button"
                                onClick={() => onToggle(skin.id)}
                                aria-pressed={on}
                                className={`min-h-10 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition ${
                                  on
                                    ? "border-gold bg-gold font-bold text-[#1a1206] shadow-[0_0_12px_rgba(232,182,74,0.35)]"
                                    : "border-border bg-bg-soft text-white hover:border-gold/60"
                                }`}
                              >
                                {on ? "✓ " : ""}
                                {skin.name}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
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
                      )}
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

// Decorations by kind (tabs), each a picture with its name; tap to add or remove.
function DecorationPicker({
  items,
  selected,
  onToggle,
  onClear,
}: {
  items: DecorationPick[];
  selected: string[];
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
    <div className="mt-4 space-y-3">
      <div className="card space-y-3 p-3">
        <div className="grid grid-cols-5 gap-1 rounded-xl border border-border p-1 text-sm" role="tablist" aria-label="หมวดของตกแต่ง">
          {DECORATION_KINDS.map((k) => {
            const n = items.filter((d) => d.kind === k.key && chosen.has(d.id)).length;
            return (
              <button
                key={k.key}
                type="button"
                role="tab"
                aria-selected={kind === k.key}
                onClick={() => setKind(k.key)}
                className={`rounded-lg px-1 py-2 transition ${kind === k.key ? "bg-gold font-semibold text-bg" : "text-ink-muted hover:text-ink"}`}
              >
                {k.label}
                {n ? <span className="ml-1 text-xs">({n})</span> : null}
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

      {inKind.length === 0 ? (
        <p className="card p-10 text-center text-sm text-ink-muted">ยังไม่มี{label}ให้เลือก — เร็วๆ นี้</p>
      ) : shown.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-muted">ไม่พบ{label}ที่ค้นหา</p>
      ) : (
        <div className={`grid gap-2 ${wide ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6"}`}>
          {shown.map((d) => {
            const on = chosen.has(d.id);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onToggle(d.id)}
                aria-pressed={on}
                className={`relative overflow-hidden rounded-xl border bg-bg-soft text-left transition ${
                  on ? "border-gold shadow-[0_0_0_2px_rgba(232,182,74,0.55)]" : "border-border hover:border-gold/60"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={d.imageUrl}
                  alt={d.name}
                  loading="lazy"
                  className={`w-full object-contain p-2 ${wide ? "aspect-[3/1]" : "aspect-square"}`}
                />
                <span className="block truncate border-t border-border px-2 py-1.5 text-center text-xs text-ink">{d.name}</span>
                {on ? (
                  <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-xs font-bold text-bg">
                    ✓
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
