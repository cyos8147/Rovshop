"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { chargeDownloadAction, saveBannerImageAction } from "@/lib/actions/membership";
import { ImageCropper } from "@/components/ImageCropper";
import {
  BANNER_HEADER_HEIGHT,
  headerHeight,
  BANNER_THEMES,
  BANNER_WIDTH,
  planArrangement,
  renderBanner,
  type ArrangeOption,
  type BannerDesign,
  type BannerInfo,
  type BannerSkin,
  type BannerThemeKey,
  type BannerWatermark,
  itemsOf,
  isBlackTheme,
  DEFAULT_BG_DIM,
  EFFECTS,
  drawEffectPreview,
  type EffectKey,
  NO_ITEMS,
  MAX_SHOP_HEROES,
  NO_PLACEMENT,
  layoutLabel,
  type BannerBox,
  type LayoutKey,
  type Placement,
} from "@/lib/banner";
import type { ShopPick } from "@/lib/shop";
import type { ReadyTemplate } from "@/lib/banner-template";
import { RANK_TIERS } from "@/lib/types";
import { removeUserImage, saveUserImage } from "@/lib/user-images";
import { BANNER_KEEP_DAYS } from "@/lib/retention";
import { ArrowDown, ArrowUp, Check as CheckIcon, ChevronDown, ChevronLeft, ChevronRight, ChevronsUpDown, ChevronUp, ImagePlus, Layers, LocateFixed, Minus, MousePointerClick, PanelRightClose, PanelRightOpen, Plus, RotateCcw, Shuffle, SlidersHorizontal, Sparkles, Trash2, Undo2, Upload, X } from "lucide-react";

// Steps 2-4 of the banner maker: background, ID details and payment. Step 1
// (picking and ordering skins) lives in SkinSorter.

export const BACKGROUND_KEY = "bg:main"; // key in the browser-only image store

export type SorterWallet = {
  state: "guest" | "member" | "admin";
  balanceCents: number;
  skinPriceCents: number;
  noWatermarkCents: number;
  // "Was" prices shown struck through (0 = not on sale).
  skinPriceFullCents?: number;
  noWatermarkFullCents?: number;
  planFullPrice?: number;
  signupBonusCents: number;
  planUntil: string | null;
  planPrice: number;
};

const PAID_KEY_STORAGE = "oscar:paid-banners:v1";

export function coins(cents: number) {
  return (cents / 100).toLocaleString("th-TH", { maximumFractionDigits: 2 });
}

type SetDesign = (update: (design: BannerDesign) => BannerDesign) => void;

// --- Preview --------------------------------------------------------------------

type Snapshot = { layout: NonNullable<BannerDesign["layout"]>; headerExtra: number; bgDim?: number };
const TOOLS_KEY = "oscar-tools-open";
const AI_TIP_KEY = "oscar-ai-tip-seen";

// Editing toolbar styles.
const TOOL_BTN =
  "inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-ink transition hover:bg-card disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";
const PAD_BTN =
  "flex h-8 w-8 items-center justify-center rounded-lg text-ink transition hover:bg-card hover:text-violet-soft active:bg-violet active:text-on-accent";

// A button that acts once when pressed and keeps repeating while held.
function HoldButton({
  label,
  onStart,
  onStep,
  children,
}: {
  label: string;
  onStart: () => void;
  onStep: () => void;
  children: ReactNode;
}) {
  const timer = useRef<number | null>(null);
  const stop = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      window.clearInterval(timer.current);
      timer.current = null;
    }
  };
  useEffect(() => stop, []);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onPointerDown={(event) => {
        event.preventDefault();
        stop();
        onStart();
        onStep();
        timer.current = window.setTimeout(() => {
          timer.current = window.setInterval(onStep, 60);
        }, 350);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onStart();
          onStep();
        }
      }}
      className={PAD_BTN}
    >
      {children}
    </button>
  );
}

export function BannerPreview({
  design,
  skins,
  watermark,
  preview,
  setDesign,
}: {
  design: BannerDesign;
  skins: BannerSkin[];
  watermark: BannerWatermark | null;
  preview: boolean;
  // Given: the header's text and hero picture can be dragged and resized.
  setDesign?: SetDesign;
}) {
  const hh = headerHeight(design);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [boxes, setBoxes] = useState<BannerBox[]>([]);
  const [selected, setSelected] = useState<LayoutKey | null>(null);
  const [height, setHeight] = useState(0);
  const renderId = useRef(0);
  const drag = useRef<{
    key: LayoutKey;
    x: number;
    y: number;
    base: Placement;
    box: BannerBox;
    frame: number;
    before: Snapshot;
    moved: boolean;
  } | null>(null);
  // Fingers on the header, and a two-finger pinch that resizes one part.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ key: LayoutKey; dist: number; base: Placement; box: BannerBox; frame: number } | null>(null);
  // Alignment lines shown while dragging (banner pixels): where the moved part
  // lines up with the middle of the header or with another part's edge or centre.
  const [guides, setGuides] = useState<{ xs: number[]; ys: number[] }>({ xs: [], ys: [] });
  // Undo: earlier header layouts, newest last (each drag, pinch, button press or reset adds one).
  const history = useRef<Snapshot[]>([]);
  const [undoCount, setUndoCount] = useState(0);
  const lastWheel = useRef(0);

  // Re-render (debounced) whenever anything on the banner changes. A newer
  // render supersedes older ones still waiting on images. While dragging it
  // renders at once so the part follows the finger.
  useEffect(() => {
    const id = ++renderId.current;
    const live = Boolean(drag.current || pinch.current);
    if (!live) setRendering(true);
    const timer = window.setTimeout(async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      try {
        await document.fonts.ready;
        if (id !== renderId.current) return;
        const offscreen = document.createElement("canvas");
        const found = await renderBanner(offscreen, {
          design,
          skins,
          // next/font registers Kanit under a generated family name; read it
          // back from the page so the canvas uses the same Thai font.
          fontFamily: getComputedStyle(document.body).fontFamily || "sans-serif",
          watermark,
          preview,
        });
        if (id !== renderId.current) return;
        canvas.width = offscreen.width;
        canvas.height = offscreen.height;
        canvas.getContext("2d")?.drawImage(offscreen, 0, 0);
        setBoxes(found);
        setHeight(offscreen.height);
        setError(null);
      } catch {
        setError("สร้างภาพไม่สำเร็จ ลองใหม่อีกครั้ง");
      } finally {
        if (id === renderId.current) setRendering(false);
      }
    }, live ? 0 : 250);
    return () => window.clearTimeout(timer);
  }, [design, skins, watermark, preview]);

  const placementOf = (key: LayoutKey) => design.layout?.[key] ?? NO_PLACEMENT;
  const setPlacement = (key: LayoutKey, next: Placement | null) =>
    setDesign?.((d) => {
      const layout = { ...(d.layout ?? {}) };
      if (next) layout[key] = next;
      else delete layout[key];
      return { ...d, layout };
    });
  // Keep the layout as it is now so the next change can be undone.
  const snapshot = (): Snapshot => ({ layout: { ...(design.layout ?? {}) }, headerExtra: design.headerExtra ?? 0, bgDim: design.bgDim });
  const remember = (snap: Snapshot = snapshot()) => {
    history.current = [...history.current.slice(-49), snap];
    setUndoCount(history.current.length);
  };
  const undo = () => {
    const prev = history.current.pop();
    setUndoCount(history.current.length);
    if (prev) {
      setDesign?.((d) => ({ ...d, layout: prev.layout, headerExtra: prev.headerExtra, bgDim: prev.bgDim }));
      plan.current = null;
      setVariant(null);
    }
  };
  // "AI จัดเรียงให้อัตโนมัติ": looks at the picture, tries the header at a few heights
  // and in a few arrangements (see planArrangement) and applies the best one;
  // "ลองแบบอื่น" steps through the others. Takes a moment on purpose so the change
  // reads as the arrangement being worked out.
  const [arranging, setArranging] = useState(false);
  // First visit: a small tip points at the AI button until it is used or closed.
  const [aiTip, setAiTip] = useState(false);
  const [aiDone, setAiDone] = useState(false);
  useEffect(() => {
    try {
      if (setDesign && !window.localStorage.getItem(AI_TIP_KEY)) setAiTip(true);
    } catch {
      // storage blocked: no tip
    }
  }, [setDesign]);
  const dismissAiTip = () => {
    setAiTip(false);
    try {
      window.localStorage.setItem(AI_TIP_KEY, "1");
    } catch {
      // storage blocked
    }
  };
  // The move/size panel can be folded away to save scrolling (remembered in this browser).
  const [toolsOpen, setToolsOpen] = useState(true);
  useEffect(() => {
    try {
      if (window.localStorage.getItem(TOOLS_KEY) === "0") setToolsOpen(false);
    } catch {
      // storage blocked: the panel starts open
    }
  }, []);
  const setTools = (open: boolean) => {
    setToolsOpen(open);
    try {
      window.localStorage.setItem(TOOLS_KEY, open ? "1" : "0");
    } catch {
      // storage blocked: the choice lasts until the page is left
    }
  };
  const plan = useRef<{ options: ArrangeOption[]; i: number; notes: string[] } | null>(null);
  const [variant, setVariant] = useState<{ i: number; n: number; label: string } | null>(null);
  const [aiNote, setAiNote] = useState("");
  const applyOption = (i: number, opt: ArrangeOption) => {
    remember();
    setSelected(null);
    setDesign?.((d) => ({ ...d, layout: opt.layout, headerExtra: opt.headerExtra, bgDim: opt.bgDim ?? d.bgDim }));
    setVariant({ i, n: plan.current?.options.length ?? 1, label: opt.label });
  };
  const autoArrange = async () => {
    if (!setDesign) return;
    setArranging(true);
    try {
      const started = Date.now();
      const result = await planArrangement({
        design,
        skins,
        fontFamily: getComputedStyle(document.body).fontFamily || "sans-serif",
      });
      await new Promise((resolve) => window.setTimeout(resolve, Math.max(0, 700 - (Date.now() - started))));
      plan.current = { options: result.options, i: 0, notes: result.notes };
      applyOption(0, result.options[0]);
      setAiNote(result.notes.length ? result.notes.join(" · ") : "");
      setAiDone(true);
      window.setTimeout(() => setAiDone(false), 3200);
    } finally {
      setArranging(false);
    }
  };
  const nextVariant = () => {
    const cur = plan.current;
    if (!cur || cur.options.length < 2) return;
    const i = (cur.i + 1) % cur.options.length;
    cur.i = i;
    applyOption(i, cur.options[i]);
    setAiNote("");
    setAiDone(true);
    window.setTimeout(() => setAiDone(false), 2200);
  };
  // Move the chosen part a few banner pixels (arrow buttons and arrow keys).
  const nudge = (key: LayoutKey, dx: number, dy: number) =>
    setDesign?.((d) => {
      const layout = { ...(d.layout ?? {}) };
      const p = layout[key] ?? NO_PLACEMENT;
      layout[key] = { ...p, dx: p.dx + dx, dy: p.dy + dy };
      return { ...d, layout };
    });
  // Arrow keys move the chosen part on a computer (Shift for bigger steps).
  useEffect(() => {
    if (!selected || !setDesign) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const step = event.shiftKey ? 20 : 4;
      const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
      if (!move) return;
      event.preventDefault();
      if (!event.repeat) remember();
      nudge(selected, move[0], move[1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  // Pointer position in banner pixels.
  const pointAt = (event: React.PointerEvent) => {
    const rect = overlayRef.current!.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * BANNER_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * hh,
    };
  };
  // The part under the finger: one it is really inside beats one it is only near;
  // text (drawn over the character) beats the character; then the smallest part.
  const hit = (x: number, y: number) => {
    const inside = (b: BannerBox, m: number) => x >= b.x - m && x <= b.x + b.w + m && y >= b.y - m && y <= b.y + b.h + m;
    return boxes
      .filter((b) => inside(b, 10))
      .map((b) => ({ b, rank: [inside(b, 0) ? 0 : 1, b.key.startsWith("chr-") ? 1 : 0, b.w * b.h] }))
      .sort((p, q) => p.rank[0] - q.rank[0] || p.rank[1] - q.rank[1] || p.rank[2] - q.rank[2])[0]?.b;
  };
  const resize = (key: LayoutKey, factor: number) => {
    remember();
    const p = placementOf(key);
    setPlacement(key, { ...p, scale: Math.min(2.5, Math.max(0.4, Math.round(p.scale * factor * 100) / 100)) });
  };
  // The placement that shows a part at `scale` with its centre where it was in `box`.
  const scaledAround = (box: BannerBox, base: Placement, scale: number): Placement => {
    const s = Math.min(2.5, Math.max(0.4, scale));
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    return {
      scale: s,
      dx: cx - box.ax - ((cx - box.ax - base.dx) / base.scale) * s,
      dy: cy - box.ay - ((cy - box.ay - base.dy) / base.scale) * s,
    };
  };
  const distance = () => {
    const [a, b] = [...pointers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  // Trackpad pinch on a computer (sent as ctrl + wheel): resizes the part under the pointer.
  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * BANNER_WIDTH;
      const y = ((event.clientY - rect.top) / rect.height) * hh;
      const box = (selected && boxes.find((b) => b.key === selected)) || hit(x, y);
      if (!box) return;
      setSelected(box.key);
      if (Date.now() - lastWheel.current > 500) remember();
      lastWheel.current = Date.now();
      const base = placementOf(box.key);
      setPlacement(box.key, scaledAround(box, base, base.scale * Math.exp(-event.deltaY * 0.01)));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  const editable = Boolean(setDesign) && height > 0;
  const moved = Object.keys(design.layout ?? {}).length > 0 || (design.headerExtra ?? 0) > 0;

  return (
    <div className="card relative overflow-hidden p-2">
      {editable ? (
        <div className="mb-2 space-y-2">
          {/* Toolbar: fold toggle and history on the left, the AI arrange on the right */}
          <div className="flex items-center gap-1 rounded-2xl border border-border bg-bg-soft p-1.5">
            <button
              type="button"
              onClick={() => setTools(!toolsOpen)}
              aria-expanded={toolsOpen}
              aria-label={toolsOpen ? "พับเครื่องมือ" : "กางเครื่องมือ"}
              title={toolsOpen ? "พับเครื่องมือ (เลื่อนน้อยลง)" : "กางเครื่องมือปรับตำแหน่ง/ขนาด"}
              className={`${TOOL_BTN} px-2`}
            >
              <ChevronDown className={`h-4 w-4 transition ${toolsOpen ? "" : "-rotate-90"}`} strokeWidth={2.25} aria-hidden />
              <SlidersHorizontal className="h-4 w-4 text-violet-soft" strokeWidth={2} aria-hidden />
            </button>
            <span className="mx-0.5 h-5 w-px bg-border" aria-hidden />
            <button
              type="button"
              onClick={undo}
              disabled={undoCount === 0}
              aria-label="ย้อนกลับ"
              title="ย้อนการแก้ไขครั้งล่าสุด"
              className={TOOL_BTN}
            >
              <Undo2 className="h-4 w-4" strokeWidth={2} aria-hidden />
              <span>ย้อน</span>
            </button>
            <button
              type="button"
              disabled={!moved}
              onClick={() => {
                remember();
                setDesign?.((d) => ({ ...d, layout: {}, headerExtra: 0 }));
                setSelected(null);
                plan.current = null;
                setVariant(null);
              }}
              aria-label="คืนค่าเริ่มต้น"
              title="คืนทุกชิ้นกลับตำแหน่งเริ่มต้น"
              className={TOOL_BTN}
            >
              <RotateCcw className="h-4 w-4" strokeWidth={2} aria-hidden />
              <span>รีเซ็ต</span>
            </button>
            {variant && variant.n > 1 ? (
              <button
                type="button"
                onClick={nextVariant}
                title={`ตอนนี้: ${variant.label} · กดเพื่อลองแบบถัดไป`}
                className={`${TOOL_BTN} ml-auto border border-violet/30 text-violet-soft`}
              >
                <Shuffle className="h-4 w-4" strokeWidth={2} aria-hidden />
                <span>
                  ลองแบบอื่น <span className="tabular-nums opacity-80">{variant.i + 1}/{variant.n}</span>
                </span>
              </button>
            ) : null}
            <span className={`relative ${variant && variant.n > 1 ? "" : "ml-auto"}`}>
              <button
                type="button"
                disabled={arranging}
                onClick={() => {
                  dismissAiTip();
                  void autoArrange();
                }}
                title="จัดตัวหนังสือ ป้ายคิล ตัวละคร และปุ่มให้เป็นระเบียบ ไม่ทับกัน"
                className="ai-cta relative inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#5b2fe0] via-[#7c4dff] to-[#b05cff] px-3.5 text-xs font-semibold text-white shadow-[0_8px_22px_-8px_rgba(124,77,255,0.95)] ring-1 ring-inset ring-white/30 transition hover:brightness-110 disabled:opacity-80"
              >
                <span aria-hidden className="ai-cta-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent motion-reduce:hidden" />
                <Sparkles className={`relative h-4 w-4 ${arranging ? "animate-spin" : ""}`} strokeWidth={2} aria-hidden />
                <span className="relative">{arranging ? "AI กำลังจัดเรียง…" : "AI จัดเรียงให้อัตโนมัติ"}</span>
              </button>
              <span className="pointer-events-none absolute -right-1.5 -top-2 rounded-full bg-[#f5c451] px-1.5 text-[9px] font-bold leading-4 text-[#2a1b05] shadow">
                แนะนำ
              </span>
              {aiTip ? (
                // First visit: point at the button.
                <span className="absolute right-0 top-full z-20 mt-2 w-60 rounded-xl bg-[#1d1240] p-3 text-left text-xs text-white shadow-xl ring-1 ring-violet/50">
                  <span aria-hidden className="absolute -top-1.5 right-8 h-3 w-3 rotate-45 bg-[#1d1240] ring-1 ring-violet/50 [clip-path:polygon(0_0,100%_0,0_100%)]" />
                  <span className="block font-semibold">✨ ลองกดดู!</span>
                  <span className="mt-1 block leading-relaxed text-white/80">
                    AI จัดตัวหนังสือ ป้ายคิล ปุ่ม และการ์ดให้สวยในคลิกเดียว ไม่ชอบกด &quot;ย้อน&quot; ได้
                  </span>
                  <button type="button" onClick={dismissAiTip} className="mt-2 text-[11px] font-semibold text-[#c9b6ff] underline">
                    เข้าใจแล้ว
                  </button>
                </span>
              ) : null}
            </span>
          </div>

          {toolsOpen ? (
            <>
          {/* Inspector for the chosen part. Always the same height, so the banner
              below does not jump when a part is tapped. */}
          <div
            className={`flex min-h-[96px] flex-col justify-center rounded-2xl border p-2.5 transition ${
              selected ? "border-violet/35 bg-card shadow-[0_10px_28px_-18px_rgb(var(--violet)/0.7)]" : "border-dashed border-border"
            }`}
          >
            {selected ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet/10 text-violet-soft">
                    <Layers className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{layoutLabel(selected, design)}</span>
                  {selected.startsWith("chr-") || selected.startsWith("pic-") ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (selected.startsWith("chr-")) removeShopHero(setDesign!, selected.slice(4));
                        else removeSticker(setDesign!, selected.slice(4));
                        setSelected(null);
                      }}
                      className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                      {selected.startsWith("chr-") ? "เอาตัวละครออก" : "ลบรูปนี้"}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="เลิกเลือก"
                    title="เลิกเลือก"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted transition hover:bg-bg-soft hover:text-ink"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {/* Move a little at a time (hold to keep moving); the target puts it back. */}
                  <div className="inline-flex items-center gap-0.5 rounded-xl border border-border bg-bg-soft p-1" role="group" aria-label="เลื่อนทีละนิด">
                    <HoldButton label="เลื่อนซ้าย" onStart={() => remember()} onStep={() => nudge(selected, -4, 0)}>
                      <ChevronLeft className="h-4 w-4" strokeWidth={2.25} aria-hidden />
                    </HoldButton>
                    <HoldButton label="เลื่อนขึ้น" onStart={() => remember()} onStep={() => nudge(selected, 0, -4)}>
                      <ChevronUp className="h-4 w-4" strokeWidth={2.25} aria-hidden />
                    </HoldButton>
                    <HoldButton label="เลื่อนลง" onStart={() => remember()} onStep={() => nudge(selected, 0, 4)}>
                      <ChevronDown className="h-4 w-4" strokeWidth={2.25} aria-hidden />
                    </HoldButton>
                    <HoldButton label="เลื่อนขวา" onStart={() => remember()} onStep={() => nudge(selected, 4, 0)}>
                      <ChevronRight className="h-4 w-4" strokeWidth={2.25} aria-hidden />
                    </HoldButton>
                    <span className="mx-0.5 h-5 w-px bg-border" aria-hidden />
                    <button
                      type="button"
                      onClick={() => {
                        remember();
                        setPlacement(selected, null);
                      }}
                      aria-label="ที่เดิม"
                      title="กลับที่เดิม"
                      className={`${PAD_BTN} text-violet-soft`}
                    >
                      <LocateFixed className="h-4 w-4" strokeWidth={2} aria-hidden />
                    </button>
                  </div>
                  <div className="inline-flex items-center rounded-xl border border-border bg-bg-soft p-1" role="group" aria-label="ขนาด">
                    <button type="button" onClick={() => resize(selected, 1 / 1.1)} aria-label="ย่อ" title="ย่อ" className={PAD_BTN}>
                      <Minus className="h-4 w-4" strokeWidth={2.25} aria-hidden />
                    </button>
                    <span className="w-12 text-center text-xs font-semibold tabular-nums text-ink">
                      {Math.round(placementOf(selected).scale * 100)}%
                    </span>
                    <button type="button" onClick={() => resize(selected, 1.1)} aria-label="ขยาย" title="ขยาย" className={PAD_BTN}>
                      <Plus className="h-4 w-4" strokeWidth={2.25} aria-hidden />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="flex items-center justify-center gap-2 px-2 text-center text-xs leading-relaxed text-ink-muted">
                <MousePointerClick className="h-4 w-4 shrink-0 text-violet-soft" strokeWidth={2} aria-hidden />
                <span>
                  แตะตัวหนังสือหรือรูปบนป้ายเพื่อแก้ไข
                  <span className="block text-[11px] opacity-80">มือถือ: แตะเลือกก่อนแล้วค่อยลาก · ถ่าง/หุบนิ้วเพื่อย่อ/ขยาย</span>
                </span>
              </p>
            )}
          </div>
            </>
          ) : null}
        </div>
      ) : null}
      <div className="relative">
        {aiDone ? (
          <span className="pointer-events-none absolute left-1/2 top-3 z-10 inline-flex w-max max-w-[92%] -translate-x-1/2 items-start gap-1.5 rounded-2xl bg-gradient-to-r from-[#5b2fe0] to-[#b05cff] px-3.5 py-1.5 text-xs font-semibold leading-snug text-white shadow-lg">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden />
            <span>{variant ? `แบบ ${variant.i + 1}/${variant.n}: ${variant.label}` : "AI จัดเรียงให้แล้ว"}
            {aiNote ? ` · ${aiNote}` : ""} · ไม่ชอบกด &quot;ย้อน&quot;</span>
          </span>
        ) : null}
        <canvas ref={canvasRef} className="block h-auto w-full rounded-lg" />
        {editable ? (
          // Covers the header only, so the rest of the preview still scrolls on a phone.
          <div
            ref={overlayRef}
            // Nothing chosen: a swipe over the banner scrolls the page (phones).
            className={`absolute left-0 right-0 top-0 overflow-hidden ${selected ? "touch-none" : "touch-pan-y"}`}
            style={{ height: `${(hh / height) * 100}%` }}
            onPointerDown={(event) => {
              const { x, y } = pointAt(event);
              pointers.current.set(event.pointerId, { x, y });
              if (pointers.current.size === 2) {
                event.currentTarget.setPointerCapture(event.pointerId);
                // Second finger: pinch the part being dragged (or the selected one, or the one between the fingers).
                const [a, b] = [...pointers.current.values()];
                const key = drag.current?.key ?? selected ?? hit((a.x + b.x) / 2, (a.y + b.y) / 2)?.key;
                const box = key ? boxes.find((bx) => bx.key === key) : undefined;
                drag.current = null;
                if (key && box) {
                  setSelected(key);
                  remember();
                  pinch.current = { key, dist: Math.max(1, distance()), base: placementOf(key), box, frame: 0 };
                }
                return;
              }
              if (pointers.current.size > 2) return;
              const box = hit(x, y);
              // Touch: a tap only picks the part; it moves when dragged after that,
              // so scrolling past the banner never shifts the text by accident.
              if (event.pointerType === "touch" && box?.key !== selected) {
                setSelected(box?.key ?? null);
                return;
              }
              setSelected(box?.key ?? null);
              if (!box) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { key: box.key, x, y, base: placementOf(box.key), box, frame: 0, before: snapshot(), moved: false };
            }}
            onPointerMove={(event) => {
              if (pointers.current.has(event.pointerId)) pointers.current.set(event.pointerId, pointAt(event));
              const pz = pinch.current;
              if (pz && pointers.current.size >= 2) {
                const next = scaledAround(pz.box, pz.base, pz.base.scale * (distance() / pz.dist));
                window.cancelAnimationFrame(pz.frame);
                pz.frame = window.requestAnimationFrame(() => setPlacement(pz.key, next));
                return;
              }
              const d = drag.current;
              if (!d) return;
              const { x, y } = pointAt(event);
              // The first real move of a drag can be undone.
              if (!d.moved) {
                if (Math.hypot(x - d.x, y - d.y) < 3) return;
                d.moved = true;
                remember(d.before);
              }
              // Keep at least part of it inside the header.
              let left = Math.min(BANNER_WIDTH - 60, Math.max(60 - d.box.w, d.box.x + x - d.x));
              let top = Math.min(hh - 40, Math.max(40 - d.box.h, d.box.y + y - d.y));
              // Snap to the nearest alignment within a few screen pixels, and show the lines.
              const reach = 7 * (BANNER_WIDTH / overlayRef.current!.getBoundingClientRect().width);
              const others = boxes.filter((b) => b.key !== d.key);
              const xs = [BANNER_WIDTH / 2, ...others.flatMap((b) => [b.x, b.x + b.w / 2, b.x + b.w])];
              const ys = [hh / 2, ...others.flatMap((b) => [b.y, b.y + b.h / 2, b.y + b.h])];
              left += snapShift([left, left + d.box.w / 2, left + d.box.w], xs, reach);
              top += snapShift([top, top + d.box.h / 2, top + d.box.h], ys, reach);
              const lines = {
                xs: linedUp([left, left + d.box.w / 2, left + d.box.w], xs),
                ys: linedUp([top, top + d.box.h / 2, top + d.box.h], ys),
              };
              const next = { ...d.base, dx: d.base.dx + left - d.box.x, dy: d.base.dy + top - d.box.y };
              window.cancelAnimationFrame(d.frame);
              d.frame = window.requestAnimationFrame(() => {
                setPlacement(d.key, next);
                setGuides(lines);
              });
            }}
            onPointerUp={(event) => {
              pointers.current.delete(event.pointerId);
              if (drag.current) window.cancelAnimationFrame(drag.current.frame);
              drag.current = null;
              setGuides({ xs: [], ys: [] });
              if (pointers.current.size < 2) pinch.current = null;
            }}
            onPointerCancel={(event) => {
              pointers.current.delete(event.pointerId);
              drag.current = null;
              setGuides({ xs: [], ys: [] });
              pinch.current = null;
            }}
          >
            {boxes.map((b) => (
              <span
                key={b.key}
                data-box={b.key}
                className={`pointer-events-none absolute rounded ${
                  selected === b.key
                    ? "border-2 border-violet-soft shadow-[0_0_0_1px_rgba(255,255,255,0.35),0_0_14px_rgb(var(--violet)/0.6)]"
                    : "border border-dashed border-white/30"
                }`}
                style={{
                  left: `${(b.x / BANNER_WIDTH) * 100}%`,
                  top: `${(b.y / hh) * 100}%`,
                  width: `${(b.w / BANNER_WIDTH) * 100}%`,
                  height: `${(b.h / hh) * 100}%`,
                }}
              >
                {selected === b.key
                  ? (["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"] as const).map((pos) => (
                      <span key={pos} className={`absolute ${pos} h-2 w-2 rounded-[3px] border border-violet-soft bg-white`} />
                    ))
                  : null}
              </span>
            ))}
            {guides.xs.map((gx) => (
              <span
                key={`gx-${gx}`}
                data-guide="x"
                className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[#ff4fd8] shadow-[0_0_6px_#ff4fd8]"
                style={{ left: `${(gx / BANNER_WIDTH) * 100}%` }}
              />
            ))}
            {guides.ys.map((gy) => (
              <span
                key={`gy-${gy}`}
                data-guide="y"
                className="pointer-events-none absolute inset-x-0 h-0.5 -translate-y-1/2 bg-[#ff4fd8] shadow-[0_0_6px_#ff4fd8]"
                style={{ top: `${(gy / hh) * 100}%` }}
              />
            ))}
          </div>
        ) : null}
      </div>
      {rendering ? (
        <span className="absolute right-4 top-4 rounded-full bg-bg/80 px-3 py-1 text-xs text-ink-muted">
          กำลังสร้างภาพ...
        </span>
      ) : null}
      {error ? <p className="p-2 text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}

// How far to move so the closest of `edges` (left/centre/right, or top/middle/bottom)
// lands exactly on a target line, if one is within `reach`; otherwise 0.
function snapShift(edges: number[], targets: number[], reach: number) {
  let best = 0;
  let bestGap = reach;
  for (const e of edges) {
    for (const t of targets) {
      const gap = Math.abs(t - e);
      if (gap < bestGap) {
        bestGap = gap;
        best = t - e;
      }
    }
  }
  return best;
}

// The target lines that `edges` now sit on (to draw as guides).
function linedUp(edges: number[], targets: number[]) {
  return [...new Set(targets.filter((t) => edges.some((e) => Math.abs(t - e) < 0.5)).map((t) => Math.round(t)))];
}

const MENU_HIDDEN_KEY = "oscar-menu-hidden";

// Live preview on the left, kept in view while scrolling, and every menu in a
// column on the right (tablets and up), so each choice shows on the banner at once.
// The menu column can be hidden to see the banner bigger (remembered in this browser).
// Phones: the banner on top, full width, with the menus below it (no hiding).
export function StepLayout({ preview, children }: { preview: ReactNode; children: ReactNode }) {
  const [menuHidden, setMenuHidden] = useState(false);
  // Phones: a floating button jumps between the banner and the menus below it.
  const previewRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [atPreview, setAtPreview] = useState(true);
  useEffect(() => {
    const el = previewRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setAtPreview(e.isIntersecting && e.intersectionRatio > 0.25), {
      threshold: [0, 0.25, 0.5],
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const jump = (el: HTMLElement | null) => {
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 140, behavior: "smooth" });
  };
  useEffect(() => {
    try {
      setMenuHidden(window.localStorage.getItem(MENU_HIDDEN_KEY) === "1");
    } catch {
      // storage blocked: the menu starts shown
    }
  }, []);
  const toggleMenu = (hide: boolean) => {
    setMenuHidden(hide);
    try {
      window.localStorage.setItem(MENU_HIDDEN_KEY, hide ? "1" : "0");
    } catch {
      // storage blocked: the choice lasts until the page is left
    }
  };

  return (
    <div
      className={`mt-4 grid gap-6 md:items-start ${
        menuHidden ? "" : "md:grid-cols-[minmax(0,1fr)_340px] md:gap-5 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-6"
      }`}
    >
      <div
        ref={previewRef}
        className={`min-w-0 ${
          menuHidden ? "md:mx-auto md:w-full md:max-w-[820px]" : "md:sticky md:top-[133px] md:max-h-[calc(100vh-148px)] md:overflow-y-auto"
        }`}
      >
        {menuHidden ? (
          <div className="mb-2 hidden justify-end md:flex">
            <button type="button" onClick={() => toggleMenu(false)} className="btn-primary inline-flex items-center gap-1.5 py-1.5 text-sm">
              <PanelRightOpen className="h-4 w-4" strokeWidth={2} aria-hidden />
              แสดงเมนู
            </button>
          </div>
        ) : null}
        {preview}
      </div>
      <div ref={menuRef} className={`min-w-0 space-y-4 ${menuHidden ? "md:hidden" : ""}`}>
        <div className="hidden justify-end md:flex">
          <button
            type="button"
            onClick={() => toggleMenu(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-ink-muted transition hover:border-violet-soft hover:text-violet-soft"
          >
            <PanelRightClose className="h-4 w-4" strokeWidth={2} aria-hidden />
            ซ่อนเมนู (ดูป้ายใหญ่ขึ้น)
          </button>
        </div>
        {children}
      </div>
      <button
        type="button"
        onClick={() => jump(atPreview ? menuRef.current : previewRef.current)}
        className="fixed bottom-24 right-4 z-40 inline-flex items-center gap-1.5 rounded-full bg-violet px-4 py-2.5 text-sm font-semibold text-on-accent shadow-[0_10px_24px_-8px_rgb(var(--violet)/0.8)] ring-1 ring-inset ring-white/20 md:hidden"
      >
        {atPreview ? (
          <>
            <ArrowDown className="h-4 w-4" strokeWidth={2.25} aria-hidden />
            ไปที่เมนู
          </>
        ) : (
          <>
            <ArrowUp className="h-4 w-4" strokeWidth={2.25} aria-hidden />
            ดูป้าย
          </>
        )}
      </button>
    </div>
  );
}
const Layout = StepLayout;

// Text glow strengths, from none (the default) to full.
const AURA_LEVELS = [
  { value: 0, label: "ไม่มีแสง" },
  { value: 0.4, label: "อ่อน" },
  { value: 0.7, label: "กลาง" },
  { value: 1, label: "เต็ม" },
];

// --- Step 2: background and accessories ---------------------------------------------

// "ป้ายสำเร็จรูป" or "แต่งเอง": two ways to make the banner.
function ModeSwitch({ ready, onReady, onFree }: { ready: boolean; onReady: () => void; onFree: () => void }) {
  const tab = (on: boolean, label: string, sub: string, onClick: () => void, icon: ReactNode) => (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onClick}
      className={`flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
        on ? "bg-violet text-on-accent shadow-[0_8px_20px_-10px_rgb(var(--violet)/0.9)]" : "text-ink-muted hover:bg-violet/10 hover:text-ink"
      }`}
    >
      {icon}
      <span className="min-w-0">
        <span className="block text-sm font-bold">{label}</span>
        <span className={`block text-[11px] leading-tight ${on ? "text-on-accent/80" : "text-ink-muted"}`}>{sub}</span>
      </span>
    </button>
  );
  return (
    <div role="tablist" aria-label="วิธีทำป้าย" className="card flex gap-1.5 p-1.5">
      {tab(ready, "ป้ายสำเร็จรูป", "เลือกแบบ กรอกข้อมูล เสร็จ", onReady, <Sparkles className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />)}
      {tab(!ready, "แต่งเอง", "จัดวางเองได้ทุกอย่าง + AI", onFree, <SlidersHorizontal className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />)}
    </div>
  );
}

// The ready-made banners, each drawn small with the customer's own skins and details.
function TemplateGallery({
  templates,
  design,
  skins,
  onPick,
}: {
  templates: ReadyTemplate[];
  design: BannerDesign;
  skins: BannerSkin[];
  onPick: (id: string) => void;
}) {
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const sample = skins.slice(0, 12);
  // Redraw when what the thumbnails show changes.
  const key = JSON.stringify([design.info, (design.decorations ?? []).map((d) => [d.id, d.count]), design.featured, sample.map((s) => s.id), templates.map((t) => t.id)]);
  const designRef = useRef(design);
  designRef.current = design;
  useEffect(() => {
    let stop = false;
    const timer = window.setTimeout(async () => {
      const font = getComputedStyle(document.body).fontFamily || "sans-serif";
      for (const t of templates) {
        if (stop) return;
        const cur = designRef.current;
        const info = { ...cur.info, skinCount: cur.info.skinCount.trim() || String(skins.length) };
        const full = document.createElement("canvas");
        await renderBanner(full, { design: { ...cur, info, template: t }, skins: sample, fontFamily: font, watermark: null, preview: false });
        const crop = Math.min(full.height, headerHeight({ template: t }));
        const out = document.createElement("canvas");
        out.width = 480;
        out.height = Math.round((480 / full.width) * crop);
        out.getContext("2d")?.drawImage(full, 0, 0, full.width, crop, 0, 0, out.width, out.height);
        const url = out.toDataURL("image/jpeg", 0.82);
        if (!stop) setThumbs((all) => ({ ...all, [t.id]: url }));
      }
    }, 400);
    return () => {
      stop = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const current = design.template?.id ?? null;
  return (
    <FoldCard
      id="templates"
      title="เลือกแบบป้าย"
      summary={design.template?.name}
      hint="แตะแบบที่ชอบ ข้อมูลไอดีใส่ในขั้นถัดไป ระบบวางให้ตามแบบ สกินเด่นและอุปกรณ์เสริมที่เลือกด้านล่างจะขึ้นในช่องของแบบ"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
        {templates.map((t) => {
          const on = current === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onPick(t.id)}
              aria-pressed={on}
              aria-label={`แบบ ${t.name}`}
              className={`overflow-hidden rounded-xl border-2 bg-bg-soft text-left transition ${on ? "border-gold shadow-[0_0_0_3px_rgb(var(--gold)/0.25)]" : "border-transparent hover:border-border"}`}
            >
              <span className="relative block bg-black/40" style={{ aspectRatio: `${t.width} / ${t.height}` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbs[t.id] ?? t.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                {on ? (
                  <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-gold text-on-gold">
                    <CheckIcon className="h-4 w-4" strokeWidth={3} aria-hidden />
                  </span>
                ) : null}
              </span>
              <span className="flex items-center justify-between gap-2 px-2.5 py-2">
                <span className="truncate text-sm font-bold text-ink">{t.name}</span>
                <span className="shrink-0 text-xs font-semibold text-gold-ink">{t.priceCents > 0 ? `+${coins(t.priceCents)} โทเคน` : "ฟรี"}</span>
              </span>
            </button>
          );
        })}
      </div>
    </FoldCard>
  );
}

export function BackgroundStep({
  design,
  setDesign,
  skins,
  watermark,
  shop = [],
  extras,
  templates = [],
  onTemplate,
}: {
  design: BannerDesign;
  setDesign: SetDesign;
  skins: BannerSkin[];
  watermark: BannerWatermark;
  shop?: ShopPick[];
  // The accessories picker (อุปกรณ์เสริม), shown after the shop backgrounds.
  extras?: ReactNode;
  // Ready-made banners: picking one locks the layout (only the details are filled in).
  templates?: ReadyTemplate[];
  onTemplate?: (id: string | null) => void;
}) {
  const ready = Boolean(design.template);
  // "ป้ายสำเร็จรูป" picked while there are no templates yet.
  const [soon, setSoon] = useState(false);
  // A ready-made banner with a window for the hero picture still takes a background and characters.
  const needsArt = Boolean(design.template?.code || design.template?.overlay || design.template?.slots.some((s) => s.kind === "character"));
  const chooserRef = useRef<HTMLInputElement>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const shopBackground = design.items?.background ?? null;
  // Clear the background, whether the visitor's own picture or one from the shop.
  const removeBackground = () => {
    setDesign((d) => ({ ...d, background: null, items: { ...(d.items ?? NO_ITEMS), background: null } }));
    void removeUserImage(BACKGROUND_KEY);
    setNotice(null);
  };

  return (
    <Layout preview={<BannerPreview design={design} skins={skins} watermark={watermark} preview setDesign={ready ? undefined : setDesign} />}>
      {onTemplate ? (
        <ModeSwitch
          ready={ready || soon}
          onReady={() => (templates.length ? onTemplate(templates[0].id) : setSoon(true))}
          onFree={() => {
            setSoon(false);
            onTemplate(null);
          }}
        />
      ) : null}
      {soon && !ready ? (
        <div className="card space-y-1 p-5 text-center">
          <p className="font-semibold text-ink">ยังไม่มีป้ายสำเร็จรูป</p>
          <p className="text-sm text-ink-muted">กำลังเตรียมแบบอยู่ เร็วๆ นี้ ระหว่างนี้ใช้ “แต่งเอง” ทำป้ายได้ตามปกติ มี AI จัดเรียงให้</p>
          <button type="button" onClick={() => setSoon(false)} className="btn-primary mt-2">
            ไปที่แต่งเอง
          </button>
        </div>
      ) : (
      <>
      {ready && onTemplate ? <TemplateGallery templates={templates} design={design} skins={skins} onPick={onTemplate} /> : null}
      {(!ready || needsArt) && shop.length > 0 ? (
        <ShopPicker
          hideFrames={ready}
          shop={shop}
          design={design}
          setDesign={setDesign}
          preferHeroes={skins.map((s) => s.heroName)}
          upload={{
            own: design.background ?? null,
            onPick: () => chooserRef.current?.click(),
            onRemove: removeBackground,
            notice,
          }}
        />
      ) : null}
      {/* Without a shop, the visitor's own background has its own card. */}
      {(!ready || needsArt) && shop.length === 0 ? (
      <div className="card space-y-3 p-4">
        <div>
          <h2 className="font-semibold text-ink">รูปพื้นหลังของคุณเอง</h2>
          <p className="mt-1 text-xs text-ink-muted">
            ใช้รูปของคุณเอง เช่น ภาพตัวละครหรือภาพแคปจากเกม ลากและซูมเพื่อเลือกส่วนที่ต้องการ รูปเก็บในเครื่องคุณเท่านั้น ไม่ถูกอัปโหลดขึ้นเว็บ
            ใช้เฉพาะรูปที่คุณมีสิทธิ์ใช้
          </p>
        </div>

        {shopBackground ? (
          <div className="rounded-xl border border-gold/40 bg-gold/5 px-3 py-3 text-sm">
            <p className="text-ink">
              ใช้พื้นหลังจากร้าน: <span className="font-semibold">{shopBackground.name}</span>
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">ดูได้ในภาพตัวอย่างป้าย</p>
          </div>
        ) : design.background ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={design.background} alt="พื้นหลังที่เลือก" className="w-full rounded-xl border border-border" />
        ) : (
          <div className="flex aspect-[1080/600] w-full items-center justify-center rounded-xl border border-dashed border-border text-sm text-ink-muted">
            ยังไม่มีรูปพื้นหลัง (ใช้พื้นหลังสีตามธีมด้านล่าง)
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => chooserRef.current?.click()} className="btn-primary">
            {shopBackground ? "ใช้รูปของฉันแทน" : design.background ? "เปลี่ยนรูป" : "อัปโหลดรูปพื้นหลัง"}
          </button>
          <button
            type="button"
            disabled={!design.background && !shopBackground}
            onClick={removeBackground}
            className="btn-secondary"
          >
            เอารูปออก
          </button>
        </div>
        {notice ? <p className="text-xs text-gold-ink">{notice}</p> : null}
        {design.background || shopBackground ? (
          <label className="block space-y-1 text-sm">
            <span className="flex justify-between text-ink-muted">
              <span>ความจางของพื้นหลัง (ยิ่งจาง ตัวหนังสือยิ่งชัด)</span>
              <span className="font-semibold text-ink">{Math.round((design.bgDim ?? DEFAULT_BG_DIM) * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={80}
              step={5}
              value={Math.round((design.bgDim ?? DEFAULT_BG_DIM) * 100)}
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                setDesign((d) => ({ ...d, bgDim: v }));
              }}
              className="w-full accent-violet"
              aria-label="ความจางของพื้นหลัง"
            />
          </label>
        ) : null}
      </div>
      ) : null}
      {/* The photo picker for the visitor's own background (opened from the shop tile or the card above). */}
      <input
        ref={chooserRef}
        type="file"
        accept="image/*"
        className="hidden"
        data-testid="background-chooser"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) setCropFile(file);
        }}
      />
      {extras}

      {ready ? null : <EffectsCard design={design} setDesign={setDesign} />}

      {ready ? null : (
      <FoldCard
        id="theme"
        title="ธีมสีและแสงตัวหนังสือ"
        summary={BANNER_THEMES[design.theme]?.label}
        hint="ใช้กับสีตัวหนังสือ ขอบ และพื้นหลังเมื่อไม่ได้ใส่รูป"
      >
        {/* Text glow starts off; each step adds more glow and shine. */}
        <div className="space-y-1.5">
          <p className="text-sm text-ink">แสงตัวหนังสือ (ตัวเลขเรืองแสงและเงาวาว)</p>
          <div className="grid grid-cols-4 gap-1 rounded-xl border border-border p-1 text-sm" role="radiogroup" aria-label="แสงตัวหนังสือ">
            {AURA_LEVELS.map((lv) => {
              const on = (design.auraLevel ?? 0) === lv.value;
              return (
                <button
                  key={lv.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setDesign((d) => ({ ...d, auraLevel: lv.value }))}
                  className={`rounded-lg px-1 py-1.5 transition ${on ? "bg-violet font-semibold text-on-accent" : "text-ink-muted hover:text-ink"}`}
                >
                  {lv.label}
                </button>
              );
            })}
          </div>
        </div>
        {[
          { label: "พื้นสีเข้ม", black: false },
          { label: "พื้นดำ", black: true },
        ].map((group) => (
          <div key={group.label} className="space-y-1.5">
            <p className="text-xs text-ink-muted">{group.label}</p>
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(BANNER_THEMES) as BannerThemeKey[]).filter((key) => isBlackTheme(key) === group.black).map((key) => {
                const t = BANNER_THEMES[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDesign((d) => ({ ...d, theme: key }))}
                    aria-pressed={design.theme === key}
                    className={`rounded-xl border-2 p-1 text-xs transition ${
                      design.theme === key ? "border-gold" : "border-transparent"
                    }`}
                  >
                    <span
                      className="block h-10 rounded-lg"
                      style={{ background: `linear-gradient(135deg, ${t.bgTop}, ${t.accent})` }}
                    />
                    <span className="mt-1 block text-ink-muted">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </FoldCard>
      )}

      </>
      )}
      {cropFile ? (
        <ImageCropper
          file={cropFile}
          aspect={BANNER_WIDTH / BANNER_HEADER_HEIGHT}
          outWidth={BANNER_WIDTH}
          title="ครอปพื้นหลัง"
          onCancel={() => setCropFile(null)}
          onDone={({ dataUrl }) => {
            // The visitor's own picture replaces a background from the shop.
            setDesign((d) => ({ ...d, background: dataUrl, items: { ...(d.items ?? NO_ITEMS), background: null } }));
            setCropFile(null);
            void saveUserImage(BACKGROUND_KEY, dataUrl).then((ok) =>
              setNotice(ok ? null : "บันทึกรูปไว้ในเครื่องไม่ได้ (โหมดส่วนตัว?) รูปจะอยู่แค่ระหว่างที่เปิดหน้านี้")
            );
          }}
        />
      ) : null}
    </Layout>
  );
}

// --- Foldable menu card --------------------------------------------------------------

// A menu card whose body folds away under its title (tap the title), so the
// menu column is shorter to scroll. Each card remembers its state in this browser.
export function FoldCard({
  id,
  title,
  summary,
  hint,
  children,
}: {
  id: string;
  title: ReactNode;
  summary?: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
}) {
  const key = `oscar-fold-${id}`;
  const [open, setOpen] = useState(true);
  useEffect(() => {
    try {
      if (window.localStorage.getItem(key) === "0") setOpen(false);
    } catch {
      // storage blocked: cards start open
    }
  }, [key]);
  const flip = () => {
    setOpen((v) => {
      try {
        window.localStorage.setItem(key, v ? "0" : "1");
      } catch {
        // storage blocked
      }
      return !v;
    });
  };
  return (
    <section className="card p-4">
      <button type="button" onClick={flip} aria-expanded={open} className="flex w-full items-start gap-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 font-semibold text-ink">
            {title}
            {summary ? <span className="text-sm font-normal text-violet-soft">· {summary}</span> : null}
          </span>
          {open && hint ? <span className="mt-1 block text-xs font-normal text-ink-muted">{hint}</span> : null}
        </span>
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-bg-soft text-ink-muted">
          <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} strokeWidth={2.25} aria-hidden />
        </span>
      </button>
      {/* Hidden rather than removed, so tabs and searches inside keep their state. */}
      <div className={open ? "mt-3 space-y-3" : "hidden"}>{children}</div>
    </section>
  );
}

// --- Effects over the header (bubbles, sparkles, ...) ------------------------------------

// The real effect drawn small over the banner's theme colours, for its button.
function EffectPreview({ effect, theme }: { effect: EffectKey; theme: BannerDesign["theme"] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) drawEffectPreview(ref.current, effect, theme);
  }, [effect, theme]);
  return <canvas ref={ref} width={216} height={120} className="block h-12 w-full rounded-lg" aria-hidden />;
}

function EffectsCard({ design, setDesign }: { design: BannerDesign; setDesign: SetDesign }) {
  const on = new Set(design.effects ?? []);
  const amount = design.effectAmount ?? 2;
  const toggle = (key: EffectKey) =>
    setDesign((d) => {
      const list = d.effects ?? [];
      return { ...d, effects: list.includes(key) ? list.filter((e) => e !== key) : [...list, key] };
    });
  return (
    <FoldCard
      id="effects"
      title="เอฟเฟกต์ตกแต่ง"
      summary={on.size ? `เปิด ${on.size} แบบ` : undefined}
      hint="เลือกได้หลายแบบพร้อมกัน ลอยอยู่บนรูปส่วนหัวป้าย ใต้ตัวหนังสือ ไม่คิดเงินเพิ่ม"
    >
      <div className="grid grid-cols-3 gap-2">
        {(Object.keys(EFFECTS) as EffectKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => toggle(key)}
            aria-pressed={on.has(key)}
            className={`rounded-xl border-2 p-1 text-xs transition ${on.has(key) ? "border-violet" : "border-transparent hover:border-border"}`}
          >
            <span className="relative block">
              <EffectPreview effect={key} theme={design.theme} />
              {on.has(key) ? (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-violet text-on-accent">
                  <CheckIcon className="h-3 w-3" strokeWidth={3} aria-hidden />
                </span>
              ) : null}
            </span>
            <span className="mt-1 block text-ink-muted">{EFFECTS[key]}</span>
          </button>
        ))}
      </div>
      {on.size ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-muted">ปริมาณ</span>
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-border p-1" role="radiogroup" aria-label="ปริมาณเอฟเฟกต์">
            {[
              [1, "น้อย"],
              [2, "กลาง"],
              [3, "มาก"],
            ].map(([v, label]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={amount === v}
                onClick={() => setDesign((d) => ({ ...d, effectAmount: v as number }))}
                className={`rounded-lg px-3 py-1 ${amount === v ? "bg-violet font-semibold text-on-accent" : "text-ink-muted hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setDesign((d) => ({ ...d, effectSeed: Math.floor(Math.random() * 100000) + 1 }))}
            className="btn-secondary ml-auto px-3 py-1.5 text-sm"
          >
            สุ่มตำแหน่งใหม่
          </button>
        </div>
      ) : null}
    </FoldCard>
  );
}

// --- Shop: backgrounds, hero pictures and frames ----------------------------------------

// Characters: several at once (up to MAX_SHOP_HEROES); background and frame: one each.
// upload: the visitor's own background, offered as the first tile among the shop
// backgrounds; under the grid sit the fade slider and "remove" for whichever is in use.
function ShopPicker({
  shop,
  design,
  setDesign,
  upload,
  preferHeroes = [],
  hideFrames = false,
}: {
  shop: ShopPick[];
  // Ready-made banners have their own frame.
  hideFrames?: boolean;
  design: BannerDesign;
  setDesign: SetDesign;
  upload?: { own: string | null; onPick: () => void; onRemove: () => void; notice: string | null };
  // Heroes of the picked skins: the first one with pictures in the shop is shown first.
  preferHeroes?: string[];
}) {
  // Two tabs: pictures by hero (characters and backgrounds), and frames.
  type Tab = "SET" | "FRAME";
  const tabs = (
    [
      { key: "SET" as Tab, label: "พื้นหลัง & ตัวละคร" },
      { key: "FRAME" as Tab, label: "กรอบรูป" },
    ] satisfies { key: Tab; label: string }[]
  ).filter((t) => (t.key === "SET" ? Boolean(upload) || shop.some((i) => i.kind !== "FRAME") : !hideFrames && shop.some((i) => i.kind === "FRAME")));
  const [kind, setKind] = useState<Tab>(tabs[0]?.key ?? "SET");
  const items = design.items ?? NO_ITEMS;
  const heroes = items.heroes ?? [];
  const [note, setNote] = useState("");

  // Heroes that have pictures in the shop, A–Z ("" = pictures not filed under a hero).
  const setItems = shop.filter((i) => i.kind !== "FRAME");
  const heroNames = [...new Set(setItems.map((i) => i.category.trim()))].sort((a, b) =>
    a === "" ? 1 : b === "" ? -1 : a.localeCompare(b, "th", { sensitivity: "base" })
  );
  const heroLabel = (name: string) => name || "ทั่วไป";
  // First shown: the hero of a picture already on the banner, else of the picked skins.
  const firstHero = () => {
    const onBanner = heroes[0]?.category ?? items.background?.category;
    if (onBanner !== undefined && heroNames.includes(onBanner.trim())) return onBanner.trim();
    const byLower = new Map(heroNames.map((n) => [n.toLowerCase(), n]));
    for (const h of preferHeroes) {
      const match = byLower.get(h.trim().toLowerCase());
      if (match !== undefined) return match;
    }
    return heroNames[0] ?? "";
  };
  const [heroPick, setHeroPick] = useState(firstHero);
  const hero = heroNames.includes(heroPick) ? heroPick : firstHero();
  const ofHero = setItems.filter((i) => i.category.trim() === hero);
  const characters = ofHero.filter((i) => i.kind === "HERO");
  const backgrounds = ofHero.filter((i) => i.kind === "BACKGROUND");
  const avatarOf = (name: string) => {
    const mine = setItems.filter((i) => i.category.trim() === name);
    return (mine.find((i) => i.kind === "HERO") ?? mine[0])?.imageUrl ?? null;
  };
  const countOfHero = (name: string) => setItems.filter((i) => i.category.trim() === name).length;
  const avatar = avatarOf(hero);

  // Frames: optional grouping.
  const [category, setCategory] = useState("");
  const frames = shop.filter((i) => i.kind === "FRAME");
  const frameGroups = [...new Set(frames.map((i) => i.category).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "th", { sensitivity: "base" })
  );
  const shownFrames = category ? frames.filter((i) => i.category === category) : frames;

  const isOn = (item: ShopPick) =>
    item.kind === "HERO" ? heroes.some((h) => h.id === item.id) : (item.kind === "BACKGROUND" ? items.background : items.frame)?.id === item.id;
  const hasBackground = Boolean(items.background || upload?.own);
  const pickedCount = (hasBackground ? 1 : 0) + heroes.length + (items.frame ? 1 : 0);
  const countOf = (tab: Tab) => (tab === "SET" ? (hasBackground ? 1 : 0) + heroes.length : items.frame ? 1 : 0);
  const toggle = (item: ShopPick) => {
    setNote("");
    const turningOn = !isOn(item);
    if (item.kind === "HERO") {
      if (turningOn && heroes.length >= MAX_SHOP_HEROES) {
        setNote(`ใส่ตัวละครได้สูงสุด ${MAX_SHOP_HEROES} ตัว แตะตัวที่เลือกไว้เพื่อเอาออกก่อน`);
        return;
      }
      if (!turningOn) {
        removeShopHero(setDesign, item.id);
        return;
      }
      setDesign((d) => {
        const current = d.items ?? NO_ITEMS;
        return { ...d, items: { ...current, heroes: [...(current.heroes ?? []), item] } };
      });
      return;
    }
    const slot = item.kind === "BACKGROUND" ? "background" : "frame";
    // Only one background at a time: a background from the shop replaces the visitor's own picture.
    if (slot === "background" && turningOn) void removeUserImage(BACKGROUND_KEY);
    setDesign((d) => {
      const current = d.items ?? NO_ITEMS;
      return {
        ...d,
        ...(slot === "background" && turningOn ? { background: null } : {}),
        items: { ...current, [slot]: turningOn ? item : null },
      };
    });
  };
  const removeCharacters = () => {
    setNote("");
    for (const h of heroes) removeShopHero(setDesign, h.id);
  };

  const tile = (item: ShopPick, shape: "character" | "background" | "frame") => {
    const on = isOn(item);
    const order = item.kind === "HERO" && heroes.length > 1 ? heroes.findIndex((h) => h.id === item.id) + 1 : 0;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => toggle(item)}
        aria-pressed={on}
        aria-label={`${shape === "character" ? "ภาพตัวละคร" : shape === "background" ? "พื้นหลัง" : "กรอบ"} ${item.name}`}
        className={`overflow-hidden rounded-xl border-2 bg-bg-soft text-left transition ${on ? "border-gold shadow-[0_0_0_3px_rgb(var(--gold)/0.25)]" : "border-transparent hover:border-border"}`}
      >
        <span className="relative block" onContextMenu={(event) => event.preventDefault()}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            draggable={false}
            style={{ WebkitTouchCallout: "none" }}
            className={`pointer-events-none w-full select-none ${
              shape === "character" ? "aspect-square object-contain p-1" : shape === "background" ? "aspect-[1080/600] object-cover" : "aspect-[1080/600] object-contain"
            }`}
          />
          {/* Watermark: the clean picture is only on the paid banner. */}
          <span aria-hidden className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden">
            <span className="-rotate-[18deg] whitespace-nowrap text-[11px] font-bold tracking-[0.2em] text-white/45 [text-shadow:0_1px_2px_rgba(0,0,0,.6)]">
              ตัวอย่าง · OSCAR
            </span>
          </span>
          {on ? (
            <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-xs font-bold text-on-gold">
              {order || <CheckIcon className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />}
            </span>
          ) : null}
        </span>
        <span className="flex justify-between gap-1 px-1.5 py-1 text-[11px]">
          <span className="truncate text-ink">{item.name}</span>
          <span className="shrink-0 text-gold-ink">{item.priceCents > 0 ? `${coins(item.priceCents)} โทเคน` : "ฟรี"}</span>
        </span>
      </button>
    );
  };
  const sectionHead = (title: string, count: string, onRemove: (() => void) | null) => (
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-sm font-semibold text-ink">
        {title} <span className="font-normal text-ink-muted">{count}</span>
      </h3>
      {onRemove ? (
        <button type="button" onClick={onRemove} aria-label={`เอา${title}ออก`} className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-rose-400">
          <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
          เอาออก
        </button>
      ) : null}
    </div>
  );

  return (
    <FoldCard
      id="shop"
      title="ร้านพื้นหลัง ตัวละคร และกรอบรูป"
      summary={pickedCount ? `เลือกแล้ว ${pickedCount}` : undefined}
      hint="เลือกฮีโร่ แล้วแตะภาพตัวละครหรือพื้นหลังของฮีโร่นั้นเพื่อใส่ แตะอีกครั้งเพื่อเอาออก ราคาจะรวมตอนดาวน์โหลด"
    >
      {tabs.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {tabs.map((k) => (
            <button key={k.key} type="button" onClick={() => setKind(k.key)} className={kind === k.key ? "btn-primary" : "btn-secondary"}>
              <span className="inline-flex items-center gap-1">
                {k.label}
                {countOf(k.key) ? <CheckIcon className="h-4 w-4" strokeWidth={2.5} aria-label="เลือกแล้ว" /> : null}
                {countOf(k.key) > 1 ? countOf(k.key) : null}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {kind === "SET" ? (
        <div className="space-y-4">
          {heroNames.length > 0 ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-ink-muted">ตัวละคร</span>
              <span className="relative flex items-center">
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatar} alt="" className="pointer-events-none absolute left-2.5 h-8 w-8 rounded-full bg-bg object-cover object-top ring-1 ring-border" />
                ) : null}
                <select
                  value={hero}
                  onChange={(e) => {
                    setHeroPick(e.target.value);
                    setNote("");
                  }}
                  aria-label="เลือกฮีโร่"
                  className={`input appearance-none py-2.5 pr-10 text-base font-semibold ${avatar ? "pl-14" : ""}`}
                >
                  {heroNames.map((n) => (
                    <option key={n} value={n}>
                      {heroLabel(n)} ({countOfHero(n)})
                    </option>
                  ))}
                </select>
                <ChevronsUpDown className="pointer-events-none absolute right-3 h-4 w-4 text-ink-muted" aria-hidden />
              </span>
            </label>
          ) : null}

          {heroNames.length > 0 ? (
            <section className="space-y-2">
              {sectionHead("ภาพตัวละคร", `(${heroes.length}/${MAX_SHOP_HEROES})`, heroes.length ? removeCharacters : null)}
              {characters.length ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-3">{characters.map((i) => tile(i, "character"))}</div>
              ) : (
                <p className="rounded-xl border border-dashed border-border px-3 py-3 text-xs text-ink-muted">{heroLabel(hero)} ยังไม่มีภาพตัวละคร</p>
              )}
            </section>
          ) : null}

          <section className="space-y-2">
            {sectionHead("พื้นหลัง", "", hasBackground && upload ? upload.onRemove : null)}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2">
              {backgrounds.map((i) => tile(i, "background"))}
              {upload ? (
                <button
                  type="button"
                  onClick={upload.onPick}
                  aria-pressed={Boolean(upload.own)}
                  className={`overflow-hidden rounded-xl border-2 text-left transition ${upload.own ? "border-gold" : "border-dashed border-violet/50 hover:border-violet"}`}
                >
                  <span className="relative flex aspect-[1080/600] w-full items-center justify-center bg-violet/5">
                    {upload.own ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={upload.own} alt="รูปพื้นหลังของฉัน" className="absolute inset-0 h-full w-full object-cover" />
                    ) : (
                      <span className="flex flex-col items-center gap-1 text-violet-soft">
                        <Upload className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                        <span className="text-xs font-semibold">อัปโหลด</span>
                      </span>
                    )}
                  </span>
                  <span className="flex justify-between gap-1 px-1.5 py-1 text-[11px]">
                    <span className="truncate text-ink">{upload.own ? "รูปของฉัน · แตะเพื่อเปลี่ยน" : "รูปของคุณเอง"}</span>
                    <span className="shrink-0 text-gold-ink">ฟรี</span>
                  </span>
                </button>
              ) : null}
            </div>
            {heroNames.length > 0 && backgrounds.length === 0 ? (
              <p className="text-xs text-ink-muted">{heroLabel(hero)} ยังไม่มีพื้นหลังในร้าน อัปโหลดรูปของคุณเองได้</p>
            ) : null}
          </section>
        </div>
      ) : (
        <>
          {frameGroups.length > 1 ? (
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              <span className="shrink-0">หมวด</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input py-1.5">
                <option value="">ทั้งหมด ({frames.length})</option>
                {frameGroups.map((c) => (
                  <option key={c} value={c}>
                    {c} ({frames.filter((i) => i.category === c).length})
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 md:grid-cols-2">{shownFrames.map((i) => tile(i, "frame"))}</div>
        </>
      )}
      {kind === "SET" && upload && hasBackground ? (
        <div className="space-y-2 border-t border-border pt-3">
          <label className="block space-y-1 text-sm">
            <span className="flex justify-between text-ink-muted">
              <span>ความจางของพื้นหลัง (ยิ่งจาง ตัวหนังสือยิ่งชัด)</span>
              <span className="font-semibold text-ink">{Math.round((design.bgDim ?? DEFAULT_BG_DIM) * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={80}
              step={5}
              value={Math.round((design.bgDim ?? DEFAULT_BG_DIM) * 100)}
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                setDesign((d) => ({ ...d, bgDim: v }));
              }}
              className="w-full accent-violet"
              aria-label="ความจางของพื้นหลัง"
            />
          </label>
        </div>
      ) : null}
      {kind === "SET" && upload?.notice ? <p className="text-xs text-gold-ink">{upload.notice}</p> : null}
      {kind === "SET" && upload ? (
        <p className="text-xs text-ink-muted">รูปของคุณเก็บในเครื่องนี้เท่านั้น ไม่ถูกอัปโหลดขึ้นเว็บ ใช้เฉพาะรูปที่คุณมีสิทธิ์ใช้</p>
      ) : null}
      {note ? <p className="text-xs text-rose-300">{note}</p> : null}
    </FoldCard>
  );
}

// --- Pasted pictures (player profile, kill banners, ...) -------------------------------

export const STICKER_PREFIX = "sticker:"; // keys in the browser-only image store
const MAX_STICKERS = 6;

function removeShopHero(setDesign: SetDesign, id: string) {
  setDesign((d) => {
    const layout = { ...(d.layout ?? {}) };
    delete layout[`chr-${id}`];
    const items = d.items ?? NO_ITEMS;
    return { ...d, layout, items: { ...items, heroes: (items.heroes ?? []).filter((h) => h.id !== id) } };
  });
}

function removeSticker(setDesign: SetDesign, id: string) {
  setDesign((d) => {
    const layout = { ...(d.layout ?? {}) };
    delete layout[`pic-${id}`];
    return { ...d, layout, stickers: (d.stickers ?? []).filter((st) => st.id !== id) };
  });
  void removeUserImage(STICKER_PREFIX + id);
}

function StickerSection({ design, setDesign }: { design: BannerDesign; setDesign: SetDesign }) {
  const chooserRef = useRef<HTMLInputElement>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const stickers = design.stickers ?? [];
  const full = stickers.length >= MAX_STICKERS;
  const take = (file: File | null | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    if (full) {
      setNote(`แปะได้สูงสุด ${MAX_STICKERS} รูป`);
      return;
    }
    setNote("");
    setCropFile(file);
  };
  const paste = async () => {
    try {
      if (!navigator.clipboard?.read) {
        setNote("เบราว์เซอร์นี้วางด้วยปุ่มไม่ได้ ให้กดเลือกรูปแทน");
        return;
      }
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) {
          const blob = await item.getType(type);
          take(new File([blob], "paste.png", { type }));
          return;
        }
      }
      setNote("ในคลิปบอร์ดไม่มีรูป ให้แคปหรือคัดลอกรูปก่อน");
    } catch {
      setNote("วางรูปไม่สำเร็จ ลองอีกครั้ง หรือกดเลือกรูปแทน");
    }
  };

  return (
    <Section title="แปะรูปจากเกม" defaultOpen hint={stickers.length ? `${stickers.length} รูป` : "เช่น หน้าข้อมูลผู้เล่น"}>
      <div
        tabIndex={0}
        onPaste={(event) => {
          const file = Array.from(event.clipboardData.files).find((f) => f.type.startsWith("image/"));
          if (file) {
            event.preventDefault();
            take(file);
          }
        }}
        className="space-y-3 rounded-xl outline-none"
      >
        <p className="text-xs text-ink-muted">
          แคปหน้าข้อมูลผู้เล่น แรงค์ หรือป้ายสังหารในเกม แล้ววางหรือเลือกรูป ครอปเฉพาะส่วนที่ต้องการ แล้วลากหรือใช้สองนิ้วปรับขนาดบนป้าย
          รูปเก็บในเครื่องคุณเท่านั้น
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={paste} disabled={full} className="btn-primary">
            วางรูป
          </button>
          <button type="button" onClick={() => chooserRef.current?.click()} disabled={full} className="btn-secondary">
            เลือกรูป
          </button>
        </div>
        <input
          ref={chooserRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            take(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        {note ? <p className="text-xs text-gold-ink">{note}</p> : null}
        {stickers.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {stickers.map((st, i) => (
              <div key={st.id} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={st.src} alt={`รูปที่แปะ ${i + 1}`} className="h-16 w-auto max-w-28 rounded-lg border border-border object-contain" />
                <button
                  type="button"
                  aria-label={`ลบรูปที่แปะ ${i + 1}`}
                  onClick={() => removeSticker(setDesign, st.id)}
                  className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-bg text-xs text-rose-300 shadow"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      {cropFile ? (
        <ImageCropper
          file={cropFile}
          mode="free"
          aspect={4 / 3}
          title="ครอปเฉพาะส่วนที่จะแปะ"
          onCancel={() => setCropFile(null)}
          onDone={({ dataUrl }) => {
            const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
            setDesign((d) => ({ ...d, stickers: [...(d.stickers ?? []), { id, src: dataUrl }] }));
            setCropFile(null);
            void saveUserImage(STICKER_PREFIX + id, dataUrl).then((ok) =>
              setNote(ok ? "" : "บันทึกรูปไว้ในเครื่องไม่ได้ (โหมดส่วนตัว?) รูปจะอยู่แค่ระหว่างที่เปิดหน้านี้")
            );
          }}
        />
      ) : null}
    </Section>
  );
}

// --- Step 3: ID details ----------------------------------------------------------------

function Section({
  title,
  hint,
  defaultOpen,
  children,
}: {
  title: string;
  hint?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={defaultOpen} className="card group p-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
        <span className="font-semibold text-ink">{title}</span>
        <span className="flex min-w-0 items-center gap-2 text-xs text-ink-muted">
          <span className="truncate">{hint}</span>
          <span aria-hidden className="transition group-open:rotate-180">
            ▾
          </span>
        </span>
      </summary>
      <div className="mt-4 space-y-3">{children}</div>
    </details>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  suffix,
  numeric,
  maxLength = 60,
  list,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  suffix?: string;
  numeric?: boolean;
  maxLength?: number;
  list?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-ink-muted">{label}</span>
      <span className="relative block">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          inputMode={numeric ? "numeric" : undefined}
          maxLength={maxLength}
          list={list}
          className={`input ${suffix ? "pr-14" : ""}`}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-muted">
            {suffix}
          </span>
        ) : null}
      </span>
    </label>
  );
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  );
}

export function DetailsStep({
  design,
  setDesign,
  skins,
  watermark,
}: {
  design: BannerDesign;
  setDesign: SetDesign;
  skins: BannerSkin[];
  watermark: BannerWatermark;
}) {
  const { info } = design;
  const set = (patch: Partial<BannerInfo>) => setDesign((d) => ({ ...d, info: { ...d.info, ...patch } }));

  return (
    <Layout preview={<BannerPreview design={design} skins={skins} watermark={watermark} preview setDesign={design.template ? undefined : setDesign} />}>
      <p className="text-xs text-ink-muted">ข้ามช่องที่ไม่อยากแสดงได้ทุกช่อง ช่องที่ว่างจะไม่แสดงบนป้าย</p>

      <StickerSection design={design} setDesign={setDesign} />

      <Section
        title="ข้อมูลไอดี"
        defaultOpen
        hint={`ฮีโร่ ${info.heroCount || "-"} · สกิน ${info.skinCount || skins.length}`}
      >
        <Field label="รหัสสินค้า" value={info.code} onChange={(v) => set({ code: v })} placeholder="เช่น SSK 01" maxLength={30} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="ฮีโร่" value={info.heroCount} onChange={(v) => set({ heroCount: v })} numeric suffix="ตัว" maxLength={6} />
          <Field
            label="สกิน"
            value={info.skinCount}
            onChange={(v) => set({ skinCount: v })}
            numeric
            suffix="สกิน"
            placeholder={String(skins.length)}
            maxLength={6}
          />
          <Field label="อัตราชนะ" value={info.winRate} onChange={(v) => set({ winRate: v })} numeric suffix="%" placeholder="50.8" maxLength={6} />
          <Field label="จำนวนเล่น" value={info.matches} onChange={(v) => set({ matches: v })} numeric suffix="ตา" placeholder="5000" maxLength={8} />
        </div>
        <p className="text-xs text-ink-muted">ช่องสกินเว้นว่างไว้ = ใช้จำนวนสกินที่เลือก ({skins.length})</p>
      </Section>

      <Section title="ราคา" hint={info.price ? `${info.price} บาท` : "ยังไม่ใส่"}>
        <Field label="ราคา" value={info.price} onChange={(v) => set({ price: v })} numeric suffix="บาท" placeholder="5000" maxLength={12} />
        <Check checked={info.priceOnly} onChange={(v) => set({ priceOnly: v })}>
          แสดงเฉพาะตัวเลข (ไม่มีคำว่า ราคา / บาท)
        </Check>
      </Section>

      <Section title="รายละเอียด" hint={info.installment || info.detail || "ยังไม่ใส่"}>
        <Field
          label="รายละเอียดการผ่อน"
          value={info.installment}
          onChange={(v) => set({ installment: v })}
          placeholder="เช่น ดาวน์ 1,000 บาท"
          maxLength={50}
        />
        <Field
          label="รายละเอียดเพิ่มเติม"
          value={info.detail}
          onChange={(v) => set({ detail: v })}
          placeholder="เช่น ผูก Facebook เปลี่ยนเมลได้"
          maxLength={80}
        />
      </Section>

      <Section title="แรงค์และไอเทม" hint={info.rank || "ยังไม่ใส่"}>
        <datalist id="rank-options">
          {RANK_TIERS.map((rank) => (
            <option key={rank} value={rank} />
          ))}
        </datalist>
        <div className="grid grid-cols-2 gap-3">
          <Field label="แรงค์" value={info.rank} onChange={(v) => set({ rank: v })} placeholder="เซียน" list="rank-options" maxLength={30} />
          <Field label="VIP" value={info.vip} onChange={(v) => set({ vip: v })} placeholder="10" maxLength={10} />
          <Field label="บัตรเปลี่ยนชื่อ" value={info.nameCards} onChange={(v) => set({ nameCards: v })} numeric suffix="ใบ" maxLength={4} />
          <Field label="คูปอง" value={info.coupons} onChange={(v) => set({ coupons: v })} numeric suffix="ใบ" maxLength={4} />
        </div>
        <Field label="ไอเทมอื่น ๆ" value={info.extraItem} onChange={(v) => set({ extraItem: v })} placeholder="เช่น Championship" maxLength={40} />
      </Section>

      <Section title="ช่องทางติดต่อ" hint={info.contact || "ยังไม่ใส่"}>
        <Field label="ติดต่อ" value={info.contact} onChange={(v) => set({ contact: v })} placeholder="FB: ชื่อเพจ / Line: @id" maxLength={80} />
        <Field label="หมายเหตุท้ายป้าย" value={info.note} onChange={(v) => set({ note: v })} maxLength={100} />
      </Section>

      <Section title="การจัดวางสกิน" hint={design.skinsPerRow ? `${design.skinsPerRow} ต่อแถว` : "อัตโนมัติ"}>
        <label className="block">
          <span className="mb-1 block text-sm text-ink-muted">สกินต่อแถว</span>
          <select
            value={design.skinsPerRow}
            onChange={(e) => setDesign((d) => ({ ...d, skinsPerRow: Number(e.target.value) }))}
            className="input"
          >
            <option value={0}>อัตโนมัติ</option>
            {[3, 4, 5, 6, 7, 8, 9, 10, 12].map((n) => (
              <option key={n} value={n}>
                {n} สกิน
              </option>
            ))}
          </select>
        </label>
        <Check checked={design.showNames} onChange={(v) => setDesign((d) => ({ ...d, showNames: v }))}>
          เขียนชื่อสกินทับบนภาพ (ปิดไว้ถ้ารูปมีชื่อติดอยู่แล้ว)
        </Check>
      </Section>
    </Layout>
  );
}

// --- Step 4: payment ------------------------------------------------------------------

export function PayStep({
  design,
  skins,
  watermark,
  wallet,
}: {
  design: BannerDesign;
  skins: BannerSkin[];
  watermark: BannerWatermark;
  wallet: SorterWallet;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [noWatermark, setNoWatermark] = useState(false);
  const [balance, setBalance] = useState(wallet.balanceCents);
  const [paidKeys, setPaidKeys] = useState<string[]>([]);

  // A banner that was already paid for can be downloaded/shared again for
  // free, as long as nothing on it changed.
  const bannerKey = useMemo(
    () =>
      JSON.stringify({
        ids: skins.map((s) => s.id),
        design: {
          ...design,
          background: design.background ? design.background.length : null,
          stickers: (design.stickers ?? []).map((st) => `${st.id}:${st.src.length}`),
        },
        noWatermark,
      }),
    [skins, design, noWatermark]
  );
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PAID_KEY_STORAGE);
      if (raw) setPaidKeys(JSON.parse(raw));
    } catch {
      // storage unavailable — worst case a re-download is charged again
    }
  }, []);

  const isAdmin = wallet.state === "admin";
  const onPlan = Boolean(wallet.planUntil);
  const alreadyPaid = paidKeys.includes(bannerKey);
  const picked = itemsOf(design);
  // Shop items and the ready-made banner's price are paid even on the monthly plan.
  const itemsCents = picked.reduce((sum, item) => sum + item.priceCents, 0) + (design.template?.priceCents ?? 0);
  const isPaid = isAdmin || (onPlan && itemsCents === 0) || alreadyPaid;
  // Decorations are charged like skins, one item each.
  const decorations = design.decorations ?? [];
  const pieceCount = skins.length + decorations.length;
  const costCents = (onPlan ? 0 : pieceCount * wallet.skinPriceCents + (noWatermark ? wallet.noWatermarkCents : 0)) + itemsCents;
  const canAfford = balance >= costCents;
  const shownWatermark = noWatermark ? null : watermark;

  const fontFamily = () => getComputedStyle(document.body).fontFamily || "sans-serif";

  // Charges the wallet once per distinct banner, then renders a clean copy.
  const paidBlob = useCallback(async (): Promise<Blob | null> => {
    setError(null);
    setNotice(null);
    let downloadId: string | null = null;
    // Plan members still go through the server: it re-checks the plan is
    // active and logs the (free) download.
    if (!isAdmin && !alreadyPaid) {
      const result = await chargeDownloadAction(
        skins.map((s) => s.id),
        noWatermark,
        onPlan,
        picked.map((item) => item.id),
        decorations.map((d) => d.id),
        design.template?.id ?? null
      );
      if (!result.ok) {
        if (result.balanceCents !== undefined) setBalance(result.balanceCents);
        if (result.reason === "login") window.location.href = "/login?callbackUrl=%2Fsort";
        setError(result.message);
        return null;
      }
      setBalance(result.balanceCents);
      const next = [bannerKey, ...paidKeys].slice(0, 30);
      setPaidKeys(next);
      try {
        window.localStorage.setItem(PAID_KEY_STORAGE, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (result.costCents > 0) setNotice(`ชำระ ${coins(result.costCents)} โทเคนแล้ว`);
      downloadId = result.downloadId ?? null;
    }
    const out = document.createElement("canvas");
    await renderBanner(out, { design, skins, fontFamily: fontFamily(), watermark: shownWatermark, preview: false });
    if (downloadId) {
      // A copy for "ประวัติการซื้อ", so it can be downloaded again on any device.
      const id = downloadId;
      out.toBlob(
        (blob) => {
          if (!blob) return;
          const form = new FormData();
          form.append("image", new File([blob], "banner.jpg", { type: "image/jpeg" }));
          void saveBannerImageAction(id, form).catch(() => undefined);
        },
        "image/jpeg",
        0.92
      );
    }
    return new Promise((resolve) => {
      try {
        out.toBlob((blob) => resolve(blob), "image/png");
      } catch {
        // A cross-origin image without CORS headers taints the canvas.
        resolve(null);
      }
    });
  }, [isAdmin, alreadyPaid, skins, noWatermark, onPlan, bannerKey, paidKeys, design, shownWatermark, picked]);

  const fileName = () => `oscar-skins-${skins.length}-${Date.now()}.png`;

  const saveBlob = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName();
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const download = async () => {
    setBusy(true);
    try {
      const blob = await paidBlob();
      if (blob) saveBlob(blob);
      else setError((e) => e ?? "ดาวน์โหลดไม่สำเร็จ (รูปสกินบางรูปไม่อนุญาตให้ส่งออก)");
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    setBusy(true);
    try {
      const blob = await paidBlob();
      if (!blob) return;
      const file = new File([blob], fileName(), { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: design.info.code || "ป้ายสกิน Rov" });
        } catch (e) {
          // Safari drops the "user tapped" permission while we waited for
          // the payment — the banner is paid now, so a second tap works.
          if (e instanceof DOMException && e.name === "NotAllowedError") {
            setNotice("ชำระแล้ว — กด “แชร์” อีกครั้งเพื่อเปิดเมนูแชร์");
          }
        }
      } else {
        saveBlob(blob);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout preview={<BannerPreview design={design} skins={skins} watermark={shownWatermark} preview={!isPaid} />}>
      {wallet.state === "guest" ? (
        <GuestPanel wallet={wallet} costCents={costCents} />
      ) : (
        <div className="card space-y-4 p-4">
          <h2 className="font-semibold text-ink">สรุปคำสั่งซื้อ</h2>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-muted">
                สกิน {skins.length} × {coins(wallet.skinPriceCents)}
              </span>
              <span className="text-ink">{coins(skins.length * wallet.skinPriceCents)}</span>
            </div>
            {decorations.length ? (
              <div className="flex justify-between">
                <span className="text-ink-muted">
                  อุปกรณ์เสริม {decorations.length} × {coins(wallet.skinPriceCents)}
                </span>
                <span className="text-ink">{coins(decorations.length * wallet.skinPriceCents)}</span>
              </div>
            ) : null}
            {noWatermark ? (
              <div className="flex justify-between">
                <span className="text-ink-muted">ไม่มีลายน้ำ OSCAR</span>
                <span className="text-ink">
                  {(wallet.noWatermarkFullCents ?? 0) > wallet.noWatermarkCents ? (
                    <s className="mr-1.5 text-xs text-ink-muted">{coins(wallet.noWatermarkFullCents!)}</s>
                  ) : null}
                  {coins(wallet.noWatermarkCents)}
                </span>
              </div>
            ) : null}
            {picked.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-ink-muted">{item.name}</span>
                <span className="text-ink">{coins(item.priceCents)}</span>
              </div>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={noWatermark} onChange={(e) => setNoWatermark(e.target.checked)} />
            ไม่มีลายน้ำ OSCAR{" "}
            {onPlan ? (
              "(รวมในรายเดือน)"
            ) : (
              <span>
                (+{coins(wallet.noWatermarkCents)} โทเคน
                {(wallet.noWatermarkFullCents ?? 0) > wallet.noWatermarkCents ? (
                  <>
                    {" "}
                    <s className="text-ink-muted">{coins(wallet.noWatermarkFullCents!)}</s>{" "}
                    <span className="rounded bg-rose-500/15 px-1 text-[11px] font-semibold text-rose-300">ลด</span>
                  </>
                ) : null}
                )
              </span>
            )}
          </label>

          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <span className="text-ink-muted">รวมทั้งหมด</span>
            <span className="text-2xl font-bold text-gold-ink">
              {isAdmin ? "0 โทเคน (แอดมิน)" : onPlan && itemsCents === 0 ? "รวมในรายเดือน" : isPaid ? "จ่ายแล้ว" : `${coins(costCents)} โทเคน`}
            </span>
          </div>

          {onPlan ? (
            <p className="text-xs text-emerald-300">
              รายเดือนใช้ได้ถึง {new Date(wallet.planUntil!).toLocaleDateString("th-TH", { dateStyle: "medium" })} · ดาวน์โหลดไม่จำกัด
            </p>
          ) : null}
          {!isAdmin && (!onPlan || itemsCents > 0) ? (
            <p className="text-xs text-ink-muted">
              โทเคนคงเหลือ <span className="font-semibold text-ink">{coins(balance)}</span> ·{" "}
              <a href="/account" className="text-gold-ink hover:underline">
                เติมโทเคน
              </a>
            </p>
          ) : null}

          {isPaid || canAfford ? (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={download} disabled={busy || pieceCount === 0} className="btn-primary">
                {busy ? "กำลังเตรียม..." : isPaid ? "ดาวน์โหลด" : `ชำระและดาวน์โหลด · ${coins(costCents)}`}
              </button>
              <button type="button" onClick={share} disabled={busy || pieceCount === 0} className="btn-secondary">
                แชร์
              </button>
            </div>
          ) : (
            <a href="/account" className="btn-primary block">
              โทเคนไม่พอ — เติมโทเคน
            </a>
          )}

          {!isPaid && !isAdmin ? (
            <p className="text-center text-xs text-ink-muted">
              จ่ายครั้งเดียวต่อป้าย ดาวน์โหลดซ้ำได้ภายใน {BANNER_KEEP_DAYS} วันที่{" "}
              <a href="/account/history" className="text-gold-ink hover:underline">
                ประวัติการซื้อ
              </a>
              {wallet.planPrice > 0 ? (
                <>
                  {" "}
                  · ทำบ่อย?{" "}
                  <a href="/account" className="text-gold-ink hover:underline">
                    รายเดือน {(wallet.planFullPrice ?? 0) > wallet.planPrice ? <s className="text-ink-muted">{wallet.planFullPrice}</s> : null}{" "}
                    {wallet.planPrice} โทเคน ไม่จำกัด
                  </a>
                </>
              ) : null}
            </p>
          ) : null}
          {pieceCount === 0 ? <p className="text-xs text-rose-300">ยังไม่ได้เลือกสกิน — กลับไปขั้นที่ 1</p> : null}
        </div>
      )}
      {notice ? <p className="text-sm text-emerald-300">{notice}</p> : null}
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      {!isPaid ? (
        <p className="text-center text-xs text-ink-muted">ภาพตัวอย่าง — ลายน้ำ “ตัวอย่าง” จะหายเมื่อดาวน์โหลด</p>
      ) : null}
    </Layout>
  );
}

function GuestPanel({ wallet, costCents }: { wallet: SorterWallet; costCents: number }) {
  return (
    <div className="card space-y-3 border-gold/50 p-4 text-center">
      <p className="font-semibold text-ink">
        ป้ายนี้ {coins(costCents)} โทเคน{" "}
        <span className="text-sm font-normal text-ink-muted">({coins(wallet.skinPriceCents)} โทเคน/สกิน)</span>
      </p>
      <p className="text-sm text-ink-muted">
        สมัครด้วยอีเมลเพื่อดาวน์โหลด
        {wallet.signupBonusCents > 0 ? ` · สมัครรับ ${coins(wallet.signupBonusCents)} โทเคน` : ""} · ป้ายที่ทำไว้ไม่หาย
      </p>
      <a href="/register?callbackUrl=%2Fsort" className="btn-primary block">
        สมัครสมาชิก
      </a>
      <a href="/login?callbackUrl=%2Fsort" className="block text-sm text-gold-ink hover:underline">
        มีบัญชีแล้ว? เข้าสู่ระบบ
      </a>
    </div>
  );
}
