import Link from "next/link";
import { getSession } from "@/lib/auth";
import { SignOutButton } from "@/components/SignOutButton";
import { Logo } from "@/components/Logo";
import { NavLinks } from "@/components/NavLinks";
import { prisma } from "@/lib/prisma";
import { formatCoins } from "@/lib/coins";
import { ThemeToggle } from "@/components/ThemeToggle";

export async function Header() {
  const session = await getSession();
  const member =
    session?.user?.role === "MEMBER"
      ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { coinCents: true } })
      : null;

  const role = session?.user?.role;
  const userIcon = (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );

  // A floating rounded bar: logo, the icon menu in the middle, then account
  // buttons and the light/dark switch. 72px tall in total (sticky bars below rely on it).
  return (
    <header className="sticky top-0 z-40 bg-bg/80 px-2 py-2 backdrop-blur sm:px-3">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-2xl border border-border bg-card/95 px-3 shadow-soft sm:gap-3 sm:px-4">
        <Link href="/" aria-label="Oscar Gaming images — หน้าแรก" className="shrink-0">
          <Logo />
        </Link>

        <NavLinks guest={!session?.user} member={role === "MEMBER"} />

        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
          {role === "ADMIN" ? (
            <Link href="/admin" className="accent-fill flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold">
              {userIcon}
              แอดมิน
            </Link>
          ) : session?.user ? (
            <Link
              href="/account"
              aria-label="บัญชีของฉัน / เติมโทเคน"
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-bg-soft px-3 py-1.5 text-sm transition hover:border-violet-soft"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-b from-[#f5d78e] to-[#e8b64a] text-[10px] font-black text-[#2a1b05]">
                C
              </span>
              <span className="font-bold text-coin">{formatCoins(member?.coinCents ?? 0)}</span>
              <span className="hidden text-ink-muted sm:inline">โทเคน</span>
            </Link>
          ) : (
            <>
              <Link href="/login" className="accent-fill hidden items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold md:flex">
                {userIcon}
                เข้าสู่ระบบ
              </Link>
              <Link href="/register" className="hidden whitespace-nowrap rounded-full border border-violet/40 px-3.5 py-1.5 text-sm text-violet-soft transition hover:bg-violet/10 lg:block">
                สมัครสมาชิก
              </Link>
              <Link href="/sort" className="accent-fill whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold md:hidden">
                ทำป้ายเลย
              </Link>
            </>
          )}
          {/* Sign-out is in the phone menu; here from tablets up. */}
          {session?.user ? (
            <span className="hidden md:inline">
              <SignOutButton compact />
            </span>
          ) : null}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
