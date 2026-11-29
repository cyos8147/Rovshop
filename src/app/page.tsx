import { existsSync } from "fs";
import { join } from "path";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { formatCoins } from "@/lib/coins";
import { LogoMark } from "@/components/Logo";
import { BANNER_KEEP_DAYS } from "@/lib/retention";
import { getSession } from "@/lib/auth";
import { memberBanners, type PurchasedBanner } from "@/lib/purchases";
import { prisma } from "@/lib/prisma";

const STEPS = [
  {
    n: "1",
    title: "เลือกสกิน",
    desc: "เลือกฮีโร่จากรายชื่อ แตะสกินที่มี แล้วกดค้างลากเพื่อจัดเรียง",
    img: "/showcase/step1.jpg",
  },
  {
    n: "2",
    title: "พื้นหลังและกรอบ",
    desc: "เลือกพื้นหลัง ตัวละคร กรอบ และธีมสีจากร้าน หรือใช้รูปของคุณเอง",
    img: "/showcase/step2.jpg",
  },
  {
    n: "3",
    title: "ข้อมูลไอดี",
    desc: "ใส่จำนวนฮีโร่ สกิน ราคา รายละเอียด แปะรูปหน้าข้อมูลผู้เล่น แล้วลากจัดตำแหน่ง",
    img: "/showcase/step3.jpg",
  },
  {
    n: "4",
    title: "ดาวน์โหลด",
    desc: "ดูราคาก่อนจ่าย ชำระด้วยโทเคน แล้วได้ภาพคมชัดพร้อมโพสต์ทันที",
    img: "/showcase/step4.jpg",
  },
];

const FEATURES = [
  "พื้นหลัง ตัวละคร และกรอบสวย ๆ ให้เลือกในร้าน",
  "ลากย้าย ถ่างนิ้วย่อ/ขยาย ตัวหนังสือและรูปได้อิสระ",
  "แปะรูปหน้าข้อมูลผู้เล่นจากเกมลงป้ายได้",
  "ราคาเด่น ภาพคมชัด ขนาดพร้อมโพสต์",
];

// Arrow between the steps (violet, or gold in the dark theme).
function StepArrow() {
  return (
    <svg viewBox="0 0 64 24" className="h-7 w-16 shrink-0 text-violet-soft" aria-hidden>
      <path d="M2 12 H50" stroke="currentColor" strokeOpacity="0.5" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
      <path d="M44 4 L58 12 L44 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Small four-point star used around the emblem.
function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`absolute text-violet-soft ${className}`} aria-hidden>
      <path d="M12 0c.8 6.6 4.8 10.8 12 12-7.2 1.2-11.2 5.4-12 12-.8-6.6-4.8-10.8-12-12C7.2 10.8 11.2 6.6 12 0z" fill="currentColor" />
    </svg>
  );
}

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

// The member's latest purchased banners, each with a download button.
function RecentBanners({ rows }: { rows: PurchasedBanner[] }) {
  const day = (d: Date) => d.toLocaleDateString("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" });
  return (
    <section className="border-b border-border bg-bg-soft/60">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold text-ink">ป้ายที่ซื้อล่าสุด</h2>
          <Link href="/account/history" className="text-sm text-violet-soft hover:underline">
            ดูทั้งหมดในประวัติการซื้อ →
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {rows.map((r) => (
            <div key={r.id} className="card flex flex-col overflow-hidden">
              {r.view ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.view} alt="ป้ายที่ซื้อ" loading="lazy" className="aspect-[4/3] w-full bg-bg object-cover object-top" />
              ) : null}
              <div className="flex flex-1 flex-col gap-2 p-2.5">
                <p className="text-xs leading-relaxed text-ink-muted">
                  <span className="block truncate">
                    {day(r.createdAt)} · {r.skinCount} สกิน
                  </span>
                  <span className={r.daysLeft <= 7 ? "font-semibold text-rose-300" : ""}>เหลือ {r.daysLeft} วัน</span>
                </p>
                {r.file ? (
                  <a href={r.file} className="btn-primary mt-auto block w-full py-2 text-sm">
                    ดาวน์โหลด
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [settings, skinCount, session] = await Promise.all([getSettings(), prisma.skin.count(), getSession()]);
  // Signed-in members can grab their latest banners again straight from here.
  const recent =
    session?.user?.role === "MEMBER" ? await memberBanners(session.user.id, { take: 4, availableOnly: true }) : [];
  // Optional artwork: set in /admin/settings, or drop a file at public/hero-bg.jpg (.webp/.png).
  const heroArt =
    settings.heroArtUrl ??
    ["jpg", "webp", "png"].map((ext) => `/hero-bg.${ext}`).find((url) => existsSync(join(process.cwd(), "public", url)));

  const c = (cents: number) => formatCoins(cents);

  return (
    <div>
      {recent.length > 0 ? <RecentBanners rows={recent} /> : null}

      {/* Hero: name and call to action on the left, the emblem on the right */}
      <section className="relative overflow-hidden">
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-10 pt-8 sm:pt-12 md:grid-cols-[1.15fr_0.85fr] md:pb-14">
          <div className="text-center md:text-left">
            <h1 className="font-brand uppercase leading-none">
              <span className="brand-text block text-[3.6rem] font-black tracking-[0.04em] sm:text-7xl lg:text-[6.5rem]">Oscar</span>
              <span className="mt-3 block pl-[0.6em] text-sm font-bold tracking-[0.6em] text-ink sm:text-lg md:pl-0 lg:text-2xl">
                Gaming Images
              </span>
            </h1>
            <p className="mt-7 text-2xl font-bold leading-snug text-ink sm:text-3xl">
              ทำป้ายสกิน <span className="text-violet-soft">Rov</span> เสร็จในไม่กี่นาที
            </p>
            <p className="mx-auto mt-3 max-w-md text-ink-muted md:mx-0">
              เลือกสกิน เลือกพื้นหลัง ใส่ข้อมูลไอดี แล้วได้ภาพเดียวพร้อมโพสต์ ภาพคมชัด ใช้ได้ทั้งมือถือและคอม
            </p>
            {/* Equal columns keep the two buttons the same width. */}
            <div className="mx-auto mt-7 grid w-full max-w-md grid-cols-2 gap-3 md:mx-0">
              <Link href="/sort" className="accent-fill flex items-center justify-center gap-2 rounded-full px-4 py-3 font-semibold transition hover:brightness-110">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
                  <path d="M13.1 2.6c2.6-.9 5.5-.8 7.6-.3.5 2.1.6 5-.3 7.6-.8 2.4-2.6 4.5-4.8 6l.3 3.6-3.3 2.4-1.5-3.8-3-3 -3.8-1.5L6.7 10l3.6.3c1.5-2.2 3.6-4 6-4.8zM15.5 6.5a2 2 0 1 0 2 2 2 2 0 0 0-2-2zM5.6 15.4l3 3c-1 1.6-3 2.5-5.6 2.6.1-2.6 1-4.6 2.6-5.6z" />
                </svg>
                เริ่มทำป้าย
                <span aria-hidden>›</span>
              </Link>
              <a href="#how" className="flex items-center justify-center gap-2 rounded-full border border-violet/40 bg-card/70 px-4 py-3 font-semibold text-violet-soft transition hover:bg-violet/10">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M10 8.5v7l5.5-3.5z" fill="currentColor" stroke="none" />
                </svg>
                ดูวิธีทำ
              </a>
            </div>
          </div>

          {/* The emblem (or the artwork set in admin settings) inside a glassy ring */}
          <div className="relative mx-auto aspect-square w-60 sm:w-72 md:order-none md:w-full md:max-w-[400px] max-md:-order-1">
            <div aria-hidden className="absolute inset-[6%] rounded-full bg-violet/25 blur-3xl" />
            <div className="absolute inset-[4%] rounded-full border border-violet/25 bg-gradient-to-br from-card via-card/60 to-violet/10 shadow-[inset_0_0_40px_rgb(var(--violet)/0.12),0_30px_60px_-30px_rgb(var(--violet)/0.6)]" />
            <div aria-hidden className="absolute inset-0 rounded-full border border-violet/15" />
            {heroArt ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={heroArt} alt="" className="absolute inset-[10%] h-[80%] w-[80%] rounded-full object-cover" />
            ) : (
              <LogoMark className="absolute inset-[14%] h-[72%] w-[72%] drop-shadow-[0_18px_30px_rgb(var(--violet)/0.45)]" />
            )}
            <Sparkle className="left-[2%] top-[8%] h-6 w-6" />
            <Sparkle className="left-[12%] top-[1%] h-3 w-3 opacity-70" />
            <Sparkle className="bottom-[16%] right-[1%] h-5 w-5 opacity-80" />
          </div>
        </div>

        {/* Quick facts */}
        <div className="relative mx-auto max-w-6xl px-4 pb-12">
          <div className="card grid gap-4 rounded-3xl p-5 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-border sm:p-6">
            <div className="flex items-center gap-4 sm:pr-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet/10 text-violet-soft">
                {icon("M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM22 19v-1a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8")}
              </span>
              <p className="text-sm leading-relaxed text-ink-muted">
                <span className="block text-base font-bold text-ink">มี {skinCount.toLocaleString("th-TH")} สกินให้เลือก</span>
                ตกแต่งและดูตัวอย่างก่อนจ่าย คิด {c(settings.skinPriceCents)} โทเคนต่อสกินตอนดาวน์โหลด
              </p>
            </div>
            <div className="flex items-center gap-4 sm:pl-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet/10 text-violet-soft">
                {icon("M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10zM8.5 12l2.5 2.5 4.5-5")}
              </span>
              <p className="text-sm leading-relaxed text-ink-muted">
                <span className="block text-base font-bold text-ink">จ่ายตอนดาวน์โหลดเท่านั้น</span>
                ป้ายที่ซื้อแล้วดาวน์โหลดซ้ำได้ฟรีภายใน {BANNER_KEEP_DAYS} วัน
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Showcase: a real banner made with OSCAR */}
      <section className="relative overflow-hidden border-y border-border bg-bg-soft/60">
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <div className="text-center">
            <p className="flex items-center justify-center gap-4">
              <span aria-hidden className="h-px w-12 bg-violet/40 sm:w-20" />
              <span className="rounded-full border border-violet/30 bg-violet/10 px-4 py-1 text-sm font-semibold text-violet-soft">
                ผลงานจริงจาก OSCAR
              </span>
              <span aria-hidden className="h-px w-12 bg-violet/40 sm:w-20" />
            </p>
            <h2 className="mt-5 text-3xl font-bold leading-tight text-ink sm:text-5xl">
              ป้ายสวยระดับมืออาชีพ
              <span className="mt-1 block italic text-violet-soft">ทำเองได้ในไม่กี่นาที</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-ink-muted">
              ป้ายตัวอย่างนี้ทำจากหน้าทำป้ายของเว็บเราทั้งหมด เลือกสกิน แต่งพื้นหลัง ใส่ข้อมูลไอดี แล้วดาวน์โหลดเป็นภาพเดียวพร้อมโพสต์ได้ทันที
            </p>
          </div>
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1fr_430px]">
            <ul className="mx-auto w-full max-w-xl space-y-3">
              {FEATURES.map((f) => (
                <li key={f} className="card flex items-center gap-3 rounded-full px-4 py-3 text-ink">
                  <span className="accent-fill flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold">✓</span>
                  <span className="text-sm sm:text-base">{f}</span>
                </li>
              ))}
              <li className="flex justify-center pt-3 lg:justify-start">
                <Link href="/sort" className="btn-primary rounded-full px-8">
                  เริ่มทำป้าย
                </Link>
              </li>
            </ul>
            <figure className="relative mx-auto w-full max-w-[430px] rotate-1">
              <div aria-hidden className="absolute -inset-4 rounded-[32px] bg-violet/25 blur-2xl" />
              <div className="relative rounded-[24px] border-4 border-card bg-card shadow-[0_30px_70px_-25px_rgb(var(--violet)/0.55)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/showcase/sample-banner.jpg"
                  alt="ตัวอย่างป้ายขายไอดี Rov ที่ทำจากเว็บ OSCAR"
                  loading="lazy"
                  className="block w-full rounded-[20px]"
                />
              </div>
              <figcaption className="accent-fill absolute -top-3 left-5 rounded-full px-3.5 py-1 text-xs font-bold">ตัวอย่างจริง</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* How it works: the four steps, as phone screenshots linked by arrows */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:py-20">
        <div className="text-center">
          <p className="text-sm font-semibold text-violet-soft">วิธีทำป้าย</p>
          <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">ทำป้ายใน 4 ขั้นตอน</h2>
          <p className="mt-2 text-sm text-ink-muted lg:hidden">ปัดซ้าย-ขวาเพื่อดูแต่ละขั้นตอน</p>
        </div>
        <ol className="-mx-4 mt-8 flex snap-x snap-mandatory items-start gap-2 overflow-x-auto px-6 pb-4 pt-4 lg:mx-0 lg:justify-between lg:overflow-visible lg:px-0">
          {STEPS.map((step, i) => (
            <li key={step.n} className="flex shrink-0 snap-center items-start gap-2">
              <div className="w-[230px] text-center">
                <div className="relative mx-auto w-[210px]">
                  <span className="accent-fill absolute -left-3 -top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full font-display text-lg font-extrabold ring-4 ring-bg">
                    {step.n}
                  </span>
                  <div className="rounded-[30px] bg-gradient-to-b from-violet-soft via-violet/20 to-violet-soft/70 p-[2px] shadow-[0_24px_60px_-24px_rgb(var(--violet)/0.55)]">
                    <div className="overflow-hidden rounded-[28px] border-[5px] border-[#07070d] bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={step.img} alt={`ขั้นตอนที่ ${step.n}: ${step.title}`} loading="lazy" className="block w-full" />
                    </div>
                  </div>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-ink">{step.title}</h3>
                <p className="mx-auto mt-1 max-w-[220px] text-sm leading-relaxed text-ink-muted">{step.desc}</p>
              </div>
              {i < STEPS.length - 1 ? (
                <div className="flex h-[440px] items-center">
                  <StepArrow />
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">จ่ายเมื่อดาวน์โหลด หรือรายเดือนไม่จำกัด</h2>
        <p className="mt-2 text-sm text-ink-muted">
          จัดเรียงจนพอใจก่อนแล้วค่อยจ่าย ราคาคิดตามจำนวนสกินในภาพ ร้านที่ทำป้ายทุกวันเลือกรายเดือนคุ้มกว่า
        </p>
        <dl className="card mt-8 max-w-3xl divide-y divide-border px-5">
          {[
            {
              price: `${c(settings.skinPriceCents)} โทเคน`,
              was: settings.skinPriceFullCents > settings.skinPriceCents ? c(settings.skinPriceFullCents) : null,
              label: "ดาวน์โหลดป้าย คิดต่อสกินหรืออุปกรณ์เสริมในภาพ",
              gold: true,
            },
            { price: "ตามราคาในร้าน", label: "พื้นหลัง ตัวละคร และกรอบจากร้าน (ใส่หรือไม่ใส่ก็ได้)" },
            {
              price: `+${c(settings.noWatermarkCents)} โทเคน`,
              was: settings.noWatermarkFullCents > settings.noWatermarkCents ? c(settings.noWatermarkFullCents) : null,
              label: "ไม่มีลายน้ำ OSCAR (แสดงราคาก่อนชำระทุกครั้ง)",
            },
            { price: "ไม่คิดซ้ำ", label: `ดาวน์โหลดซ้ำป้ายเดิมที่ประวัติการซื้อ (เก็บไว้ ${BANNER_KEEP_DAYS} วัน)` },
            ...(settings.planPrice > 0
              ? [
                  {
                    price: `${settings.planPrice} โทเคน`,
                    was: settings.planFullPrice > settings.planPrice ? String(settings.planFullPrice) : null,
                    label: `รายเดือน ${settings.planDays} วัน ดาวน์โหลดไม่จำกัดและไม่มีลายน้ำ`,
                    gold: true,
                  },
                ]
              : []),
            settings.signupBonusCents > 0
              ? { price: `${c(settings.signupBonusCents)} โทเคน`, label: "แจกเมื่อสมัครสมาชิก", gold: true }
              : { price: "ไม่หมดอายุ", label: "โทเคนที่เติมไว้ใช้ได้ตลอด" },
            { price: "1 บาท = 1 โทเคน", label: `เติมผ่านพร้อมเพย์ ขั้นต่ำ ${settings.minTopup} บาท` },
          ].map((item, i) => (
            <div key={i} className="flex items-baseline justify-between gap-6 py-4">
              <dt className="text-ink-muted">{item.label}</dt>
              <dd className={`flex shrink-0 items-baseline gap-2 text-lg font-bold ${item.gold ? "text-gold-soft" : "text-ink"}`}>
                {"was" in item && item.was ? (
                  <>
                    <span className="rounded-md bg-rose-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-rose-300">ลด</span>
                    <s className="text-sm font-normal text-ink-muted">{item.was}</s>
                  </>
                ) : null}
                {item.price}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 grid w-fit grid-cols-2 gap-3">
          <Link href="/sort" className="btn-primary px-6">
            เริ่มทำป้าย
          </Link>
          <Link href="/account" className="btn-secondary px-6">
            เติมโทเคน
          </Link>
        </div>
      </section>
    </div>
  );
}
