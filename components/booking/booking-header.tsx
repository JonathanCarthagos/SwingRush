import { cn } from "@/lib/utils";

import { CONTAINER, DISPLAY_TITLE, LABEL } from "./styles";
import type { BookingCity } from "./types";

/** Same subhead as the city page: the dates in bold white, the venue in regular white below. */
const SUBHEAD = "font-body text-ramp-subhead leading-[1.3] tracking-body";

export interface BookingHeaderProps {
  city: BookingCity;
}

/**
 * The city, its dates and its venue, the way the city page shows them. No photo, steps or city
 * switch: the flow stays on one city, and the Back link under it walks the steps.
 */
export function BookingHeader({ city }: BookingHeaderProps) {
  return (
    <header>
      <div className="bg-brand-deep text-white">
        <p className={cn(CONTAINER, LABEL, "py-2 text-center text-brand")}>
          Layout preview · sample data
          <span className="hidden min-[768px]:inline"> · nothing is booked</span>
        </p>
      </div>

      {/* White sits on the wrapper: cn() would read text-white and text-ramp-subhead as one color and drop the size. */}
      <div className={cn(CONTAINER, "flex flex-col gap-3 pt-8 text-white min-[768px]:pt-12 min-[1280px]:gap-4 min-[1280px]:pt-16")}>
        <h1 className={DISPLAY_TITLE}>{city.city}</h1>
        <p className={SUBHEAD}>
          <span className="block font-bold">{city.datesLabel}</span>
          {city.venueName ? (
            <span className="block" translate="no">
              {city.venueName}
            </span>
          ) : null}
        </p>
      </div>
    </header>
  );
}
