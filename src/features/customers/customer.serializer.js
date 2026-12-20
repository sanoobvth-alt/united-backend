export function serializeCustomer(record) {
  if (!record) return null;
  return {
    id: record.id,
    branchId: record.branchId,
    name: record.name,
    phone: record.phone,
    status: record.status,
    staffId: record.staffId,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    policies: (record.policies ?? []).map((policy) => {
      const entries = policy.accountEntries ?? [];
      const sumByType = (type) =>
        entries
          .filter((entry) => entry.type === type)
          .reduce((sum, entry) => sum + Number(entry.amount), 0);
      const totalCredits = sumByType("CREDIT");
      const totalCharges = sumByType("CHARGE");
      const totalPaid = sumByType("PAYMENT");

      return {
        id: policy.id,
        createdAt: policy.createdAt,
        expiryDate: policy.expiryDate,
        premium: policy.premium,
        policyNumber: policy.policyNumber,
        totalCredits: Number(totalCredits.toFixed(2)),
        balanceDue: Number(
          (totalCharges - totalPaid - totalCredits).toFixed(2),
        ),
      };
    }),
  };
}
