// Date ranges and buckets for the admin dashboard, in Thai time (UTC+7, no DST).

const BKK_OFFSET = 7 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export const RANGES = [
  { key: "today", label: "วันนี้" },
  { key: "7d", label: "7 วัน" },
  { key: "30d", label: "30 วัน" },
  { key: "month", label: "เดือนนี้" },
  { key: "lastmonth", label: "เดือนที่แล้ว" },
  { key: "year", label: "ปีนี้" },
  { key: "all", label: "ทั้งหมด" },
] as const;
export type RangeKey = (typeof RANGES)[number]["key"];

export type Period = { key: RangeKey; label: string; start: Date; end: Date; prev: { start: Date; end: Date } | null };

// Thai calendar parts of an instant.
function bkk(d: Date) {
  const t = new Date(d.getTime() + BKK_OFFSET);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
}
// Midnight (Thai time) of a Thai calendar date, as an instant.
function bkkDate(y: number, m: number, d: number) {
  return new Date(Date.UTC(y, m, d) - BKK_OFFSET);
}

export function periodOf(key: string | undefined, earliest: Date | null, now = new Date()): Period {
  const range = RANGES.find((r) => r.key === key) ?? RANGES[2];
  const { y, m, d } = bkk(now);
  const today = bkkDate(y, m, d);
  const end = new Date(today.getTime() + DAY);
  let start: Date;
  let prev: Period["prev"] = null;
  switch (range.key) {
    case "today":
      start = today;
      prev = { start: new Date(today.getTime() - DAY), end: today };
      break;
    case "7d":
    case "30d": {
      const days = range.key === "7d" ? 7 : 30;
      start = new Date(end.getTime() - days * DAY);
      prev = { start: new Date(start.getTime() - days * DAY), end: start };
      break;
    }
    case "month":
      start = bkkDate(y, m, 1);
      prev = { start: bkkDate(y, m - 1, 1), end: start };
      break;
    case "lastmonth":
      start = bkkDate(y, m - 1, 1);
      prev = { start: bkkDate(y, m - 2, 1), end: start };
      return { key: range.key, label: range.label, start, end: bkkDate(y, m, 1), prev };
    case "year":
      start = bkkDate(y, 0, 1);
      prev = { start: bkkDate(y - 1, 0, 1), end: start };
      break;
    default: {
      const e = earliest ? bkk(earliest) : { y, m, d };
      start = bkkDate(e.y, e.m, 1);
    }
  }
  return { key: range.key, label: range.label, start, end, prev };
}

const TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

export type Bucket = { key: string; label: string; full: string; start: number; end: number };

// Days for a range up to about two months, months beyond that.
export function bucketsOf(period: Period): Bucket[] {
  const span = period.end.getTime() - period.start.getTime();
  const out: Bucket[] = [];
  if (span <= 62 * DAY) {
    for (let t = period.start.getTime(); t < period.end.getTime(); t += DAY) {
      const { y, m, d } = bkk(new Date(t));
      out.push({ key: `${y}-${m}-${d}`, label: `${d} ${TH_MONTHS[m]}`, full: `${d} ${TH_MONTHS[m]} ${y + 543}`, start: t, end: t + DAY });
    }
  } else {
    let { y, m } = bkk(period.start);
    for (;;) {
      const s = bkkDate(y, m, 1).getTime();
      if (s >= period.end.getTime()) break;
      const e = bkkDate(y, m + 1, 1).getTime();
      out.push({ key: `${y}-${m}`, label: `${TH_MONTHS[m]} ${String(y + 543).slice(2)}`, full: `${TH_MONTHS[m]} ${y + 543}`, start: s, end: e });
      m += 1;
      if (m === 12) {
        m = 0;
        y += 1;
      }
    }
  }
  return out;
}

export function bucketIndex(buckets: Bucket[], at: Date) {
  const t = at.getTime();
  return buckets.findIndex((b) => t >= b.start && t < b.end);
}

// Baht from satang, with up to 2 decimals.
export function baht(cents: number) {
  return `฿${(cents / 100).toLocaleString("th-TH", { maximumFractionDigits: 2 })}`;
}

export function change(now: number, before: number | null) {
  if (before === null) return null;
  if (before === 0) return now === 0 ? 0 : null;
  return Math.round(((now - before) / Math.abs(before)) * 100);
}

export const EXPENSE_CATEGORIES = ["ค่าเซิร์ฟเวอร์/โฮสติ้ง", "ค่าโดเมน", "ค่าโฆษณา", "ค่าจ้าง", "ค่าบริการระบบ", "อื่น ๆ"];
