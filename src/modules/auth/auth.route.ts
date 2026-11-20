import { FastifyInstance, FastifyRequest } from "fastify";
import { registerController, loginController, meController } from "./auth.controller";
import { authenticate } from "./auth.middleware";
import { RATE_LIMIT } from "../../config/constants";

// Giriş sınırı: IP + e-posta (gövdeden). Gövde yoksa/okunamazsa yalnız IP.
// Not: @fastify/rate-limit "başarılı istekleri sayma" seçeneği sunmaz; bu yüzden eklenmedi.
const loginKey = (request: FastifyRequest) => {
  const email = (request.body as any)?.email;
  return typeof email === "string" && email.trim()
    ? `${request.ip}|${email.trim().toLowerCase().slice(0, 255)}`
    : request.ip;
};

export default async function authRoutes(app: FastifyInstance) {
  // 🔹 Kayıt Ol (Public)
  app.post("/register", { config: { rateLimit: RATE_LIMIT.register } }, registerController);

  // 🔹 Giriş Yap (Public). Gövdeye erişmek için sınır preHandler aşamasında uygulanır.
  app.post(
    "/login",
    { config: { rateLimit: { ...RATE_LIMIT.login, hook: "preHandler", keyGenerator: loginKey } } },
    loginController
  );

  // 🔹 Profil Bilgilerim (Protected - Sadece Tokenı Olanlar)
  app.get("/me", { preHandler: [authenticate] }, meController);
}
