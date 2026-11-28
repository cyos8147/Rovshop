-- AlterTable: "was" prices shown struck through next to the current price.
ALTER TABLE "Settings" ADD COLUMN "planFullPrice" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "noWatermarkFullCents" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "skinPriceFullCents" INTEGER NOT NULL DEFAULT 0;

-- No watermark: 20 tokens, down from 30 (the shop owner's launch offer).
UPDATE "Settings" SET "noWatermarkFullCents" = 3000 WHERE "id" = 'main';
