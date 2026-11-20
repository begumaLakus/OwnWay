/**
 * @file RecommendationController.ts
 * @description Öneri servisleri için HTTP katmanı. Hatalar global error handler'a bırakılır.
 */

import { FastifyReply, FastifyRequest } from 'fastify';
import { RecommendationService } from './recommendation.service';
import { searchSchema } from './recommendation.schema';
import { AppError } from '../../utils/AppError';

const recommendationService = new RecommendationService();

export class RecommendationController {
  /**
   * Kimliği doğrulanmış kullanıcının profiline göre kişisel öneriler.
   * Route: GET /api/recommendation/me
   */
  public async getMySuggestions(request: FastifyRequest, reply: FastifyReply) {
    const userId = (request.user as any)?.id;
    if (!userId) {
      throw new AppError("Oturum bilgisi bulunamadı. Lütfen tekrar giriş yapın.", 401);
    }

    const results = await recommendationService.getPersonalizedSuggestions(userId);

    return reply.code(200).send({
      success: true,
      count: results.length,
      data: results,
    });
  }

  /**
   * Bölüm adına göre arama.
   * Route: GET /api/recommendation/search?q=...
   */
  public async searchByDepartment(request: FastifyRequest, reply: FastifyReply) {
    const { q } = searchSchema.parse(request.query);

    const searchResults = await recommendationService.searchSuggestions(q);

    return reply.code(200).send({
      success: true,
      count: searchResults.length,
      data: searchResults,
    });
  }
}
