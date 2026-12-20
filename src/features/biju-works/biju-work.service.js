import { getPagination, getPaginationMeta } from "../../utils/pagination.js";
import { ApiError } from "../../utils/ApiError.js";
import { bijuWorkModel } from "./biju-work.model.js";

export const bijuWorkService = {
  async list(query) {
    const where = {};
    if (query.status) where.status = query.status;
    if (query.search) {
      where.OR = [
        { vehicleNumber: { contains: query.search, mode: "insensitive" } },
        { clientPhoneNumber: { contains: query.search, mode: "insensitive" } },
      ];
    }
    const { skip, take } = getPagination(query.page, query.limit);
    const [records, total] = await Promise.all([
      bijuWorkModel.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      bijuWorkModel.count(where),
    ]);
    return { records, meta: getPaginationMeta(total, query.page, query.limit) };
  },
  async create(input) {
    return bijuWorkModel.create({
      vehicleNumber: input.vehicleNumber,
      clientPhoneNumber: input.clientPhoneNumber,
      workType: input.workType,
      fundsReceived: input.fundsReceived,
      status: input.status,
    });
  },
  async update(id, input) {
    const existing = await bijuWorkModel.findFirst({ id });
    if (!existing) throw new ApiError(404, "Biju Works item not found");
    return bijuWorkModel.update(id, input);
  },
};
