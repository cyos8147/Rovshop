-- The 12 attack buttons whose names were cut off in the first screenshots.
INSERT INTO "Decoration" ("id", "kind", "name", "imageUrl") VALUES
('deco-button-073', 'BUTTON', 'Natalya', '/decorations/button/natalya.webp'),
('deco-button-074', 'BUTTON', 'Paine', '/decorations/button/paine.webp'),
('deco-button-075', 'BUTTON', 'Tachi', '/decorations/button/tachi.webp'),
('deco-button-076', 'BUTTON', 'Yue ECHO', '/decorations/button/yue-echo.webp'),
('deco-button-077', 'BUTTON', 'Zanis Ablaze', '/decorations/button/zanis-ablaze.webp'),
('deco-button-078', 'BUTTON', 'Alice Sailor', '/decorations/button/alice-sailor.webp'),
('deco-button-079', 'BUTTON', 'Bolt Baron Auto', '/decorations/button/bolt-baron-auto.webp'),
('deco-button-080', 'BUTTON', 'Butterfly Evo', '/decorations/button/butterfly-evo.webp'),
('deco-button-081', 'BUTTON', 'Butterfly Sunken', '/decorations/button/butterfly-sunken.webp'),
('deco-button-082', 'BUTTON', 'Eland''orr Dreamliner', '/decorations/button/eland-orr-dreamliner.webp'),
('deco-button-083', 'BUTTON', 'Eland''orr Tuxedo', '/decorations/button/eland-orr-tuxedo.webp'),
('deco-button-084', 'BUTTON', 'Enzo Kurapika', '/decorations/button/enzo-kurapika.webp')
ON CONFLICT ("id") DO NOTHING;

-- The hero is Paine (misread as "Raine" from a cut-off name). Only if an admin has not renamed it.
UPDATE "Decoration" SET "name" = 'Paine Megumi' WHERE "id" = 'deco-button-051' AND "name" = 'Raine Megumi';
