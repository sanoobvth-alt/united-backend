import { getPolicyExpiryStatus } from "./policy-status.js";

export function serializePolicy(record) {
  if (!record) return null;
  const hasAccountEntries = Array.isArray(record.accountEntries);
  const entries = record.accountEntries ?? [];
  const totalPaid = entries
    .filter((entry) => entry.type === "PAYMENT")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);
  const totalCredits = entries
    .filter((entry) => entry.type === "CREDIT")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);
  const totalCharges = entries
    .filter((entry) => entry.type === "CHARGE")
    .reduce((sum, entry) => sum + Number(entry.amount), 0);
  return {
    id: record.id,
    branchId: record.branchId,
    customerId: record.customerId,
    customerName: record.customer?.name ?? null,
    policyNumber: record.policyNumber,
    insurer:
      record.insurerType === "UNITED"
        ? "United Insurance"
        : (record.insurerRecord?.name ?? null),
    insurerType: record.insurerType,
    insurerId: record.insurerId,
    premium: record.premium,
    expiryDate: record.expiryDate,
    status: getPolicyExpiryStatus(record.expiryDate),
    insuranceClass: record.insuranceClass,
    vehicleNumber: record.vehicleNumber,
    vehicleType: record.vehicleType,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    accountEntries: (record.accountEntries ?? []).map((entry) => ({
      type: entry.type,
      amount: entry.amount,
      description: entry.description,
      createdAt: entry.createdAt,
    })),
    ...(hasAccountEntries && {
      accountSummary: {
        totalPaid: Number(totalPaid.toFixed(2)),
        totalCredits: Number(totalCredits.toFixed(2)),
        balanceDue: Number((totalCharges - totalPaid - totalCredits).toFixed(2)),
      },
    }),
  };
}
