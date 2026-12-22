const venezuela = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Caracas", year: "numeric", month: "2-digit", day: "2-digit" });

export function caracasDate(timestamp?: string | null) {
  if (!timestamp || !Number.isFinite(Date.parse(timestamp))) return "";
  return venezuela.format(new Date(timestamp));
}

export function reportRange(date: string, period: "day" | "week" | "month") {
  const from = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(from.getTime())) return null;
  if (period === "week") from.setUTCDate(from.getUTCDate() - (from.getUTCDay() + 6) % 7);
  if (period === "month") from.setUTCDate(1);
  const to = new Date(from);
  if (period === "week") to.setUTCDate(to.getUTCDate() + 6);
  if (period === "month") to.setUTCMonth(to.getUTCMonth() + 1, 0);
  return { start: from.toISOString().slice(0, 10), end: to.toISOString().slice(0, 10) };
}
