-- AlterTable: editable top-up range and quick amounts; new default for "no watermark".
ALTER TABLE "Settings" ADD COLUMN "maxTopup" INTEGER NOT NULL DEFAULT 5000,
ADD COLUMN "topupPresets" TEXT NOT NULL DEFAULT '20,50,100,300',
ALTER COLUMN "noWatermarkCents" SET DEFAULT 2000;

-- The prices the shop owner chose (Nov 2026): 0.3 token per skin, 20 tokens
-- for no watermark, monthly plan 199 tokens for 30 days. Editable afterwards
-- in /admin/settings.
UPDATE "Settings" SET "skinPriceCents" = 30, "noWatermarkCents" = 2000, "planPrice" = 199, "planDays" = 30 WHERE "id" = 'main';
