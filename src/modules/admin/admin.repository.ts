import { prisma } from "../../config/prisma";

// ─── KULLANICILAR ──────────────────────────────────────────

export const getAllUsers = async () =>
  prisma.user.findMany({
    select: { id: true, email: true, role: true, profile: true },
    orderBy: { id: "asc" },
  });

export const deleteUserById = async (userId: number) =>
  prisma.user.delete({ where: { id: userId } });

export const updateUserRole = async (userId: number, role: string) =>
  prisma.user.update({ where: { id: userId }, data: { role } });

// ─── DASHBOARD ─────────────────────────────────────────────

export const getDashboardStats = async () => {
  const [totalUsers, totalCities, totalUniversities, totalDepartments] =
    await Promise.all([
      prisma.user.count(),
      prisma.city.count(),
      prisma.university.count(),
      prisma.department.count(),
    ]);
  return { totalUsers, totalCities, totalUniversities, totalDepartments };
};

// ─── ŞEHİRLER ─────────────────────────────────────────────

export const getAllCities = async () =>
  prisma.city.findMany({
    include: { universities: { include: { departments: true } } },
    orderBy: { city_name: "asc" },
  });

export const createCity = async (data: {
  city_name: string;
  culture_score: number;
  nature_score: number;
  social_score: number;
  modern_score: number;
  total_cost_index: number;
}) =>
  prisma.city.create({ data });

export const updateCity = async (
  cityId: number,
  data: {
    city_name?: string;
    culture_score?: number;
    nature_score?: number;
    social_score?: number;
    modern_score?: number;
    total_cost_index?: number;
  }
) =>
  prisma.city.update({ where: { id: cityId }, data });

export const deleteCityById = async (cityId: number) =>
  prisma.city.delete({ where: { id: cityId } });

// ─── ÜNİVERSİTELER ────────────────────────────────────────

export const createUniversity = async (data: {
  city_id: number;
  uni_name: string;
  uni_type: string;
  has_campus: boolean;
  campus_count: number;
}) =>
  prisma.university.create({ data });

export const updateUniversity = async (
  uniId: number,
  data: {
    city_id?: number;
    uni_name?: string;
    uni_type?: string;
    has_campus?: boolean;
    campus_count?: number;
  }
) =>
  prisma.university.update({ where: { id: uniId }, data });

export const deleteUniversityById = async (uniId: number) =>
  prisma.university.delete({ where: { id: uniId } });

// ─── BÖLÜMLER ─────────────────────────────────────────────

export const createDepartment = async (data: {
  uni_id: number;
  dept_name: string;
  language: string;
  quota: number;
  base_score: number;
  base_rank: number;
  female_student_count?: number;
  male_student_count?: number;
}) =>
  prisma.department.create({ data });

export const updateDepartment = async (
  deptId: number,
  data: {
    uni_id?: number;
    dept_name?: string;
    language?: string;
    quota?: number;
    base_score?: number;
    base_rank?: number;
    female_student_count?: number;
    male_student_count?: number;
  }
) =>
  prisma.department.update({ where: { id: deptId }, data });

export const deleteDepartmentById = async (deptId: number) =>
  prisma.department.delete({ where: { id: deptId } });