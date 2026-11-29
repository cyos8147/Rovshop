"use client";

import { useEffect, useRef, useState } from "react";

// Income vs expenses per day (or month), as paired red columns on one baht axis:
// bright red for income, deep red for expenses, told apart by lightness
// (validated against #171722: CVD ΔE 16.0, normal-vision ΔE 16.1, L 0.48-0.70,
// contrast ≥ 3:1). The legend, tooltip and table view name each series. Text uses text tokens only.
const INCOME = "#fb6667";
const EXPENSE = "#c42a31";
const GRID = "#2a2a3a";

export type ChartRow = { label: string; full: string; income: number; expense: number };

const fmt = (v: number) => `${v < 0 ? "−" : ""}฿${Math.abs(v).toLocaleString("th-TH", { maximumFractionDigits: 0 })}`;
const tick = (v: number) => (v >= 10_000 ? `${Math.round(v / 1000).toLocaleString("th-TH")}K` : v.toLocaleString("th-TH"));

function niceMax(v: number) {
  if (v <= 0) return 100;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s >= v) ?? 10 * p;
}

// Column with a 4px rounded top, square at the baseline.
function column(x: number, y: number, w: number, h: number) {
  if (h <= 0) return "";
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

export function IncomeChart({ rows }: { rows: ChartRow[] }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [table]);

  const H = 240;
  const pad = { l: 44, r: 8, t: 12, b: 26 };
  const plotW = width - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const max = niceMax(Math.max(0, ...rows.map((r) => Math.max(r.income, r.expense))));
  const y = (v: number) => pad.t + plotH - (v / max) * plotH;
  const band = plotW / Math.max(1, rows.length);
  const barW = Math.max(2, Math.min(24, (band * 0.72 - 2) / 2));
  const every = Math.max(1, Math.ceil(rows.length / Math.max(1, Math.floor(plotW / 58))));
  const empty = rows.every((r) => r.income === 0 && r.expense === 0);
  const h = hover !== null ? rows[hover] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: INCOME }} /> รายรับ (เติมเงิน)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: EXPENSE }} /> รายจ่าย
        </span>
        <button type="button" onClick={() => setTable((t) => !t)} className="ml-auto underline hover:text-gold-ink">
          {table ? "ดูเป็นกราฟ" : "ดูเป็นตาราง"}
        </button>
      </div>

      {table ? (
        <div className="max-h-72 overflow-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-card text-xs text-ink-muted">
              <tr>
                <th className="px-3 py-2 text-left font-normal">ช่วง</th>
                <th className="px-3 py-2 text-right font-normal">รายรับ</th>
                <th className="px-3 py-2 text-right font-normal">รายจ่าย</th>
                <th className="px-3 py-2 text-right font-normal">สุทธิ</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.full} className="border-t border-border">
                  <td className="px-3 py-1.5 text-ink-muted">{r.full}</td>
                  <td className="px-3 py-1.5 text-right text-ink">{fmt(r.income)}</td>
                  <td className="px-3 py-1.5 text-right text-ink">{fmt(r.expense)}</td>
                  <td className="px-3 py-1.5 text-right font-semibold text-ink">{fmt(r.income - r.expense)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div ref={boxRef} className="relative">
          <svg width={width} height={H} role="img" aria-label="กราฟรายรับและรายจ่าย" className="block max-w-full">
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
              <g key={f}>
                <line x1={pad.l} x2={width - pad.r} y1={y(max * f)} y2={y(max * f)} stroke={GRID} strokeWidth={1} />
                <text x={pad.l - 6} y={y(max * f) + 4} textAnchor="end" className="fill-current text-ink-muted" fontSize={11}>
                  {tick(max * f)}
                </text>
              </g>
            ))}
            {rows.map((r, i) => {
              const cx = pad.l + band * i + band / 2;
              const dim = hover !== null && hover !== i ? 0.45 : 1;
              return (
                <g key={r.full} opacity={dim}>
                  <path d={column(cx - barW - 1, y(r.income), barW, y(0) - y(r.income))} fill={INCOME} />
                  <path d={column(cx + 1, y(r.expense), barW, y(0) - y(r.expense))} fill={EXPENSE} />
                  {i % every === 0 ? (
                    <text x={cx} y={H - 8} textAnchor="middle" className="fill-current text-ink-muted" fontSize={11}>
                      {r.label}
                    </text>
                  ) : null}
                  {/* Hit area: the whole band, bigger than the columns. */}
                  <rect
                    x={pad.l + band * i}
                    y={pad.t}
                    width={band}
                    height={plotH}
                    fill="transparent"
                    tabIndex={0}
                    aria-label={`${r.full}: รายรับ ${fmt(r.income)} รายจ่าย ${fmt(r.expense)}`}
                    onPointerMove={() => setHover(i)}
                    onPointerLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    className="outline-none"
                  />
                </g>
              );
            })}
            <line x1={pad.l} x2={width - pad.r} y1={y(0)} y2={y(0)} stroke="#3a3a4d" strokeWidth={1} />
          </svg>
          {empty ? (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-ink-muted">
              ยังไม่มีรายรับหรือรายจ่ายในช่วงนี้
            </p>
          ) : null}
          {h && hover !== null ? (
            <div
              className="pointer-events-none absolute top-1 z-10 min-w-40 rounded-lg border border-border bg-bg/95 px-3 py-2 text-xs shadow-xl"
              style={{
                left: Math.min(width - 170, Math.max(0, pad.l + band * hover + band / 2 - 80)),
              }}
            >
              <p className="mb-1 text-ink-muted">{h.full}</p>
              {[
                ["รายรับ", h.income, INCOME],
                ["รายจ่าย", h.expense, EXPENSE],
              ].map(([label, value, color]) => (
                <p key={label as string} className="flex items-center gap-2">
                  <span className="h-0.5 w-3" style={{ background: color as string }} />
                  <span className="font-semibold text-ink">{fmt(value as number)}</span>
                  <span className="text-ink-muted">{label as string}</span>
                </p>
              ))}
              <p className="mt-1 border-t border-border pt-1">
                <span className="font-semibold text-ink">{fmt(h.income - h.expense)}</span> <span className="text-ink-muted">สุทธิ</span>
              </p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
