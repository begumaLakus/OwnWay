import dotenv from "dotenv";

dotenv.config();

const NODE_ENV = process.env.NODE_ENV || "development";
const isProd = NODE_ENV === "production";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  // Zayıf/eksik gizli anahtarla sunucu hiç başlamasın (fail-fast).
  console.error(
    "❌ JWT_SECRET tanımlı değil veya 32 karakterden kısa. " +
      "Üretmek için: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\""
  );
  process.exit(1);
}

export const env = {
  NODE_ENV,
  isProd,
  PORT: Number(process.env.PORT) || 3000,
  // Ters vekil (nginx, Render, Fly vb.) arkasındaysa istemci IP'sini X-Forwarded-For'dan al.
  TRUST_PROXY: String(process.env.TRUST_PROXY || "false").toLowerCase() === "true",
  JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  // Virgülle ayrılmış izinli web kaynakları (mobil uygulama Origin göndermez).
  CORS_ORIGINS: (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
};
