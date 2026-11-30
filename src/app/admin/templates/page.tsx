import type { Metadata } from "next";
import { TemplateAdmin } from "@/components/TemplateAdmin";
import { loadTemplates } from "@/lib/template-data";

export const metadata: Metadata = { title: "เทมเพลตป้าย" };

export default async function AdminTemplatesPage() {
  const templates = await loadTemplates(true);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">เทมเพลตป้าย (ป้ายสำเร็จรูป)</h1>
        <p className="mt-1 text-sm text-ink-muted">
          รูปแบบป้ายที่ลูกค้าเลือกแล้วกรอกข้อมูลอย่างเดียว · อัปโหลดรูปแบบว่าง ระบบหาช่องให้ ปรับว่าช่องไหนใส่อะไร ตั้งราคา แล้วเปิดให้ลูกค้าใช้
        </p>
      </div>
      <TemplateAdmin templates={templates} />
    </div>
  );
}
