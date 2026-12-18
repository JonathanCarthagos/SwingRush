import { useId, useState } from "react";

import { cn } from "@/lib/utils";
import type { IsoDate } from "@/types/location-detail";

import { CATEGORIES, PRICE_PER_REGISTRATION } from "./fixtures";
import { dayParts, price, timeLabel, timeParts, zoneNames } from "./format";
import { CHOICE_FRAME, LABEL, SMALL, STACK_GAP, STEP_TITLE, TILE_FRAME } from "./styles";
import type { BookingDay, Category, SlotAvailability, TeeTimeSlot } from "./types";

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

export interface StepTeeTimeProps {
  days: readonly BookingDay[];
  date?: IsoDate;
  slotId?: string;
  category?: Category;
  quantity: number;
  /** Most registrations the chosen start time takes in one purchase. */
  maxQuantity: number;
  onDateChange: (date: IsoDate) => void;
  onSlotChange: (slotId: string) => void;
  onCategoryChange: (category: Category) => void;
  onQuantityChange: (quantity: number) => void;
  /** Shows the "just sold out" notice with the nearest open times. */
  soldOutSlot?: TeeTimeSlot;
  loading?: boolean;
  /** City name when its dates aren't announced and the days shown are samples. */
  sampleDatesFor?: string;
  /** IANA zone of the arena. Named once under the title so the tiles stay bare. */
  timeZone?: string;
}

/**
 * The first screen, in the order the client set: day, time of day, start time, category, then
 * how many registrations. Every registration is one golfer; a group buys several.
 */
export function StepTeeTime({
  days,
  date,
  slotId,
  category,
  quantity,
  maxQuantity,
  onDateChange,
  onSlotChange,
  onCategoryChange,
  onQuantityChange,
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
          <p className={cn(SMALL, "max-w-[40rem] text-white")}>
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
        <legend className={cn(LABEL, "mb-3 text-white")}>Day</legend>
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
                    TILE_FRAME,
                    "flex w-[5.5rem] flex-col items-start gap-1 px-3 py-3 min-[1280px]:w-[7.25rem] min-[1280px]:px-4",
                  )}
                >
                  <span className={LABEL}>{parts.weekday}</span>
                  <span className="font-display text-[2.25rem] leading-none min-[1280px]:text-[3rem]">
                    {parts.day}
                  </span>
                  <span className={LABEL}>{parts.month}</span>
                  <span className={cn(LABEL, "mt-1 normal-case tracking-normal")}>{open} open</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {loading ? (
        <SlotSkeleton />
      ) : (
        <>
          <fieldset className="min-w-0">
            <legend className={cn(LABEL, "mb-3 text-white")}>Time of day</legend>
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
                  <span
                    className={cn(
                      TILE_FRAME,
                      "flex min-h-12 flex-col justify-center gap-0.5 px-2.5 py-2 min-[768px]:px-3 min-[1280px]:w-[11rem] min-[1280px]:px-4",
                    )}
                  >
                    <span className="truncate font-body text-[0.8125rem] font-medium uppercase tracking-[0.02em] min-[768px]:text-[0.9375rem] min-[768px]:tracking-[0.06em]">
                      {period.label}
                    </span>
                    <span className={cn(LABEL, "normal-case tracking-normal")}>
                      {period.open} open
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className={cn(LABEL, "mb-3 text-white")}>Start time</legend>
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
        </>
      )}

      <CategoryPicker value={category} onChange={onCategoryChange} />

      <QuantityStepper value={quantity} max={maxQuantity} onChange={onQuantityChange} />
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
  // Open times stay bare; only a choice, a short supply or a sold-out time gets a line.
  const status = checked
    ? "Selected"
    : soldOut
      ? "Sold out"
      : slot.availability === "few_left"
        ? "Few left"
        : undefined;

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
          "flex h-[4.25rem] flex-col justify-center gap-1 px-3 min-[1280px]:h-[5rem] min-[1280px]:px-4",
        )}
      >
        <span className="font-display text-[1.625rem] leading-none min-[1280px]:text-[2rem]">
          <span className={cn(soldOut && "line-through decoration-2")}>{clock}</span>
          <span className="ml-1 font-nav text-[0.6875rem] not-italic tracking-[0.08em] min-[1280px]:text-[0.8125rem]">
            {period}
          </span>
        </span>
        {status ? (
          <span
            className={cn(
              LABEL,
              "flex items-center gap-1 text-[0.6875rem] min-[768px]:text-[0.6875rem] min-[1280px]:text-[0.75rem]",
              soldOut && "text-brand",
            )}
          >
            {checked ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 12 10"
                className="h-2.5 w-3 shrink-0 fill-none stroke-current stroke-2"
              >
                <path d="M1 5l3.5 3.5L11 1" />
              </svg>
            ) : null}
            {status}
          </span>
        ) : null}
      </span>
    </label>
  );
}

function CategoryPicker({
  value,
  onChange,
}: {
  value?: Category;
  onChange: (category: Category) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className={cn(LABEL, "mb-3 text-white")}>Category</legend>
      <div className="grid gap-2 min-[768px]:grid-cols-2">
        {CATEGORIES.map((item) => (
          <label key={item.value} className="block cursor-pointer">
            <input
              type="radio"
              name="booking-category"
              value={item.value}
              checked={value === item.value}
              onChange={() => onChange(item.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                CHOICE_FRAME,
                "flex h-full flex-col gap-2 p-4 min-[1280px]:gap-3 min-[1280px]:p-6",
              )}
            >
              <span className="font-display text-[1.75rem] uppercase leading-[0.95] min-[1280px]:text-[2.25rem]">
                {item.label}
              </span>
              <span className={SMALL}>{item.description}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const STEPPER_BUTTON =
  "flex size-12 shrink-0 items-center justify-center border border-white text-white outline-none [transition:background-color_220ms_cubic-bezier(0.23,1,0.32,1),border-color_220ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:border-white/15 [@media(hover:hover)]:enabled:hover:border-brand [@media(hover:hover)]:enabled:hover:bg-brand min-[1280px]:size-14";

/** How many registrations to buy together. Each one is a golfer; the buyer is the first. */
function QuantityStepper({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (quantity: number) => void;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={`${id}-label`} className="flex flex-col gap-3">
      <p id={`${id}-label`} className={cn(LABEL, "text-white")}>
        Registrations
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="One less registration"
            disabled={value <= 1}
            onClick={() => onChange(value - 1)}
            className={STEPPER_BUTTON}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 stroke-current stroke-2">
              <path d="M2 8h12" />
            </svg>
          </button>
          <output
            aria-live="polite"
            className="min-w-[2ch] text-center font-display text-[2.25rem] leading-none tabular-nums min-[1280px]:text-[3rem]"
          >
            {value}
          </output>
          <button
            type="button"
            aria-label="One more registration"
            disabled={value >= max}
            onClick={() => onChange(value + 1)}
            className={STEPPER_BUTTON}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 stroke-current stroke-2">
              <path d="M2 8h12M8 2v12" />
            </svg>
          </button>
        </div>
        <p className={cn(SMALL, "text-white")}>
          <span className="font-medium">{price(PRICE_PER_REGISTRATION)}</span> per registration ·
          fees included
        </p>
      </div>
      {value >= max ? (
        <p className={cn(SMALL, "text-white")}>
          {max} is the most this start time can take in one purchase.
        </p>
      ) : (
        <p className={cn(SMALL, "text-white")}>
          Buying for a group? Add a registration for each golfer.
        </p>
      )}
    </div>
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
    <div aria-busy="true" aria-label="Loading start times" className="flex flex-col gap-3">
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
