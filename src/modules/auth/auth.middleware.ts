import { FastifyRequest } from "fastify";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/AppError";
import { normalizeRole } from "../../utils/roles";

const UNAUTHORIZED = "Yetkisiz erişim. Lütfen giriş yapın.";

/**
 * Tek kimlik doğrulama noktası (hem route preHandler'ı hem app.authenticate bunu kullanır).
 * 1) JWT'yi doğrular, 2) kullanıcıyı DB'den (id, role) tek sorguyla doğrular:
 *    silinmiş kullanıcı → 401; request.user.role DB'deki güncel rolle ezilir.
 */
export const authenticate = async (request: FastifyRequest): Promise<void> => {
  try {
    await request.jwtVerify();
  } catch {
    throw new AppError(UNAUTHORIZED, 401);
  }

  const tokenUser = request.user as any;
  const id = Number(tokenUser?.id);
  if (!Number.isInteger(id)) throw new AppError(UNAUTHORIZED, 401);

  const dbUser = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
  if (!dbUser) throw new AppError(UNAUTHORIZED, 401);

  (request as any).user = { ...tokenUser, id: dbUser.id, role: normalizeRole(dbUser.role) };
};
