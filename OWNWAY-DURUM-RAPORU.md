# OwnWay — Proje Durum Raporu

**Tarih:** 8 Kasım 2026 · **Hazırlayan:** Claude (kod incelemesi + diploma/TÜBİTAK raporu karşılaştırması)
**Kapsam:** `D:\ownway` deposunun (main dalı, son commit 12 Haziran 2026) tam okuması ve `ownway-sonuc.docx` ile karşılaştırması.

> **Dürüstlük notu.** Bu rapor kodu **okuyarak** hazırlandı. Uygulamayı çalıştırmadım (bağımlılıklar kurulu değil, `.env`/Neon bağlantısı elimde yok). Veritabanının gerçek içeriğini görmedim. "Çalışıyor" dediğim yerlerde bunun kaynağı kod okumasıdır, canlı test değil. Ayrıca **TÜBİTAK 2209-A başvuru formunu (taahhüt edilen iş paketleri, takvim, bütçe) görmedim**; "vaat" kısmı yalnızca diploma raporuna ve README'ye dayanıyor. Başvuru formu ve varsa ara rapor verilirse Bölüm 5 kesinleştirilir.

---

## 0. Projenin amacı ve hedefleri

**Ana amaç.** Üniversite ve bölüm tercih sürecinde öğrencilerin karar vermesini destekleyen, mobil tabanlı, kişiselleştirilmiş ve açıklanabilir bir karar destek sistemi. Tercihi yalnızca puan/sıralamaya indirgemez; **kişilik (Holland RIASEC), ilgi alanı, yaşam tarzı, şehir ve bütçeyi** birlikte değerlendirir. Kuramsal dayanak: Kişi-Çevre Uyumu (P-E Fit), Holland kuramı, Big Five temelli tercih modelleri.

**Çözmeyi hedeflediği sorun.** Yanlış bölüm tercihi → akademik tatminsizlik, bölüm değiştirme/terk, kariyer uyumsuzluğu. Rehberlik hizmetine erişim eşitsiz. Mevcut "tercih robotları" yalnızca sayısal sıralama kullanıyor.

**Raporda ve README'de ilan edilen hedefler**

| # | Hedef |
|---|-------|
| H1 | Kişilik/ilgi alanını ölçen psikometrik veri toplama ve değerlendirme altyapısı (RIASEC) |
| H2 | Kişilik + ilgi + bağlam (şehir, bütçe, akademik) değişkenlerini birlikte kullanan **hibrit öneri motoru** (yaşam tarzı %40, akademik %40, finansal %20) |
| H3 | **Açıklanabilir** öneri: her sonuç "neden" bilgisiyle gelir |
| H4 | Android + iOS çalışan çapraz platform mobil uygulama (React Native/Expo) |
| H5 | Ölçeklenebilir, modüler backend (Node.js/Fastify, PostgreSQL/Prisma) |
| H6 | Harita tabanlı şehir keşfi, şehir → üniversite → bölüm bilgisi |
| H7 | Bilgi yükünü azaltmak; gerçek kullanıcıların kullanabileceği işlevsel ürün |
| H8 | Güvenlik/gizlilik: JWT, bcrypt, RBAC, veri minimizasyonu, KVKK uyumu |
| H9 | Gelecek: kullanıcı ağırlıklandırma, karşılaştırma ekranı, filtre/sıralama, chatbot, geri bildirimle öğrenme, PDF çıktı, pilot test |

**Ekip:** Melike Arslan (backend/auth/admin), Begüm Alakuş (backend/öneri), Nisa Çibik (veritabanı/ETL), Şeyma Hilal Yeşildal (frontend). Danışman: Doç. Dr. Aykut Karakaya.

---

## 1. Bugün neredeyiz? (Özet)

* **Son commit: 12 Haziran 2026** (yaklaşık 5 ay önce). Depo 56 commit, 7 dal. Dört kişinin de katkısı görünüyor.
* **Ürün: çalışan bir MVP prototipi.** Kayıt/giriş → şehir testi (12 soru) → 3 şehir önerisi → RIASEC testi (48 soru) → 3 meslek → harita + şehir/üniversite/bölüm detayı → profil → admin paneli. Kod bu akışın tamamını içeriyor.
* **Raporun en büyük iddiası ile kodun gerçeği arasında fark var:** Raporda "yaşam %40 + akademik %40 + finansal %20" model vaat edildi. **Kodda akademik bileşen hiç yok** (`exam_rank` şemada yok, ağırlıklar yaşam %70 / finansal %30). RIASEC sonucu da bölüm önerisini fiilen etkilemiyor (bkz. 2.4).
* **Hiç test yok, CI yok, dağıtım yok.** Mobil uygulama sabit bir LAN IP'sine (`10.37.84.55`) bağlı; yani sadece sizin yerel ağınızda çalıştı.
* **Veri çok dar:** yalnızca **7 şehir** (ETL'de sabit `CITY_MAP`). Türkiye'de 81 il, ~200 üniversite var.
* **Yasal/etik zorunluluklar yapılmamış:** KVKK aydınlatma/rıza yok, etik kurul onayı yok (raporun kendisi bunu "en kritik eksiklik" diye yazıyor). Bu, TÜBİTAK tarafında da risk.

**Genel olgunluk (benim değerlendirmem):** Mimari iskelet iyi, ürün akışı uçtan uca var. Ancak "araştırma kalitesinde doğrulanmış karar destek sistemi" olmaktan uzak; şu an **demo-seviye MVP (TRL 4)**. Rapordaki TRL iddialarının üstünde.

---

## 2. Kod değerlendirmesi (rapordan bağımsız, sıfırdan bakış)

### 2.1 Mimari ve yapı — Artılar
* Backend modüler: `auth, admin, user, university, recommendation, test, career`. Route → controller → service → repository katmanlaması çoğu modülde var.
* TypeScript + Fastify 5 + Prisma + Zod: modern ve doğru seçimler.
* Merkezi hata yöneticisi (`AppError`, Zod hatası → 400).
* Şema 3NF'e yakın, cascade silme ilişkileri doğru kurulmuş. Prisma migration var (`0001_baseline`).
* Mobil: Expo SDK 54, `expo-secure-store` ile token saklama (AsyncStorage'dan daha doğru), axios interceptor ile otomatik `Authorization`.
* Admin paneli (kullanıcı/şehir/üniversite/bölüm CRUD, istatistik) gerçekten uygulanmış; RBAC (`adminOnly`) var. Bu, rapordaki "dinamik içerik yönetimi" iddiasını karşılıyor.
* ETL: veri yükleme için ayrı Python betikleri (şehir skorları, üniversite, bölüm) — veri hattı fikri doğru.
* Her öneri `explanations[]` ile geliyor — açıklanabilirlik iskeleti var.
* Önerilerde şehir bazında tekilleştirme yapılmış (aynı şehir listeyi doldurmasın diye) — iyi bir ürün kararı.

### 2.2 Eksikler ve hatalar (öncelik sırasıyla)

**A. Güvenlik (derhâl)**
1. `JWT_SECRET` yoksa `"defaultsecret"`'e düşüyor (`src/config/env.ts`). Üretimde `.env` eksikse herkes token üretebilir. Fail-fast olmalı.
2. JWT'ye **süre (`expiresIn`) verilmemiş** → token ömürsüz.
3. CORS `origin: true` (her yere açık). Rate limiting yok → giriş/kayıt brute-force'a açık. HTTP güvenlik başlıkları (helmet) yok.
4. `seed-admin.js` içinde **`admin@gmail.com / admin123`** sabit; `App.js` de `email === 'admin@gmail.com'` ile ADMIN ekranını açıyor. Admin kontrolü istemcide e-postaya bakıyor (backend yine RBAC uyguluyor, ama kötü örüntü).
5. Kayıtta rol `"student"`, seed/admin kontrolünde `"USER"`/`"ADMIN"`; şema varsayılanı `"USER"`. Rol adları tutarsız.
6. Şifre kuralı yalnızca "en az 6 karakter". Kayıt sonrası otomatik giriş akışı ayrı bir login çağrısı yapıyor (iki istek).
7. Hata mesajları kullanıcıyı sızdırıyor: giriş "Kullanıcı bulunamadı" (404) / "Hatalı şifre" (401) ayrımı → e-posta enumerasyonu.
8. Hassas/özel nitelikli veriler (psikometrik skorlar, kişilik tipi, finansal durum) düz metin. `me` ve profil uçları tüm kullanıcı nesnesini döndürüyor; `password_hash` yanıta girip girmediği `getUserWithProfile` içinde `select` ile engellenmemiş — **`include` kullanıldığı için `password_hash` `/auth/me` yanıtında dönüyor olabilir** (kodu okuyarak çıkardım, çalıştırıp doğrulamadım; öncelikle kontrol edilmeli).
9. İyi haber: depo geçmişinde gerçek bir veritabanı şifresi/API anahtarı bulamadım (`.env` hariç tutulmuş, yalnızca bir yer tutucu `DATABASE_URL` görüldü).

**B. Doğruluk / mantık**
1. **İki ayrı şehir eşleştirme algoritması var.**
   * `test.service.ts` (şehir testi gönderimi): **Öklid mesafesi**, en düşük mesafe en iyi; `match_score` olarak ham mesafe dönüyor (yüzde değil).
   * `recommendation.logic.ts`: **Kosinüs benzerliği** + finansal skor.
   Rapor kosinüs benzerliğini anlatıyor; ama mobil uygulama skorları `/user/test-scores`'a gönderiyor (yalnızca kaydediyor), öneri `/recommendation/me` ile kosinüsten geliyor. `test.service.ts` fiilen kullanılmıyor olabilir (ölü/çakışan kod). Tek algoritmaya indirilmeli.
2. **Akademik skor yok** (raporun en büyük sapması). `User_Profile`'da `exam_rank`/`net` yok; `Department.base_rank`/`base_score` var ama kullanıcı tarafı olmadığı için hiç kıyaslanmıyor.
3. **Meslek → bölüm bağı kırık.** Servis, meslek adını (`"Yazılım Mühendisi"`) `dept_name`'de `contains` ile arıyor. Bölüm adı "Bilgisayar Mühendisliği" olduğu için neredeyse hiç eşleşmez → kod sessizce **tüm bölümleri** değerlendirmeye düşüyor (fallback). Yani RIASEC sonucu bölüm önerisini pratikte etkilemiyor. Raporun "kişilik+ilgi+bağlam bütünleşik" iddiası burada boşta kalıyor.
4. **RIASEC → meslek eşlemesi çok zayıf:** `jobDatabase` yalnızca 8 ikili kombinasyon içeriyor (6 tipten 15 olası çift). Kalan her kombinasyon `"Genel Sektör Danışmanı"` döndürüyor. Üstelik envanterin sadece **ilk iki** baskın tipine bakıyor; 3 harfli Holland kodu (RIA gibi) kullanılmıyor. Meslek listesi kodda sabit (`JobScreen.js`'de ayrıca 27 meslek kartı var) — veritabanı veya O*NET/ESCO gibi bir kaynağa bağlı değil.
5. **Ölçek tutarsızlıkları.** Şehir testi 12 soru, `total=12` ile bölüyor ama her kategori max 12 değil ~3 soruda toplanır (yorum "8 soru" diyor): yüzdeler anlamlı değil, tipik değer ~%25. Kosinüs ölçekten bağımsız olduğu için sonuç bozulmuyor ama ekranda gösterilen yüzdeler yanıltıcı. Öklid yolu ise 0–1 → ×5 varsayıyor.
6. **Finansal skor** eşikleri (`cost <= 2.5/3.0/3.5/4.0`) elle seçilmiş sihirli sayılar; `total_cost_index` ölçeği ve kaynağı belgelenmemiş. Şema'daki `budget_level` enum'ı tanımlı ama hiç kullanılmıyor.
7. **Veri kalitesi/tutarlılık:** Kullanıcı yalnızca bir `User_Test_Score` tutuyor (rapor "geçmiş kayıtlar silinmez" diyor; kodda `deleteMany` ile eski öneriler siliniyor). Yani rapor 2.2.2'deki "her analiz ayrı kayıt" iddiası **kodla çelişiyor**.
8. Kayıt şeması `personality_type` için `Analizci/Kaşif/Diplomat/Yönetici` bekliyor; kariyer testi ise `REALISTIC` vb. yazıyor. İki farklı sözlük.

**C. Kod kalitesi**
* **Hiç test yok** (birim/entegrasyon). Raporda "birim ve entegrasyon testleri yapıldı" deniyor; depoda tek bir test dosyası, test runner veya CI yapılandırması yok.
* Çok sayıda `// @ts-ignore` (Prisma model adı büyük/küçük harf sorunu). Aslında şemada model adlarını PascalCase tek kelimeye (`UserProfile` + `@@map`) çevirince bu tamamen kalkar.
* `test.service.ts` kendi `new PrismaClient()`'ını açıyor (diğerleri `config/prisma`'dan alıyor) → gereksiz ikinci bağlantı havuzu.
* Kontrolcüler arasında tutarsız hata yönetimi (bazı yerler `try/catch` ile `500` döner, bazıları global handler'a bırakır); yanıt biçimi her yerde aynı değil (`error` vs `message`).
* Girdi doğrulama yalnızca auth'ta Zod; diğer modüllerde Fastify JSON-şema veya hiç yok (`PUT /user/profile`, admin uçları).
* Admin uçlarında sayfalama yok; öneri `take: 200` ile sınırlı ama sıralama deterministik değil.
* `seed-admin.js`, `fix_cols.js`, `check-users.mjs` kökte dağınık tek kullanımlık betikler. `fix_cols.js` canlı veritabanında elle `ALTER TABLE` yapıyor → **şema ile veritabanı kayması** (schema `dept_type VarChar(10)`, canlıda 100'e çıkarılmış; `role` 20 → 50). Prisma şeması gerçekle uyumsuz olabilir.
* `README` **eski**: MongoDB/Express/React+Vite yazıyor; gerçek yığın PostgreSQL/Fastify/React Native. Kurulum yönergesi yok (`cd OwnWay/backend` var ama böyle bir klasör yok). Kökteki `package.json` backend'e ait ama içinde `expo` bağımlılığı var (yanlış yerde).
* Mobil: tek `App.js` 523 satır içinde durum makinesi + soru verisi (12 soru gömülü); `ProfileScreen.js` 801 satır. Navigasyon "appState" string'iyle elle yapılmış; kurulu `expo-router` ve `app/` klasörü kullanılmıyor, ayrıca iki ayrı giriş noktası (`App.js` ve `app/index.tsx`) var. Navigasyon/durum yönetimi yeniden yapılandırılmalı.
* Mobilde `AdminDashboardScreen` `/users` çağırıyor (backend'de bu yol yok, doğrusu `/admin/users`) → ölü/bozuk ekran.
* **Harita:** `react-native-maps` ile Google Maps kullanılıyor ama `app.json`'da Android/iOS Google Maps API anahtarı yapılandırması yok; şehir koordinatları (7 şehir) `MapScreen.js`'e sabit gömülü. Rapordaki "Google Geocoding ile koordinat üretimi" kodda yok. Ayrıca raporda Google API maliyeti de planlanmış, ama anahtar yönetimi ortada yok.
* `.vscode`, `.DS_Store`, `desktop.ini` depoya girmiş; `src/database/.gitignore` UTF-16 ile yazılmış (bozuk, "`. e n v`" olarak görünüyor) → `.env` ETL klasöründe korunmuyor olabilir.
* ETL Excel dosyaları (`Universite.xlsx` vb.) depoda **yok** → veri hattı yeniden üretilemez. Veri kaynağı/tarih/lisans belgelenmemiş.
* Dağıtım yok: Dockerfile, CI, ortam ayrımı (dev/stage/prod), sağlık ucu (`/health`), log stratejisi yok. Rapordaki "yük testi" betiği/yapılandırması da depoda yok (bulgular tekrarlanamaz).

### 2.3 Ölçekleme ve performans (kod gözüyle)
* Öneri her istekte 200 bölümü çekip bellekte skorluyor; sonra tekilleştirip her çağrıda `deleteMany + create` ile tabloyu yeniden yazıyor. GET isteği veri yazıyor (yan etki). Gerçek veri (binlerce program) geldiğinde yetersiz.
* Şehir verileri arası aramalar için indeks tanımı şemada yok (`@@index` yok). Rapor "indeksleme öncesi/sonrası" iyileştirme anlatıyor; şemada bunun izi yok.

### 2.4 Özet: Güçlü ve zayıf yönler tablosu

| Alan | Durum | Not |
|------|-------|-----|
| Backend mimari | 🟢 İyi | Modüler, TS, Prisma, Fastify |
| Auth/RBAC | 🟡 Orta | Temel var; secret, expiry, rate-limit, enumerasyon sorunları |
| Veri modeli | 🟡 Orta | Temiz ama akademik/kullanıcı alanları eksik, canlı DB ile kaymış olabilir |
| Öneri motoru | 🔴 Zayıf | Akademik yok, iki algoritma, meslek→bölüm bağı kırık |
| Psikometri (RIASEC) | 🟡 Orta | 48 soru, 6×8 dengeli, doğru; ama puanlama/eşleme yüzeysel, geçerlik/güvenirlik testi yok |
| Mobil UX | 🟡 Orta | Çalışan akış, ama tek dosya durum makinesi, LAN IP, 7 şehir |
| Admin paneli | 🟢 İyi | CRUD + istatistik var |
| Test/CI/Dağıtım | 🔴 Yok | Hiç yok |
| KVKK/Etik | 🔴 Yok | Rıza, aydınlatma, etik kurul yok |
| Dokümantasyon | 🔴 Zayıf | README eski, kurulum yok |
| Veri kapsamı | 🔴 Dar | 7 şehir |

---

## 3. Rapor iddiaları ↔ kod gerçeği (madde madde)

| Rapordaki iddia | Kodda durum |
|-----------------|-------------|
| 3 bileşenli hibrit model (%40/%40/%20) | ❌ 2 bileşen (%70/%30); akademik yok |
| Akademik uygunluk (YKS sıralaması) | ❌ Yok; `exam_rank` alanı hâlâ eklenmemiş |
| Kosinüs benzerliği ile şehir eşleştirme | 🟡 Var (`recommendation.logic`), ama ayrı bir Öklid yolu da duruyor |
| 12 soruluk şehir analizi, 4 kriter | ✅ Var |
| 48 soruluk RIASEC, 5'li Likert | ✅ Var (3.3 "aktif değil" diyor — **yanlış**, aktif) |
| RIASEC → en uygun 3 meslek | 🟡 Var ama 8/15 kombinasyon; geri kalan genel danışman |
| Kişilik sonucu bölüm önerisini etkiler | ❌ Fiilen etkilemiyor (isim eşleşmesi kırık) |
| Analiz geçmişi saklanır, kayıtlar silinmez | ❌ `deleteMany` ile her seferinde silinip yeniden yazılıyor |
| Harita + Google Maps + Geocoding | 🟡 Harita var; Geocoding yok, koordinatlar sabit, API anahtarı yapılandırması görünmüyor |
| Şehir → üniversite → bölüm detayı (taban sıra/puan, kontenjan, cinsiyet oranı) | ✅ Var |
| JWT + bcrypt + RBAC + Zod | ✅ Var (ama süre/secret açıkları) |
| Merkezi hata yönetimi | ✅ Var |
| Birim ve entegrasyon testleri yapıldı | ❌ Depoda yok |
| Çapraz platform (Android+iOS) testi | ❓ Doğrulanamaz (bu kodla değil, siz yaptıysanız kanıt yok) |
| %94 doğruluk, MAE/RMSE, yük testi (500 eşzamanlı) | ❓ Sentetik veri/yerel; betik ve veri depoda yok, tekrarlanamaz. Bilimsel olarak zayıf: "doğruluk" için gerçek etiket yok |
| API yanıt süresi 240 ms, indeksleme | ❓ Şemada indeks yok |
| Açıklanabilirlik | 🟡 Var ama çok sığ (2–3 sabit cümle; "neden diğerleri düşük" yok) |
| "Bu bir öneridir" uyarısı | ❌ Arayüzde yok |
| KVKK aydınlatma/rıza | ❌ Yok |
| Etik kurul onayı | ❌ Yok |
| Kullanıcı ağırlıklandırma, karşılaştırma, filtre, chatbot, PDF | ❌ Henüz yok (zaten "gelecek çalışma") |
| Adı geçen "Meslekler" sekmesi | ✅ 27 meslek kartı (istemcide sabit) |
| TRL tablosu, "MVP düzeyi" | 🟡 MVP'yi doğru söylüyor; bazı TRL iddiaları şişirilmiş |

Raporda ayrıca **tutarsızlıklar** var (jüriye değil ama bir sonraki rapora yansımamalı): README'deki yığın yanlış; 3.3 ile 2.3.3 çelişkisi; şekil numaraları/dizin hataları; `exam_rank` hâlâ eksik; Bölüm 4.2'de "RegisterScreen.js'de onay yok" tespiti hâlâ geçerli.

---

## 4. TÜBİTAK tarafında risk

* **Etik kurul onayı** insan katılımcıdan veri toplamak için ön koşul olarak yazılmış ve alınmamış. Pilot/test yapmadan önce başvurulmalı.
* Sonuç raporunun/ara raporun **iş paketleri ve takvimi** ile bugünkü durum karşılaştırılmalı. Bunu yapabilmem için 2209-A başvuru formu ve varsa kabul yazısındaki takvim gerekli (aşağıda soruyorum).
* Bilimsel katkı iddiası ("Türkçe ilk P-E Fit sistemi", "%94 doğruluk") **kanıtlanmış değil**. Jüri/hakem gerçek kullanıcı verisi ister.

---

## 5. Önerilen yol haritası

Öncelik mantığı: **önce taahhütleri kapat ve riskleri düşür, sonra ürünü derinleştir.**

### Faz 0 — Toparlanma (1 hafta)
* Depoyu bilgisayarlarınızda kurup çalıştırmak: `.env`, Neon, `prisma generate`, mobil `API_URL` ortam değişkeni.
* Şemayı canlı DB ile eşitlemek (`prisma db pull` → farkları migration'a çevir).
* README'yi gerçek yığınla yeniden yazmak, kurulum adımları, `.env.example`.
* Ekip içi görev dağılımı + sprint düzeni (ben haftalık planı çıkarabilirim).

### Faz 1 — Güvenlik ve uyum (1–2 hafta) — *TÜBİTAK için zorunlu*
* `JWT_SECRET` zorunlu, `expiresIn`, rate limit, CORS whitelist, `helmet`, hata mesajı sadeleştirme, `password_hash` hiç dönmesin.
* Rol sözlüğü tekilleştirme (enum: `STUDENT | ADMIN`); admin seed şifresini ortam değişkenine taşı.
* KVKK: aydınlatma metni + açık rıza ekranı (kayıt öncesi, onay zaman damgası DB'de), hesap/veri silme uçları, "bu bir öneridir" uyarıları.
* **Etik kurul başvurusunu hemen başlatın** (bu yazılım dışı ama en uzun süre alan kalem).

### Faz 2 — Çekirdeği tamamlamak (2–4 hafta) — *raporda vaat edilen şeyi gerçekten yapmak*
* `User_Profile`'a `exam_rank` + alan türü (SAY/EA/SÖZ/DİL) ekle; sürekli (basamaksız) akademik uygunluk fonksiyonu; üç bileşenli model.
* Tek bir öneri servisi (test.service'teki Öklid yolunu sil); birim testlerle kilitle.
* RIASEC → bölüm eşlemesi: bölümlere RIASEC profili (kod) etiketleyerek (ör. O*NET/ESCO veya akademik kaynakla) **kosinüs/Holland uyumu** hesapla; mesleği isimle değil kodla eşle. 3 harfli Holland kodu kullan.
* Skorlar için yüzdelik/kalibrasyon düzeltmesi, ekranda anlamlı gösterim.
* Analiz geçmişi tablosu (zaman damgalı) — raporla tutarlı hale getirir.
* Açıklanabilirliği genişlet: faktör bazlı katkı dökümü.

### Faz 3 — Veri (paralel, 2–3 hafta)
* Şehir sayısını 7'den en azından 30–81'e çıkarmak; üniversite/bölüm verisini ÖSYM/YÖK Atlas kaynağından yeniden üretmek, kaynak ve tarih belgelemek, ETL'i depoya (Excel dahil) eklemek.
* Şehir skorlarının (kültür/doğa/sosyal/modern) hesaplama yöntemini belgelemek (bilimsel geçerlik için şart).
* Taban sıralama güncelleme süreci.

### Faz 4 — Kalite (sürekli)
* Jest/Vitest + Fastify `inject` ile API testleri, öneri motoru için birim testler, GitHub Actions (lint + typecheck + test).
* Mobil: `expo-router` ile gerçek navigasyon, `App.js` parçalama, API URL'si `EXPO_PUBLIC_API_URL`, hata/yükleme durumları.
* Backend'i Render/Railway/Fly gibi bir yere deploy etmek, Expo EAS ile test APK'sı. (Şu an yalnızca sizin LAN'ınızda çalışıyor.)

### Faz 5 — Doğrulama ve katkı (etik kurul sonrası)
* Gerçek kullanıcılarla pilot (≥30–50 kişi): SUS kullanılabilirlik, öneri memnuniyeti, RIASEC iç tutarlılık (Cronbach α).
* Sentetik "%94" iddiasını bırakıp gerçek bir değerlendirme tasarlamak (ör. mevcut öğrencilerin bölümleri ile önerinin uyumu, uzman sıralaması karşılaştırması).
* Raporlanabilir çıktı: bildiri/makale.

### Faz 6 — Ürünleştirme (raporun "gelecek çalışma" listesi)
* Kullanıcı ağırlıklandırma (kaydırıcılar), karşılaştırma ekranı, filtre/sıralama, PDF/paylaşım, chatbot (Claude API ile, yalnızca açıklama/soru-cevap; karar vermeden), geri bildirim loglama, web sürümü (erişim eşitsizliği için).

---

## 6. Önceliklendirilmiş ilk 10 iş (bu hafta başlanabilir)

1. Kurulum + çalıştırma doğrulaması (kodu ayağa kaldır, uçtan uca smoke test).
2. `JWT_SECRET`/expiry/rate-limit/CORS/`password_hash` sızıntısı düzeltmesi.
3. Etik kurul başvuru dosyasının hazırlanması.
4. KVKK aydınlatma + rıza akışı (mobil + DB).
5. `exam_rank` + akademik skor + üç bileşenli model.
6. Öneri servisini tekilleştirme ve test yazma.
7. RIASEC→bölüm bağlantısını kurma (isim eşleşmesi yerine kod).
8. Şehir kapsamını genişletme (veri hattı).
9. README / `.env.example` / şema senkronu.
10. Backend deploy + EAS build (gerçek cihazda test edilebilir sürüm).

---

## 7. Sizden ihtiyacım olanlar
1. **2209-A başvuru formu** (iş paketleri, takvim, çıktılar) ve kabul/ara rapor tarihleri → Bölüm 3–4'ü başvuruyla birebir eşleştireyim.
2. Şu an bir **ara/sonuç rapor teslim tarihi** var mı? Takvim buna göre kurulur.
3. Neon veritabanı hâlâ erişilebilir mi, içinde ne kadar veri var? (Ben `.env` görmeden bağlanmam; siz `check-users.mjs` çıktısını paylaşabilirsiniz.)
4. Dört kişilik ekipten kim şu an aktif? (İş bölümü planı için.)
