import { prisma } from "../../config/prisma.js";

export const renewalModel = {
  findMany(options) {
    return prisma.renewal.findMany({
      ...options,
      include: {
        policy: {
          select: {
            id: true, policyNumber: true, premium: true, expiryDate: true,
            insurerType: true, insurerId: true, insuranceClass: true,
            vehicleNumber: true, vehicleType: true,
            customer: { select: { id: true, name: true, phone: true } },
          },
        },
        renewedPolicy: { select: { id: true, policyNumber: true } },
      },
    });
  },
  count(where) {
    return prisma.renewal.count({ where });
  },
  findFirst(where, client = prisma) {
    return client.renewal.findFirst({
      where,
      include: {
        policy: { include: { customer: { select: { id: true, name: true, phone: true } } } },
        renewedPolicy: true,
      },
    });
  },
  create(data, client = prisma) {
    return client.renewal.create({ data });
  },
  update(id, data, client = prisma) {
    return client.renewal.update({ where: { id }, data });
  },
  delete(id) {
    return prisma.renewal.delete({ where: { id } });
  },
};
