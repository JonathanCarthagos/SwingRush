import type { IsoDate } from "@/types/location-detail";

import { CATEGORIES, DIVISIONS, FORMATS, SAMPLE_PRICES } from "./fixtures";
import type {
  BookingCity,
  BookingDay,
  BookingSelection,
  Division,
  SoldOutRule,
  TeamCategory,
  TeamFormat,
  TeeTimeSlot,
} from "./types";

const weekdayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: "UTC",
});
const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});
const longDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function parseDate(date: IsoDate) {
  return new Date(`${date}T00:00:00Z`);
}

export function dayParts(date: IsoDate) {
  const parsed = parseDate(date);
  return {
    weekday: weekdayFormatter.format(parsed),
    day: String(parsed.getUTCDate()),
    month: monthFormatter.format(parsed),
  };
}

/** "Thu, Feb 18". */
export function shortDate(date: IsoDate) {
  const { weekday, day, month } = dayParts(date);
  return `${weekday}, ${month} ${day}`;
}

export function longDate(date: IsoDate) {
  return longDateFormatter.format(parseDate(date));
}

/** "13:15" → { clock: "1:15", period: "PM" }. */
export function timeParts(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return { clock: `${hour12}:${String(minutes).padStart(2, "0")}`, period };
}

export function timeLabel(time: string) {
  const { clock, period } = timeParts(time);
  return `${clock} ${period}`;
}

const zoneNameCache = new Map<string, { short: string; long: string }>();

function zonePart(timeZone: string, style: "shortGeneric" | "longGeneric") {
  return (
    new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: style })
      .formatToParts(new Date())
      .find((part) => part.type === "timeZoneName")?.value ?? ""
  );
}

/**
 * The zone's generic names, the ones that hold all year: "ET" and "Eastern Time" rather than
 * EST or EDT. Phoenix, which keeps standard time, comes back as "MST" and "Mountain Standard Time".
 */
export function zoneNames(timeZone: string) {
  let names = zoneNameCache.get(timeZone);
  if (!names) {
    names = { short: zonePart(timeZone, "shortGeneric"), long: zonePart(timeZone, "longGeneric") };
    zoneNameCache.set(timeZone, names);
  }
  return names;
}

/** A start time with its zone, "10:45 AM ET", for every place the time leaves the picker. */
export function slotTimeLabel(time: string, city: Pick<BookingCity, "timeZone">) {
  const label = timeLabel(time);
  return city.timeZone ? `${label} ${zoneNames(city.timeZone).short}` : label;
}

export function price(amount: number) {
  return priceFormatter.format(amount);
}

export function findSlot(
  days: readonly BookingDay[],
  selection: BookingSelection,
): TeeTimeSlot | undefined {
  return days
    .find((day) => day.date === selection.date)
    ?.slots.find((slot) => slot.id === selection.slotId);
}

export function teamPrice(selection: BookingSelection) {
  if (!selection.division || !selection.format) return undefined;
  return SAMPLE_PRICES[selection.division][selection.format];
}

/** Genders a team can enter as. A singles team has one player, so it can't be mixed. */
export function categoriesFor(format: TeamFormat | undefined) {
  return format === "singles"
    ? CATEGORIES.filter((category) => category.value !== "mixed")
    : CATEGORIES;
}

export function isCategorySoldOut(
  rules: readonly SoldOutRule[],
  format: TeamFormat,
  division: Division,
  category: TeamCategory,
) {
  return rules.some(
    (rule) =>
      rule.format === format &&
      (rule.division === undefined || rule.division === division) &&
      (rule.category === undefined || rule.category === category),
  );
}

/** A division is gone for a team size once every gender in it is gone. */
export function isDivisionSoldOut(
  rules: readonly SoldOutRule[],
  format: TeamFormat,
  division: Division,
) {
  return categoriesFor(format).every((category) =>
    isCategorySoldOut(rules, format, division, category.value),
  );
}

/** A team size is gone once every division in it is gone. */
export function isFormatSoldOut(rules: readonly SoldOutRule[], format: TeamFormat) {
  return DIVISIONS.every((division) => isDivisionSoldOut(rules, format, division.value));
}

/**
 * The price a team-size card can promise. Exact once the visitor has picked a division that
 * this size still offers; otherwise the lowest price among the divisions still open, marked
 * "from". Undefined when the size is sold out.
 */
export function formatPrice(
  rules: readonly SoldOutRule[],
  format: TeamFormat,
  division: Division | undefined,
): { amount: number; from: boolean } | undefined {
  if (division && !isDivisionSoldOut(rules, format, division)) {
    return { amount: SAMPLE_PRICES[division][format], from: false };
  }
  const open = DIVISIONS.filter((item) => !isDivisionSoldOut(rules, format, item.value));
  if (open.length === 0) return undefined;
  const amounts = open.map((item) => SAMPLE_PRICES[item.value][format]);
  return { amount: Math.min(...amounts), from: new Set(amounts).size > 1 };
}

/**
 * Keeps the later team choices that still exist after an earlier one changes, and drops the
 * rest: mixed once the team is singles, and anything now sold out.
 */
export function reconcileTeam(
  selection: BookingSelection,
  rules: readonly SoldOutRule[],
): BookingSelection {
  const { format } = selection;
  if (!format) return { ...selection, division: undefined, category: undefined, eliteConfirmed: false };
  const division =
    selection.division && !isDivisionSoldOut(rules, format, selection.division)
      ? selection.division
      : undefined;
  const category =
    division &&
    selection.category &&
    categoriesFor(format).some((item) => item.value === selection.category) &&
    !isCategorySoldOut(rules, format, division, selection.category)
      ? selection.category
      : undefined;
  return {
    ...selection,
    division,
    category,
    eliteConfirmed: division === "elite" ? selection.eliteConfirmed : false,
  };
}

export function selectionLabels(selection: BookingSelection) {
  const division = DIVISIONS.find((item) => item.value === selection.division);
  const format = FORMATS.find((item) => item.value === selection.format);
  const category = CATEGORIES.find((item) => item.value === selection.category);
  return {
    division: division?.label,
    format: format?.label,
    category: category?.label,
    players: format?.players,
  };
}

/**
 * National US format, the same as the waitlist: 212-555-0142. A leading 1 on an 11-digit
 * number is the country code. Anything past 10 digits is dropped, so "1111111111111111"
 * can't be typed. `previous` lets a backspace over a dash remove the digit before it.
 */
export function formatUsPhone(raw: string, previous = "") {
  let digits = raw.replace(/\D/g, "");
  const previousDigits = previous.replace(/\D/g, "");
  if (previous && digits === previousDigits && raw.length < previous.length && digits.length > 0) {
    digits = digits.slice(0, -1);
  }
  if (digits.startsWith("1") && digits.length > 10) digits = digits.slice(1);
  digits = digits.slice(0, 10);

  const area = digits.slice(0, 3);
  const prefix = digits.slice(3, 6);
  const line = digits.slice(6);
  if (digits.length <= 3) return area;
  if (digits.length <= 6) return `${area}-${prefix}`;
  return `${area}-${prefix}-${line}`;
}

/** Why a US phone number can't be used yet, or undefined when it's complete. */
export function usPhoneError(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 0) return "Enter your phone number";
  if (digits.length < 10) return "Enter all 10 digits, like 212-555-0142";
  // US area codes and exchanges never start with 0 or 1.
  if (/^[01]/.test(digits)) return "Check the area code";
  if (/^[01]/.test(digits.slice(3))) return "Check the number after the area code";
  return undefined;
}

/** $149 → "$74.50" per player. */
export function pricePerPlayer(total: number, players: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: (total / players) % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(total / players);
}
