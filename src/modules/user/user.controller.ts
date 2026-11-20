import { FastifyReply } from "fastify";
import * as service from "./user.service";

export const getUserProfileHandler = async (request: any, reply: FastifyReply) => {
  const user = await service.getUserProfileService(request.user.id);
  return reply.status(200).send(user);
};

export const updateProfileHandler = async (request: any, reply: FastifyReply) => {
  const result = await service.updateProfileService(request.user.id, request.body);
  return reply.status(200).send(result);
};

export const saveTestScoreHandler = async (request: any, reply: FastifyReply) => {
  const result = await service.saveTestScoreService(request.user.id, request.body);
  return reply.status(201).send(result);
};
