"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { signOut } from "next-auth/react";

type Item = { href: string; label: string; icon: ReactNode; match: (p: string) => boolean };

const svg = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
);

const ICONS = {
  home: svg(<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />),
  make: svg(
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.8" />
      <path d="m21 16-5-5-9 9" />
    </>,
  ),
  price: svg(
    <>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </>,
  ),
  faq: svg(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" />
    </>,
  ),
  history: svg(
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5M12 7v5l3 2" />
    </>,
  ),
  login: svg(
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>,
  ),
};

const ITEMS: Item[] = [
  { href: "/", label: "หน้าหลัก", icon: ICONS.home, match: (p) => p === "/" },
  { href: "/sort", label: "ทำป้าย", icon: ICONS.make, match: (p) => p.startsWith("/sort") },
  { href: "/#pricing", label: "ราคา", icon: ICONS.price, match: () => false },
  { href: "/faq", label: "คำถาม", icon: ICONS.faq, match: (p) => p.startsWith("/faq") },
];

const HISTORY: Item = {
  href: "/account/history",
  label: "ประวัติ",
  icon: ICONS.history,
  match: (p) => p.startsWith("/account/history"),
};
const LOGIN: Item = { href: "/login", label: "เข้าสู่ระบบ", icon: ICONS.login, match: (p) => p.startsWith("/login") };

// Icon-over-label menu in the middle of the header (tablets and up), and a
// folding menu on phones.
export function NavLinks({ guest = false, member = false }: { guest?: boolean; member?: boolean }) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);

  // Close the folded menu after going to another page.
  useEffect(() => setOpen(false), [pathname]);
  const items = member ? [...ITEMS, HISTORY] : ITEMS;

  return (
    <>
      <nav className="hidden h-full items-stretch justify-center md:flex md:flex-1">
        {items.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-w-[64px] flex-col items-center justify-center gap-0.5 px-2 text-[12px] leading-tight transition lg:min-w-[84px] lg:text-[13px] ${
                active ? "font-semibold text-violet-soft" : "text-ink-muted hover:text-ink"
              }`}
            >
              {item.icon}
              <span className="whitespace-nowrap">{item.label}</span>
              {active ? <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-violet" /> : null}
            </Link>
          );
        })}
      </nav>

      {/* Phones: a folding menu */}
      <div className="relative order-last md:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="เมนู"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-soft text-ink-muted hover:text-ink"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        {open ? (
          <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border border-border bg-card p-1.5 shadow-soft">
            {[...items, ...(guest ? [LOGIN] : [])].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                  item.match(pathname) ? "bg-violet/10 font-semibold text-violet-soft" : "text-ink-muted hover:bg-bg-soft hover:text-ink"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
            {guest ? null : (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="mt-1 flex w-full items-center gap-3 rounded-xl border-t border-border px-3 py-2.5 text-left text-sm text-ink-muted hover:bg-bg-soft hover:text-ink"
              >
                {svg(<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" />)}
                ออกจากระบบ
              </button>
            )}
          </div>
        ) : null}
      </div>
    </>
  );
}
