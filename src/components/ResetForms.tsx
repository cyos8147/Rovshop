"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordResetAction, resetPasswordAction } from "@/lib/actions/reset";

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, null);
  if (state?.ok) {
    return (
      <div className="card space-y-2 p-6 text-sm">
        <p className="font-semibold text-ink">ถ้าอีเมลนี้มีบัญชีอยู่ เราส่งลิงก์ตั้งรหัสผ่านใหม่ไปให้แล้ว</p>
        <p className="text-ink-muted">เปิดอีเมลแล้วกดลิงก์ภายใน 30 นาที ถ้าไม่เจอ ลองดูในโฟลเดอร์จดหมายขยะ (Spam)</p>
      </div>
    );
  }
  return (
    <form action={action} className="card space-y-4 p-6">
      {state?.error ? <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-400">{state.error}</p> : null}
      <div>
        <label htmlFor="forgot-email" className="mb-1 block text-sm text-ink-muted">อีเมลที่ใช้สมัคร</label>
        <input id="forgot-email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "กำลังส่ง..." : "ส่งลิงก์ตั้งรหัสผ่านใหม่"}
      </button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, null);
  if (state?.ok) {
    return (
      <div className="card space-y-3 p-6 text-sm">
        <p className="font-semibold text-ink">ตั้งรหัสผ่านใหม่แล้ว</p>
        <Link href="/login" className="btn-primary inline-flex w-full justify-center">
          เข้าสู่ระบบ
        </Link>
      </div>
    );
  }
  return (
    <form action={action} className="card space-y-4 p-6">
      {state?.error ? <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-400">{state.error}</p> : null}
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="new-password" className="mb-1 block text-sm text-ink-muted">รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)</label>
        <input id="new-password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" />
      </div>
      <div>
        <label htmlFor="confirm-password" className="mb-1 block text-sm text-ink-muted">ยืนยันรหัสผ่านใหม่</label>
        <input id="confirm-password" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="input" />
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "กำลังบันทึก..." : "ตั้งรหัสผ่านใหม่"}
      </button>
    </form>
  );
}
