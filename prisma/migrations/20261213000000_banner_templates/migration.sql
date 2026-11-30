-- Ready-made banner templates ("ป้ายสำเร็จรูป"): a designed picture with empty
-- plates, and slots saying what goes on each plate (positions are fractions of the picture).
CREATE TABLE "BannerTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "slots" JSONB NOT NULL DEFAULT '[]',
    "priceCents" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BannerTemplate_pkey" PRIMARY KEY ("id")
);

INSERT INTO "BannerTemplate" ("id", "name", "imageUrl", "width", "height", "slots", "priceCents", "sortOrder") VALUES
('tpl-purple-gold', 'ม่วงทอง เอนเนอร์จี', '/templates/purple-gold.webp', 1536, 1024, '[{"id": "title", "kind": "text", "field": "title", "style": "gold", "italic": true, "align": "center", "x": 0.2865, "y": 0.0566, "w": 0.4427, "h": 0.0879}, {"id": "card1", "kind": "card", "x": 0.168, "y": 0.2129, "w": 0.1146, "h": 0.3008}, {"id": "card2", "kind": "card", "x": 0.3066, "y": 0.2129, "w": 0.1152, "h": 0.3008}, {"id": "card3", "kind": "card", "x": 0.4473, "y": 0.2129, "w": 0.1152, "h": 0.3008}, {"id": "card4", "kind": "card", "x": 0.5866, "y": 0.2129, "w": 0.1152, "h": 0.3008}, {"id": "card5", "kind": "card", "x": 0.7259, "y": 0.2129, "w": 0.1146, "h": 0.3008}, {"id": "icons", "kind": "icons", "x": 0.2422, "y": 0.5547, "w": 0.5208, "h": 0.0508}, {"id": "price", "kind": "text", "field": "price", "style": "gold", "italic": true, "align": "center", "x": 0.0749, "y": 0.667, "w": 0.3646, "h": 0.127}, {"id": "code", "kind": "text", "field": "code", "style": "neon", "align": "center", "x": 0.5892, "y": 0.6738, "w": 0.3255, "h": 0.0566}, {"id": "stats", "kind": "text", "field": "stats", "style": "white", "align": "center", "x": 0.5892, "y": 0.7324, "w": 0.3255, "h": 0.0547}, {"id": "badge1", "kind": "text", "field": "rank", "style": "gold", "align": "center", "text": "ปลอดภัย 100%", "x": 0.1706, "y": 0.8477, "w": 0.1732, "h": 0.0664}, {"id": "badge2", "kind": "text", "field": "vip", "style": "gold", "align": "center", "text": "ส่งไวทันใจ", "x": 0.4076, "y": 0.8477, "w": 0.1875, "h": 0.0664}, {"id": "badge3", "kind": "text", "field": "detail", "style": "gold", "align": "center", "text": "บริการดีเยี่ยม", "x": 0.6589, "y": 0.8477, "w": 0.1758, "h": 0.0664}]', 0, 1)
ON CONFLICT ("id") DO NOTHING;
