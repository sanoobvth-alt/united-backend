import { getPagination, getPaginationMeta } from "../../utils/pagination.js";
import { ApiError } from "../../utils/ApiError.js";
import { policyModel } from "./policy.model.js";
import { customerModel } from "../customers/customer.model.js";
import { prisma } from "../../config/prisma.js";
import { getPolicyExpiryDateFilter } from "./policy-status.js";

function getScope(auth) {
  if (auth.userType === "ADMIN") return {};
  return { branchId: auth.branchId };
}

export const policyService = {
  async list(auth, query) {
    const where = getScope(auth);
    if (query.status)
      where.expiryDate = getPolicyExpiryDateFilter(query.status);
    if (query.insuranceClass) where.insuranceClass = query.insuranceClass;
    if (query.search)
      where.OR = [
        { policyNumber: { contains: query.search, mode: "insensitive" } },
        {
          insurerRecord: {
            is: { name: { contains: query.search, mode: "insensitive" } },
          },
        },
        { vehicleNumber: { contains: query.search, mode: "insensitive" } },
      ];
    const { skip, take } = getPagination(query.page, query.limit);
    const orderBy = { [query.sortBy || "createdAt"]: query.sortOrder };
    const [records, total] = await Promise.all([
      policyModel.findMany({ where, skip, take, orderBy }),
      policyModel.count(where),
    ]);
    return { records, meta: getPaginationMeta(total, query.page, query.limit) };
  },
  async get(auth, id) {
    const where = { ...getScope(auth), id };
    const record = await policyModel.findFirst(where);
    if (!record) throw new ApiError(404, "Policy not found");
    return record;
  },
  async create(auth, input) {
    const branchId = auth.userType === "ADMIN" ? input.branchId : auth.branchId;
    if (!branchId)
      throw new ApiError(400, "branchId is required for admin-created records");
    const scope = auth.userType === "ADMIN" ? { branchId } : getScope(auth);
    const customer = await customerModel.findFirst({
      id: input.customerId,
      ...scope,
    });
    if (!customer)
      throw new ApiError(400, "customerId is invalid or outside this branch");
    validatePolicyRules(input);
    const insurerFields = await resolveInsurerFields(input);
    const { initialPayment = 0, ...policyInput } = input;

    return prisma.$transaction(async (tx) => {
      const policy = await policyModel.create(
        { ...policyInput, ...insurerFields, branchId },
        tx,
      );

      await tx.renewal.create({
        data: {
          branchId,
          policyId: policy.id,
          dueDate: policy.expiryDate,
        },
      });

      await tx.accountEntry.create({
        data: {
          branchId,
          customerId: customer.id,
          policyId: policy.id,
          type: "CHARGE",
          amount: policyInput.premium,
          description: `Premium charge for policy ${policy.policyNumber}`,
        },
      });

      if (initialPayment > 0) {
        await tx.accountEntry.create({
          data: {
            branchId,
            customerId: customer.id,
            policyId: policy.id,
            type: "PAYMENT",
            amount: initialPayment,
            description: `Initial payment for policy ${policy.policyNumber}`,
          },
        });
      }

      return policy;
    });
  },
  async update(auth, id, input) {
    const current = await this.get(auth, id);
    delete input.branchId;
    validatePolicyRules({ ...current, ...input });
    const insurerFields = await resolveInsurerFields(input, current);
    if (input.customerId) {
      const scope =
        auth.userType === "ADMIN"
          ? { branchId: current.branchId }
          : getScope(auth);
      const customer = await customerModel.findFirst({
        id: input.customerId,
        ...scope,
      });
      if (!customer)
        throw new ApiError(400, "customerId is invalid or outside this branch");
    }
    return policyModel.update(id, { ...input, ...insurerFields });
  },
};

async function resolveInsurerFields(input, current = null) {
  if (
    current &&
    !Object.hasOwn(input, "insurerType") &&
    !Object.hasOwn(input, "insurerId")
  ) {
    return {};
  }
  const insurerType = input.insurerType ?? current?.insurerType;
  const hasInsurerId = Object.hasOwn(input, "insurerId");
  const insurerId = hasInsurerId ? input.insurerId : current?.insurerId;

  if (insurerType === "UNITED") {
    if (hasInsurerId && insurerId) {
      throw new ApiError(400, "United policies must not specify insurerId");
    }
    return { insurerType, insurerId: null };
  }

  if (insurerType !== "THIRD_PARTY") {
    if (current) return {};
    throw new ApiError(400, "insurerType is required");
  }
  if (!insurerId) {
    throw new ApiError(400, "Select an insurer for third-party policies");
  }

  const insurer = await prisma.insurer.findFirst({
    where: { id: insurerId, isActive: true },
  });
  if (!insurer)
    throw new ApiError(400, "Selected insurer is invalid or inactive");
  return { insurerType, insurerId: insurer.id };
}

function validatePolicyRules(data) {
  if (!data.insuranceClass)
    throw new ApiError(400, "insuranceClass is required");
  if (data.insuranceClass === "FIRST_CLASS" && !data.vehicleNumber)
    throw new ApiError(
      400,
      "vehicleNumber is required for First Class policies",
    );
  if (data.insuranceClass === "THIRD_PARTY" && data.vehicleNumber) {
    throw new ApiError(
      400,
      "Third-party policies must not include vehicleNumber",
    );
  }
}
