import { prisma } from "../../config/prisma";
import { normalizeTestScores } from "../../utils/scores";
import type { UpdateProfileInput, TestScoresInput } from "./user.schema";

/**
 * 🔹 Kullanıcıyı ve ilişkili olduğu tüm tabloları tek seferde çeker.
 * Şema isimlendirmelerine (profile, test_scores vb.) göre düzeltildi.
 */
export const getUserWithProfile = async (userId: number) => {
  return await prisma.user.findUnique({
    where: { id: userId },
    // password_hash'i asla döndürme: include yerine açık select
    select: {
      id: true,
      email: true,
      role: true,
      profile: true,
      test_scores: true,
      career_suggestions: true,
      // Şehir ismini alabilmek için iç içe (nested) include yapıyoruz:
      matched_cities: {
        include: {
          city: true // Bu sayede city_name verisine ulaşabileceksin
        }
      }
    },
  });
};

/**
 * 🔹 Kullanıcının profil bilgilerini güncellemek için.
 * Model adı 'User_Profile' ama prisma client'ta 'user_Profile' veya 'user_profile' olur.
 */
export const updateProfile = async (userId: number, profileData: UpdateProfileInput) => {
  return await prisma.user_Profile.update({
    where: { user_id: userId },
    data: {
      first_name: profileData.first_name,
      last_name: profileData.last_name,
      current_location: profileData.current_location,
      high_school: profileData.high_school,
      dept_type: profileData.dept_type, 
      financial_status: profileData.financial_status,
      personality_type: profileData.personality_type
    },
  });
};

/**
 * 🔹 Test sonuçlarını kaydetmek veya güncellemek için.
 */
export const saveTestScores = async (userId: number, scores: TestScoresInput) => {
  // 0-100 puanlar tek yardımcıyla 0-1 ağırlığa çevrilir (utils/scores).
  const normalizedScores = normalizeTestScores(scores);

  return await prisma.user_Test_Score.upsert({
    where: { user_id: userId },
    update: normalizedScores,
    create: {
      user_id: userId,
      ...normalizedScores,
    }
  });
};