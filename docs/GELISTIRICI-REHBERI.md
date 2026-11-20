# OwnWay

Yükseköğretim tercihi ve kariyer planlaması için kişi-çevre uyumuna (Person-Environment Fit) dayalı karar destek sistemi. Kullanıcı bir kişilik/yaşam tarzı testi çözer; sistem şehirleri ve bölümleri bu profile ve bütçeye göre sıralar.

> Zonguldak Bülent Ecevit Üniversitesi bünyesinde geliştirilen, TÜBİTAK 2209-A'ya başvurulmuş bir araştırma projesidir.

## Teknoloji yığını

| Katman | Teknoloji |
| :--- | :--- |
| Backend | Node.js, Fastify 5, TypeScript, Zod 4 |
| Veritabanı | PostgreSQL (Neon) + Prisma 5 |
| Kimlik doğrulama | JWT (`@fastify/jwt`), bcrypt |
| Mobil uygulama | React Native / Expo (`mobile-app/`) |

## Klasör yapısı

```
.
├── src/                    Backend kaynağı
│   ├── app.ts / server.ts  Uygulama kurulumu, global hata yönetimi, başlatma
│   ├── config/             env, prisma istemcisi, sabitler (constants.ts)
│   ├── modules/            auth, user, recommendation, test, career, university, admin
│   ├── utils/              AppError, roles, scores, params
│   └── database/           Veri yükleme (ETL) Python betikleri
├── prisma/
│   ├── schema.prisma       Veri modeli
│   ├── migrations/         Prisma migration'ları
│   └── manual/             Elle uygulanan SQL notları
├── scripts/                Bakım betikleri (seed-admin.js, count-tables.mjs)
├── mobile-app/             Expo mobil uygulaması
└── docs/                   Tasarım ve proje belgeleri
```

## Kurulum

Gereksinimler: Node.js 18+, bir PostgreSQL veritabanı (Neon önerilir).

```bash
# Backend
npm install
cp .env.example .env        # DATABASE_URL ve JWT_SECRET'ı doldurun
npx prisma generate
npm run dev                 # http://localhost:3000

# Mobil uygulama
cd mobile-app
npm install
cp .env.example .env        # EXPO_PUBLIC_API_URL=http://<bilgisayar-IP>:3000/api
npx expo start
```

Yönetici hesabı oluşturmak için `.env` içine `ADMIN_EMAIL` (ve isteğe bağlı `ADMIN_PASSWORD`) yazıp `npm run seed:admin` çalıştırın. Şema değişikliklerini canlı veritabanına uygulamadan önce `prisma migrate` ile bir migration üretip gözden geçirin.

Diğer komutlar: `npm run build` (derleme), `npm start` (derlenmiş sunucu), `npx tsc --noEmit` (tip kontrolü).

## Ortam değişkenleri (backend)

| Değişken | Zorunlu | Açıklama |
| :--- | :--- | :--- |
| `DATABASE_URL` | Evet | PostgreSQL bağlantı adresi |
| `JWT_SECRET` | Evet | En az 32 karakter; kısaysa sunucu başlamaz |
| `JWT_EXPIRES_IN` | Hayır | Token ömrü (varsayılan `7d`) |
| `PORT` | Hayır | Sunucu portu (varsayılan `3000`) |
| `NODE_ENV` | Hayır | `production` iken CORS beyaz listesi katıdır |
| `CORS_ORIGINS` | Hayır | Tarayıcıdan erişecek adresler (virgülle). Mobil için gerekmez |
| `TRUST_PROXY` | Hayır | Ters vekil arkasında `true` (varsayılan `false`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Hayır | Yalnızca `npm run seed:admin` için |

Mobil: `EXPO_PUBLIC_API_URL` (`mobile-app/.env`).

## API

Tüm yollar `/api` önekiyle başlar. Yanıtlar `{ success, message, data }` biçimindedir; hatalarda `success: false` ve Türkçe `message` döner (doğrulama hatalarında ek olarak `errors`).

| Modül | Yöntem ve yol | Yetki | Açıklama |
| :--- | :--- | :--- | :--- |
| auth | `POST /auth/register` | Herkese açık | Kayıt (sıkı rate limit) |
| auth | `POST /auth/login` | Herkese açık | Giriş, JWT döner (IP + e-posta başına rate limit) |
| auth | `GET /auth/me` | Giriş | Kullanıcı ve profil bilgisi |
| user | `GET /user/profile` | Giriş | Profil, test puanları, öneriler |
| user | `PUT /user/profile` | Giriş | Profil güncelleme |
| user | `POST /user/test-scores` | Giriş | Yaşam tarzı test puanlarını kaydet |
| recommendation | `GET /recommendation/me` | Giriş | Kişisel şehir önerileri |
| recommendation | `GET /recommendation/search?q=` | Giriş | Bölüm adına göre arama |
| test | `POST /test/submit` | Giriş | Yaşam tarzı testini işle, en uygun şehirleri kaydet |
| test | `POST /test/submit-career` | Giriş | Meslek önerilerini kaydet |
| career | `POST /career/submit-test` | Giriş | RIASEC kariyer testini işle |
| university | `GET /university/discover/:cityName` | Herkese açık | Şehir ve üniversite/bölüm verisi |
| admin | `GET /admin/stats` | Admin | Panel istatistikleri |
| admin | `GET /admin/users`, `DELETE /admin/users/:id`, `PATCH /admin/users/:id/role` | Admin | Kullanıcı yönetimi |
| admin | `GET/POST /admin/cities`, `PUT/DELETE /admin/cities/:id` | Admin | Şehir yönetimi |
| admin | `POST /admin/universities`, `PUT/DELETE /admin/universities/:id` | Admin | Üniversite yönetimi |
| admin | `POST /admin/departments`, `PUT/DELETE /admin/departments/:id` | Admin | Bölüm yönetimi |

## Güvenlik notları

- `.env` dosyası sürüm kontrolüne alınmaz; `JWT_SECRET` 32 karakterden kısaysa sunucu açılmaz.
- Her korumalı istekte token doğrulandıktan sonra kullanıcı veritabanından kontrol edilir: silinen kullanıcının token'ı geçersiz olur, rol değişikliği anında geçerli olur (admin yetkisi alınan kullanıcı eski token'la admin kalmaz).
- Parolalar bcrypt ile saklanır; bcrypt sınırı nedeniyle parola en fazla 72 bayttır. E-postalar küçük harfe çevrilir.
- Genel istek sınırı (IP başına) ve giriş/kayıt için daha sıkı sınırlar vardır. Ters vekil arkasında çalışırken `TRUST_PROXY=true` ayarlayın; aksi halde `X-Forwarded-For` yok sayılır.
- Girdiler Zod / JSON şemasıyla doğrulanır; Prisma ve beklenmeyen hataların ayrıntısı istemciye sızdırılmaz (5xx'te genel mesaj, ayrıntı sunucu logunda).
- Helmet güvenlik başlıkları açıktır; CORS yalnızca `CORS_ORIGINS` listesine izin verir (mobil istemci Origin göndermez).

## Katkıda bulunanlar

| Ad | Rol |
| :--- | :--- |
| Şeyma Hilal Yeşildal | Frontend geliştirici, UI/UX tasarımcı |
| Begüm Alakuş | Backend geliştirici, sistem mimarı |
| Melike Arslan | Backend geliştirici, veri analisti |
| Nisa Çibik | Veritabanı mimarı, veri analisti |
