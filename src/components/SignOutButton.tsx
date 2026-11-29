"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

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
        <LogOut className="h-4 w-4 lg:hidden" strokeWidth={2} aria-hidden />
      ) : null}
      <span className={compact ? "hidden lg:inline" : ""}>ออกจากระบบ</span>
    </button>
  );
}
