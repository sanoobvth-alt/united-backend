import { z } from "zod";
import { baseListQuerySchema } from "../../utils/query-params.js";

export const createRenewalSchema = z
  .object({
    branchId: z.string().uuid().optional(),
    policyId: z.string().uuid(),
    dueDate: z.coerce.date(),
    status: z
      .enum([
        "UPCOMING",
        "DUE_SOON",
        "DUE_TODAY",
        "EXPIRED",
        "RENEWED",
        "NOT_RENEWED",
      ])
      .optional(),
    reminderStage: z.string().trim().nullable().optional(),
    renewedAt: z.coerce.date().nullable().optional(),
    notes: z.string().trim().nullable().optional(),
  })
  .strict();

export const updateRenewalSchema = createRenewalSchema
  .extend({
    workflowStatus: z.enum([
      "NOT_CONTACTED", "CONTACTED", "WAITING_FOR_CUSTOMER",
      "DOCUMENTS_NEEDED", "IN_PROGRESS", "RENEWED", "LOST",
    ]).optional(),
  })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required",
  );

export const renewalIdSchema = z.object({ id: z.string().uuid() });
export const completeRenewalSchema = z.object({
  policyNumber: z.string().trim().min(1),
  insurerType: z.enum(["UNITED", "THIRD_PARTY"]),
  insurerId: z.string().uuid().nullable().optional(),
  premium: z.coerce.number().nonnegative(),
  initialPayment: z.coerce.number().finite().nonnegative().optional(),
  expiryDate: z.coerce.date(),
  insuranceClass: z.enum(["FIRST_CLASS", "THIRD_PARTY"]),
  vehicleNumber: z.string().trim().nullable().optional(),
  vehicleType: z.enum(["TWO_WHEELER", "FOUR_WHEELER", "COMMERCIAL"]),
}).strict();

export const renewalQuerySchema = baseListQuerySchema
  .extend({
    status: z
      .enum([
        "UPCOMING",
        "DUE_SOON",
        "DUE_TODAY",
        "EXPIRED",
        "RENEWED",
        "NOT_RENEWED",
      ])
      .optional(),
    bucket: z.enum(["DUE_30", "DUE_7", "EXPIRED", "RENEWED_MONTH", "ALL"]).optional(),
    workflowStatus: z.enum([
      "NOT_CONTACTED", "CONTACTED", "WAITING_FOR_CUSTOMER",
      "DOCUMENTS_NEEDED", "IN_PROGRESS", "RENEWED", "LOST",
    ]).optional(),
    sortBy: z.enum(["dueDate", "createdAt", "updatedAt"]).optional(),
  })
  .strict();
