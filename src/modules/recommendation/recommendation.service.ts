import { AppError } from "../../utils/AppError";
import { prisma } from '../../config/prisma';
import { RecommendationEngine } from './recommendation.logic';
import {
  DEPARTMENT_QUERY_LIMIT,
  MATCHED_CITIES_SAVED,
  RECOMMENDATION_TOP_CITIES,
  SEARCH_RESULT_LIMIT,
} from '../../config/constants';

const engine = new RecommendationEngine();

const departmentWithCity = {
  university: {
    include: { city: true },
  },
} as const;

export class RecommendationService {
  async getPersonalizedSuggestions(userId: any) {
    const numericUserId = Number(userId);

    if (!Number.isInteger(numericUserId)) {
      throw new AppError("Geçersiz kullanıcı kimliği.", 400);
    }

    const profile = await prisma.user_Profile.findUnique({
      where: { user_id: numericUserId }
    });

    const testScores = await prisma.user_Test_Score.findUnique({
      where: { user_id: numericUserId }
    });

    if (!profile) {
      throw new AppError("Profil bulunamadı. Lütfen önce profilinizi tamamlayın.", 400);
    }

    // Test puanı yoksa nötr değerlerle devam et
    const scores = testScores ?? {
      culture_w: 0.5, nature_w: 0.5, social_w: 0.5, modern_w: 0.5
    };

    // Kariyer önerisi opsiyonel — varsa o mesleğe göre filtrele, yoksa tüm departmanları al
    const careerSuggestion = await prisma.user_Career_Suggestion.findFirst({
      where: { user_id: numericUserId },
      orderBy: { id: 'desc' }
    });

    let matchedDepartments = await prisma.department.findMany({
      where: careerSuggestion?.occupation_name
        ? {
            dept_name: {
              contains: careerSuggestion.occupation_name,
              mode: 'insensitive',
            },
          }
        : {}, // Kariyer önerisi yoksa tüm departmanları değerlendir
      include: departmentWithCity,
      orderBy: { id: 'asc' },
      take: DEPARTMENT_QUERY_LIMIT, // Çok fazla DB yükü oluşturmaması için limit
    });

    // ── FALLBACK: Eğer meslek ismiyle tam eşleşen bölüm bulunamazsa (Örn: "Avukat" yerine "Hukuk" olması gibi),
    // ── boş liste döndürmek yerine tüm bölümleri değerlendir.
    if (matchedDepartments.length === 0 && careerSuggestion) {
      matchedDepartments = await prisma.department.findMany({
        include: departmentWithCity,
        orderBy: { id: 'asc' },
        take: DEPARTMENT_QUERY_LIMIT,
      });
    }

    if (matchedDepartments.length === 0) {
      return [];
    }

    // Tüm departmanlar için skor hesapla (şehri/üniversitesi eksik olanlar atlanır)
    const allResults = engine.calculate(profile, scores, matchedDepartments);

    // ── Şehir bazında tekilleştirme (anahtar: city.id) ─────────────────────
    // Aynı şehirin birden fazla departmanı listeyi doldurmasın: her şehir için
    // en iyi skoru bul, sonra şehirleri kendi aralarında sırala.
    const cityBestMap = new Map<number, (typeof allResults)[number]>();
    for (const result of allResults) {
      const existing = cityBestMap.get(result.city_id);
      if (!existing || result.match_score > existing.match_score) {
        cityBestMap.set(result.city_id, result);
      }
    }

    const ranked = Array.from(cityBestMap.values())
      .sort((a, b) => b.match_score - a.match_score || a.city_id - b.city_id)
      .slice(0, RECOMMENDATION_TOP_CITIES);

    // ─── Sonuçları User_Matched_City tablosuna kaydet (tek işlemde: yarım yazma/yarış olmasın) ───
    // ranked zaten şehir başına tek kayıt içerir.
    await prisma.$transaction([
      prisma.user_Matched_City.deleteMany({ where: { user_id: numericUserId } }),
      prisma.user_Matched_City.createMany({
        data: ranked.slice(0, MATCHED_CITIES_SAVED).map((r, index) => ({
          user_id: numericUserId,
          city_id: r.city_id,
          match_order: index + 1,
        })),
      }),
    ]);

    // Dahili city_id istemciye dönmez (yanıt şekli korunur).
    return ranked.map(({ city_id: _cityId, ...rest }) => rest);
  }

  async searchSuggestions(query: string) {
    return await prisma.department.findMany({
      where: {
        dept_name: {
          contains: query,
          mode: 'insensitive'
        }
      },
      select: {
        id: true,
        dept_name: true,
        language: true,
        quota: true,
        base_score: true,
        base_rank: true,
        university: {
          select: {
            id: true,
            uni_name: true,
            uni_type: true,
            city: { select: { id: true, city_name: true } },
          },
        },
      },
      orderBy: [{ dept_name: 'asc' }, { id: 'asc' }],
      take: SEARCH_RESULT_LIMIT,
    });
  }
}
