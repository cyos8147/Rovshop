-- ลูกแก้วแดง is the red gem on a gold shield, not the long red crystal.
UPDATE "Decoration" SET "imageUrl" = '/decorations/item/red-glass-orb.webp'
WHERE "id" = 'deco-item-004' AND "imageUrl" = '/decorations/item/red-crystal.webp';
