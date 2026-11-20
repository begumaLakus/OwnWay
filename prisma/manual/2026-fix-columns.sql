-- Elle uygulanmış sütun genişletmeleri (eski fix_cols.js betiğinin SQL karşılığı).
--
-- NOT (şema kayması): Canlı veritabanında bu iki değişiklik zaten uygulanmıştı,
-- ancak prisma/schema.prisma ile prisma/migrations/0001_baseline eski boyutları
-- (dept_type VARCHAR(10), role VARCHAR(20)) tutuyordu. schema.prisma artık DB ile
-- uyumludur; yeni bir ortamda DB'yi sıfırdan kurarken bu dosyayı çalıştırın ya da
-- eşdeğer bir Prisma migration'ı üretin. Canlı DB'de TEKRAR çalıştırmak zararsızdır
-- (aynı boyuta genişletir) ama gerekli değildir.

ALTER TABLE user_profiles ALTER COLUMN dept_type TYPE VARCHAR(100);
ALTER TABLE users         ALTER COLUMN role      TYPE VARCHAR(50);

-- Kontrol:
-- SELECT column_name, character_maximum_length
-- FROM information_schema.columns
-- WHERE table_name = 'user_profiles'
-- ORDER BY ordinal_position;
