// Home-page demo of "AI จัดเรียงให้อัตโนมัติ": a mini banner whose parts start
// scattered and overlapping, a light sweeps across, and they settle into a
// tidy layout; then it starts again. Pure CSS (see .ai-demo in globals.css);
// with reduced motion it simply shows the tidy result.
const PARTS: { cls: string; label: string; kind: "text" | "price" | "kill" | "btn" | "card" }[] = [
  { cls: "ai-p1", label: "ฮีโร่ 125 สกิน 852", kind: "text" },
  { cls: "ai-p2", label: "อัตราชนะ 60%", kind: "text" },
  { cls: "ai-p3", label: "KILL", kind: "kill" },
  { cls: "ai-p4", label: "KILL", kind: "kill" },
  { cls: "ai-p5", label: "", kind: "btn" },
  { cls: "ai-p6", label: "", kind: "btn" },
  { cls: "ai-p7", label: "ราคา 9,999", kind: "price" },
  { cls: "ai-p8", label: "", kind: "card" },
  { cls: "ai-p9", label: "", kind: "card" },
  { cls: "ai-p10", label: "", kind: "card" },
];

const STYLE: Record<(typeof PARTS)[number]["kind"], string> = {
  text: "rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white sm:text-xs",
  price: "rounded-md bg-white/10 px-2 py-1 text-sm font-extrabold text-[#f5c451] sm:text-lg",
  kill: "rounded-full bg-gradient-to-r from-[#3a64ff] to-[#1b2a6b] px-3 py-0.5 text-[9px] font-bold text-white ring-1 ring-white/30",
  btn: "h-7 w-7 rounded-full bg-gradient-to-br from-[#8ad4ff] to-[#3b3bd6] ring-2 ring-[#f5c451]/70 sm:h-9 sm:w-9",
  card: "h-14 w-10 rounded-md bg-gradient-to-b from-[#ffcf7a] via-[#c77dff] to-[#3b1594] ring-2 ring-[#f5c451] sm:h-20 sm:w-14",
};

export function AiArrangeDemo() {
  return (
    <div className="ai-demo relative mx-auto aspect-[1080/600] w-full max-w-[560px] overflow-hidden rounded-2xl border border-border bg-[radial-gradient(circle_at_75%_30%,#4b2a9a,#160d33_60%,#0a0716)] shadow-[0_30px_60px_-30px_rgb(var(--violet)/0.7)]">
      {PARTS.map((p) => (
        <span key={p.cls} className={`ai-part ${p.cls} absolute whitespace-nowrap ${STYLE[p.kind]}`}>
          {p.label}
        </span>
      ))}
      {/* The sweep of light while it arranges */}
      <span aria-hidden className="ai-sweep pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      <span className="ai-badge absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#5b2fe0] to-[#b05cff] px-2.5 py-1 text-[10px] font-semibold text-white shadow-lg sm:text-xs">
        <span aria-hidden>✦</span>
        <span className="grid">
          <span className="ai-badge-busy [grid-area:1/1]">AI กำลังจัดเรียง…</span>
          <span className="ai-badge-done [grid-area:1/1]">จัดเสร็จแล้ว!</span>
        </span>
      </span>
    </div>
  );
}
