import { prisma } from "../../config/prisma.js";

export const bijuWorkModel = {
  findMany(options) { return prisma.bijuWork.findMany(options); },
  count(where) { return prisma.bijuWork.count({ where }); },
  findFirst(where) { return prisma.bijuWork.findFirst({ where }); },
  create(data) { return prisma.bijuWork.create({ data }); },
  update(id, data) { return prisma.bijuWork.update({ where: { id }, data }); },
};
