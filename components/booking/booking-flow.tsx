"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { scrollToY } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";
import type { LegalPageContent } from "@/types/legal";

import { BookingHeader } from "./booking-header";
import { BookingSummary } from "./booking-summary";
import { EMPTY_SELECTION, HOLD_SECONDS, SAMPLE_SOLD_OUT, sampleSelection } from "./fixtures";
import { findSlot, reconcileTeam, selectionLabels, shortDate, slotTimeLabel } from "./format";
import { HoldExpiredDialog } from "./hold-expired-dialog";
import { HoldBadge } from "./hold-timer";
import { MobileBar } from "./mobile-bar";
import { StepConfirmation, StepPayment, CityUnavailable } from "./step-outcomes";
import { StepPlayers } from "./step-players";
import { StepReview } from "./step-review";
import { StepTeam } from "./step-team";
import { StepTeeTime } from "./step-tee-time";
import { BOTTOM_BAR_CLEARANCE, CONTAINER, LABEL, SMALL } from "./styles";
import {
  PROGRESS_STEPS,
  type BookingCity,
  type BookingDay,
  type BookingPreviewState,
  type BookingSelection,
  type BookingStep,
  type SoldOutRule,
} from "./types";

const NOTHING_SOLD_OUT: readonly SoldOutRule[] = [];

const STEPS: readonly BookingStep[] = [
  "team",
  "tee-time",
  "review",
  "players",
  "payment",
  "confirmation",
];

const STATES: readonly BookingPreviewState[] = [
  "default",
  "loading",
  "slot-sold-out",
  "registration-sold-out",
  "hold-expiring",
  "hold-expired",
  "error",
  "city-sold-out",
  "not-on-sale",
  "pending",
  "failed",
  "invalid",
];

const CONTINUE_LABEL: Partial<Record<BookingStep, string>> = {
  team: "Continue",
  "tee-time": "Continue",
  review: "Continue",
  players: "Continue to payment",
};

/** Shorter labels for the bottom bar, so the booking line beside the button stays readable. */
const BAR_LABEL: Partial<Record<BookingStep, string>> = {
  ...CONTINUE_LABEL,
  players: "Checkout",
};

function parseStep(value: string | null): BookingStep {
  return STEPS.includes(value as BookingStep) ? (value as BookingStep) : "team";
}

function parseState(value: string | null): BookingPreviewState {
  return STATES.includes(value as BookingPreviewState) ? (value as BookingPreviewState) : "default";
}

export interface BookingFlowProps {
  city: BookingCity;
  days: readonly BookingDay[];
  /** Text of the waiver signed on the Players step. */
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

  // The flow opens empty on Registration. Later screens opened straight from the review page
  // start with a sample booking filled in, and Start time starts with the team but no time.
  const [selection, setSelection] = useState<BookingSelection>(() => {
    // The day picker opens on the first day, so the selection starts on it too; otherwise a
    // time picked without touching the days would never be found.
    if (step === "team") return { ...EMPTY_SELECTION, date: sampleDays[0]?.date };
    if (step === "tee-time") return { ...sampleSelection(sampleDays), slotId: undefined };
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

  const update = (patch: Partial<BookingSelection>) =>
    setSelection((current) => ({ ...current, ...patch }));

  // "Registration sold out" closes a few sample registrations so the sold-out cards show.
  const soldOut = state === "registration-sold-out" ? SAMPLE_SOLD_OUT : NOTHING_SOLD_OUT;
  const updateTeam = (patch: Partial<BookingSelection>) =>
    setSelection((current) => reconcileTeam({ ...current, ...patch }, soldOut));

  if (state === "city-sold-out" || state === "not-on-sale") {
    return (
      <>
        <BookingHeader city={city} step={step} showProgress={false} />
        <CityUnavailable variant={state} city={city} />
      </>
    );
  }

  const labels = selectionLabels(selection);
  const players = labels.players ?? 1;
  const holdSeconds =
    state === "hold-expiring" ? 58 : state === "hold-expired" ? 0 : HOLD_SECONDS;
  const soldOutSlot = soldOutId
    ? findSlot(days, { ...sampleSelection(sampleDays), slotId: soldOutId })
    : undefined;

  const canContinue =
    step === "team"
      ? Boolean(
          selection.format &&
            selection.division &&
            selection.category &&
            (selection.division !== "elite" || selection.eliteConfirmed),
        )
      : step === "tee-time"
        ? Boolean(selection.slotId)
        : step === "players"
          ? Boolean(signature.trim()) && waiverAccepted
          : true;

  // Says what's still missing, so a disabled Continue never leaves the visitor guessing.
  const blockedReason = canContinue
    ? undefined
    : step === "team"
      ? !selection.format
        ? "Choose your team"
        : !selection.division
          ? "Choose a category"
          : !selection.category
            ? "Choose a gender"
            : "Confirm the Elite handicap"
      : step === "tee-time"
        ? "Pick a start time"
        : step === "players"
          ? !signature.trim()
            ? "Sign the waiver"
            : "Agree to the waiver"
          : undefined;

  const progressIndex = PROGRESS_STEPS.findIndex((item) => item.step === step);
  const previous = progressIndex > 0 ? PROGRESS_STEPS[progressIndex - 1] : undefined;
  const slot = findSlot(days, selection);
  const headerContext = [
    selection.date ? shortDate(selection.date) : undefined,
    slot ? slotTimeLabel(slot.time, city) : undefined,
  ]
    .filter(Boolean)
    .join(" · ");

  const next = STEPS[STEPS.indexOf(step) + 1];
  const onContinue = () => {
    if (next) goTo(next);
  };

  const inFlow = step !== "payment" && step !== "confirmation";
  const holding = (step === "review" || step === "players") && state !== "hold-expired";
  const summaryProps = { city, days, selection };

  return (
    <>
      <BookingHeader
        city={city}
        step={step}
        variant={step === "team" ? "photo" : "compact"}
        context={headerContext || undefined}
        onStepSelect={goTo}
        showProgress={inFlow}
      />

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
                  "-mt-3 mb-5 inline-flex min-h-11 items-center gap-2 text-white/70 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-white min-[1280px]:mb-6 [@media(hover:hover)]:hover:text-white",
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
                onDateChange={(date) => update({ date, slotId: undefined })}
                onSlotChange={(slotId) => update({ slotId })}
                soldOutSlot={soldOutSlot}
                loading={state === "loading"}
                sampleDatesFor={city.sampleDates ? city.city : undefined}
                timeZone={city.timeZone}
              />
            ) : null}
            {step === "team" ? (
              <StepTeam
                selection={selection}
                soldOut={soldOut}
                onFormatChange={(format) => updateTeam({ format })}
                onDivisionChange={(division) => updateTeam({ division, eliteConfirmed: false })}
                onCategoryChange={(category) => update({ category })}
                onEliteConfirmChange={(eliteConfirmed) => update({ eliteConfirmed })}
              />
            ) : null}
            {step === "review" ? (
              <StepReview
                city={city}
                days={days}
                selection={selection}
                holdSeconds={holdSeconds}
                onEdit={goTo}
              />
            ) : null}
            {step === "players" ? (
              <StepPlayers
                players={players}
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
                onBack={() => goTo("players")}
              />
            ) : null}
            {step === "confirmation" ? (
              <StepConfirmation
                variant={state === "pending" ? "pending" : state === "failed" ? "failed" : "success"}
                city={city}
                days={days}
                selection={selection}
                onRetry={() => goTo("team")}
              />
            ) : null}
          </div>

          {inFlow ? (
            <aside className="hidden min-[1280px]:sticky min-[1280px]:top-32 min-[1280px]:flex min-[1280px]:flex-col min-[1280px]:gap-6">
              {holding ? <HoldBadge seconds={holdSeconds} /> : null}
              <BookingSummary {...summaryProps} compact={step === "review"} />
              <button
                type="button"
                disabled={!canContinue}
                onClick={onContinue}
                className={cn(buttonVariants({ variant: "solid" }), "h-14 w-full text-[1.0625rem]")}
              >
                {CONTINUE_LABEL[step]}
              </button>
              {blockedReason ? (
                <p className={cn(SMALL, "-mt-3 text-center text-white/60")}>{blockedReason}</p>
              ) : null}
            </aside>
          ) : null}
        </div>
      </div>

      {inFlow ? (
        <MobileBar
          {...summaryProps}
          continueLabel={BAR_LABEL[step] ?? "Continue"}
          canContinue={canContinue}
          blockedReason={blockedReason}
          holdSeconds={holding ? holdSeconds : undefined}
          onContinue={onContinue}
        />
      ) : null}

      {state === "hold-expired" && (step === "review" || step === "players") ? (
        <HoldExpiredDialog onRestart={() => goTo("tee-time")} />
      ) : null}
    </>
  );
}
