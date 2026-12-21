export function serializeRenewal(record) {
  if (!record) return null;
  return {
    id: record.id,
    branchId: record.branchId,
    policyId: record.policyId,
    policy: record.policy ? {
      id: record.policy.id,
      policyNumber: record.policy.policyNumber,
      premium: record.policy.premium,
      expiryDate: record.policy.expiryDate,
      insurerType: record.policy.insurerType,
      insurerId: record.policy.insurerId,
      insuranceClass: record.policy.insuranceClass,
      vehicleNumber: record.policy.vehicleNumber,
      vehicleType: record.policy.vehicleType,
      customer: record.policy.customer,
    } : null,
    renewedPolicyId: record.renewedPolicyId,
    renewedPolicy: record.renewedPolicy ? { id: record.renewedPolicy.id, policyNumber: record.renewedPolicy.policyNumber } : null,
    dueDate: record.dueDate,
    status: record.status,
    workflowStatus: record.workflowStatus,
    reminderStage: record.reminderStage,
    renewedAt: record.renewedAt,
    notes: record.notes,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}
