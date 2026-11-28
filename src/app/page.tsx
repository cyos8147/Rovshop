import { existsSync } from "fs";
import { join } from "path";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { formatCoins } from "@/lib/coins";
import { LogoMark } from "@/components/Logo";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import { BANNER_KEEP_DAYS } from "@/lib/retention";
import { getSession } from "@/lib/auth";
import { memberBanners, type PurchasedBanner } from "@/lib/purchases";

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

// Gold arrow between the steps.
function StepArrow() {
  return (
    <svg viewBox="0 0 64 24" className="h-7 w-16 shrink-0 drop-shadow-[0_0_8px_rgba(232,182,74,0.6)]" aria-hidden>
      <defs>
        <linearGradient id="arrowGold" x1="0" x2="1">
          <stop offset="0" stopColor="#9c6b16" stopOpacity="0.2" />
          <stop offset="1" stopColor="#f6d98a" />
        </linearGradient>
      </defs>
      <path d="M2 12 H50" stroke="url(#arrowGold)" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
      <path d="M44 4 L58 12 L44 20" fill="none" stroke="#f6d98a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The member's latest purchased banners, each with a download button.
function RecentBanners({ rows }: { rows: PurchasedBanner[] }) {
  const day = (d: Date) => d.toLocaleDateString("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" });
  return (
    <section className="border-b border-border bg-bg-soft/60">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold text-ink">ป้ายที่ซื้อล่าสุด</h2>
          <Link href="/account/history" className="text-sm text-gold hover:underline">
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

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <BrandBackdrop />
        {heroArt ? (
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroArt}
              alt=""
              className="absolute inset-y-0 right-0 h-full w-full object-cover object-top md:w-[62%]"
              style={{
                maskImage: "linear-gradient(to right, transparent 0%, #000 40%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, #000 40%)",
              }}
            />
            <div className="absolute inset-0 bg-[#0b0b13]/55 md:hidden" />
          </div>
        ) : (
          <LogoMark className="pointer-events-none absolute right-[9%] top-1/2 hidden h-72 w-72 -translate-y-1/2 opacity-[0.16] md:block" />
        )}

        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <h1 className="font-display font-extrabold uppercase leading-none">
            <span className="block bg-gradient-to-b from-[#e3ddf6] to-[#a898d8] bg-clip-text text-5xl tracking-[0.16em] text-transparent sm:text-7xl">
              Oscar
            </span>
            <span className="mt-3 block text-xl font-medium tracking-[0.34em] text-ink/80 sm:text-3xl">Gaming Images</span>
          </h1>
          <p className="mt-8 text-xl font-bold text-ink sm:text-2xl">ทำป้ายสกิน Rov เสร็จในไม่กี่นาที</p>
          <p className="mt-1 max-w-md text-ink-muted">
            เลือกสกิน เลือกพื้นหลัง ใส่ข้อมูลไอดี แล้วได้ภาพเดียวพร้อมโพสต์ ค้นหาง่าย ภาพคมชัด ใช้ได้ทั้งมือถือและคอม
          </p>
          <div className="mt-7 grid w-fit grid-cols-2 gap-3">
            <Link href="/sort" className="btn-primary px-7">
              เริ่มทำป้าย
            </Link>
            <Link href="/sort" className="btn-secondary px-7">
              ดูสกินทั้งหมด
            </Link>
          </div>
          <p className="mt-7 max-w-md text-sm leading-relaxed text-ink-muted">
            มี {skinCount.toLocaleString("th-TH")} สกินให้เลือก ตกแต่งและดูตัวอย่างก่อนจ่าย คิด {c(settings.skinPriceCents)} โทเคนต่อสกินตอนดาวน์โหลด
          </p>
        </div>
      </section>

      {/* Showcase: a real banner made with OSCAR */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_78%_45%,rgba(232,182,74,0.14),transparent_70%),radial-gradient(40%_50%_at_10%_80%,rgba(124,92,255,0.12),transparent_70%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:py-20 lg:grid-cols-[1fr_430px]">
          {/* Centred when the picture sits below (phones, tablets); left-aligned beside it on wide screens. */}
          <div className="text-center lg:text-left">
            <p className="text-sm font-semibold text-violet-soft">ผลงานจริงจาก OSCAR</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-ink sm:text-4xl">
              ป้ายสวยระดับมืออาชีพ
              <span className="block bg-gradient-to-r from-[#fff3c4] via-[#e8b64a] to-[#f6d98a] bg-clip-text text-transparent">
                ทำเองได้ในไม่กี่นาที
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-ink-muted lg:mx-0">
              ป้ายตัวอย่างนี้ทำจากหน้าทำป้ายของเว็บเราทั้งหมด เลือกสกิน แต่งพื้นหลัง ใส่ข้อมูลไอดี แล้วดาวน์โหลดเป็นภาพเดียวพร้อมโพสต์
            </p>
            <ul className="mx-auto mt-7 w-fit space-y-3 text-left lg:mx-0">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-3 text-ink">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#fff3c4] via-[#e8b64a] to-[#9c6b16] text-xs font-bold text-[#1a1206] shadow-[0_0_14px_rgba(232,182,74,0.45)]">
                    ✓
                  </span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            {/* Equal columns keep the two buttons the same width. */}
            <div className="mx-auto mt-8 grid w-fit grid-cols-2 gap-3 lg:mx-0">
              <Link href="/sort" className="btn-primary px-7">
                เริ่มทำป้าย
              </Link>
              <a href="#how" className="btn-secondary px-7">
                ดูวิธีทำ
              </a>
            </div>
          </div>
          <figure className="relative mx-auto w-full max-w-[430px]">
            <div aria-hidden className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-[#e8b64a]/45 via-[#7c5cff]/25 to-transparent opacity-70 blur-2xl" />
            <div className="relative rounded-[24px] bg-gradient-to-br from-[#fff3c4] via-[#9c6b16] to-[#f6d98a] p-[2px] shadow-[0_30px_80px_-25px_rgba(0,0,0,0.9)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/showcase/sample-banner.jpg"
                alt="ตัวอย่างป้ายขายไอดี Rov ที่ทำจากเว็บ OSCAR"
                loading="lazy"
                className="block w-full rounded-[22px]"
              />
            </div>
            <figcaption className="absolute -top-3 left-5 rounded-full bg-gradient-to-r from-[#f6d98a] to-[#e8b64a] px-3.5 py-1 text-xs font-bold text-[#1a1206] shadow-lg">
              ตัวอย่างจริง
            </figcaption>
          </figure>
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
                  <span className="absolute -left-3 -top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#fff3c4] via-[#e8b64a] to-[#9c6b16] font-display text-lg font-extrabold text-[#1a1206] shadow-[0_0_24px_rgba(232,182,74,0.6)] ring-4 ring-bg">
                    {step.n}
                  </span>
                  <div className="rounded-[30px] bg-gradient-to-b from-[#f6d98a] via-[#5a4214] to-[#f6d98a]/70 p-[2px] shadow-[0_24px_60px_-24px_rgba(232,182,74,0.55)]">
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
        <dl className="mt-8 max-w-3xl divide-y divide-border border-y border-border">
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
