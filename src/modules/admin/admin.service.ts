import { AppError } from "../../utils/AppError";
import { ROLES } from "../../utils/roles";
import * as repo from "./admin.repository";
import type {
  CreateCityInput,
  UpdateCityInput,
  CreateUniversityInput,
  UpdateUniversityInput,
  CreateDepartmentInput,
  UpdateDepartmentInput,
} from "./admin.schema";

// ─── KULLANICILAR ──────────────────────────────────────────

export const getAllUsersService = async () => repo.getAllUsers();

export const deleteUserByAdmin = async (userId: number, actorId: number) => {
  if (userId === actorId) throw new AppError("Kendi hesabınızı silemezsiniz.", 400);
  return repo.deleteUserById(userId);
};

export const updateUserRoleService = async (userId: number, role: string, actorId: number) => {
  const normalized = String(role ?? "").toUpperCase();
  if (!Object.values(ROLES).includes(normalized as any))
    throw new AppError("Geçersiz rol. Yalnızca STUDENT veya ADMIN kabul edilir.", 400);
  if (userId === actorId && normalized !== ROLES.ADMIN)
    throw new AppError("Kendi yönetici yetkinizi kaldıramazsınız.", 400);
  return repo.updateUserRole(userId, normalized);
};

// ─── DASHBOARD ─────────────────────────────────────────────

export const getDashboardStatsService = async () => repo.getDashboardStats();

// ─── ŞEHİRLER ─────────────────────────────────────────────

export const getAllCitiesService = async () => repo.getAllCities();

export const createCityService = async (data: CreateCityInput) => repo.createCity(data);

export const updateCityService = async (cityId: number, data: UpdateCityInput) =>
  repo.updateCity(cityId, data);

export const deleteCityService = async (cityId: number) =>
  repo.deleteCityById(cityId);

// ─── ÜNİVERSİTELER ────────────────────────────────────────

export const createUniversityService = async (data: CreateUniversityInput) =>
  repo.createUniversity(data);

export const updateUniversityService = async (uniId: number, data: UpdateUniversityInput) =>
  repo.updateUniversity(uniId, data);

export const deleteUniversityService = async (uniId: number) =>
  repo.deleteUniversityById(uniId);

// ─── BÖLÜMLER ─────────────────────────────────────────────

export const createDepartmentService = async (data: CreateDepartmentInput) =>
  repo.createDepartment(data);

export const updateDepartmentService = async (deptId: number, data: UpdateDepartmentInput) =>
  repo.updateDepartment(deptId, data);

export const deleteDepartmentService = async (deptId: number) =>
  repo.deleteDepartmentById(deptId);
