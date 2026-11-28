"use client";

import { useActionState, useTransition } from "react";
import type { AdminFormState } from "@/lib/actions/membership";

type FormAction = (prev: AdminFormState, formData: FormData) => Promise<AdminFormState>;

function Message({ state }: { state: AdminFormState }) {
  if (state.error) return <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{state.error}</p>;
  if (state.success) return <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{state.success}</p>;
  return null;
}

export function MemberProfileForm({
  action,
  member,
}: {
  action: FormAction;
  member: { name: string; email: string; phone: string | null; adminNote: string | null };
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm text-ink-muted">
          ชื่อ
          <input name="name" defaultValue={member.name} className="input mt-1" />
        </label>
        <label className="text-sm text-ink-muted">
          อีเมล (ใช้เข้าสู่ระบบ)
          <input name="email" type="email" defaultValue={member.email} className="input mt-1" />
        </label>
        <label className="text-sm text-ink-muted">
          เบอร์โทร
          <input name="phone" defaultValue={member.phone ?? ""} className="input mt-1" />
        </label>
      </div>
      <label className="block text-sm text-ink-muted">
        บันทึกของแอดมิน (ลูกค้าไม่เห็น)
        <textarea name="adminNote" defaultValue={member.adminNote ?? ""} rows={2} className="input mt-1" />
      </label>
      <Message state={state} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
      </button>
    </form>
  );
}

export function MemberPasswordForm({ action }: { action: FormAction }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <input name="password" minLength={8} maxLength={72} placeholder="รหัสผ่านใหม่ อย่างน้อย 8 ตัว" className="input max-w-xs" autoComplete="off" />
        <button type="submit" disabled={pending} className="btn-secondary">
          {pending ? "กำลังตั้ง..." : "ตั้งรหัสผ่านใหม่"}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function MemberPlanForm({ action }: { action: FormAction }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <input name="days" type="number" min={0} max={3650} defaultValue={30} aria-label="จำนวนวัน" className="input w-24" />
        <span className="text-sm text-ink-muted">วัน</span>
        <button type="submit" disabled={pending} className="btn-secondary">
          เพิ่มวันรายเดือน
        </button>
        <span className="text-xs text-ink-muted">ใส่ 0 = ยกเลิกรายเดือนทันที</span>
      </div>
      <Message state={state} />
    </form>
  );
}

export function ConfirmButton({
  action,
  label,
  confirm,
  danger = false,
}: {
  action: () => Promise<void>;
  label: string;
  confirm: string;
  danger?: boolean;
}) {
  const [busy, start] = useTransition();
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        if (window.confirm(confirm)) start(() => action());
      }}
      className={danger ? "btn-danger" : "btn-secondary"}
    >
      {busy ? "กำลังทำ..." : label}
    </button>
  );
}
