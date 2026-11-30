-- Items a customer can show with a quantity on the banner (files in public/decorations/item).
INSERT INTO "Decoration" ("id", "kind", "name", "imageUrl") VALUES
('deco-item-001', 'ITEM', 'ลูกแก้วแดง', '/decorations/item/red-orb.webp'),
('deco-item-002', 'ITEM', 'บัตรเปลี่ยนชื่อ', '/decorations/item/name-card.webp'),
('deco-item-003', 'ITEM', 'คูปอง', '/decorations/item/coupon.webp')
ON CONFLICT ("id") DO NOTHING;
