import { LogoMark } from "@/components/Logo";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/RegisterForm";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { sanitizeCallbackUrl } from "@/lib/callback-url";
import { formatCoins } from "@/lib/coins";
import { GoogleButton, OrDivider } from "@/components/GoogleButton";
import { isGoogleConfigured } from "@/lib/bonus";

export const metadata: Metadata = { title: "สมัครสมาชิก" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const [session, settings, sp] = await Promise.all([getSession(), getSettings(), searchParams]);
  const callbackUrl = sanitizeCallbackUrl(sp.callbackUrl, "/sort");
  if (session?.user) redirect("/account");

  const bonus = settings.signupBonusCents > 0 ? formatCoins(settings.signupBonusCents) : null;

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <LogoMark className="mx-auto mb-3 h-12 w-12" />
      <h1 className="text-center text-2xl font-bold text-ink">
        สมัครสมาชิก{bonus ? <> รับ <span className="text-gold-ink">{bonus} โทเคน</span></> : null}
      </h1>
      <p className="mt-2 text-center text-sm text-ink-muted">
        สมัครด้วย{isGoogleConfigured() ? " Google หรือ" : ""}อีเมล ไม่มีค่ารายเดือน จ่ายเฉพาะตอนดาวน์โหลด {formatCoins(settings.skinPriceCents)} โทเคนต่อสกิน
      </p>
      <div className="mt-6 space-y-4">
        {isGoogleConfigured() ? (
          <>
            <GoogleButton callbackUrl={callbackUrl} label={bonus ? `สมัครด้วย Google รับ ${bonus} โทเคน` : "สมัครด้วย Google"} />
            <OrDivider />
          </>
        ) : null}
        <RegisterForm callbackUrl={callbackUrl} bonusText={bonus} />
      </div>
      {bonus ? <p className="mt-4 text-center text-xs text-ink-muted">โทเคนที่แจกรับได้ 1 ครั้งต่ออุปกรณ์</p> : null}
    </div>
  );
}
