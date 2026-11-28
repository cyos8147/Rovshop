import type { Metadata } from "next";
import { DecorationAdmin } from "@/components/DecorationAdmin";
import { loadDecorations } from "@/lib/decoration-data";

export const metadata: Metadata = { title: "อุปกรณ์เสริม" };

export default async function AdminDecorationsPage() {
  const items = await loadDecorations();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">อุปกรณ์เสริม</h1>
        <p className="mt-1 text-sm text-ink-muted">
          ป้ายคิล ปุ่ม กรอบ เม็ด และอื่นๆ ที่ลูกค้าเลือกใส่ป้ายได้ในขั้นที่ 2 “อุปกรณ์เสริม” คิดราคาเท่าสกินชิ้นละ 1 รายการ
        </p>
      </div>
      <DecorationAdmin items={items} />
    </div>
  );
}
