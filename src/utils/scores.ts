import { TEST_SCORE_MAX } from "../config/constants";

export interface TestWeights {
  culture_w: number;
  nature_w: number;
  social_w: number;
  modern_w: number;
}

/** İstemciden gelen 0-100 test puanlarını DB'de tutulan 0-1 ağırlığa çevirir. */
export const toWeight = (score: number): number => score / TEST_SCORE_MAX;

export const normalizeTestScores = (input: TestWeights): TestWeights => ({
  culture_w: toWeight(input.culture_w),
  nature_w: toWeight(input.nature_w),
  social_w: toWeight(input.social_w),
  modern_w: toWeight(input.modern_w),
});
