"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { scrollToY } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";
import type { LegalPageContent } from "@/types/legal";

import { BookingHeader } from "./booking-header";
import { BookingSummary } from "./booking-summary";
import { EMPTY_SELECTION, HOLD_SECONDS, sampleSelection } from "./fixtures";
import { findSlot, maxQuantity } from "./format";
import { HoldExpiredDialog } from "./hold-expired-dialog";
import { HoldBadge } from "./hold-timer";
import { MobileBar } from "./mobile-bar";
import { StepConfirmation, StepPayment, CityUnavailable } from "./step-outcomes";
import { StepPlayers } from "./step-players";
import { StepTeeTime } from "./step-tee-time";
import { BOTTOM_BAR_CLEARANCE, CONTAINER, CONTINUE_BLOCKED, LABEL, SMALL } from "./styles";
import {
  FLOW_STEPS,
  type BookingCity,
  type BookingDay,
  type BookingPreviewState,
  type BookingSelection,
  type BookingStep,
} from "./types";

const STEPS: readonly BookingStep[] = ["tee-time", "players", "payment", "confirmation"];

const STATES: readonly BookingPreviewState[] = [
  "default",
  "loading",
  "slot-sold-out",
  "hold-expiring",
  "hold-expired",
  "error",
  "city-sold-out",
  "not-on-sale",
  "pending",
  "failed",
  "invalid",
];

function parseStep(value: string | null): BookingStep {
  // The Registration and Review steps were dropped; links to them land on the step that took over.
  if (value === "team") return "tee-time";
  if (value === "review") return "players";
  return STEPS.includes(value as BookingStep) ? (value as BookingStep) : "tee-time";
}

function parseState(value: string | null): BookingPreviewState {
  return STATES.includes(value as BookingPreviewState) ? (value as BookingPreviewState) : "default";
}

export interface BookingFlowProps {
  city: BookingCity;
  days: readonly BookingDay[];
  /** Text of the waiver signed on the registration step. */
  waiverText: LegalPageContent;
}

export function BookingFlow({ city, days: sampleDays, waiverText }: BookingFlowProps) {
  const params = useSearchParams();
  const step = parseStep(params.get("step"));
  const state = parseState(params.get("state"));

  // "Slot sold out" marks the sample tee time as gone, as if someone booked it mid-flow.
  const soldOutId = state === "slot-sold-out" ? sampleSelection(sampleDays).slotId : undefined;
  const days = soldOutId
    ? sampleDays.map((day) => ({
        ...day,
        slots: day.slots.map((slot) =>
          slot.id === soldOutId ? { ...slot, availability: "sold_out" as const } : slot,
        ),
      }))
    : sampleDays;

  // The flow opens empty on the start time. Later screens opened straight from the layout index
  // start with a sample registration filled in.
  const [selection, setSelection] = useState<BookingSelection>(() => {
    // The day picker opens on the first day, so the selection starts on it too; otherwise a
    // time picked without touching the days would never be found.
    if (step === "tee-time") return { ...EMPTY_SELECTION, date: sampleDays[0]?.date };
    return sampleSelection(sampleDays);
  });
  const [signature, setSignature] = useState("");
  const [waiverAccepted, setWaiverAccepted] = useState(false);

  const goTo = useCallback((next: BookingStep) => {
    const url = new URL(window.location.href);
    url.searchParams.set("step", next);
    url.searchParams.delete("state");
    // Next.js syncs useSearchParams with the native history API, so the back button walks the steps.
    window.history.pushState(null, "", `${url.pathname}${url.search}`);
  }, []);

  useEffect(() => {
    scrollToY(0);
  }, [step]);

  // The fixed bottom bar must never cover the field in focus. Set on the page root while the
  // flow is open, without touching the site-wide stylesheet.
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.scrollPaddingBottom;
    root.style.scrollPaddingBottom = "11rem";
    return () => {
      root.style.scrollPaddingBottom = previous;
    };
  }, []);

  // A start time with fewer spots left lowers the count instead of turning the choice away.
  const update = (patch: Partial<BookingSelection>) =>
    setSelection((current) => {
      const next = { ...current, ...patch };
      const limit = maxQuantity(findSlot(days, next));
      return next.quantity > limit ? { ...next, quantity: limit } : next;
    });

  if (state === "city-sold-out" || state === "not-on-sale") {
    return (
      <>
        <BookingHeader city={city} />
        <CityUnavailable variant={state} city={city} />
      </>
    );
  }

  const holdSeconds =
    state === "hold-expiring" ? 58 : state === "hold-expired" ? 0 : HOLD_SECONDS;
  const soldOutSlot = soldOutId
    ? findSlot(days, { ...sampleSelection(sampleDays), slotId: soldOutId })
    : undefined;

  const canContinue =
    step === "tee-time"
      ? Boolean(selection.slotId && selection.category && selection.quantity >= 1)
      : step === "players"
        ? Boolean(signature.trim()) && waiverAccepted
        : true;

  // Says what's still missing, so a disabled Continue never leaves the visitor guessing.
  const blockedReason = canContinue
    ? undefined
    : step === "tee-time"
      ? !selection.slotId
        ? "Pick a start time"
        : "Choose a category"
      : step === "players"
        ? !signature.trim()
          ? "Sign the waiver"
          : "Agree to the waiver"
        : undefined;

  const stepIndex = FLOW_STEPS.findIndex((item) => item.step === step);
  const previous = stepIndex > 0 ? FLOW_STEPS[stepIndex - 1] : undefined;

  const next = STEPS[STEPS.indexOf(step) + 1];
  const onContinue = () => {
    if (next) goTo(next);
  };

  const inFlow = step === "tee-time" || step === "players";
  const holding = step === "players" && state !== "hold-expired";
  const summaryProps = { city, days, selection };

  return (
    <>
      <BookingHeader city={city} />

      <div
        className={cn(
          CONTAINER,
          "pt-7 pb-10 min-[768px]:py-12 min-[1280px]:py-16",
          inFlow && BOTTOM_BAR_CLEARANCE,
        )}
      >
        <div
          className={cn(
            "min-[768px]:mx-auto min-[768px]:max-w-challenge-tablet-copy min-[1280px]:max-w-none",
            inFlow &&
              "min-[1280px]:grid min-[1280px]:grid-cols-[minmax(0,1fr)_26rem] min-[1280px]:items-start min-[1280px]:gap-x-16",
          )}
        >
          <div className="min-w-0">
            {inFlow && previous ? (
              <button
                type="button"
                onClick={() => goTo(previous.step)}
                className={cn(
                  LABEL,
                  "-mt-3 mb-5 inline-flex min-h-11 items-center gap-2 text-white outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-white min-[1280px]:mb-6 [@media(hover:hover)]:hover:text-brand",
                )}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 12"
                  className="h-3 w-4 fill-none stroke-current stroke-[1.5]"
                >
                  <path d="M6 1L1 6l5 5M1 6h14" />
                </svg>
                Back to {previous.label.toLowerCase()}
              </button>
            ) : null}
            {step === "tee-time" ? (
              <StepTeeTime
                days={days}
                date={selection.date}
                slotId={selection.slotId}
                category={selection.category}
                quantity={selection.quantity}
                maxQuantity={maxQuantity(findSlot(days, selection))}
                onDateChange={(date) => update({ date, slotId: undefined })}
                onSlotChange={(slotId) => update({ slotId })}
                onCategoryChange={(category) => update({ category })}
                onQuantityChange={(quantity) => update({ quantity })}
                soldOutSlot={soldOutSlot}
                loading={state === "loading"}
                sampleDatesFor={city.sampleDates ? city.city : undefined}
                timeZone={city.timeZone}
              />
            ) : null}
            {step === "players" ? (
              <StepPlayers
                quantity={selection.quantity}
                holdSeconds={holdSeconds}
                waiverText={waiverText}
                city={city}
                signature={signature}
                onSignatureChange={setSignature}
                waiverAccepted={waiverAccepted}
                onWaiverAcceptedChange={setWaiverAccepted}
                error={state === "error"}
                invalid={state === "invalid"}
              />
            ) : null}
            {step === "payment" ? (
              <StepPayment
                city={city}
                days={days}
                selection={selection}
                onConfirm={() => goTo("confirmation")}
                onBack={() => goTo("players")}
              />
            ) : null}
            {step === "confirmation" ? (
              <StepConfirmation
                variant={state === "pending" ? "pending" : state === "failed" ? "failed" : "success"}
                city={city}
                days={days}
                selection={selection}
                onRetry={() => goTo("tee-time")}
              />
            ) : null}
          </div>

          {inFlow ? (
            <aside className="hidden min-[1280px]:sticky min-[1280px]:top-32 min-[1280px]:flex min-[1280px]:flex-col min-[1280px]:gap-6">
              {holding ? <HoldBadge seconds={holdSeconds} /> : null}
              <BookingSummary {...summaryProps} />
              <button
                type="button"
                disabled={!canContinue}
                onClick={onContinue}
                className={cn(buttonVariants({ variant: "solid" }), CONTINUE_BLOCKED, "h-14 w-full text-[1.0625rem]")}
              >
                Continue
              </button>
              {blockedReason ? (
                <p className={cn(SMALL, "-mt-3 text-center text-white")}>{blockedReason}</p>
              ) : null}
            </aside>
          ) : null}
        </div>
      </div>

      {inFlow ? (
        <MobileBar
          {...summaryProps}
          continueLabel="Continue"
          canContinue={canContinue}
          blockedReason={blockedReason}
          holdSeconds={holding ? holdSeconds : undefined}
          onContinue={onContinue}
        />
      ) : null}

      {state === "hold-expired" && step === "players" ? (
        <HoldExpiredDialog onRestart={() => goTo("tee-time")} />
      ) : null}
    </>
  );
}
