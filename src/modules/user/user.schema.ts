import { z } from "zod";
import { TEST_SCORE_MAX } from "../../config/constants";

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} en fazla ${max} karakter olabilir`).nullish();

// 🔹 PUT /user/profile
export const updateProfileSchema = z.object({
  first_name: z
    .string({ error: "İsim zorunludur" })
    .trim()
    .min(2, "İsim en az 2 karakter olmalıdır")
    .max(100, "İsim en fazla 100 karakter olabilir"),
  last_name: z
    .string({ error: "Soyisim zorunludur" })
    .trim()
    .min(2, "Soyisim en az 2 karakter olmalıdır")
    .max(100, "Soyisim en fazla 100 karakter olabilir"),
  current_location: optionalText(255, "Konum"),
  high_school: optionalText(255, "Lise"),
  dept_type: optionalText(100, "Bölüm türü"),
  financial_status: z.enum(["Düşük", "Orta", "Yüksek"]).nullish(),
  // Projede iki ayrı kişilik sözlüğü var (Analizci/Kaşif… ve RIASEC): kısıtlama yok.
  personality_type: optionalText(100, "Kişilik türü"),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

// 🔹 POST /user/test-scores (eski culture/nature/social/modern anahtarları da kabul edilir)
const weight = (label: string) =>
  z
    .number({ error: `${label} sayı olmalıdır` })
    .min(0, `${label} 0-${TEST_SCORE_MAX} arasında olmalıdır`)
    .max(TEST_SCORE_MAX, `${label} 0-${TEST_SCORE_MAX} arasında olmalıdır`);

export const testScoresSchema = z.object({
  culture_w: weight("Kültür puanı"),
  nature_w: weight("Doğa puanı"),
  social_w: weight("Sosyal puan"),
  modern_w: weight("Modern puan"),
});
export type TestScoresInput = z.infer<typeof testScoresSchema>;
