const POLICY_TIME_ZONE = process.env.POLICY_TIME_ZONE || "Asia/Kolkata";

function getTomorrowStartUtc(now = new Date()) {
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: POLICY_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .formatToParts(now)
    .reduce((parts, item) => ({ ...parts, [item.type]: item.value }), {});
  return new Date(
    Date.UTC(
      Number(dateParts.year),
      Number(dateParts.month) - 1,
      Number(dateParts.day) + 1,
    ),
  );
}

export function getPolicyExpiryStatus(expiryDate, now = new Date()) {
  return new Date(expiryDate).getTime() < getTomorrowStartUtc(now).getTime()
    ? "EXPIRED"
    : "ACTIVE";
}

export function getPolicyExpiryDateFilter(status, now = new Date()) {
  const tomorrowStart = getTomorrowStartUtc(now);
  return status === "ACTIVE"
    ? { gte: tomorrowStart }
    : { lt: tomorrowStart };
}
