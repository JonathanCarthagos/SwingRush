import type { IsoDate } from "@/types/location-detail";
import type { LocationDateRange } from "@/types/locations";

import type {
  BookingDay,
  BookingSelection,
  Division,
  SlotAvailability,
  SoldOutRule,
  TeamCategory,
  TeamFormat,
  TeeTimeSlot,
} from "./types";

// Sample data for the layout preview only. Real tee times, prices and availability come from
// the ticketing provider once the layouts are approved.

/**
 * New York City shows the sample dates as its own: they are the dates planned for it, so the
 * preview can show the flow as it will look on sale.
 */
export const SAMPLE_DATES_CITY = "new-york-city";

/** Dates used when the city has no confirmed range yet (the New York City fallback dates). */
const SAMPLE_DATES = {
  startDate: "2027-02-18",
  endDate: "2027-02-21",
} as const satisfies LocationDateRange;

const MAX_DAYS = 7;
const FIRST_TEE_MINUTES = 9 * 60;
const LAST_TEE_MINUTES = 20 * 60 + 45;
const TEE_INTERVAL_MINUTES = 15;

function toIsoDate(date: Date): IsoDate {
  return date.toISOString().slice(0, 10) as IsoDate;
}

function eachDay({ startDate, endDate }: LocationDateRange): IsoDate[] {
  const days: IsoDate[] = [];
  const cursor = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  while (cursor <= end && days.length < MAX_DAYS) {
    days.push(toIsoDate(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

// A fixed pattern so every visit shows the same mix: busier mornings on the weekend, a few
// sold-out times, and "few spots left" scattered through the day.
function sampleAvailability(dayIndex: number, slotIndex: number): SlotAvailability {
  const seed = (dayIndex * 7 + slotIndex * 13) % 23;
  if (seed === 0 || seed === 11 || (dayIndex >= 2 && slotIndex < 4)) return "sold_out";
  if (seed % 5 === 0 || seed === 8) return "few_left";
  return "on_sale";
}

function sampleSlots(date: IsoDate, dayIndex: number): TeeTimeSlot[] {
  const slots: TeeTimeSlot[] = [];
  let slotIndex = 0;
  for (
    let minutes = FIRST_TEE_MINUTES;
    minutes <= LAST_TEE_MINUTES;
    minutes += TEE_INTERVAL_MINUTES
  ) {
    const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    slots.push({
      id: `${date}-${time}`,
      time,
      availability: sampleAvailability(dayIndex, slotIndex),
    });
    slotIndex += 1;
  }
  return slots;
}

/** True when the city has a short confirmed range to build the sample tee times on. */
export function hasConfirmedDates(
  dates: LocationDateRange | undefined,
  displayComingSoon: boolean,
): dates is LocationDateRange {
  return !displayComingSoon && !!dates && eachDay(dates).length > 0;
}

/** Uses the city's real dates when it has a short confirmed range, otherwise the sample dates. */
export function buildSampleDays(
  dates: LocationDateRange | undefined,
  displayComingSoon: boolean,
): BookingDay[] {
  const range = hasConfirmedDates(dates, displayComingSoon) ? dates : SAMPLE_DATES;
  return eachDay(range).map((date, index) => ({ date, slots: sampleSlots(date, index) }));
}

export const DIVISIONS = [
  {
    value: "open",
    label: "Open",
    eyebrow: "Recreational",
    description:
      "For every golfer. Finish all 10 challenges in under 60 minutes to become a Swingrusher.",
  },
  {
    value: "elite",
    label: "Elite",
    eyebrow: "Handicap under 10",
    description:
      "For low handicappers chasing the fastest times and the top of the leaderboard.",
  },
] as const satisfies readonly {
  value: Division;
  label: string;
  eyebrow: string;
  description: string;
}[];

export const FORMATS = [
  { value: "singles", label: "Singles", players: 1 },
  { value: "doubles", label: "Doubles", players: 2 },
  { value: "foursome", label: "Foursome", players: 4 },
] as const satisfies readonly {
  value: TeamFormat;
  label: string;
  players: number;
}[];

export const CATEGORIES = [
  { value: "mens", label: "Men's" },
  { value: "womens", label: "Women's" },
  { value: "mixed", label: "Mixed" },
] as const satisfies readonly { value: TeamCategory; label: string }[];

/** Sample prices per team, in US dollars. Placeholders until the real price list is set. */
export const SAMPLE_PRICES: Record<Division, Record<TeamFormat, number>> = {
  open: { singles: 79, doubles: 149, foursome: 279 },
  elite: { singles: 99, doubles: 189, foursome: 359 },
};

/**
 * Sold-out registrations for the "registration-sold-out" preview state: every foursome, elite
 * doubles, and women's recreational doubles. Everything is open in the default state.
 */
export const SAMPLE_SOLD_OUT: readonly SoldOutRule[] = [
  { format: "foursome" },
  { format: "doubles", division: "elite" },
  { format: "doubles", division: "open", category: "womens" },
];

export const HOLD_SECONDS = 10 * 60;

/** Pre-filled selection for screens opened directly from the review page. */
export function sampleSelection(days: readonly BookingDay[]): BookingSelection {
  const day = days[0];
  const slot = day?.slots.find(
    (candidate) => candidate.time === "10:45" && candidate.availability !== "sold_out",
  ) ?? day?.slots.find((candidate) => candidate.availability !== "sold_out");
  return {
    date: day?.date,
    slotId: slot?.id,
    division: "open",
    format: "doubles",
    category: "mixed",
    eliteConfirmed: false,
  };
}

export const EMPTY_SELECTION: BookingSelection = { eliteConfirmed: false };

export const SAMPLE_ORDER_NUMBER = "SR-24817";
