"use client";

import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { BookingSummary, type BookingSummaryProps } from "./booking-summary";
import { findSlot, price, selectionLabels, slotTimeLabel, teamPrice } from "./format";
import { HoldBadge } from "./hold-timer";
import { LABEL } from "./styles";

export interface MobileBarProps extends BookingSummaryProps {
  continueLabel: string;
  canContinue: boolean;
  /** Replaces the "Your booking" label while Continue is disabled. */
  blockedReason?: string;
  /** Seconds left on the held tee time, from the review step on. */
  holdSeconds?: number;
  onContinue: () => void;
}

/** Fixed bottom bar below 1280px: what's chosen, the total and Continue. Tap to see the full booking. */
export function MobileBar({
  continueLabel,
  canContinue,
  blockedReason,
  holdSeconds,
  onContinue,
  ...summary
}: MobileBarProps) {
  const [open, setOpen] = useState(false);
  const slot = findSlot(summary.days, summary.selection);
  const labels = selectionLabels(summary.selection);
  const total = teamPrice(summary.selection);
  const line = [slot ? slotTimeLabel(slot.time, summary.city) : undefined, labels.format]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 min-[1280px]:hidden">
      {open ? (
        <div
          id="booking-summary-sheet"
          className="max-h-[70svh] overflow-y-auto border-t border-white/35 bg-black px-4 pt-6 pb-4 min-[768px]:px-tablet-gutter"
          data-lenis-prevent
        >
          <div className="mx-auto max-w-challenge-tablet-copy">
            <BookingSummary {...summary} />
          </div>
        </div>
      ) : null}
      <div className="border-t border-white/35 bg-black px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] min-[768px]:px-tablet-gutter">
        {holdSeconds !== undefined ? (
          <HoldBadge
            seconds={holdSeconds}
            className="mx-auto mb-2 max-w-challenge-tablet-copy border-b border-white/15 pb-2"
          />
        ) : null}
        <div className="mx-auto flex max-w-challenge-tablet-copy items-center gap-3">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="booking-summary-sheet"
            onClick={() => setOpen((value) => !value)}
            className="flex min-h-11 min-w-0 flex-1 flex-col items-start text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white"
          >
            <span
              className={cn(
                LABEL,
                "flex max-w-full items-center gap-1 whitespace-nowrap",
                blockedReason && !open ? "text-brand" : "text-white/60",
              )}
            >
              <span className="truncate">
                {open ? "Hide booking" : (blockedReason ?? "Your booking")}
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 12 8"
                className={cn("h-2 w-3 shrink-0 fill-none stroke-current stroke-[1.5]", open ? "" : "rotate-180")}
              >
                <path d="M1 7l5-5 5 5" />
              </svg>
            </span>
            <span className="w-full truncate font-display text-[1.375rem] leading-[1.15] uppercase">
              {total === undefined ? line || "Nothing yet" : `${price(total)}${line ? ` · ${line}` : ""}`}
            </span>

          </button>
          <button
            type="button"
            disabled={!canContinue}
            onClick={onContinue}
            className={cn(buttonVariants({ variant: "solid" }), "h-12 shrink-0 px-5 text-[0.9375rem]")}
          >
            {continueLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
