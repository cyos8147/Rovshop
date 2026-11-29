import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { getSettings } from "@/lib/settings";
import { BANNER_KEEP_DAYS } from "@/lib/retention";

export const metadata: Metadata = { title: "นโยบายความเป็นส่วนตัว" };

// Short notice: keeps the points PDPA asks a notice to cover (data, purposes,
// recipients by type, retention, rights, contact) in general terms. Have the
// wording reviewed by someone qualified in Thai PDPA.
export default async function PrivacyPage() {
  const { contactUrl } = await getSettings();
  const contact = contactUrl ? (
    <a href={contactUrl} target="_blank" rel="noopener noreferrer" className="text-gold-ink hover:underline">
      ช่องทางติดต่อแอดมิน
    </a>
  ) : (
    "ช่องทางติดต่อแอดมินที่ระบุบนเว็บไซต์"
  );

  return (
    <LegalPage
      title="นโยบายความเป็นส่วนตัว"
      updated="28 พฤศจิกายน 2569"
      intro={
        <p>
          OSCAR Gaming images (&quot;เรา&quot;) เก็บและใช้ข้อมูลส่วนบุคคลเท่าที่จำเป็นต่อการให้บริการ ตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล
          พ.ศ. 2562 การใช้บริการถือว่าคุณรับทราบนโยบายนี้
        </p>
      }
      sections={[
        {
          title: "ข้อมูลที่เราเก็บ",
          items: [
            "ข้อมูลบัญชี เช่น ชื่อ อีเมล เบอร์โทร และรหัสผ่าน (เข้ารหัสก่อนบันทึก)",
            "ข้อมูลการชำระเงินและการใช้งาน เช่น สลิปโอนเงิน ยอดโทเคน และประวัติการเติมโทเคนและดาวน์โหลด",
            "ข้อมูลทางเทคนิคที่จำเป็นต่อการเข้าสู่ระบบและความปลอดภัย เช่น คุกกี้และหมายเลข IP",
            `รูปป้ายที่ซื้อแล้ว เพื่อให้ดาวน์โหลดซ้ำได้ ${BANNER_KEEP_DAYS} วัน ส่วนรูปและข้อความระหว่างทำป้ายเก็บไว้ในเบราว์เซอร์ของคุณ`,
          ],
        },
        {
          title: "เราใช้ข้อมูลเพื่อ",
          items: [
            "ให้บริการ ดูแลบัญชี และตรวจสอบการชำระเงิน",
            "ป้องกันการทุจริตและการใช้งานที่ผิดเงื่อนไข",
            "ปฏิบัติตามกฎหมาย และพัฒนาบริการของเรา",
          ],
        },
        {
          title: "การเปิดเผยและการเก็บรักษา",
          items: [
            "เราอาจใช้ผู้ให้บริการภายนอกเท่าที่จำเป็นต่อการให้บริการ เช่น ระบบจัดเก็บข้อมูลและระบบตรวจสอบการชำระเงิน",
            "เราเก็บข้อมูลบัญชีตลอดที่บัญชียังใช้งาน หรือเท่าที่จำเป็นตามกฎหมาย",
            `รูปป้ายที่ซื้อลบอัตโนมัติเมื่อครบ ${BANNER_KEEP_DAYS} วันนับจากวันซื้อ หรือเมื่อปิดบัญชี`,
          ],
        },
        {
          title: "สิทธิ์ของคุณ",
          items: [
            <>คุณใช้สิทธิ์ตามกฎหมาย เช่น ขอเข้าถึง แก้ไข หรือลบข้อมูล ได้โดยติดต่อผ่าน{contact}</>,
            "เราอาจปรับปรุงนโยบายนี้ได้ตามความเหมาะสม โดยแสดงวันที่ปรับปรุงล่าสุดไว้ด้านบน",
          ],
        },
      ]}
    />
  );
}
