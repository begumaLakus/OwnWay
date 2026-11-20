import { z } from "zod";
import { CITY_SCORE_MAX } from "../../config/constants";

const score = (label: string) =>
  z
    .number({ error: `${label} sayı olmalıdır` })
    .min(0, `${label} 0-${CITY_SCORE_MAX} arasında olmalıdır`)
    .max(CITY_SCORE_MAX, `${label} 0-${CITY_SCORE_MAX} arasında olmalıdır`);

const nonNegInt = (label: string) =>
  z
    .number({ error: `${label} sayı olmalıdır` })
    .int(`${label} tam sayı olmalıdır`)
    .min(0, `${label} negatif olamaz`);

const nonNegNumber = (label: string) =>
  z.number({ error: `${label} sayı olmalıdır` }).min(0, `${label} negatif olamaz`);

const idField = (label: string) =>
  z.number({ error: `${label} sayı olmalıdır` }).int(`${label} tam sayı olmalıdır`).positive(`${label} geçersiz`);

// ─── ŞEHİR ───
export const createCitySchema = z.object({
  city_name: z.string().trim().min(1, "Şehir adı zorunludur").max(100, "Şehir adı en fazla 100 karakter olabilir"),
  culture_score: score("Kültür skoru"),
  nature_score: score("Doğa skoru"),
  social_score: score("Sosyal skor"),
  modern_score: score("Modern skor"),
  total_cost_index: score("Yaşam maliyeti"),
});
export const updateCitySchema = createCitySchema.partial();

// ─── ÜNİVERSİTE ───
export const createUniversitySchema = z.object({
  city_id: idField("Şehir"),
  uni_name: z.string().trim().min(1, "Üniversite adı zorunludur").max(255, "Üniversite adı en fazla 255 karakter olabilir"),
  uni_type: z.string().trim().min(1).max(20, "Üniversite türü en fazla 20 karakter olabilir").default("Devlet"),
  has_campus: z.boolean().default(true),
  campus_count: nonNegInt("Yerleşke sayısı").default(1),
});
export const updateUniversitySchema = z.object({
  city_id: createUniversitySchema.shape.city_id.optional(),
  uni_name: createUniversitySchema.shape.uni_name.optional(),
  uni_type: z.string().trim().min(1).max(20, "Üniversite türü en fazla 20 karakter olabilir").optional(),
  has_campus: z.boolean().optional(),
  campus_count: nonNegInt("Yerleşke sayısı").optional(),
});

// ─── BÖLÜM ───
export const createDepartmentSchema = z.object({
  uni_id: idField("Üniversite"),
  dept_name: z.string().trim().min(1, "Bölüm adı zorunludur").max(255, "Bölüm adı en fazla 255 karakter olabilir"),
  language: z.string().trim().min(1).max(50, "Dil en fazla 50 karakter olabilir").default("Türkçe"),
  quota: nonNegInt("Kontenjan"),
  base_score: nonNegNumber("Taban puan"),
  base_rank: nonNegInt("Taban sıra"),
  female_student_count: nonNegInt("Kız öğrenci sayısı").optional(),
  male_student_count: nonNegInt("Erkek öğrenci sayısı").optional(),
});
export const updateDepartmentSchema = z.object({
  uni_id: createDepartmentSchema.shape.uni_id.optional(),
  dept_name: createDepartmentSchema.shape.dept_name.optional(),
  language: z.string().trim().min(1).max(50, "Dil en fazla 50 karakter olabilir").optional(),
  quota: createDepartmentSchema.shape.quota.optional(),
  base_score: createDepartmentSchema.shape.base_score.optional(),
  base_rank: createDepartmentSchema.shape.base_rank.optional(),
  female_student_count: createDepartmentSchema.shape.female_student_count,
  male_student_count: createDepartmentSchema.shape.male_student_count,
});

/** PUT gövdesi boş olamaz. */
export const nonEmptyUpdate = <T extends z.ZodTypeAny>(schema: T) =>
  schema.refine((v) => Object.values(v as object).some((x) => x !== undefined), {
    message: "Güncellenecek en az bir alan gönderilmelidir.",
  });

export type CreateCityInput = z.infer<typeof createCitySchema>;
export type UpdateCityInput = z.infer<typeof updateCitySchema>;
export type CreateUniversityInput = z.infer<typeof createUniversitySchema>;
export type UpdateUniversityInput = z.infer<typeof updateUniversitySchema>;
export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;

export const roleSchema = z.object({ role: z.string({ error: "Rol zorunludur" }) });
