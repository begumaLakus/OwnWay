/**
 * @file RecommendationLogic.ts
 * @description Cosine Similarity tabanlı şehir öneri motoru.
 *
 * Değişiklikler (v2):
 * - calculateLifestyleScore: dot-product → cosine similarity
 *   Artık "en yüksek toplam skorlu şehir" değil, "kullanıcının tercihlerine
 *   yön olarak en yakın şehir" kazanıyor. Örn: doğa seven kullanıcı için
 *   doğa skoru yüksek şehir öne çıkar (İstanbul değil Zonguldak/Antalya).
 * - calculateAcademicScore: exam_rank User_Profile'da olmadığı için kaldırıldı.
 *   Ağırlık lifestyle ve financial'a aktarıldı.
 * - calculateFinancialScore: koşullar daraltıldı, artık ayırt edici.
 * - WEIGHTS: lifestyle %70, financial %30 (academic kaldırıldı).
 *   Ağırlıklar ve bütçe eşikleri config/constants.ts içindedir.
 */

import { BUDGET, CITY_SCORE_MAX, WEIGHTS } from "../../config/constants";

export interface IRecommendationResult {
  dept_id: number;
  /** Şehir tekilleştirmesi için dahili anahtar; istemciye döndürülmeden önce atılır. */
  city_id: number;
  uni_name: string;
  dept_name: string;
  city_name: string;
  match_score: number;
  explanations: string[];
}

export class RecommendationEngine {
  public calculate(
    userProfile: any,
    userScores: any,
    departments: any[]
  ): IRecommendationResult[] {
    if (!userProfile || !userScores || !departments) return [];

    const results: IRecommendationResult[] = [];

    for (const dept of departments) {
      // Üniversitesi/şehri eksik (veri bozukluğu) bölümleri atla.
      const city = dept?.university?.city;
      if (!dept?.university || !city) continue;

      const explanations: string[] = [];

      // 1. ŞEHİR YAŞAM TARZI UYUMU — Cosine Similarity
      const lifestyleScore = this.calculateLifestyleScore(userScores, city, explanations);

      // 2. EKONOMİK UYUM
      const financialScore = this.calculateFinancialScore(
        userProfile.financial_status,
        city.total_cost_index,
        explanations
      );

      const totalScore =
        lifestyleScore * WEIGHTS.lifestyle + financialScore * WEIGHTS.financial;

      results.push({
        dept_id: dept.id,
        city_id: city.id,
        uni_name: dept.university.uni_name,
        dept_name: dept.dept_name,
        city_name: city.city_name,
        match_score: Math.round(totalScore),
        explanations: [...new Set(explanations)],
      });
    }

    return results;
  }

  // --- PRIVATE HELPER METHODS ---

  /**
   * Cosine Similarity kullanarak kullanıcı tercihi ile şehir profilinin
   * yön benzerliğini ölçer (0-100).
   *
   * Eski yöntem (dot-product): Tüm boyutlarda yüksek skora sahip şehir kazanırdı.
   * Yeni yöntem (cosine): Kullanıcının hangi boyutu önemsediğiyle eşleşen şehir kazanır.
   */
  private calculateLifestyleScore(
    scores: any,
    city: any,
    expl: string[]
  ): number {
    // Kullanıcı ağırlık vektörü (0–1)
    const cW = Number(scores.culture_w || 0);
    const nW = Number(scores.nature_w || 0);
    const sW = Number(scores.social_w || 0);
    const mW = Number(scores.modern_w || 0);

    // Şehir profil vektörü (0–5 → 0–1 normalize)
    const cS = Number(city.culture_score || 0) / CITY_SCORE_MAX;
    const nS = Number(city.nature_score || 0) / CITY_SCORE_MAX;
    const sS = Number(city.social_score || 0) / CITY_SCORE_MAX;
    const mS = Number(city.modern_score || 0) / CITY_SCORE_MAX;

    // Cosine = (u · c) / (|u| × |c|)
    const dot = cW * cS + nW * nS + sW * sS + mW * mS;
    const userMag = Math.sqrt(cW * cW + nW * nW + sW * sW + mW * mW);
    const cityMag = Math.sqrt(cS * cS + nS * nS + sS * sS + mS * mS);

    if (userMag === 0 || cityMag === 0) return 50; // Veri yoksa nötr

    const similarity = dot / (userMag * cityMag); // 0–1 arası
    const score = similarity * 100;

    if (score >= 85) expl.push(`${city.city_name} senin için mükemmel bir eşleşme!`);
    else if (score >= 70) expl.push(`${city.city_name} şehri yaşam tarzı beklentilerinize çok uygun.`);

    return Math.min(Math.max(score, 0), 100);
  }

  /**
   * Finansal durum ile şehrin yaşam maliyeti endeksini karşılaştırır.
   * Daha dar aralıklar → daha ayırt edici sonuçlar.
   */
  private calculateFinancialScore(
    status: string | null | undefined,
    costIndex: any,
    expl: string[]
  ): number {
    // Durum bilinmiyorsa ya da şehrin maliyeti girilmemişse bileşen nötr sayılır.
    if (status !== 'Yüksek' && status !== 'Orta' && status !== 'Düşük') {
      return BUDGET.NEUTRAL_SCORE;
    }
    if (costIndex === null || costIndex === undefined || Number.isNaN(Number(costIndex))) {
      return BUDGET.NEUTRAL_SCORE;
    }
    const cost = Number(costIndex);

    if (status === 'Yüksek') return BUDGET.high.score; // Bütçe kısıtı yok

    if (status === 'Orta') {
      const t = BUDGET.mid;
      if (cost <= t.comfortable) return t.scoreComfortable;
      if (cost <= t.tight) {
        expl.push("Şehrin yaşam maliyeti bütçenizin üst sınırına yakın.");
        return t.scoreTight;
      }
      expl.push("Şehrin yaşam maliyeti bütçenizi aşabilir.");
      return t.scoreOver;
    }

    // Düşük bütçe
    const t = BUDGET.low;
    if (cost <= t.comfortable) {
      expl.push("Bütçenizi zorlamayacak ekonomik bir şehir.");
      return t.scoreComfortable;
    }
    if (cost <= t.tight) {
      expl.push("Şehrin yaşam maliyeti bütçenizi biraz zorlayabilir.");
      return t.scoreTight;
    }
    expl.push("Şehrin yaşam maliyeti bütçenizi aşıyor.");
    return t.scoreOver;
  }
}
