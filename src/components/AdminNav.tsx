"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Image as ImageIcon, KeyRound, LayoutDashboard, LayoutGrid, LayoutTemplate, ReceiptText, Settings, Shapes, Users, type LucideIcon } from "lucide-react";

type Item = { href: string; label: string; icon: LucideIcon; badge?: "payments" };

// Grouped by what the admin is doing: checking numbers, money and customers,
// what is for sale, then shop settings.
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "ภาพรวม",
    items: [
      {
        href: "/admin",
        label: "แดชบอร์ด",
        icon: LayoutDashboard,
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
        icon: ReceiptText,
      },
      {
        href: "/admin/members",
        label: "สมาชิก",
        icon: Users,
      },
    ],
  },
  {
    title: "ของในร้าน",
    items: [
      {
        href: "/admin/skins",
        label: "คลังสกิน",
        icon: LayoutGrid,
      },
      {
        href: "/admin/shop",
        label: "พื้นหลัง / ตัวละคร / กรอบ",
        icon: ImageIcon,
      },
      {
        href: "/admin/decorations",
        label: "อุปกรณ์เสริม",
        icon: Shapes,
      },
      {
        href: "/admin/templates",
        label: "เทมเพลตป้าย",
        icon: LayoutTemplate,
      },
    ],
  },
  {
    title: "ตั้งค่า",
    items: [
      {
        href: "/admin/settings",
        label: "ตั้งค่าร้าน / ราคา",
        icon: Settings,
      },
      {
        href: "/password",
        label: "เปลี่ยนรหัสผ่าน",
        icon: KeyRound,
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
                    <item.icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden />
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
              <item.icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden />
              {item.label}
              {badge(item)}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
