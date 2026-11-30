"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { CircleHelp, History, House, ImagePlus, LogIn, LogOut, Menu, Tag, X, type LucideIcon } from "lucide-react";

type Item = { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean; ai?: boolean };

const ITEMS: Item[] = [
  { href: "/", label: "หน้าหลัก", icon: House, match: (p) => p === "/" },
  { href: "/sort", label: "ทำป้าย", icon: ImagePlus, match: (p) => p.startsWith("/sort"), ai: true },
  { href: "/#pricing", label: "ราคา", icon: Tag, match: () => false },
  { href: "/faq", label: "คำถาม", icon: CircleHelp, match: (p) => p.startsWith("/faq") },
];

const HISTORY: Item = {
  href: "/account/history",
  label: "ประวัติ",
  icon: History,
  match: (p) => p.startsWith("/account/history"),
};
const LOGIN: Item = { href: "/login", label: "เข้าสู่ระบบ", icon: LogIn, match: (p) => p.startsWith("/login") };

// Small "AI" tag that advertises the AI arrange button next to "ทำป้าย".
function AiTag({ className = "" }: { className?: string }) {
  return (
    <span
      aria-label="มี AI จัดเรียง"
      className={`rounded-full bg-gradient-to-r from-[#5b2fe0] to-[#b05cff] px-1.5 py-px text-[9px] font-bold leading-tight text-white shadow-[0_2px_8px_-2px_rgba(109,63,240,0.9)] ${className}`}
    >
      AI
    </span>
  );
}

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
              <span className="relative">
                <item.icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
                {item.ai ? <AiTag className="absolute -right-5 -top-2" /> : null}
              </span>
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
          {open ? <X className="h-5 w-5" strokeWidth={1.75} aria-hidden /> : <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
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
                <item.icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
                {item.label}
                {item.ai ? <AiTag className="ml-auto" /> : null}
              </Link>
            ))}
            {guest ? null : (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="mt-1 flex w-full items-center gap-3 rounded-xl border-t border-border px-3 py-2.5 text-left text-sm text-ink-muted hover:bg-bg-soft hover:text-ink"
              >
                <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
                ออกจากระบบ
              </button>
            )}
          </div>
        ) : null}
      </div>
    </>
  );
}
