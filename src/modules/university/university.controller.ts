import { FastifyReply, FastifyRequest } from "fastify";
import * as service from "./university.service";

/**
 * @description Şehir detaylarını ve içindeki üniversiteleri getiren handler.
 * Fastify path parametresini zaten çözer (decodeURIComponent tekrar uygulanmaz).
 * Şehir yoksa servis 404 AppError fırlatır; global handler yanıtlar.
 */
export const getDiscoveryHandler = async (
  request: FastifyRequest<{ Params: { cityName: string } }>,
  reply: FastifyReply
) => {
  const cityName = request.params.cityName?.trim();
  const data = await service.getCityDiscoveryService(cityName ?? "");

  return reply.status(200).send({
    success: true,
    message: `${data.city_info.name} şehri ve üniversite verileri başarıyla getirildi.`,
    data,
  });
};
