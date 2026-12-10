import { cn } from "@/lib/utils";

import {
  findSlot,
  longDate,
  price,
  pricePerPlayer,
  selectionLabels,
  slotTimeLabel,
  teamPrice,
} from "./format";
import { CARD_TITLE, LABEL, SMALL } from "./styles";
import type { BookingCity, BookingDay, BookingSelection } from "./types";

export interface BookingSummaryProps {
  city: BookingCity;
  days: readonly BookingDay[];
  selection: BookingSelection;
  className?: string;
}

/** The order so far. Sticky beside the step on desktop, inside a sheet on smaller screens. */
export function BookingSummary({
  city,
  days,
  selection,
  className,
}: BookingSummaryProps) {
  const slot = findSlot(days, selection);
  const labels = selectionLabels(selection);
  const total = teamPrice(selection);

  const rows = [
    { label: "City", value: city.city },
    { label: "Participant Type", value: labels.format },
    { label: "Category", value: labels.division },
    { label: "Gender", value: labels.category },
    {
      label: "Players",
      value: labels.players ? String(labels.players) : undefined,
    },
    { label: "Date", value: selection.date ? longDate(selection.date) : undefined },
    { label: "Tee time", value: slot ? slotTimeLabel(slot.time, city) : undefined },
  ];

  return (
    <section aria-label="Your booking" className={cn("flex flex-col", className)}>
      <h2 className={CARD_TITLE}>Your booking</h2>
      <dl className="mt-5 flex flex-col">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-4 border-t border-white/15 py-3"
          >
            <dt className={cn(LABEL, "text-white/60")}>{row.label}</dt>
            <dd className={cn(SMALL, "text-right", row.value ? "text-white" : "text-white/35")}>
              {row.value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex items-baseline justify-between gap-4 border-t border-white py-4">
        <span className={cn(LABEL, "text-white")}>Total</span>
        <span className="flex flex-col items-end gap-1">
          <span className="font-display text-[2rem] leading-none min-[1280px]:text-[2.5rem]">
            {total === undefined ? "—" : price(total)}
          </span>
          {/* Teams often split the bill, so the share per player sits under the total. */}
          {total !== undefined && labels.players && labels.players > 1 ? (
            <span className={cn(SMALL, "text-white/60")}>
              {pricePerPlayer(total, labels.players)} per player
            </span>
          ) : null}
        </span>
      </div>
      <p className={cn(SMALL, "text-white/50")}>
        Sample prices. All fees are included; any taxes are shown before you pay.
      </p>
    </section>
  );
}
