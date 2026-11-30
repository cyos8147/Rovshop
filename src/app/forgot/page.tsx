import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { ForgotForm } from "@/components/ResetForms";
import { GoogleButton } from "@/components/GoogleButton";
import { isGoogleConfigured } from "@/lib/bonus";

export const metadata: Metadata = { title: "ลืมรหัสผ่าน" };

export default function ForgotPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <LogoMark className="mx-auto mb-3 h-12 w-12" />
      <h1 className="text-center text-2xl font-bold text-ink">ลืมรหัสผ่าน</h1>
      <p className="mt-2 text-center text-sm text-ink-muted">ใส่อีเมลที่ใช้สมัคร เราจะส่งลิงก์ตั้งรหัสผ่านใหม่ไปให้</p>
      <div className="mt-6 space-y-4">
        <ForgotForm />
        {isGoogleConfigured() ? (
          <div className="space-y-2 text-center text-xs text-ink-muted">
            <p>สมัครด้วยอีเมล Gmail? เข้าด้วย Google ได้เลย ไม่ต้องใช้รหัสผ่าน</p>
            <GoogleButton callbackUrl="/account" />
          </div>
        ) : null}
      </div>
      <p className="mt-4 text-center text-sm text-ink-muted">
        นึกออกแล้ว?{" "}
        <Link href="/login" className="text-gold-ink hover:underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    </div>
  );
}
