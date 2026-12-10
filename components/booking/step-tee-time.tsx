import { useState } from "react";

import { cn } from "@/lib/utils";
import type { IsoDate } from "@/types/location-detail";

import { dayParts, timeLabel, timeParts, zoneNames } from "./format";
import { CHOICE_FRAME, LABEL, SMALL, STACK_GAP, STEP_TITLE } from "./styles";
import type { BookingDay, SlotAvailability, TeeTimeSlot } from "./types";

const PERIODS = [
  { label: "Morning", from: "00:00", to: "11:59" },
  { label: "Afternoon", from: "12:00", to: "16:59" },
  { label: "Evening", from: "17:00", to: "23:59" },
] as const;

type PeriodLabel = (typeof PERIODS)[number]["label"];

function periodOf(time: string): PeriodLabel {
  return (PERIODS.find((period) => time >= period.from && time <= period.to) ?? PERIODS[0]).label;
}

const STATUS_LABEL: Record<SlotAvailability, string> = {
  on_sale: "Available",
  few_left: "Few spots left",
  sold_out: "Sold out",
};

/** Shorter status for the tiles so every tile keeps one line. */
const TILE_STATUS: Record<SlotAvailability, string> = {
  on_sale: "Available",
  few_left: "Few left",
  sold_out: "Sold out",
};

export interface StepTeeTimeProps {
  days: readonly BookingDay[];
  date?: IsoDate;
  slotId?: string;
  onDateChange: (date: IsoDate) => void;
  onSlotChange: (slotId: string) => void;
  /** Shows the "just sold out" notice with the nearest open times. */
  soldOutSlot?: TeeTimeSlot;
  loading?: boolean;
  /** City name when its dates aren't announced and the days shown are samples. */
  sampleDatesFor?: string;
  /** IANA zone of the arena. Named once under the title so the tiles stay bare. */
  timeZone?: string;
}

export function StepTeeTime({
  days,
  date,
  slotId,
  onDateChange,
  onSlotChange,
  soldOutSlot,
  loading = false,
  sampleDatesFor,
  timeZone,
}: StepTeeTimeProps) {
  const day = days.find((candidate) => candidate.date === date) ?? days[0];
  const zone = timeZone ? zoneNames(timeZone) : undefined;
  const [chosenPeriod, setChosenPeriod] = useState<PeriodLabel>();

  const periods = PERIODS.map((period) => {
    const slots = (day?.slots ?? []).filter(
      (slot) => slot.time >= period.from && slot.time <= period.to,
    );
    return {
      label: period.label,
      slots,
      open: slots.filter((slot) => slot.availability !== "sold_out").length,
    };
  }).filter((period) => period.slots.length > 0);

  // One part of the day at a time keeps the grid to a few rows on a phone. It opens on the
  // period of the chosen time, or the first one with a spot left.
  const selectedSlot = day?.slots.find((slot) => slot.id === slotId);
  const activeLabel =
    (chosenPeriod && periods.some((period) => period.label === chosenPeriod) && chosenPeriod) ||
    (selectedSlot ? periodOf(selectedSlot.time) : undefined) ||
    periods.find((period) => period.open > 0)?.label ||
    periods[0]?.label;
  const active = periods.find((period) => period.label === activeLabel);

  const pickNearby = (id: string) => {
    const nearby = day?.slots.find((slot) => slot.id === id);
    if (nearby) setChosenPeriod(periodOf(nearby.time));
    onSlotChange(id);
  };

  return (
    <div className={cn("flex flex-col", STACK_GAP)}>
      <div className="flex flex-col gap-3">
        <h2 className={STEP_TITLE}>Select start time</h2>
        {zone || sampleDatesFor ? (
          <p className={cn(SMALL, "max-w-[40rem] text-white/75")}>
            {zone ? (
              <>
                All times are {zone.long} ({zone.short}).
              </>
            ) : null}
            {zone && sampleDatesFor ? " " : null}
            {sampleDatesFor ? (
              <>{sampleDatesFor} dates aren’t announced yet, so these are sample days.</>
            ) : null}
          </p>
        ) : null}
      </div>

      {soldOutSlot ? <SoldOutNotice slot={soldOutSlot} day={day} onSlotChange={pickNearby} /> : null}

      <fieldset className="min-w-0">
        <legend className={cn(LABEL, "mb-3 text-white/60")}>Day</legend>
        {/* Only sideways gestures belong to the strip. A vertical wheel stays with the desktop
            smooth scroll, so the page keeps moving while the pointer is over the days. */}
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] min-[768px]:mx-0 min-[768px]:px-0"
          data-lenis-prevent-horizontal
        >
          {days.map((candidate) => {
            const parts = dayParts(candidate.date);
            const open = candidate.slots.filter((slot) => slot.availability !== "sold_out").length;
            return (
              <label key={candidate.date} className="shrink-0 cursor-pointer">
                <input
                  type="radio"
                  name="booking-day"
                  value={candidate.date}
                  checked={candidate.date === day?.date}
                  onChange={() => onDateChange(candidate.date)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "flex w-[5.5rem] flex-col items-start gap-1 border border-white/35 px-3 py-3 [transition:background-color_220ms_cubic-bezier(0.23,1,0.32,1),color_220ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)]:hover:border-white peer-checked:border-white peer-checked:bg-white peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white min-[1280px]:w-[7.25rem] min-[1280px]:px-4",
                  )}
                >
                  <span className={LABEL}>{parts.weekday}</span>
                  <span className="font-display text-[2.25rem] leading-none min-[1280px]:text-[3rem]">
                    {parts.day}
                  </span>
                  <span className={LABEL}>{parts.month}</span>
                  <span className={cn(LABEL, "mt-1 opacity-70 normal-case tracking-normal")}>
                    {open} open
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <Legend />

      {loading ? (
        <SlotSkeleton />
      ) : (
        <div className="flex flex-col gap-4">
          <fieldset className="min-w-0">
            <legend className={cn(LABEL, "mb-3 text-white/60")}>Start time</legend>
            {/* "Afternoon" needs about 77px at 13px. A third of a 360px phone leaves about 80px
                inside the frame, so the label stays whole down to that width. */}
            <div className="grid grid-cols-3 gap-2 min-[1280px]:flex">
              {periods.map((period) => (
                <label key={period.label} className="min-w-0 cursor-pointer">
                  <input
                    type="radio"
                    name="booking-period"
                    value={period.label}
                    checked={period.label === activeLabel}
                    onChange={() => setChosenPeriod(period.label)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-12 flex-col justify-center gap-0.5 border border-white/35 px-2.5 py-2 min-[768px]:px-3 [transition:background-color_220ms_cubic-bezier(0.23,1,0.32,1),color_220ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)]:hover:border-white peer-checked:border-white peer-checked:bg-white peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white min-[1280px]:w-[11rem] min-[1280px]:px-4">
                    <span className="truncate font-body text-[0.8125rem] font-medium uppercase tracking-[0.02em] min-[768px]:text-[0.9375rem] min-[768px]:tracking-[0.06em]">
                      {period.label}
                    </span>
                    <span className={cn(LABEL, "normal-case tracking-normal opacity-70")}>
                      {period.open} open
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="sr-only">{activeLabel} tee times</legend>
            <div className="grid grid-cols-3 gap-2 min-[768px]:grid-cols-4 min-[1280px]:grid-cols-6">
              {(active?.slots ?? []).map((slot) => (
                <SlotTile
                  key={slot.id}
                  slot={slot}
                  checked={slot.id === slotId}
                  onSelect={() => onSlotChange(slot.id)}
                />
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
}

function SlotTile({
  slot,
  checked,
  onSelect,
}: {
  slot: TeeTimeSlot;
  checked: boolean;
  onSelect: () => void;
}) {
  const { clock, period } = timeParts(slot.time);
  const soldOut = slot.availability === "sold_out";
  return (
    <label className={cn("relative block", soldOut ? "cursor-not-allowed" : "cursor-pointer")}>
      <input
        type="radio"
        name="booking-slot"
        value={slot.id}
        checked={checked}
        disabled={soldOut}
        onChange={onSelect}
        aria-label={`${timeLabel(slot.time)}, ${STATUS_LABEL[slot.availability]}`}
        className="peer sr-only"
      />
      <span
        className={cn(
          CHOICE_FRAME,
          "group flex h-[4.25rem] flex-col justify-center gap-1 px-3 peer-disabled:text-white/50 min-[1280px]:h-[5rem] min-[1280px]:px-4",
        )}
      >
        <span className="font-display text-[1.625rem] leading-none min-[1280px]:text-[2rem]">
          <span className={cn(soldOut && "line-through decoration-2")}>{clock}</span>
          <span className="ml-1 font-nav text-[0.6875rem] not-italic tracking-[0.08em] min-[1280px]:text-[0.8125rem]">
            {period}
          </span>
        </span>
        <span
          className={cn(
            LABEL,
            "flex items-center gap-1 text-[0.6875rem] min-[768px]:text-[0.6875rem] min-[1280px]:text-[0.75rem]",
            slot.availability === "few_left" && !checked && "text-brand",
            slot.availability === "on_sale" && !checked && "text-white/45",
          )}
        >
          {checked ? (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 12 10"
                className="h-2.5 w-3 shrink-0 fill-none stroke-current stroke-2"
              >
                <path d="M1 5l3.5 3.5L11 1" />
              </svg>
              Selected
            </>
          ) : (
            TILE_STATUS[slot.availability]
          )}
        </span>
      </span>
    </label>
  );
}

function Legend() {
  return (
    <ul className={cn(LABEL, "flex flex-wrap gap-x-6 gap-y-2 text-white/70")}>
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="size-3 border border-brand bg-brand" />
        Selected
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="size-3 border border-white/60" />
        Available
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="size-3 border border-brand bg-brand/30" />
        <span className="text-brand">Few left</span>
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="size-3 border border-white/15" />
        <span className="line-through">Sold out</span>
      </li>
    </ul>
  );
}

function SoldOutNotice({
  slot,
  day,
  onSlotChange,
}: {
  slot: TeeTimeSlot;
  day?: BookingDay;
  onSlotChange: (slotId: string) => void;
}) {
  const index = day?.slots.findIndex((candidate) => candidate.id === slot.id) ?? -1;
  const nearby = (day?.slots ?? [])
    .map((candidate, position) => ({ candidate, distance: Math.abs(position - index) }))
    .filter(({ candidate }) => candidate.availability !== "sold_out" && candidate.id !== slot.id)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3)
    .map(({ candidate }) => candidate)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div role="status" className="flex flex-col gap-4 border border-brand bg-white/[0.06] p-4 min-[1280px]:p-6">
      <p className={cn(SMALL, "text-white")}>
        <strong className="font-medium">{timeLabel(slot.time)} just sold out.</strong> Someone
        booked the last spot while you were choosing. These times are closest:
      </p>
      <div className="flex flex-wrap gap-2">
        {nearby.map((candidate) => (
          <button
            key={candidate.id}
            type="button"
            onClick={() => onSlotChange(candidate.id)}
            className="h-11 border border-white px-4 font-body text-[0.9375rem] font-medium uppercase tracking-[0.08em] [@media(hover:hover)]:hover:border-brand [@media(hover:hover)]:hover:bg-brand"
          >
            {timeLabel(candidate.time)}
          </button>
        ))}
      </div>
    </div>
  );
}

function SlotSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading tee times" className="flex flex-col gap-3">
      <span className="h-4 w-24 animate-pulse bg-white/10 motion-reduce:animate-none" />
      <div className="grid grid-cols-3 gap-2 min-[768px]:grid-cols-4 min-[1280px]:grid-cols-6">
        {Array.from({ length: 12 }, (_, index) => (
          <span
            key={index}
            className="h-[4.25rem] animate-pulse bg-white/10 motion-reduce:animate-none min-[1280px]:h-[5rem]"
          />
        ))}
      </div>
    </div>
  );
}
