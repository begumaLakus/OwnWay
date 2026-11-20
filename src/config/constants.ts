/** Projede dağınık duran sihirli sayıların tek yeri. */

/** bcrypt iş faktörü. */
export const BCRYPT_COST = 10;
/** bcrypt yalnızca ilk 72 BAYT'ı kullanır. */
export const BCRYPT_MAX_PASSWORD_BYTES = 72;

/** Şehir öneri sonuçlarında döndürülen en fazla şehir. */
export const RECOMMENDATION_TOP_CITIES = 10;
/** User_Matched_City tablosuna yazılan en iyi şehir sayısı. */
export const MATCHED_CITIES_SAVED = 3;
/** Test sonucunda döndürülen/kaydedilen en iyi şehir sayısı. */
export const TEST_TOP_CITIES = 3;
/** Kariyer testinde kaydedilen en fazla meslek önerisi. */
export const CAREER_MAX_SUGGESTIONS = 6;
/** Kariyer testinde ikinci ve üçüncü puan arasındaki alternatif eşiği. */
export const CAREER_SCORE_TOLERANCE = 2;
/** /test/submit-career ile kaydedilebilecek en fazla meslek. */
export const CAREER_MAX_OCCUPATIONS = 10;
export const OCCUPATION_NAME_MAX_LENGTH = 255;

/** Sorgu sınırları (take). */
export const DEPARTMENT_QUERY_LIMIT = 200;
export const SEARCH_RESULT_LIMIT = 20;
export const UNIVERSITY_DEPARTMENTS_LIMIT = 20;
export const SEARCH_QUERY_MIN = 1;
export const SEARCH_QUERY_MAX = 100;

/** Öneri motoru ağırlıkları (toplam 1). */
export const WEIGHTS = {
  lifestyle: 0.7,
  financial: 0.3,
} as const;

/** Yaşam maliyeti endeksi eşikleri (0-5 ölçeği) ve bütçe puanları. */
export const BUDGET = {
  NEUTRAL_SCORE: 50,
  mid: { comfortable: 3.0, tight: 4.0, scoreComfortable: 100, scoreTight: 60, scoreOver: 20 },
  low: { comfortable: 2.5, tight: 3.5, scoreComfortable: 100, scoreTight: 45, scoreOver: 10 },
  high: { score: 100 },
} as const;

/** Şehir skor/maliyet ölçeği (0-5) ve test ağırlığı ölçeği (0-100 -> 0-1). */
export const CITY_SCORE_MAX = 5;
export const TEST_SCORE_MAX = 100;

/** Genel istek sınırı ve giriş/kayıt sınırları. */
export const RATE_LIMIT = {
  global: { max: 120, timeWindow: "1 minute" },
  register: { max: 5, timeWindow: "15 minutes" },
  login: { max: 10, timeWindow: "15 minutes" },
} as const;
