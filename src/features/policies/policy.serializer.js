export function serializePolicy(record) {
  if (!record) return null;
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
    status: record.status,
    insuranceClass: record.insuranceClass,
    vehicleNumber: record.vehicleNumber,
    vehicleType: record.vehicleType,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    accountEntries: (record.accountEntries ?? []).map((entry) => ({
      amount: entry.amount,
      description: entry.description,
      createdAt: entry.createdAt,
    })),
  };
}
