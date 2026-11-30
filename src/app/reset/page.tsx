import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { ResetForm } from "@/components/ResetForms";

export const metadata: Metadata = { title: "ตั้งรหัสผ่านใหม่", robots: { index: false } };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <LogoMark className="mx-auto mb-3 h-12 w-12" />
      <h1 className="text-center text-2xl font-bold text-ink">ตั้งรหัสผ่านใหม่</h1>
      <div className="mt-6">
        {token ? (
          <ResetForm token={token} />
        ) : (
          <p className="card p-6 text-sm text-ink-muted">
            ลิงก์ไม่ครบ กรุณาเปิดจากอีเมลอีกครั้ง หรือ{" "}
            <Link href="/forgot" className="text-gold-ink hover:underline">
              ขอลิงก์ใหม่
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
