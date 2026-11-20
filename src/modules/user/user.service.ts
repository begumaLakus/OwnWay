import * as repo from "./user.repository";
import { AppError } from "../../utils/AppError";
import { updateProfileSchema, testScoresSchema } from "./user.schema";

/**
 * 🔹 KULLANICI PROFİLİNİ GETİRME SERVİSİ
 * Şeyma'nın profil sayfasındaki boşlukları dolduracak olan asıl veri buradan gider.
 */
export const getUserProfileService = async (userId: any) => {
  const numericUserId = Number(userId);

  if (isNaN(numericUserId)) {
    throw new AppError("Geçersiz kullanıcı kimliği.", 400);
  }

  // Repository katmanından kullanıcıyı profiliyle birlikte çekiyoruz
  const user = await repo.getUserWithProfile(numericUserId);

  if (!user) {
    throw new AppError("Kullanıcı bulunamadı.", 404);
  }

  return user;
};

/**
 * 🔹 PROFİL GÜNCELLEME SERVİSİ
 * Kullanıcı bilgilerini güncellediğinde çalışır.
 */
export const updateProfileService = async (userId: any, profileData: any) => {
  const numericUserId = Number(userId);

  if (isNaN(numericUserId)) {
    throw new AppError("Geçersiz kullanıcı kimliği.", 400);
  }

  const data = updateProfileSchema.parse(profileData);

  return await repo.updateProfile(numericUserId, data);
};

/**
 * 🔹 TEST PUANLARINI KAYDETME SERVİSİ
 * Şehir önerisi testinden gelen verileri Nisa'nın DB şemasına göre formatlar.
 */
export const saveTestScoreService = async (userId: any, scores: any) => {
  const numericUserId = Number(userId);

  if (isNaN(numericUserId)) {
    throw new AppError("Geçersiz kullanıcı kimliği.", 400);
  }

  // Frontend culture_w/nature_w/social_w/modern_w (0-100) gönderir; eski
  // culture/nature/social/modern anahtarları da kabul edilir. Eksik/geçersiz değer → 400.
  const formattedScores = testScoresSchema.parse({
    culture_w: scores?.culture_w ?? scores?.culture,
    nature_w: scores?.nature_w ?? scores?.nature,
    social_w: scores?.social_w ?? scores?.social,
    modern_w: scores?.modern_w ?? scores?.modern,
  });

  return await repo.saveTestScores(numericUserId, formattedScores);
};