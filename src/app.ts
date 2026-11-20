import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { ZodError, z } from "zod";
import { Prisma } from "@prisma/client";

import authRoutes from "./modules/auth/auth.route";
import adminRoutes from "./modules/admin/admin.route";
import universityRoutes from "./modules/university/university.route";
import userRoutes from "./modules/user/user.route";
import { recommendationRoutes } from "./modules/recommendation/recommendation.route";
import testRoutes from "./modules/test/test.route";
import { careerRoutes } from "./modules/career/career.route";
import { authenticate } from "./modules/auth/auth.middleware";

import { env } from "./config/env";
import { RATE_LIMIT } from "./config/constants";
import { AppError } from "./utils/AppError";

/** Prisma bilinen hata kodlarını HTTP durumu + Türkçe mesaja eşler. */
const PRISMA_ERRORS: Record<string, { status: number; message: string }> = {
  P2002: { status: 409, message: "Bu kayıt zaten mevcut." },
  P2025: { status: 404, message: "Kayıt bulunamadı." },
  P2003: { status: 400, message: "İlişkili kayıt bulunamadı." },
  P2000: { status: 400, message: "Girilen değer çok uzun." },
};

export const buildApp = () => {
  // trustProxy kapalıyken request.ip doğrudan bağlantının IP'sidir (X-Forwarded-For'a güvenilmez).
  const app = Fastify({ logger: true, trustProxy: env.TRUST_PROXY });

  // 🔹 Güvenlik başlıkları
  app.register(helmet);

  // 🔹 Genel istek sınırı (IP başına). Giriş/kayıt için auth.route'ta daha sıkı sınır var.
  app.register(rateLimit, { ...RATE_LIMIT.global });

  // 🔹 CORS: mobil istemci Origin göndermez; tarayıcı için yalnızca beyaz liste
  //    (geliştirmede liste boşsa serbest, üretimde boşsa tarayıcıya kapalı).
  app.register(cors, {
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (env.CORS_ORIGINS.includes(origin)) return cb(null, true);
      return cb(null, !env.isProd && env.CORS_ORIGINS.length === 0);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  });

  // 🔹 JWT Ayarı (süreli token)
  app.register(jwt, {
    secret: env.JWT_SECRET,
    sign: { expiresIn: env.JWT_EXPIRES_IN },
  });

  // 🔹 Authenticate Decorator: auth.middleware'deki tek fonksiyonu kullanır
  app.decorate("authenticate", authenticate);

  // 🔹 Modüller Kaydediliyor (Doğru sırada)
  app.register(authRoutes, { prefix: "/api/auth" });
  app.register(adminRoutes, { prefix: "/api/admin" });
  app.register(universityRoutes, { prefix: "/api/university" });
  app.register(userRoutes, { prefix: "/api/user" });
  app.register(recommendationRoutes, { prefix: "/api/recommendation" });
  app.register(testRoutes, { prefix: "/api/test" });
  app.register(careerRoutes, { prefix: "/api/career" });

  // 🔹 GLOBAL HATA YÖNETİMİ — tüm hatalar {success:false, message, data:null} biçiminde döner.
  app.setErrorHandler((error: any, request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        success: false,
        message: error.message,
        data: null,
      });
    }

    if (error instanceof ZodError) {
      return reply.status(400).send({
        success: false,
        message: "Veri doğrulama hatası",
        errors: z.flattenError(error).fieldErrors,
        data: null,
      });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      const mapped = PRISMA_ERRORS[error.code];
      if (mapped) {
        return reply.status(mapped.status).send({
          success: false,
          message: mapped.message,
          data: null,
        });
      }
      // Eşlenmeyen Prisma kodları aşağıda 500 olarak ele alınır.
    }

    // Fastify JSON-şema doğrulama hatası (route schema)
    if (error?.validation) {
      const errors: Record<string, string[]> = {};
      for (const v of error.validation as any[]) {
        const field =
          (v.params?.missingProperty as string | undefined) ||
          String(v.instancePath || "").replace(/^\//, "").replace(/\//g, ".") ||
          "body";
        (errors[field] ||= []).push(v.message || "Geçersiz değer");
      }
      return reply.status(400).send({
        success: false,
        message: "Gönderilen veri geçersiz. Lütfen alanları kontrol edin.",
        errors,
        data: null,
      });
    }

    // Fastify/eklenti kaynaklı diğer 4xx hataları
    const status = error?.statusCode;
    if (typeof status === "number" && status >= 400 && status < 500) {
      let message: string;
      if (status === 429) message = "Çok fazla istek gönderdiniz. Lütfen biraz bekleyin.";
      else if (status === 400) message = "Geçersiz istek.";
      else if (status === 415) message = "Desteklenmeyen içerik türü.";
      else message = error.message || "Geçersiz istek."; // 401/403/404/413 vb. kendi mesajını korur

      return reply.status(status).send({ success: false, message, data: null });
    }

    // 5xx: ayrıntı istemciye sızmasın, sunucu loguna yazılsın.
    request.log.error(error);
    return reply.status(500).send({
      success: false,
      message: "Sunucu taraflı bir hata oluştu.",
      data: null,
    });
  });

  return app;
};
