export interface DateRange {
  startDate: string;
  endDate: string;
}

const APP_TIME_ZONE = "Asia/Manila";

export function getDefaultDateRange(): DateRange {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const [year, month, day] = today.split("-").map(Number);

  // Subtract six calendar months while preserving a valid day.
  const targetMonth = month - 1 - 6;
  const targetYear = year + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;

  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0),
  ).getUTCDate();

  const startDate = new Date(
    Date.UTC(targetYear, normalizedMonth, Math.min(day, lastDayOfTargetMonth)),
  )
    .toISOString()
    .slice(0, 10);

  return {
    startDate,
    endDate: today,
  };
}
