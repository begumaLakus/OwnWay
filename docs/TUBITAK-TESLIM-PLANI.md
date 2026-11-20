# OwnWay — TÜBİTAK 2209-A Teslim Planı ve Görev Dağılımı

**Hazırlayan rol:** Proje Yöneticisi (Claude) · **Tarih:** 8 Kasım 2026
**Dayanaklar:** Kabul alan öneri formu (`OwnWayTübitak2209.docx`), diploma raporu (`ownway-sonuc.docx`), kod incelemesi (`OWNWAY-DURUM-RAPORU.md`).
**Görev listesi (içe aktarılabilir):** [`gorevler.csv`](gorevler.csv)

---

## 0. Önce netleşmesi gerekenler (bu hafta, 1 gün içinde)

Planı aşağıdaki **varsayımlarla** kurdum. Yanlış olanı düzeltirsek takvim kayar.

| # | Soru | Neden kritik | Varsayım |
|---|------|--------------|----------|
| V1 | TÜBİTAK'a **tam olarak ne ve ne zamana kadar** teslim edilecek? (Sonuç raporu? Ek süre/uzatma var mı? Başvuru formundaki dönem 01/09/2025–05/06/2026 idi, o tarih geçti.) | Tüm takvim buna bağlı | Bitiş tarihi **27 Aralık 2026**; teslim = sonuç raporu + çalışan prototip + kanıt dosyası |
| V2 | **Başvuru sahibi Şeyma.** Sistemden yükleme/onay onda mı? Danışman onayı (Aykut Karakaya) gerekiyor mu? | Teslim işlemi ve imza zinciri | Şeyma sisteme yükler, danışman onaylar |
| V3 | Etik kurul başvurusu **hiç yapıldı mı?** | Gerçek kullanıcıdan veri toplamanın ön koşulu; 3–6 hafta sürebilir | Yapılmadı → Hafta 1'de başlatılır |
| V4 | Form'daki **Figma tasarımları** ve **Postman koleksiyonu** elinizde var mı? | Başvuruda taahhüt edildi (başarı ölçütü) | Figma var, Postman yok |
| V5 | Neon veritabanı canlı mı, içindeki veri ne kadar? | Veri işleri buna bağlı | Canlı, 7 şehir |

---

## 1. Durum: Kabul alan formda ne vaat ettik, bugün nerede?

Bu tablo teslimin omurgasıdır. **Yeşil = teslime hazır, sarı = tamamlanmalı, kırmızı = yapılmadı veya sapma var.**

| # | Formdaki taahhüt (bölüm) | Durum | Teslim için gereken |
|---|---------------------------|:----:|---------------------|
| 1 | React Native mobil uygulama (2.1) | 🟢 | Derlenebilir, dağıtılabilir sürüm (EAS APK), LAN IP yerine canlı API |
| 2 | Node.js RESTful API (2.1) | 🟢 | Dokümantasyon + güvenlik sertleştirme |
| 3 | PostgreSQL şeması (A) | 🟡 | Canlı DB ile şema senkronu, ER diyagramı, indeksler |
| 4 | **Psikometrik testler: Holland (RIASEC) + MBTI + Strong + Big Five** (1.1, 2.2, hedef 1) | 🔴 | Yalnız RIASEC var. Diğer üçü yok |
| 5 | **İçerik tabanlı hibrit öneri, %50 kişilik / %30 şehir / %20 akademik** (2.3.1) | 🔴 | Kodda yaşam %70 / finansal %30; **akademik yok**, kişilik bölüm skoruna girmiyor |
| 6 | Dört modül: **Tanılama, Harita, Öneri, Tercih Listesi** (2.3.2) | 🟡 | Tercih Listesi modülü yok |
| 7 | **Kullanıcı onaylayınca tercih listesi → PDF raporu** (2.3.3) | 🔴 | Yok |
| 8 | Harita + Google Maps (2.2, hedef 2) | 🟡 | 7 şehir; API anahtarı yapılandırması; ölçek |
| 9 | CBS ile **yaşam maliyeti, kültürel etkinlik, barınma, ulaşım, sosyal yaşam** (hedef 2) | 🟡 | Yalnız 4 skor + maliyet endeksi; barınma/ulaşım ayrı gösterge yok |
| 10 | TÜİK/YÖK/ÖSYM/Kalkınma Ajansı açık veri (2.2, hedef 3) | 🟡 | Kaynaklar belgelenmemiş, ETL girdileri depoda yok |
| 11 | **Akademik veri: puan, sıralama, kontenjan, akademik kadro** (2.2) | 🟡 | Kadro verisi yok; sıralama kullanıcıyla eşleşmiyor |
| 12 | **Kendini geliştiren öneri mimarisi (kullanıcı geri bildirimiyle öğrenen)** (hedef 4) | 🔴 | Geri bildirim toplama ve öğrenme yok |
| 13 | **Birim testleri (Unit Tests)** her modülde (2.3.2) | 🔴 | Hiç test yok |
| 14 | Postman ile test edilmiş API sözleşmesi (Risk tablosu) | 🔴 | Yok |
| 15 | Figma UI/UX tasarımı (B) | ❓ | Teyit ve arşivleme |
| 16 | **Kullanıcı geri bildirimlerinin toplanması**, hata giderimi (E) | 🔴 | Etik kurul + pilot gerekir |
| 17 | Yaygın etki: makale/bildiri (4) | 🔴 | Başlanmamış |
| 18 | Erişilebilir, stres azaltıcı arayüz (hedef 5) | 🟡 | Uyarı metinleri, erişilebilirlik kontrolü |
| 19 | Mentör modülü (5) | ⚪ | Formda "ilerleyen aşama"; teslim kapsamı dışı, raporda "gelecek çalışma" |

### Önemli çelişkiler (düzeltilmezse jüri/hakem fark eder)
1. **Form: %50/%30/%20. Diploma raporu: %40/%40/%20. Kod: %70/%30.** Üçü de farklı. → **Karar: TÜBİTAK formundaki %50 kişilik / %30 şehir / %20 akademik** esas alınacak (bağlayıcı olan odur). Diploma raporu ayrı bir belge, orada farklı yazması zaten sorun; sonuç raporunda net bir "uygulanan model" bölümü olacak.
2. **MBTI ticari/lisanslı bir ölçektir** (The Myers-Briggs Company); bağımsız bir uygulamaya gömmek hukuki risk. **Strong İlgi Envanteri** de lisanslıdır. → **Öneri (sapma gerekçesi ile):** RIASEC (var) + **Big Five (açık, alan-serbest IPIP tabanlı kısa form)**. Formda sayılan envanterler "gibi" ifadesiyle verilmiş ("Holland, MBTI vb."); sapma TÜBİTAK sonuç raporunda **gerekçeli sapma** olarak yazılır. Danışman onayı alınmalı.
3. Formda "çalışan sistem + kullanıcı geri bildirimi" var; ama etik kurul olmadan geri bildirim toplanamaz.

---

## 2. Teslim paketi (Definition of Done)

Teslim edildiğinde şunların **hepsi** hazır olmalı:

1. **Çalışan prototip:** APK (EAS) + canlıda çalışan API + dolu veritabanı. Test videosu.
2. **Öneri motoru** formdaki %50/%30/%20 modeli uygular, sonuç ekranında faktör bazlı açıklama gösterir.
3. **Dört modül** uçtan uca: Tanılama → Harita → Öneri → Tercih Listesi (+ PDF çıktısı).
4. **Testler:** öneri motoru + auth + kritik uçlar için otomatik test (hedef: kritik iş mantığında ≥%70 satır kapsama), CI yeşil. **Postman koleksiyonu** ve API dokümanı.
5. **KVKK + etik:** aydınlatma ve açık rıza akışı uygulamada; etik kurul başvurusu (ve varsa onay) belgesi.
6. **Veri:** şehir kapsamı genişletilmiş, kaynaklar ve yöntemler belgeli, ETL tekrarlanabilir.
7. **Değerlendirme kanıtı:** gerçek veri üzerinden ölçülmüş sonuçlar (pilot ya da etik kurul onayı çıkmazsa uzman değerlendirmesi + sentetik senaryo analizi — dürüst biçimde etiketlenmiş).
8. **Sonuç raporu** (form başlıklarına birebir uyumlu, sapmalar gerekçeli) + yaygın etki kanıtı (bildiri taslağı).
9. **Kanıt dosyası:** her başarı ölçütü için ekran görüntüsü / test çıktısı / commit bağlantısı (Çalışma Takvimi A–E satırlarına göre).

---

## 3. Takvim (varsayım: teslim 27 Aralık 2026)

| Sprint | Tarih | Odak | Çıkış kriteri |
|--------|-------|------|---------------|
| **S0** | 9–15 Kas | Toparlan, kurulum, etik başvurusu, kararlar | Herkes projeyi çalıştırıyor; etik başvurusu gönderildi; V1–V5 netleşti |
| **S1** | 16–22 Kas | Güvenlik, KVKK, şema, veri başlangıcı | Güvenlik açıkları kapalı; rıza ekranı canlı; CI kurulu |
| **S2** | 23–29 Kas | Öneri çekirdeği (50/30/20), RIASEC→bölüm, Big Five | Yeni model testli çalışıyor |
| **S3** | 30 Kas–6 Ara | Tercih listesi + PDF, geri bildirim altyapısı, veri genişletme | Dört modül uçtan uca |
| **S4** | 7–13 Ara | Entegrasyon, deploy, EAS build, pilot başlangıcı / uzman değerlendirmesi | APK dağıtıldı, kullanıcılar test ediyor |
| **S5** | 14–20 Ara | Değerlendirme analizi, hata giderimi, **kod dondurma (20 Ara)** | Sürüm 1.0 etiketi |
| **S6** | 21–27 Ara | Sonuç raporu, kanıt dosyası, bildiri taslağı, **teslim** | Şeyma sisteme yükler |

**Kritik yol:** Etik kurul → pilot → değerlendirme sonucu → sonuç raporu. Etik kurul onayı 20 Aralık'a kadar çıkmazsa **B planı:** pilot yerine uzman (danışman + 3–5 rehber/akademisyen) değerlendirmesi ve anonim, rızaya dayalı sınırlı kullanılabilirlik testi (kurul görüşüne bağlı) yapılır; raporda açıkça belirtilir.

---

## 4. Ekip rolleri (formdaki dağılıma ve geçmiş katkılara göre)

| Kişi | Rol | Ağırlık |
|------|-----|---------|
| **Begüm** | Teknik lider + öneri motoru/AI | Çekirdek algoritma, model, geri bildirim öğrenmesi, kod incelemesi |
| **Melike** | Backend/güvenlik/kalite | Auth güvenliği, KVKK API, testler, CI, dokümantasyon, deploy |
| **Nisa** | Veri/analitik | ETL, şehir kapsamı, şehir/bölüm metodolojisi, DB şeması, değerlendirme analizi |
| **Şeyma** | Frontend + TÜBİTAK başvuru sahibi | Mobil UI/UX, yeni ekranlar, build, **TÜBİTAK sistem teslimi** |

> Formda Backend = Begüm+Melike, Frontend = Nisa+Şeyma yazıyor. Fiilî katkılar (Nisa → veritabanı/ETL, Şeyma → frontend) farklı; sonuç raporunda gerçek dağılım yazılmalı ve hocaya iletilmelidir. İsterseniz Nisa'nın ikinci ağırlığı mobil ekranlar olabilir (aşağıda belirtildi).

Ortak kural: Her görev bir **GitHub issue + dal + PR**; PR'ı en az bir kişi inceler. Haftada 2 kısa toplantı (Pzt planlama, Cuma demo).

---

## 5. Kişi bazlı görevler

Öncelik: **P0** teslimi engeller, **P1** olması gerekir, **P2** güçlendirir. Süre = tahmini gün.

### 5.1 Begüm — Öneri çekirdeği ve teknik liderlik

| ID | Görev | P | Gün | Sprint | Bitti sayılır |
|----|-------|---|-----|--------|---------------|
| B1 | Model tasarım kararı yazılı: %50 kişilik / %30 şehir / %20 akademik; kişilik = RIASEC (+Big Five) ile bölüm profili uyumu; formüller ve ölçeklendirme (`docs/model.md`) | P0 | 2 | S0 | Danışman onaylı belge |
| B2 | `User_Profile`'a `exam_rank`, `exam_type (SAY/EA/SÖZ/DİL)` ekle + migration (Nisa ile) | P0 | 1 | S1 | Migration uygulandı |
| B3 | Akademik uygunluk skoru: kullanıcı sıralaması vs `base_rank`, sürekli (basamaksız) fonksiyon, sınır durumları | P0 | 3 | S2 | Birim testli |
| B4 | Kişilik–bölüm uyumu: bölüm Holland kodu ile kullanıcı RIASEC profili kosinüs/Holland uyumu; **meslek adı eşleştirmesini kaldır** | P0 | 4 | S2 | RIASEC sonucu öneriyi değiştiriyor (test ile gösterilir) |
| B5 | Tek öneri servisi: `test.service` içindeki Öklid yolunu kaldır, şehir-bölüm-üniversite üçlü skoru, `GET` isteği yan etkisiz | P0 | 3 | S2 | Tek algoritma, tek endpoint |
| B6 | Açıklanabilirlik: faktör bazlı katkı dökümü (kişilik/şehir/akademik %), "neden diğerleri düşük" özeti | P1 | 2 | S3 | API yanıtında `breakdown` |
| B7 | Geri bildirim modeli: `recommendation_feedback` (beğen/kaydet/reddet/seç) + basit adaptasyon (kullanıcı ağırlık güncelleme, offline yeniden ağırlıklandırma betiği) — "kendini geliştiren mimari"nin kanıtı | P1 | 4 | S3 | Olaylar kaydediliyor, bir yeniden-kalibrasyon çalıştırıldı |
| B8 | Kullanıcı ağırlık kaydırıcıları (kişilik/şehir/akademik) API desteği | P2 | 2 | S4 | Opsiyonel |
| B9 | Teknik liderlik: PR incelemeleri, dal stratejisi, `main` koruma, sürüm etiketi v1.0 | P0 | sürekli | S0–S5 | |
| B10 | Sonuç raporu: "Yöntem" ve "Algoritma" bölümleri | P0 | 2 | S6 | |
| B11 | Bildiri taslağı (öneri modeli, kısa konferans bildirisi) — Nisa ile | P1 | 3 | S5–S6 | Taslak PDF |

### 5.2 Melike — Backend güvenliği, KVKK, kalite, deploy

| ID | Görev | P | Gün | Sprint | Bitti sayılır |
|----|-------|---|-----|--------|---------------|
| M1 | Güvenlik paketi: `JWT_SECRET` zorunlu (yoksa başlatma), `expiresIn`, refresh token (opsiyonel), `@fastify/rate-limit`, `@fastify/helmet`, CORS whitelist, giriş hatası mesajı birleştirme | P0 | 3 | S1 | Test ile kanıtlı |
| M2 | **`/auth/me`, `/user/profile` yanıtlarından `password_hash` çıkar** (`select` ile); tüm uçlarda yanıt sızıntı denetimi | P0 | 1 | S0 | İlk iş |
| M3 | Rol standardı (enum `STUDENT/ADMIN`), admin seed şifresi `.env`'den, istemcideki e-posta ile admin kontrolünü kaldır | P0 | 1 | S1 | |
| M4 | KVKK API: `consents` tablosu (versiyon, zaman damgası, amaç), hesap ve veri silme ucu, veri dışa aktarma ucu | P0 | 3 | S1 | Şeyma'nın ekranıyla çalışıyor |
| M5 | Zod ile tüm uçlarda girdi doğrulama, tek biçim hata yanıtı, global handler tutarlılığı | P1 | 3 | S2 | |
| M6 | **Test altyapısı:** Vitest/Jest + `fastify.inject`; auth, user, admin, öneri uçları; test veritabanı | P0 | 5 | S1–S3 | Kritik mantık ≥%70, CI'da çalışıyor |
| M7 | GitHub Actions: lint + typecheck + test; `.env.example`; `README` yeniden yazımı (kurulum, mimari, API) | P0 | 2 | S1 | Yeşil CI |
| M8 | **Postman koleksiyonu** + OpenAPI (`@fastify/swagger`) — formda taahhüt | P0 | 2 | S2 | Koleksiyon depoda |
| M9 | Tercih Listesi backend: `preference_list` + öğeler (sıra, not), CRUD, onay; PDF üretimi (sunucuda, ör. `pdfkit`) | P0 | 4 | S3 | `GET /preferences/pdf` PDF döner |
| M10 | Deploy: API'yi Render/Railway/Fly'a al, ortam ayrımı, `/health`, log; Neon yedekleme | P0 | 2 | S4 | Mobil canlı API'ye bağlı |
| M11 | Yük/performans ölçümü (k6): sonuç raporundaki 240 ms / 500 eşzamanlı iddiasını gerçekten tekrarla veya düzelt; DB indeksleri | P1 | 2 | S4 | Betik depoda |
| M12 | Sonuç raporu: "Güvenlik, KVKK, hukuki uyum, test" bölümleri | P0 | 2 | S6 | |
| M13 | **Etik kurul başvuru dosyasını** Şeyma ile birlikte hazırla (kapsam, rıza formu, veri akışı, saklama süresi) | P0 | 2 | S0 | Başvuru gönderildi |

### 5.3 Nisa — Veri, metodoloji, değerlendirme

| ID | Görev | P | Gün | Sprint | Bitti sayılır |
|----|-------|---|-----|--------|---------------|
| N1 | Canlı DB ↔ `schema.prisma` senkronu (`prisma db pull` farkları), eski elle `ALTER` değişikliklerinin migration'a alınması; ER diyagramı | P0 | 2 | S0 | `prisma migrate` temiz |
| N2 | ETL'i depoya taşı: `Universite.xlsx` vb. girdiler (lisans uygunsa) veya indirme betiği; kaynak, tarih, yöntem belgesi (`docs/veri.md`) | P0 | 3 | S1 | Tek komutla yeniden üretilebilir |
| N3 | Şehir kapsamını **7 → en az 30** (hedef 81) il; üniversite ve bölüm verisi (YÖK Atlas/ÖSYM 2025–2026 kılavuzu) | P0 | 8 | S1–S3 | Veritabanı sayıları raporda |
| N4 | Şehir skor metodolojisi: kültür/doğa/sosyal/modern/maliyet göstergeleri hangi açık veriden, nasıl normalize — **gerekçeli ve belgeli**; barınma ve ulaşım göstergelerini ekle (formda taahhüt) | P0 | 5 | S2 | `docs/sehir-skorlari.md` |
| N5 | **Bölümlere Holland (RIASEC) kodu etiketleme**: O*NET/ESCO eşlemesi veya uzman paneli; en az örnek bölüm kümesi için danışman onayı | P0 | 5 | S2 | `department_riasec` tablosu dolu (Begüm B4 buna bağlı) |
| N6 | Akademik kadro verisi (formda var): temel göstergeler (öğretim üyesi sayısı) üniversite bazında; mümkün değilse gerekçeli sapma | P2 | 3 | S3 | |
| N7 | Taban sıralama güncelleme süreci (yıllık) belgesi | P1 | 1 | S3 | |
| N8 | Değerlendirme tasarımı: pilot protokolü, ölçekler (SUS, memnuniyet, karar güveni), RIASEC iç tutarlılık (Cronbach α), Big Five kısa form güvenirliği; analiz betikleri | P0 | 4 | S4 | Analiz notebook'u çalışıyor |
| N9 | Pilot yürütme (etik onay sonrası): katılımcı toplama (hedef ≥30), veri toplama, analiz | P0 | 6 | S4–S5 | Tablo ve grafikler |
| N10 | Mevcut "%94 doğruluk" iddiasının düzeltilmesi: gerçek metrik tanımı (ör. uzman sıralaması ile Spearman/üst-3 isabet) ve yeniden hesap | P1 | 2 | S5 | |
| N11 | Sonuç raporu: "Veri ve bulgular" bölümü + tablo/grafikler | P0 | 3 | S6 | |
| N12 | (İsteğe bağlı, kapasite varsa) Mobil ekran desteği: şehir karşılaştırma ekranı Şeyma ile | P2 | 3 | S4 | |

### 5.4 Şeyma — Frontend ve TÜBİTAK teslimi

| ID | Görev | P | Gün | Sprint | Bitti sayılır |
|----|-------|---|-----|--------|---------------|
| S1 | `API_URL` → `EXPO_PUBLIC_API_URL`; yapılandırmayı ortam bazlı yap; Google Maps API anahtarı (Android/iOS, kısıtlı anahtar) `app.json`/EAS secrets | P0 | 1 | S1 | Gerçek cihazda harita çalışıyor |
| S2 | **KVKK ekranları:** aydınlatma metni, açık rıza onay kutusu (kayıt öncesi), gizlilik/silme ayarı (Melike M4 API) | P0 | 3 | S1 | Rıza olmadan kayıt tamamlanmıyor |
| S3 | Her öneri ekranında **"Bu bir öneridir, nihai karar size aittir"** ve motive edici düşük skor dili | P1 | 1 | S1 | |
| S4 | Mimari düzeltme: `App.js` (523 satır) bölünmesi; `expo-router`/React Navigation ile gerçek gezinme; soru verisini `src/data`'ya taşı; `ProfileScreen` (801 satır) parçalama | P1 | 5 | S1–S2 | |
| S5 | Bozuk ekran düzeltmesi (`AdminDashboardScreen` yanlış yol), hata/yükleme/boş durum standardı | P1 | 2 | S2 | |
| S6 | **Big Five kısa test ekranı** (RIASEC ekranının kardeşi), çok adımlı tanılama akışı | P0 | 3 | S2 | Sonuçlar API'ye gidiyor |
| S7 | Öneri ekranı: faktör dökümü, ağırlık kaydırıcıları (opsiyon), geri bildirim butonları (beğen/kaydet/reddet) — Begüm B6/B7 | P0 | 4 | S3 | |
| S8 | **Tercih Listesi modülü:** ekle/çıkar/sırala, onayla, **PDF indir/paylaş** — Melike M9 | P0 | 5 | S3 | PDF cihazda açılıyor |
| S9 | Erişilebilirlik kontrolü (kontrast, yazı boyutu, ekran okuyucu etiketleri) ve form'daki "stres azaltıcı" hedefi için kısa UX iyileştirmeleri | P2 | 2 | S4 | |
| S10 | EAS Build (Android APK, iOS TestFlight/simülatör), sürüm numarası, kayıt videosu | P0 | 2 | S4 | Kurulabilir APK |
| S11 | Figma tasarımlarını teyit et/arşivle; **tasarım ↔ uygulama karşılaştırma** ekran görüntüleri (kanıt dosyası, form madde B) | P1 | 2 | S2 | |
| S12 | Etik kurul başvurusu (başvuru sahibi olarak imza/iletim), danışman onayı | P0 | 1 | S0 | |
| S13 | **Kanıt dosyası:** Çalışma Takvimi A–E her satır için ölçüt-kanıt eşleşmesi (ekran görüntüleri, commit, test çıktısı) | P0 | 3 | S5–S6 | |
| S14 | **TÜBİTAK sistem teslimi:** sonuç raporunu birleştir/biçimlendir (Arial 9 şablonu varsa), yükle, danışman onayı | P0 | 2 | S6 | Teslim makbuzu |

### 5.5 Ortak (hepsi)

| ID | Görev | Sahip |
|----|-------|-------|
| O1 | S0 kurulum günü: repoyu çalıştır (`npm i`, `prisma generate`, Expo), `.env` paylaşımı (güvenli kanal) | Hepsi |
| O2 | Haftalık demo (Cuma) ve kanban güncellemesi | Hepsi |
| O3 | Sonuç raporu: giriş/özet (Şeyma), literatür güncellemesi (Nisa), sapma ve sonuç (Begüm) | Hepsi |
| O4 | Kullanıcı çalışmasına katılımcı bulma (okullar, bölüm arkadaşları) | Hepsi |

---

## 6. Sonuç raporuna girecek "gerekçeli sapma" listesi (şimdiden yazılacak)

1. MBTI ve Strong envanterleri **lisans/telif** nedeniyle kullanılmadı; yerine açık alan **Big Five (IPIP tabanlı)** ve RIASEC uygulandı. (Danışman onayı + gerekçe)
2. Kendini geliştiren mimari: veri hacmi sınırlı olduğu için **geri bildirim tabanlı yeniden ağırlıklandırma** ile gerçekleştirildi; derin öğrenme kapsam dışı.
3. Akademik kadro verisi: erişilebilirlik durumuna göre kısmen/hiç.
4. Pilot: etik kurul sürecine bağlı olarak katılımcı sayısı ve yöntem.
5. Mentör modülü: gelecek çalışma (formda da "ilerleyen aşamada").

---

## 7. Riskler ve karşı önlemler

| Risk | Olasılık | Etki | Önlem |
|------|:--:|:--:|-------|
| Etik kurul zamanında çıkmaz | Yüksek | Yüksek | Hafta 1'de gönder; B planı: uzman değerlendirme; raporda açık yaz |
| Veri genişletme beklenenden uzun | Orta | Yüksek | Önce 30 il, sonra genişlet; 81 il "stretch" |
| Bölüm Holland etiketleme geç kalır → öneri çekirdeği bloke | Orta | Yüksek | N5'i S2 başında bitir; geçici olarak bölüm kategorisinden kural tabanlı eşleme |
| Dört kişide kapasite/zaman çakışması (dönem sonu, finaller) | Yüksek | Orta | Sprint kapsamı P0/P1/P2; P2'ler ilk kesilir |
| API/mobil entegrasyon gecikmesi | Orta | Orta | M8 OpenAPI + Postman S2'de; mock yanıtlar |
| Sır sızıntısı / güvenlik | Düşük | Yüksek | M1–M3 ilk iş; `.env` hiç commit edilmez; anahtarları döndür |
| TÜBİTAK teslim tarihi bizim varsayımdan önce | Bilinmiyor | Çok yüksek | **V1'i yarın netleştirin**; plan geriye çekilebilir |

---

## 8. Çalışma düzeni

* **Dallar:** `main` korumalı; `feature/<id>-kısa-ad`; PR'da issue numarası; en az 1 inceleme.
* **Commit:** Türkçe/İngilizce fark etmez, ama anlamlı (`feat:`, `fix:`, `docs:`).
* **Toplantı:** Pzt 30 dk planlama, Cuma 45 dk demo + retro. Günlük asenkron 3 satır (dün/bugün/engel).
* **Board:** `gorevler.csv` GitHub Projects/Trello/Notion'a içe aktarılır.
* **Kapsam kuralı (formdaki risk planı ile aynı):** Yeni istekler "Versiyon 2" listesine; sprint ortasında P0 dışı iş eklenmez.
