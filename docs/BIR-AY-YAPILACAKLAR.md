# OwnWay — 1 Aylık Yapılacaklar Listesi (8 Kasım → 8 Aralık 2026)

## FAZ 1 — Zemin

| # | İş | Etiket | Gün | P |
|---|----|--------|-----|---|
| 1 | Herkes repoyu kurup çalıştırsın (`npm install`, `.env`, `prisma generate`, Expo SDK 58). `chore/expo-sdk-upgrade` dalını `main`'e birleştirin, `main` korumalı olsun | ORTAK | 0.5 | P0 |
| 2 | **Neon şifresini yenile** (sohbette ve ekran görüntüsünde göründü); yeni şifreyi güvenli kanalla dağıt | VERİ | 0.1 | P0 |
| 3 | TÜBİTAK'ın **gerçek teslim tarihini ve neyin teslim edileceğini** teyit et (sonuç raporu? ek süre?). Bu liste 8 Aralık'a göre kurulu | RAPOR | 0.2 | P0 |
| 4 | **Etik kurul başvurusunu gönder** (en uzun süren iş, hemen başlamalı) | RAPOR | 1.5 | P0 |
| 5 | Takım görev dağılımı + board kurulumu (`gorevler.csv` tabanlı) + haftalık demo günü | ORTAK | 0.3 | P0 |

---

## FAZ 2 — Temeli düzelt

**Güvenlik ve uyum (backend)**

| # | İş | Etiket | Gün | P | Bağımlı |
|---|----|--------|-----|---|---------|
| 6 | `password_hash`'ı `/auth/me`, `/user/profile`, admin kullanıcı listesi yanıtlarından çıkar (`select` ile) | BE | 0.5 | P0 | |
| 7 | `JWT_SECRET` zorunlu (yoksa sunucu başlamasın), token `expiresIn`, `@fastify/rate-limit`, `@fastify/helmet`, CORS whitelist, giriş hatası mesajlarını tekleştir | BE | 2 | P0 | |
| 8 | Rol standardı (enum `STUDENT/ADMIN`), admin seed şifresini `.env`'ye taşı, istemcideki e-posta ile admin kontrolünü kaldır | BE | 1 | P0 | 6 |
| 9 | KVKK API: rıza kaydı tablosu (versiyon + zaman damgası), hesap ve veri silme ucu | BE | 2.5 | P0 | |
| 10 | KVKK ekranları: aydınlatma metni, açık rıza onayı (kayıt öncesi), "bu bir öneridir" uyarıları | FE | 2.5 | P0 | 9 |
| 11 | `API_URL` → `EXPO_PUBLIC_API_URL` (+ `:3000` portu), Google Maps API anahtarı yapılandırması | FE | 1 | P0 | |

**Veri ve model kararı**

| # | İş | Etiket | Gün | P | Bağımlı |
|---|----|--------|-----|---|---------|
| 12 | Canlı veritabanı ile `schema.prisma` senkronu (`prisma db pull`), eski elle `ALTER` değişikliklerini migration'a al, ER diyagramı | VERİ | 1.5 | P0 | |
| 13 | ETL betiklerini ve girdi dosyalarını depoya ekle; tek komutla yeniden üretilebilir yap; veri kaynağı ve tarih belgesi | VERİ | 2 | P0 | 12 |
| 14 | **Model tasarım belgesi:** %50 kişilik / %30 şehir / %20 akademik; formüller, ölçekler, örnek hesap. Danışmana gönder, onay al | BE | 1.5 | P0 | |
| 15 | Altyapı: test çerçevesi (Vitest/Jest + `fastify.inject`), GitHub Actions (lint + typecheck + test), `.env.example`, README yeniden yazımı | BE | 2 | P0 | |

---

## FAZ 3 — Çekirdek öneri motoru

| # | İş | Etiket | Gün | P | Bağımlı |
|---|----|--------|-----|---|---------|
| 16 | `User_Profile`'a `exam_rank`, `exam_type` ekle + migration; kayıt/profil ekranında girişi | BE+FE | 1.5 | P0 | 12, 14 |
| 17 | **Bölümlere Holland (RIASEC) kodu etiketleme** (O\*NET/ESCO eşlemesi veya uzman paneli); danışman onayı | VERİ | 4 | P0 | |
| 18 | Akademik uygunluk skoru: kullanıcı sıralaması ile `base_rank`, sürekli fonksiyon + birim testleri | BE | 2.5 | P0 | 16 |
| 19 | Kişilik–bölüm uyumu (RIASEC profili ↔ bölüm kodu); **meslek adı eşleştirmesini kaldır** + testleri | BE | 3 | P0 | 17 |
| 20 | **Tek öneri servisi:** `test.service.ts`'teki Öklid yolunu sil, üçlü (bölüm/üniversite/şehir) skor, `GET` yan etkisiz | BE | 2 | P0 | 18, 19 |
| 21 | Big Five kısa form (açık lisanslı) — soru seti, puanlama, API ve ekran (MBTI/Strong yerine, gerekçeli sapma) | BE+FE | 3 | P1 | |
| 22 | Şehir kapsamını 7 → en az 30 il, üniversite ve bölüm verisi (2025–2026 YÖK/ÖSYM) | VERİ | 5 | P0 | 13 |
| 23 | Şehir skor yöntemi belgesi (hangi açık veriden, nasıl normalize) + barınma/ulaşım göstergesi | VERİ | 2.5 | P0 | 22 |

---

## FAZ 4 — Ürünü tamamla ve görünür kıl

| # | İş | Etiket | Gün | P | Bağımlı |
|---|----|--------|-----|---|---------|
| 24 | Açıklanabilirlik: yanıtta faktör bazlı döküm (`breakdown`), "neden diğerleri düşük" özeti | BE | 2 | P1 | 20 |
| 25 | **Tercih Listesi backend:** liste, sıralama, onay; PDF üretimi | BE | 4 | P0 | 20 |
| 26 | **Tercih Listesi ekranı + PDF indir/paylaş** | FE | 4 | P0 | 25 |
| 27 | Geri bildirim altyapısı (beğen/kaydet/reddet) + öneri ekranı butonları; basit ağırlık ayarlama betiği ("kendini geliştiren" taahhüdünün kanıtı) | BE+FE | 4 | P1 | 20 |
| 28 | **Yeni tema (Nane Cam) ve ortak bileşenler:** `theme` dosyası, `GlassCard`, `GlowBackground`, yüzen kapsül menü (`expo-blur`, `expo-linear-gradient`) | FE | 3 | P1 | |
| 29 | Öneri sonucu, giriş, kayıt ve Keşfet ekranlarını yeni temaya taşı; Owi karakteri (statik SVG) | FE | 4 | P1 | 28 |
| 30 | `App.js` (523 satır) ve `ProfileScreen` (801 satır) bölünmesi, gezinmenin düzenlenmesi | FE | 3 | P1 | |
| 31 | Birim ve entegrasyon testlerini tamamla (kritik mantık ≥%70 satır kapsama); **Postman koleksiyonu + OpenAPI** | BE | 4 | P0 | 20 |
| 32 | Değerlendirme tasarımı: pilot protokolü, ölçekler (SUS, karar güveni), RIASEC iç tutarlılık (Cronbach α), analiz betiği | VERİ | 3 | P0 | |

---

## FAZ 5 — Dağıt, doğrula, yaz

| # | İş | Etiket | Gün | P | Bağımlı |
|---|----|--------|-----|---|---------|
| 33 | API'yi canlıya al (Render/Railway/Fly), `/health`, ortam ayrımı, Neon yedeği | BE | 2 | P0 | 15 |
| 34 | EAS Build ile Android APK + demo videosu; gerçek cihazda uçtan uca deneme | FE | 2 | P0 | 33 |
| 35 | **Pilot / değerlendirme yürütme.** Etik kurul onayı çıktıysa ≥30 kişi; çıkmadıysa **B planı:** danışman + 3–5 rehber/akademisyenle uzman değerlendirmesi, raporda açıkça etiketlenir | VERİ | 5 | P0 | 4, 32, 34 |
| 36 | Yük testi (k6) ve DB indeksleri; rapordaki 240 ms / 500 eşzamanlı iddiasını gerçek ölçümle düzelt | BE | 2 | P1 | 33 |
| 37 | "%94 doğruluk" iddiasını gerçek bir metrikle yeniden hesapla (uzman sıralaması ile Spearman / ilk-3 isabeti) | VERİ | 2 | P1 | 35 |
| 38 | Hata düzeltme turu (pilot geri bildirimleri), erişilebilirlik kontrolü (kontrast, ekran okuyucu etiketleri) | ORTAK | 3 | P0 | 35 |
| 39 | **Kod dondurma:** `v1.0` etiketi, `main` korumalı | BE | 0.3 | P0 | 38 |

---

## FAZ 6 — Rapor ve kanıt

| # | İş | Etiket | Gün | P | Bağımlı |
|---|----|--------|-----|---|---------|
| 40 | Sonuç raporu: **form başlıklarına birebir** uyumlu; Yöntem ve Algoritma bölümü (14, 20 nolu işler) | RAPOR | 2 | P0 | 39 |
| 41 | Sonuç raporu: Veri ve Bulgular (35, 37) + Güvenlik/KVKK/hukuk (7, 9) | RAPOR | 2 | P0 | 35 |
| 42 | **Gerekçeli sapma bölümü:** MBTI/Strong → Big Five + RIASEC; kadro verisi; mentör modülü; chatbot; pilot yöntemi. Danışman onaylı | RAPOR | 0.5 | P0 | |
| 43 | **Kanıt dosyası:** Çalışma Takvimi A–E her satırın başarı ölçütü ↔ ekran görüntüsü/test çıktısı/commit bağlantısı | RAPOR | 2 | P0 | 39 |
| 44 | Yaygın etki: kısa bildiri taslağı (öneri modeli ve ilk bulgular) | RAPOR | 2 | P1 | 37 |
| 45 | Danışman son onayı, **TÜBİTAK sistemine yükleme** (başvuru sahibi Şeyma Hilal) | RAPOR | 1 | P0 | 40–43 |

---

## Kritik yol (gecikirse tüm teslim kayar)

`4 Etik kurul` → `32 Değerlendirme tasarımı` → `35 Pilot` → `37 Gerçek metrik` → `41 Rapor` → `45 Teslim`

`17 Holland etiketleme` → `19 Kişilik–bölüm uyumu` → `20 Tek öneri servisi` → `25–26 Tercih listesi` → `34 APK`

## Kesilecekler (zaman yetmezse bu sırayla)

1. **Önce:** #44 bildiri taslağı, #36 yük testi, #30 yeniden yapılandırma
2. Sonra: #29 yeni tema taşıması (yalnızca öneri sonucu ekranı kalsın), #27 geri bildirim butonları
3. **Dokunulmaz (P0):** #4, #6–#9, #14, #16–#20, #25–#26, #31, #33–#35, #40–#45

## Dikkat edilecek üç gerçek

* **Etik kurul 1 ayda çıkmayabilir.** B planı (#35) buna göre yazıldı. Raporda "etik kurul sürecindedir, uzman değerlendirmesi yapılmıştır" şeklinde dürüstçe belirtin.
* **#17 (Holland etiketleme) tek kişiye bağlı ve hepsini bekletiyor.** Başlangıçta kişi atayıp Faz 2'de başlatmak en iyisi (listede Faz 3'te ama Faz 2'nin sonunda başlayabilir).
* **Yeni tasarım (#28–#29) P1.** Teslimi tehlikeye atıyorsa önce çekirdeği bitirin, tasarım son haftaya kadar bekleyebilir.
