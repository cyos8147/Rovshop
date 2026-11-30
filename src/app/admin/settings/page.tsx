import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/SettingsForm";
import { PricingForm } from "@/components/MembershipAdmin";
import { updateHeroArtAction, updatePricingAction } from "@/lib/actions/membership";
import { HeroArtForm } from "@/components/HeroArtForm";
import { isSlipVerificationConfigured } from "@/lib/slip";
import { isGoogleConfigured } from "@/lib/bonus";
import { isMailConfigured } from "@/lib/mail";

// What is switched on by keys in Render → Environment (none are typed here, for safety).
function Systems({ bonus }: { bonus: boolean }) {
  const rows: [string, boolean, string, string][] = [
    ["ตรวจสลิปอัตโนมัติ (SlipOK)", isSlipVerificationConfigured(), "สลิปที่ถูกต้องเติมโทเคนให้ลูกค้าทันที ไม่ต้องกดอนุมัติ", "ใส่ SLIPOK_BRANCH_ID และ SLIPOK_API_KEY"],
    ["เข้าสู่ระบบด้วย Google", isGoogleConfigured(), "ลูกค้ากดปุ่ม Google สมัครและเข้าสู่ระบบได้ทันที", "ใส่ GOOGLE_CLIENT_ID และ GOOGLE_CLIENT_SECRET"],
    ["ลืมรหัสผ่าน (ส่งอีเมล)", isMailConfigured(), "ลูกค้าขอลิงก์ตั้งรหัสผ่านใหม่ทางอีเมลได้เอง", "ใส่ SMTP_USER และ SMTP_PASS (รหัสผ่านสำหรับแอปของ Gmail)"],
    ["แจกโทเคนตอนสมัคร", bonus, "สมาชิกใหม่ได้โทเคนฟรีครั้งแรก (ทั้งสมัครด้วยอีเมลและ Google)", "ตั้งจำนวนที่ช่อง โบนัสสมัครสมาชิก ด้านล่าง"],
  ];
  return (
    <div className="card mt-6 max-w-xl space-y-3 p-5">
      <h2 className="font-semibold text-ink">ระบบอัตโนมัติ</h2>
      <ul className="space-y-2.5 text-sm">
        {rows.map(([name, on, what, how]) => (
          <li key={name} className="flex gap-3">
            <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${on ? "bg-emerald-500" : "bg-zinc-400"}`} aria-hidden />
            <span>
              <span className="font-semibold text-ink">{name}</span>{" "}
              <span className={on ? "text-emerald-500" : "text-ink-muted"}>{on ? "เปิดอยู่" : "ปิดอยู่"}</span>
              <span className="block text-xs text-ink-muted">{on ? what : `เปิดได้ที่ Render → Environment: ${how}`}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const metadata: Metadata = { title: "ตั้งค่าร้าน" };

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink">ตั้งค่าร้าน</h1>
      <p className="mt-1 text-sm text-ink-muted">
        ช่องทางติดต่อแอดมิน (แสดงท้ายเว็บ หน้าเงื่อนไขการใช้บริการ และนโยบายความเป็นส่วนตัว) พร้อมราคาโทเคนและการรับเงินด้านล่าง
      </p>
      <Systems bonus={settings.signupBonusCents > 0} />
      <div className="mt-6 max-w-xl">
        <SettingsForm defaultContactUrl={settings.contactUrl} />
      </div>
      <div className="mt-6 max-w-xl">
        <HeroArtForm action={updateHeroArtAction} currentUrl={settings.heroArtUrl ?? null} />
      </div>
      <div className="mt-6 max-w-xl">
        <PricingForm
          action={updatePricingAction}
          slipAutoVerify={isSlipVerificationConfigured()}
          defaults={{
            promptpayId: settings.promptpayId,
            promptpayName: settings.promptpayName,
            skinPriceCents: settings.skinPriceCents,
            noWatermarkCents: settings.noWatermarkCents,
            skinPriceFullCents: settings.skinPriceFullCents,
            noWatermarkFullCents: settings.noWatermarkFullCents,
            planFullPrice: settings.planFullPrice,
            signupBonusCents: settings.signupBonusCents,
            minTopup: settings.minTopup,
            maxTopup: settings.maxTopup,
            topupPresets: settings.topupPresets,
            planPrice: settings.planPrice,
            planDays: settings.planDays,
          }}
        />
      </div>
    </div>
  );
}
