import { AppError } from "../../utils/AppError";
import { ROLES, normalizeRole } from "../../utils/roles";

/**
 * authenticate'ten SONRA çalışır: request.user.role orada DB'deki güncel rolle
 * ezilmiştir, bu yüzden yetkisi alınan admin eski token'la giremez.
 */
export const adminOnly = async (request: any) => {
  if (!request.user) {
    throw new AppError("Kullanıcı bilgisi bulunamadı. Lütfen tekrar giriş yapın.", 401);
  }

  if (normalizeRole(request.user.role) !== ROLES.ADMIN) {
    throw new AppError("Bu alana erişim yetkiniz yok. Sadece Adminler girebilir.", 403);
  }
};
