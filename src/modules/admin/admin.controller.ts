import { FastifyRequest, FastifyReply } from "fastify";
import {
  getAllUsersService,
  deleteUserByAdmin,
  updateUserRoleService,
  getDashboardStatsService,
  getAllCitiesService,
  createCityService,
  updateCityService,
  deleteCityService,
  createUniversityService,
  updateUniversityService,
  deleteUniversityService,
  createDepartmentService,
  updateDepartmentService,
  deleteDepartmentService,
} from "./admin.service";
import {
  createCitySchema,
  updateCitySchema,
  createUniversitySchema,
  updateUniversitySchema,
  createDepartmentSchema,
  updateDepartmentSchema,
  nonEmptyUpdate,
  roleSchema,
} from "./admin.schema";
import { parseIdParam } from "../../utils/params";

// ─── KULLANICILAR ──────────────────────────────────────────

export const getUsersHandler = async (_req: FastifyRequest, _rep: FastifyReply) => {
  const users = await getAllUsersService();
  return { success: true, data: users };
};

export const deleteUserHandler = async (request: any, _reply: FastifyReply) => {
  const id = parseIdParam(request.params.id, "kullanıcı");
  await deleteUserByAdmin(id, request.user.id);
  return { success: true, message: "Kullanıcı silindi." };
};

export const updateUserRoleHandler = async (request: any, _reply: FastifyReply) => {
  const id = parseIdParam(request.params.id, "kullanıcı");
  const { role } = roleSchema.parse(request.body);
  const updated = await updateUserRoleService(id, role, request.user.id);
  return { success: true, data: updated };
};

// ─── DASHBOARD ─────────────────────────────────────────────

export const getDashboardStatsHandler = async (_req: FastifyRequest, _rep: FastifyReply) => {
  const stats = await getDashboardStatsService();
  return { success: true, data: stats };
};

// ─── ŞEHİRLER ─────────────────────────────────────────────

export const getCitiesHandler = async (_req: FastifyRequest, _rep: FastifyReply) => {
  const cities = await getAllCitiesService();
  return { success: true, data: cities };
};

export const createCityHandler = async (request: any, reply: FastifyReply) => {
  const city = await createCityService(createCitySchema.parse(request.body));
  return reply.status(201).send({ success: true, data: city });
};

export const updateCityHandler = async (request: any, _reply: FastifyReply) => {
  const id = parseIdParam(request.params.id, "şehir");
  const body = nonEmptyUpdate(updateCitySchema).parse(request.body);
  const city = await updateCityService(id, body);
  return { success: true, data: city };
};

export const deleteCityHandler = async (request: any, _reply: FastifyReply) => {
  const id = parseIdParam(request.params.id, "şehir");
  await deleteCityService(id);
  return { success: true, message: "Şehir ve bağlı veriler silindi." };
};

// ─── ÜNİVERSİTELER ────────────────────────────────────────

export const createUniversityHandler = async (request: any, reply: FastifyReply) => {
  const uni = await createUniversityService(createUniversitySchema.parse(request.body));
  return reply.status(201).send({ success: true, data: uni });
};

export const updateUniversityHandler = async (request: any, _reply: FastifyReply) => {
  const id = parseIdParam(request.params.id, "üniversite");
  const body = nonEmptyUpdate(updateUniversitySchema).parse(request.body);
  const uni = await updateUniversityService(id, body);
  return { success: true, data: uni };
};

export const deleteUniversityHandler = async (request: any, _reply: FastifyReply) => {
  const id = parseIdParam(request.params.id, "üniversite");
  await deleteUniversityService(id);
  return { success: true, message: "Üniversite ve bölümleri silindi." };
};

// ─── BÖLÜMLER ─────────────────────────────────────────────

export const createDepartmentHandler = async (request: any, reply: FastifyReply) => {
  const dept = await createDepartmentService(createDepartmentSchema.parse(request.body));
  return reply.status(201).send({ success: true, data: dept });
};

export const updateDepartmentHandler = async (request: any, _reply: FastifyReply) => {
  const id = parseIdParam(request.params.id, "bölüm");
  const body = nonEmptyUpdate(updateDepartmentSchema).parse(request.body);
  const dept = await updateDepartmentService(id, body);
  return { success: true, data: dept };
};

export const deleteDepartmentHandler = async (request: any, _reply: FastifyReply) => {
  const id = parseIdParam(request.params.id, "bölüm");
  await deleteDepartmentService(id);
  return { success: true, message: "Bölüm silindi." };
};
