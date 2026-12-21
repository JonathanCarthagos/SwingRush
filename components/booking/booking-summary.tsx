import { cn } from "@/lib/utils";

import { PRICE_PER_REGISTRATION } from "./fixtures";
import { findSlot, longDate, orderTotal, price, selectionLabels, slotTimeLabel } from "./format";
import { CARD_TITLE, LABEL, SMALL } from "./styles";
import type { BookingCity, BookingDay, BookingSelection } from "./types";

export interface BookingSummaryProps {
  city: BookingCity;
  days: readonly BookingDay[];
  selection: BookingSelection;
  className?: string;
  /** Hides the "Your registration" title where the page already names the section. */
  showTitle?: boolean;
}

/**
 * The order so far. Sticky beside the step on desktop, inside a sheet on smaller screens, and
 * repeated on Confirm details.
 */
export function BookingSummary({
  city,
  days,
  selection,
  className,
  showTitle = true,
}: BookingSummaryProps) {
  const slot = findSlot(days, selection);
  const labels = selectionLabels(selection);
  const total = orderTotal(selection);

  const rows = [
    { label: "City", value: city.city },
    { label: "Date", value: selection.date ? longDate(selection.date) : undefined },
    { label: "Start time", value: slot ? slotTimeLabel(slot.time, city) : undefined },
    { label: "Category", value: labels.category },
    { label: "Registrations", value: String(selection.quantity) },
  ];

  return (
    <section aria-label="Your registration" className={cn("flex flex-col", className)}>
      {showTitle ? <h2 className={cn(CARD_TITLE, "mb-5")}>Your registration</h2> : null}
      <dl className="flex flex-col">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-4 border-t border-white/15 py-3"
          >
            <dt className={cn(LABEL, "text-white")}>{row.label}</dt>
            <dd className={cn(SMALL, "text-right text-white", row.value && "font-medium")}>
              {row.value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex items-baseline justify-between gap-4 border-t border-white py-4">
        <span className={cn(LABEL, "text-white")}>Total</span>
        <span className="flex flex-col items-end gap-1">
          <span className="font-display text-[2rem] leading-none min-[1280px]:text-[2.5rem]">
            {price(total)}
          </span>
          <span className={cn(SMALL, "text-white")}>
            {price(PRICE_PER_REGISTRATION)} per registration
          </span>
        </span>
      </div>
      <p className={cn(SMALL, "text-white")}>
        Sample prices. All fees are included; any taxes are shown before you pay.
      </p>
    </section>
  );
}
