"use client";

import { useActionState } from "react";
import { addExpenseAction } from "@/lib/actions/expenses";
import type { AdminFormState } from "@/lib/actions/membership";

export function ExpenseForm({ categories, today }: { categories: string[]; today: string }) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(addExpenseAction, {});
  return (
    <form action={formAction} className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-[9rem_1fr_8rem]">
        <input name="date" type="date" defaultValue={today} aria-label="วันที่" className="input" />
        <select name="category" aria-label="หมวด" className="input" defaultValue={categories[0]}>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input name="amount" type="number" min="0" step="0.01" placeholder="จำนวนเงิน (บาท)" aria-label="จำนวนเงิน" className="input" />
      </div>
      <div className="flex flex-wrap gap-2">
        <input name="note" maxLength={200} placeholder="รายละเอียด เช่น Render เดือน พ.ย." aria-label="รายละเอียด" className="input min-w-0 flex-1" />
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "กำลังบันทึก..." : "บันทึกรายจ่าย"}
        </button>
      </div>
      {state.error ? <p className="text-sm text-rose-300">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-emerald-300">{state.success}</p> : null}
    </form>
  );
}
