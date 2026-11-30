import { LogoMark } from "@/components/Logo";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";
import { sanitizeCallbackUrl } from "@/lib/callback-url";
import { GoogleButton, OrDivider } from "@/components/GoogleButton";
import { isGoogleConfigured } from "@/lib/bonus";

const ERRORS: Record<string, string> = {
  google: "เข้าสู่ระบบด้วย Google ไม่สำเร็จ กรุณาลองใหม่",
  suspended: "บัญชีนี้ถูกระงับ กรุณาติดต่อแอดมิน",
  OAuthAccountNotLinked: "เข้าสู่ระบบด้วย Google ไม่สำเร็จ กรุณาลองใหม่",
};

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const error = sp.error ? (ERRORS[sp.error] ?? "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่") : null;
  // /account forwards admins on to /admin.
  const callbackUrl = sanitizeCallbackUrl(sp.callbackUrl, "/account");

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <LogoMark className="mx-auto mb-3 h-12 w-12" />
      <h1 className="text-center text-2xl font-bold text-ink">เข้าสู่ระบบ</h1>
      <div className="mt-6 space-y-4">
        {error ? <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-400">{error}</p> : null}
        {isGoogleConfigured() ? (
          <>
            <GoogleButton callbackUrl={callbackUrl} />
            <OrDivider />
          </>
        ) : null}
        <LoginForm callbackUrl={callbackUrl} />
        <p className="text-right text-sm">
          <Link href="/forgot" className="text-ink-muted hover:text-gold-ink hover:underline">
            ลืมรหัสผ่าน?
          </Link>
        </p>
      </div>
      <p className="mt-4 text-center text-sm text-ink-muted">
        ยังไม่มีบัญชี?{" "}
        <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl === "/account" ? "/sort" : callbackUrl)}`} className="text-gold-ink hover:underline">
          สมัครสมาชิก
        </Link>
      </p>
    </div>
  );
}
