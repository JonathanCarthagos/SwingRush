import type { IsoDate } from "@/types/location-detail";

export type BookingStep = "tee-time" | "players" | "payment" | "confirmation";

/**
 * Steps of the flow, in order. Every registration is individual, so the flow opens on the start
 * time and only asks for the buyer's details. The labels name the step in its "Back to" link.
 */
export const FLOW_STEPS = [
  { step: "tee-time", label: "Start time" },
  { step: "players", label: "Your registration" },
  { step: "payment", label: "Confirm details" },
] as const satisfies readonly { step: BookingStep; label: string }[];

/** Layout states the layout index (/book/review) links to. */
export type BookingPreviewState =
  | "default"
  | "loading"
  | "slot-sold-out"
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

export type Category = "recreational" | "competitive";

export interface BookingSelection {
  date?: IsoDate;
  slotId?: string;
  category?: Category;
  /** Registrations bought together. Each one is a single golfer. */
  quantity: number;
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
  /** Arena still for the confirmation. */
  photoSrc: string;
  photoAlt: string;
}
