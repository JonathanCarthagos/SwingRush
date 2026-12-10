import type { IsoDate } from "@/types/location-detail";

export type BookingStep =
  | "team"
  | "tee-time"
  | "review"
  | "players"
  | "payment"
  | "confirmation";

/** Steps shown in the progress bar. Payment and confirmation sit outside it. */
export const PROGRESS_STEPS = [
  { step: "team", label: "Registration" },
  { step: "tee-time", label: "Start time" },
  { step: "review", label: "Review" },
  { step: "players", label: "Players" },
] as const satisfies readonly { step: BookingStep; label: string }[];

/** Layout states the review page links to. */
export type BookingPreviewState =
  | "default"
  | "loading"
  | "slot-sold-out"
  | "registration-sold-out"
  | "hold-expiring"
  | "hold-expired"
  | "error"
  | "city-sold-out"
  | "not-on-sale"
  | "pending"
  | "failed"
  | "invalid";

export type SlotAvailability = "on_sale" | "few_left" | "sold_out";

export interface TeeTimeSlot {
  id: string;
  /** 24-hour "HH:mm". */
  time: string;
  availability: SlotAvailability;
}

export interface BookingDay {
  date: IsoDate;
  slots: readonly TeeTimeSlot[];
}

export type Division = "open" | "elite";
export type TeamFormat = "singles" | "doubles" | "foursome";
export type TeamCategory = "mens" | "womens" | "mixed";

/**
 * A registration that can't be bought. Leaving out the division or the gender covers every
 * value of it, so `{ format: "foursome" }` closes all foursomes.
 */
export interface SoldOutRule {
  format: TeamFormat;
  division?: Division;
  category?: TeamCategory;
}

export interface BookingSelection {
  date?: IsoDate;
  slotId?: string;
  division?: Division;
  format?: TeamFormat;
  category?: TeamCategory;
  eliteConfirmed: boolean;
}

export interface BookingCity {
  slug: string;
  city: string;
  venueName?: string;
  datesLabel: string;
  /** The city has no announced dates, so the tee times run on the sample days. */
  sampleDates: boolean;
  /** IANA time zone of the arena, e.g. "America/New_York". Start times are local to it. */
  timeZone?: string;
  /** Arena still for the booking header and the confirmation. */
  photoSrc: string;
  photoAlt: string;
}
