"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

import { LABEL, SMALL } from "./styles";

/** Counts the hold down locally. In the layout preview every copy starts from the same value. */
function useHoldCountdown(seconds: number) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = window.setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  const clamped = Math.max(remaining, 0);
  return {
    label: `${Math.floor(clamped / 60)}:${String(clamped % 60).padStart(2, "0")}`,
    urgent: clamped <= 60,
  };
}

/**
 * Just the clock and the time left, for the bottom bar and the desktop summary, so the hold
 * never scrolls out of sight. The step itself says what is being held.
 */
export function HoldBadge({ seconds, className }: { seconds: number; className?: string }) {
  const { label, urgent } = useHoldCountdown(seconds);
  return (
    <p
      aria-hidden="true"
      className={cn(LABEL, "flex items-center gap-2", urgent ? "text-brand" : "text-white", className)}
    >
      <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 fill-none stroke-current stroke-2">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2.5M9 2h6" />
      </svg>
      <span className="tabular-nums">{label}</span>
    </p>
  );
}

/** Visual countdown for the held start time. In the layout preview it only counts down locally. */
export function HoldTimer({ seconds }: { seconds: number }) {
  const { label, urgent } = useHoldCountdown(seconds);

  return (
    <div
      className={cn(
        "flex items-center gap-3 border p-4 min-[1280px]:p-5",
        urgent ? "border-brand bg-brand/15" : "border-white/35 bg-white/[0.06]",
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0 fill-none stroke-current stroke-2">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2.5M9 2h6" />
      </svg>
      <p className={cn(SMALL, "text-white")}>
        {urgent ? "Hurry, your start time is held for " : "We're holding your start time for "}
        <span className={cn("font-medium tabular-nums", urgent && "text-brand")}>
          {label}
        </span>
        .
      </p>
      {/* Announce the last minute once instead of reading every tick. */}
      <span role="status" className="sr-only">
        {urgent ? "Less than a minute left to finish your booking." : ""}
      </span>
    </div>
  );
}
