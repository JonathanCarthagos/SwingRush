import type { IsoDate } from "@/types/location-detail";

import { CATEGORIES, FEW_LEFT_SPOTS, MAX_REGISTRATIONS, PRICE_PER_REGISTRATION } from "./fixtures";
import type { BookingCity, BookingDay, BookingSelection, TeeTimeSlot } from "./types";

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

/** Price of the order: one registration per golfer, fees included. */
export function orderTotal(selection: BookingSelection) {
  return selection.quantity * PRICE_PER_REGISTRATION;
}

/** How many registrations the chosen start time can still take in one purchase. */
export function maxQuantity(slot: TeeTimeSlot | undefined) {
  return slot?.availability === "few_left" ? FEW_LEFT_SPOTS : MAX_REGISTRATIONS;
}

/** "1 registration", "3 registrations". */
export function registrationsLabel(quantity: number) {
  return `${quantity} ${quantity === 1 ? "registration" : "registrations"}`;
}

export function selectionLabels(selection: BookingSelection) {
  return {
    category: CATEGORIES.find((item) => item.value === selection.category)?.label,
    registrations: registrationsLabel(selection.quantity),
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
