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
import { HoldTimer } from "./hold-timer";
import { CARD_TITLE, LABEL, SMALL, STACK_GAP, STEP_TITLE } from "./styles";
import type { BookingCity, BookingDay, BookingSelection, BookingStep } from "./types";

export interface StepReviewProps {
  city: BookingCity;
  days: readonly BookingDay[];
  selection: BookingSelection;
  holdSeconds: number;
  onEdit: (step: BookingStep) => void;
}

export function StepReview({ city, days, selection, holdSeconds, onEdit }: StepReviewProps) {
  const slot = findSlot(days, selection);
  const labels = selectionLabels(selection);
  const total = teamPrice(selection);

  return (
    <div className={cn("flex flex-col", STACK_GAP)}>
      <div className="flex flex-col gap-3">
        <h2 className={STEP_TITLE}>Review your booking</h2>
        <p className={cn(SMALL, "max-w-[40rem] text-white/75")}>
          Check everything before adding your players.
        </p>
      </div>

      <HoldTimer seconds={holdSeconds} />

      <article className="flex flex-col border border-white/35">
        <div className="flex items-start justify-between gap-4 bg-white p-5 text-black min-[1280px]:p-7">
          <div className="flex min-w-0 flex-col gap-2">
            <p className={cn(LABEL, "text-black/60")}>
              {city.city}
              {city.venueName ? ` · ${city.venueName}` : ""}
            </p>
            <p className={CARD_TITLE}>
              {selection.date ? longDate(selection.date) : "—"}
              <span className="block text-brand min-[768px]:inline">
                <span className="hidden min-[768px]:inline"> · </span>
                {slot ? slotTimeLabel(slot.time, city) : "—"}
              </span>
            </p>
          </div>
          <EditButton label="tee time" onEdit={() => onEdit("tee-time")} tone="dark" />
        </div>
        <ReviewGroup
          title="Team"
          onEdit={() => onEdit("team")}
          rows={[
            { label: "Participant Type", value: labels.format ?? "—" },
            { label: "Category", value: labels.division ?? "—" },
            { label: "Gender", value: labels.category ?? "—" },
            { label: "Players", value: labels.players ? String(labels.players) : "—" },
          ]}
        />

        <div className="flex flex-col gap-3 border-t border-white/35 p-5 min-[1280px]:p-7">
          <div className={cn(SMALL, "flex justify-between gap-4")}>
            <span>
              {labels.division} {labels.format} · 1 team
            </span>
            <span className="tabular-nums">{total === undefined ? "—" : price(total)}</span>
          </div>
          <div className={cn(SMALL, "flex justify-between gap-4 text-white/60")}>
            <span>Taxes and fees</span>
            <span>Shown at payment</span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-4 border-t border-white pt-5">
            <span className={cn(LABEL, "pb-1")}>Total</span>
            <span className="flex flex-col items-end gap-1">
              <span className="font-display text-[3.25rem] leading-[0.85] min-[1280px]:text-[4.5rem]">
                {total === undefined ? "—" : price(total)}
              </span>
              {total !== undefined && labels.players && labels.players > 1 ? (
                <span className={cn(SMALL, "text-white/60")}>
                  {pricePerPlayer(total, labels.players)} per player
                </span>
              ) : null}
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}

function ReviewGroup({
  title,
  rows,
  onEdit,
}: {
  title: string;
  rows: readonly { label: string; value: string }[];
  onEdit: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-white/35 p-5 min-[1280px]:p-7">
      <div className="flex items-center justify-between gap-4">
        <h3 className={cn(LABEL, "text-white/60")}>{title}</h3>
        <EditButton label={title.toLowerCase()} onEdit={onEdit} />
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 min-[768px]:grid-cols-4">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-1">
            <dt className={cn(LABEL, "text-white/45")}>{row.label}</dt>
            <dd className={SMALL}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function EditButton({
  label,
  onEdit,
  tone = "light",
}: {
  label: string;
  onEdit: () => void;
  tone?: "light" | "dark";
}) {
  return (
    <button
      type="button"
      onClick={onEdit}
      className={cn(
        LABEL,
        "-my-2 min-h-11 shrink-0 px-1 underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-solid [@media(hover:hover)]:hover:decoration-brand",
        tone === "dark"
          ? "text-black decoration-black/40 focus-visible:outline-black"
          : "text-white decoration-white/40 focus-visible:outline-white",
      )}
    >
      Edit<span className="sr-only"> {label}</span>
    </button>
  );
}
