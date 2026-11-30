-- Start the backgrounds and character pictures over: the admin re-adds them per hero.
-- Frames are kept.
DELETE FROM "ShopItem" WHERE "kind" IN ('BACKGROUND', 'HERO');
