INSERT INTO print_shops (id, name, address, phone, "selfServiceSlug", active, "createdAt", "updatedAt")
VALUES ('seed-shop-001', 'Demo Matbaa', 'Antalya, Türkiye', '+902421234567', 'demo-matbaa', true, NOW(), NOW())
ON CONFLICT DO NOTHING;

INSERT INTO users (id, name, phone, email, "passwordHash", role, active, "printshopId", "createdAt", "updatedAt")
VALUES ('seed-user-001', 'Demo Matbaacı', '+905001234567', 'demo@matbaa.com',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBFDH5IqyoSkxy',
  'PRINTSHOP_OWNER', true, 'seed-shop-001', NOW(), NOW())
ON CONFLICT DO NOTHING;

INSERT INTO templates (id, name, category, "isPublic", "printshopId", "createdAt", "updatedAt")
VALUES
  ('seed-tpl-1', 'Klasik Altın', 'klasik', true, 'seed-shop-001', NOW(), NOW()),
  ('seed-tpl-2', 'Modern Sade', 'modern', true, 'seed-shop-001', NOW(), NOW()),
  ('seed-tpl-3', 'Romantik Pembe', 'romantik', true, 'seed-shop-001', NOW(), NOW()),
  ('seed-tpl-4', 'Geleneksel Kırmızı', 'geleneksel', true, 'seed-shop-001', NOW(), NOW()),
  ('seed-tpl-5', 'Dini Lacivert', 'dini', true, 'seed-shop-001', NOW(), NOW())
ON CONFLICT DO NOTHING;

SELECT 'Seed tamamlandi' AS mesaj;
SELECT COUNT(*) AS sablonlar FROM templates;
