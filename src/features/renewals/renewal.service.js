import { getPagination, getPaginationMeta } from "../../utils/pagination.js";
import { ApiError } from "../../utils/ApiError.js";
import { renewalModel } from "./renewal.model.js";
import { policyModel } from "../policies/policy.model.js";
import { policyService } from "../policies/policy.service.js";

function getScope(auth) {
  if (auth.userType === "ADMIN") return {};
  return { branchId: auth.branchId };
}

export const renewalService = {
  async list(auth, query) {
    const where = getScope(auth);
    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const in30 = new Date(today); in30.setUTCDate(in30.getUTCDate() + 30);
    const in7 = new Date(today); in7.setUTCDate(in7.getUTCDate() + 7);
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const baseWhere = { ...where };
    const countsWhere = (kind) => {
      const filter = { ...baseWhere };
      if (kind === "DUE_30") filter.dueDate = { gte: today, lte: in30 };
      if (kind === "DUE_7") filter.dueDate = { gte: today, lte: in7 };
      if (kind === "EXPIRED") { filter.dueDate = { lt: today }; filter.workflowStatus = { not: "RENEWED" }; }
      if (kind === "RENEWED_MONTH") { filter.workflowStatus = "RENEWED"; filter.renewedAt = { gte: monthStart, lt: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)) }; }
      return filter;
    };
    if (query.workflowStatus) where.workflowStatus = query.workflowStatus;
    if (query.status) where.status = query.status;
    const bucket = query.bucket || "DUE_30";
    if (bucket === "DUE_30") where.dueDate = { gte: today, lte: in30 };
    if (bucket === "DUE_7") where.dueDate = { gte: today, lte: in7 };
    if (bucket === "EXPIRED") { where.dueDate = { lt: today }; where.workflowStatus = { not: "RENEWED" }; }
    if (bucket === "RENEWED_MONTH") { where.workflowStatus = "RENEWED"; where.renewedAt = countsWhere("RENEWED_MONTH").renewedAt; }
    const { skip, take } = getPagination(query.page, query.limit);
    const orderBy = { [query.sortBy || "dueDate"]: query.sortOrder };
    const [records, total, due30, due7, expired, renewedMonth] = await Promise.all([
      renewalModel.findMany({ where, skip, take, orderBy }),
      renewalModel.count(where),
      renewalModel.count(countsWhere("DUE_30")),
      renewalModel.count(countsWhere("DUE_7")),
      renewalModel.count(countsWhere("EXPIRED")),
      renewalModel.count(countsWhere("RENEWED_MONTH")),
    ]);
    return { records, meta: getPaginationMeta(total, query.page, query.limit), counts: { due30, due7, expired, renewedMonth } };
  },
  async get(auth, id) {
    const where = { ...getScope(auth), id };
    const record = await renewalModel.findFirst(where);
    if (!record) throw new ApiError(404, "Renewal not found");
    return record;
  },
  async update(auth, id, input) {
    const current = await this.get(auth, id);
    delete input.branchId;
    const policyId = input.policyId ?? current.policyId;
    const scope =
      auth.userType === "ADMIN"
        ? { branchId: current.branchId }
        : getScope(auth);
    const policy = await policyModel.findFirst({ id: policyId, ...scope });
    if (!policy)
      throw new ApiError(400, "policyId is invalid or outside this branch");
    const update = { ...input };
    delete update.branchId; delete update.policyId; delete update.dueDate; delete update.status;
    if (update.workflowStatus === "RENEWED") {
      update.status = "RENEWED";
      update.renewedAt = new Date();
    } else if (update.workflowStatus === "LOST") update.status = "NOT_RENEWED";
    return renewalModel.update(id, update);
  },
  async complete(auth, id, input) {
    if (auth.userType !== "BRANCH") throw new ApiError(403, "Only branch users can complete renewals");
    const current = await this.get(auth, id);
    if (current.workflowStatus === "RENEWED") throw new ApiError(409, "This renewal is already completed");
    const newPolicy = await policyService.create(auth, {
      ...input,
      customerId: current.policy.customerId,
      vehicleNumber: input.vehicleNumber ?? current.policy.vehicleNumber,
      vehicleType: input.vehicleType ?? current.policy.vehicleType,
      insuranceClass: input.insuranceClass ?? current.policy.insuranceClass,
    });
    const updated = await renewalModel.update(id, {
      workflowStatus: "RENEWED",
      status: "RENEWED",
      renewedAt: new Date(),
      renewedPolicyId: newPolicy.id,
    });
    return { ...updated, policy: current.policy, renewedPolicy: newPolicy };
  },
};
