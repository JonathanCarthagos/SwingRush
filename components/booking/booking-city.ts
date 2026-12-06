import { notFound } from "next/navigation";

import { COMING_SOON_DATE_LABEL, formatLocationDateRange } from "@/lib/format-location-date";
import { getLocationRoute } from "@/lib/cms/locations";

import { buildSampleDays } from "./fixtures";
import type { BookingCity, BookingDay } from "./types";

/** Reads the city's name, venue and dates (read-only) and builds the sample tee times around them. */
export async function getBookingCity(
  slug: string,
): Promise<{ city: BookingCity; days: BookingDay[] }> {
  const route = await getLocationRoute(slug, { clean: true });
  if (!route) notFound();

  const content = route.status === "sales" ? route.detail : route.waitlist;
  const days = buildSampleDays(content.dates, content.displayComingSoon);
  const first = days[0]?.date;
  const last = days[days.length - 1]?.date;

  return {
    city: {
      slug,
      city: content.city,
      venueName: content.venueName || undefined,
      datesLabel:
        first && last
          ? formatLocationDateRange({ startDate: first, endDate: last })
          : COMING_SOON_DATE_LABEL,
      photoSrc: content.hero.posterSrc,
      photoAlt: content.hero.ariaLabel,
    },
    days,
  };
}
