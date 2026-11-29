"use client";

import { signOut } from "next-auth/react";

// compact: just the icon until wide screens (the tablet header has little room).
export function SignOutButton({ compact = false }: { compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      aria-label="ออกจากระบบ"
      title="ออกจากระบบ"
      className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-violet/40 text-sm text-violet-soft transition hover:bg-violet/10 ${
        compact ? "h-9 w-9 lg:h-auto lg:w-auto lg:px-3.5 lg:py-1.5" : "px-3.5 py-1.5"
      }`}
    >
      {compact ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4 lg:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" />
        </svg>
      ) : null}
      <span className={compact ? "hidden lg:inline" : ""}>ออกจากระบบ</span>
    </button>
  );
}
