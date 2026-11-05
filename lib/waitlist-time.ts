export const WAITLIST_TIME_ZONE = "America/Denver";

const saltLakeTime = new Intl.DateTimeFormat("en-US", {
  timeZone: WAITLIST_TIME_ZONE,
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatSaltLakeTime(value: string | undefined | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${saltLakeTime.format(date)} MT`;
}
