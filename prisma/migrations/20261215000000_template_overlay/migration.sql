-- Templates that are only a frame and plates (see-through background): a plate
-- is shown only when the customer has something to put on it.
ALTER TABLE "BannerTemplate" ADD COLUMN "overlay" BOOLEAN NOT NULL DEFAULT false;
