import { notFound } from "next/navigation";

import { COMING_SOON_DATE_LABEL, formatLocationDateRange } from "@/lib/format-location-date";
import { getLocationRoute } from "@/lib/cms/locations";

import { buildSampleDays, hasConfirmedDates, SAMPLE_DATES_CITY } from "./fixtures";
import type { BookingCity, BookingDay } from "./types";

/**
 * Time zone of each city's arena. Start times are local to the arena, so the flow names the zone
 * once under the step title and after every time it repeats. Taken from the ticketing event once
 * that's connected; a city missing here shows times without a zone.
 */
const CITY_TIME_ZONES: Record<string, string> = {
  atlanta: "America/New_York",
  boston: "America/New_York",
  "new-york-city": "America/New_York",
  philadelphia: "America/New_York",
  detroit: "America/Detroit",
  chicago: "America/Chicago",
  dallas: "America/Chicago",
  houston: "America/Chicago",
  minneapolis: "America/Chicago",
  denver: "America/Denver",
  phoenix: "America/Phoenix",
  "los-angeles": "America/Los_Angeles",
  "san-francisco": "America/Los_Angeles",
  seattle: "America/Los_Angeles",
};

/** Reads the city's name, venue and dates (read-only) and builds the sample tee times around them. */
export async function getBookingCity(
  slug: string,
): Promise<{ city: BookingCity; days: BookingDay[] }> {
  const route = await getLocationRoute(slug, { clean: true });
  if (!route) notFound();

  const content = route.status === "sales" ? route.detail : route.waitlist;
  const days = buildSampleDays(content.dates, content.displayComingSoon);
  // A city without announced dates still gets tee times so the layout can be reviewed, but the
  // header says "Coming Soon" like the city page and the first step says the days are samples.
  // New York City keeps its planned dates so the preview shows the flow as it will look on sale.
  const sampleDates =
    slug !== SAMPLE_DATES_CITY && !hasConfirmedDates(content.dates, content.displayComingSoon);
  const first = days[0]?.date;
  const last = days[days.length - 1]?.date;

  return {
    city: {
      slug,
      city: content.city,
      venueName: content.venueName || undefined,
      datesLabel:
        !sampleDates && first && last
          ? formatLocationDateRange({ startDate: first, endDate: last })
          : COMING_SOON_DATE_LABEL,
      sampleDates,
      timeZone: CITY_TIME_ZONES[slug],
      photoSrc: content.hero.posterSrc,
      photoAlt: content.hero.ariaLabel,
    },
    days,
  };
}
