"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const svg = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
);

type Item = { href: string; label: string; icon: ReactNode; badge?: "payments" };

// Grouped by what the admin is doing: checking numbers, money and customers,
// what is for sale, then shop settings.
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "ภาพรวม",
    items: [
      {
        href: "/admin",
        label: "แดชบอร์ด",
        icon: svg(<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />),
      },
    ],
  },
  {
    title: "เงินและลูกค้า",
    items: [
      {
        href: "/admin/payments",
        label: "ตรวจสลิป / เงินเข้า",
        badge: "payments",
        icon: svg(
          <>
            <rect x="2" y="5" width="20" height="14" rx="2.5" />
            <path d="M2 10h20M6 15h4" />
          </>,
        ),
      },
      {
        href: "/admin/members",
        label: "สมาชิก",
        icon: svg(
          <>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M22 20a7 7 0 0 0-4-6.3" />
          </>,
        ),
      },
    ],
  },
  {
    title: "ของในร้าน",
    items: [
      {
        href: "/admin/skins",
        label: "คลังสกิน",
        icon: svg(
          <>
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </>,
        ),
      },
      {
        href: "/admin/shop",
        label: "พื้นหลัง / ตัวละคร / กรอบ",
        icon: svg(
          <>
            <rect x="3" y="4" width="18" height="16" rx="2.5" />
            <circle cx="8.5" cy="9.5" r="1.8" />
            <path d="m21 16-5-5-9 9" />
          </>,
        ),
      },
      {
        href: "/admin/decorations",
        label: "อุปกรณ์เสริม",
        icon: svg(<path d="M12 2l2.9 6.3L22 9.2l-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.2l7.1-.9z" />),
      },
    ],
  },
  {
    title: "ตั้งค่า",
    items: [
      {
        href: "/admin/settings",
        label: "ตั้งค่าร้าน / ราคา",
        icon: svg(
          <>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
          </>,
        ),
      },
      {
        href: "/password",
        label: "เปลี่ยนรหัสผ่าน",
        icon: svg(
          <>
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </>,
        ),
      },
    ],
  },
];

function isActive(href: string, path: string) {
  return href === "/admin" ? path === "/admin" : path.startsWith(href);
}

export function AdminNav({ pendingPayments }: { pendingPayments: number }) {
  const path = usePathname() ?? "/admin";
  const badge = (item: Item) =>
    item.badge === "payments" && pendingPayments > 0 ? (
      <span className="ml-auto min-w-5 rounded-full bg-rose-500 px-1.5 text-center text-[11px] font-bold leading-5 text-white">
        {pendingPayments}
      </span>
    ) : null;

  return (
    <>
      {/* Wide screens: grouped sidebar */}
      <aside className="card sticky top-[88px] hidden h-fit p-3 lg:block">
        <p className="px-2 pb-1 pt-1 text-sm font-bold text-ink">แผงควบคุมแอดมิน</p>
        {GROUPS.map((g) => (
          <div key={g.title} className="mt-3">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">{g.title}</p>
            <nav className="mt-1 space-y-0.5 text-sm">
              {g.items.map((item) => {
                const on = isActive(item.href, path);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={on ? "page" : undefined}
                    className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition ${
                      on ? "bg-violet font-semibold text-on-accent shadow-[0_6px_16px_-8px_rgb(var(--violet)/0.9)]" : "text-ink hover:bg-violet/10"
                    }`}
                  >
                    {item.icon}
                    <span className="min-w-0 truncate">{item.label}</span>
                    {badge(item)}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </aside>

      {/* Phones and tablets: one scrolling row of buttons under the header */}
      <nav className="sticky top-[72px] z-30 -mx-4 flex gap-2 overflow-x-auto bg-bg/90 px-4 py-2 backdrop-blur lg:hidden">
        {GROUPS.flatMap((g) => g.items).map((item) => {
          const on = isActive(item.href, path);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={on ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-sm transition ${
                on ? "border-violet bg-violet font-semibold text-on-accent" : "border-border bg-card text-ink hover:border-violet-soft"
              }`}
            >
              {item.icon}
              {item.label}
              {badge(item)}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
