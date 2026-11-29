-- The OSCAR backgrounds that were made by code (public/backgrounds/oscar-*.jpg)
-- are withdrawn from the shop; backgrounds are now only pictures the admin uploads.
DELETE FROM "ShopItem" WHERE "kind" = 'BACKGROUND' AND "imageUrl" LIKE '/backgrounds/oscar-%';
