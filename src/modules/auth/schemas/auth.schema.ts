import { z } from "zod";
import { BCRYPT_MAX_PASSWORD_BYTES } from "../../../config/constants";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.string().email("Geçersiz e-posta formatı"));

// bcrypt yalnızca ilk 72 BAYT'ı kullanır; çok baytlı karakterlerde karakter sayısı yanıltır.
const passwordBytesCheck = (value: string) =>
  Buffer.byteLength(value, "utf8") <= BCRYPT_MAX_PASSWORD_BYTES;

// 🔹 REGISTER SCHEMA
// Frontend'den (Şeyma'dan) gelen tüm kayıt verilerini burada doğrulamalıyız.
export const registerSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(8, "Şifre en az 8 karakter olmalıdır")
    .refine(passwordBytesCheck, "Şifre çok uzun")
    .regex(/[A-Za-z]/, "Şifre en az bir harf içermelidir")
    .regex(/[0-9]/, "Şifre en az bir rakam içermelidir"),
  // Profil bilgileri için eklemeler:
  first_name: z.string().min(2, "İsim çok kısa").optional(),
  last_name: z.string().min(2, "Soyisim çok kısa").optional(),
  current_location: z.string().optional(),
  high_school: z.string().optional(),
  dept_type: z.string().optional(),
  financial_status: z.enum(["Düşük", "Orta", "Yüksek"]).optional(),
  personality_type: z.enum(["Analizci", "Kaşif", "Diplomat", "Yönetici"]).optional(),
});

// 🔹 LOGIN SCHEMA
export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, "Şifre gereklidir")
    .refine(passwordBytesCheck, "Şifre çok uzun"),
});

// TypeScript tiplerini de dışarı aktarıyoruz (Opsiyonel ama iyi bir alışkanlık)
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
