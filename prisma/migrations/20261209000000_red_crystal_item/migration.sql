-- The red stone added as "ลูกแก้วแดง" is the game's red diamond (เพชรแดง).
-- Only rename it if an admin has not renamed it already.
UPDATE "Decoration" SET "name" = 'เพชรแดง' WHERE "id" = 'deco-item-001' AND "name" = 'ลูกแก้วแดง';

-- The real red crystal (ลูกแก้วแดง).
INSERT INTO "Decoration" ("id", "kind", "name", "imageUrl") VALUES
('deco-item-004', 'ITEM', 'ลูกแก้วแดง', '/decorations/item/red-crystal.webp')
ON CONFLICT ("id") DO NOTHING;
