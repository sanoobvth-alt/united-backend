import { z } from "zod";
import { baseListQuerySchema } from "../../utils/query-params.js";

const bijuWorkType = z.enum(["HP_CANCELLATION", "RC_TRANSFER", "DRIVING_LICENSE_RENEWAL", "FITNESS"]);
const bijuWorkStatus = z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]);
const commonFields = {
  vehicleNumber: z.string().trim().min(1).max(80),
  clientPhoneNumber: z.string().trim().min(1).max(40),
  workType: bijuWorkType,
  fundsReceived: z.coerce.number().finite().min(0),
  status: bijuWorkStatus,
};

export const createBijuWorkSchema = z.object(commonFields).strict();
export const updateBijuWorkSchema = z.object({
  vehicleNumber: commonFields.vehicleNumber.optional(),
  clientPhoneNumber: commonFields.clientPhoneNumber.optional(),
  workType: commonFields.workType.optional(),
  fundsReceived: commonFields.fundsReceived.optional(),
  status: commonFields.status.optional(),
}).strict().refine((data) => Object.keys(data).length > 0, "At least one field is required");
export const bijuWorkIdSchema = z.object({ id: z.string().uuid() });
export const bijuWorkQuerySchema = baseListQuerySchema.extend({ status: bijuWorkStatus.optional() }).strict();
