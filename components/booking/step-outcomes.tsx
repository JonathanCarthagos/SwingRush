import Image from "next/image";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { SAMPLE_ORDER_NUMBER } from "./fixtures";
import { findSlot, longDate, price, selectionLabels, slotTimeLabel, teamPrice } from "./format";
import { CONTAINER, DISPLAY_TITLE, LABEL, SMALL, STEP_TITLE } from "./styles";
import type { BookingCity, BookingDay, BookingSelection } from "./types";

const BUTTON_SIZE =
  "h-12 px-6 text-[0.9375rem] min-[1280px]:h-14 min-[1280px]:px-8 min-[1280px]:text-[1.0625rem]";

export interface StepPaymentProps {
  city: BookingCity;
  days: readonly BookingDay[];
  selection: BookingSelection;
  onBack: () => void;
}

/** Shown for a moment while the visitor is sent to the ticketing partner's secure page. */
export function StepPayment({ city, days, selection, onBack }: StepPaymentProps) {
  const total = teamPrice(selection);
  return (
    <div className="flex flex-col items-start gap-6 py-6 min-[1280px]:max-w-[52rem] min-[1280px]:py-10">
      <p className={cn(LABEL, "flex items-center gap-2 text-white/70")}>
        <svg aria-hidden="true" viewBox="0 0 16 18" className="h-4 w-3.5 fill-none stroke-current stroke-[1.5]">
          <rect x="1.5" y="7.5" width="13" height="9.5" />
          <path d="M4.5 7.5V5a3.5 3.5 0 0 1 7 0v2.5" />
        </svg>
        Secure payment
      </p>
      <h2 className={STEP_TITLE} role="status">
        Taking you to secure payment
      </h2>
      <span aria-hidden="true" className="relative block h-1 w-40 overflow-hidden bg-white/15">
        <span className="absolute inset-y-0 left-0 w-1/3 animate-[booking-progress_1.4s_cubic-bezier(0.23,1,0.32,1)_infinite] bg-brand motion-reduce:animate-none" />
      </span>
      <style>
        {"@keyframes booking-progress { from { transform: translateX(-100%); } to { transform: translateX(300%); } }"}
      </style>
      <p className={cn(SMALL, "max-w-[38rem] text-white/75")}>
        You&rsquo;ll pay on our ticketing partner&rsquo;s secure page. Your card details never touch
        this site, and you&rsquo;ll come straight back here when you&rsquo;re done.
      </p>

      <BookingCard city={city} days={days} selection={selection} total={total} />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {/* Fallback if the redirect doesn't start. In the preview it goes nowhere. */}
        <button type="button" className={cn(buttonVariants({ variant: "solid" }), BUTTON_SIZE)}>
          Continue to payment
        </button>
        <button
          type="button"
          onClick={onBack}
          className={cn(
            LABEL,
            "min-h-11 text-white/70 underline decoration-white/40 underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white [@media(hover:hover)]:hover:text-white",
          )}
        >
          Back to players
        </button>
      </div>
    </div>
  );
}

export type ConfirmationVariant = "success" | "pending" | "failed";

export interface StepConfirmationProps {
  variant: ConfirmationVariant;
  city: BookingCity;
  days: readonly BookingDay[];
  selection: BookingSelection;
  onRetry: () => void;
}

export function StepConfirmation({ variant, city, days, selection, onRetry }: StepConfirmationProps) {
  if (variant === "failed") {
    return (
      <Outcome
        eyebrow="Payment not completed"
        title="Your booking didn’t go through"
        body="The payment was declined or the time to pay ran out, so the tee time is no longer held. You haven’t been charged."
      >
        <button type="button" onClick={onRetry} className={cn(buttonVariants({ variant: "solid" }), BUTTON_SIZE)}>
          Pick a tee time again
        </button>
        <Link href={`/locations/${city.slug}`} className={cn(buttonVariants({ variant: "outline-white" }), BUTTON_SIZE)}>
          Back to {city.city}
        </Link>
      </Outcome>
    );
  }

  if (variant === "pending") {
    return (
      <Outcome
        eyebrow="Almost there"
        title="Confirming your payment"
        body="Your payment is being processed. As soon as it clears we’ll email your tickets. This usually takes a minute. You can close this page."
      >
        <BookingCard city={city} days={days} selection={selection} />
      </Outcome>
    );
  }

  return (
    <div className="flex flex-col gap-6 min-[1280px]:gap-8">
      <div className="relative isolate -mx-4 flex min-h-[22rem] flex-col justify-end overflow-hidden px-4 pt-16 pb-6 min-[768px]:mx-0 min-[768px]:min-h-[26rem] min-[768px]:px-8 min-[768px]:pb-8 min-[1280px]:min-h-[32rem] min-[1280px]:px-12 min-[1280px]:pb-12">
        <Image
          src={city.photoSrc}
          alt={city.photoAlt}
          fill
          sizes="(min-width: 1280px) 80vw, 100vw"
          className="-z-10 object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#000_0%,rgb(0_0_0/0.55)_50%,rgb(0_0_0/0.1)_100%)]"
        />
        <p className={cn(LABEL, "text-white/85")}>Order {SAMPLE_ORDER_NUMBER}</p>
        <h2 className={cn(DISPLAY_TITLE, "mt-3 text-[4.5rem] min-[768px]:text-[6.5rem] min-[1280px]:text-[9rem]")}>
          You&rsquo;re in
        </h2>
      </div>
      <p className={cn(SMALL, "max-w-[38rem] text-white/85")}>
        Your tee time is booked. Tickets for every player are on their way by email.
      </p>
      <BookingCard city={city} days={days} selection={selection} total={teamPrice(selection)} />
      <div className="flex flex-wrap gap-3">
        <button type="button" className={cn(buttonVariants({ variant: "solid" }), BUTTON_SIZE)}>
          Add to calendar
        </button>
        <button type="button" className={cn(buttonVariants({ variant: "outline-white" }), BUTTON_SIZE)}>
          Share with your team
        </button>
      </div>
    </div>
  );
}

function Outcome({
  eyebrow,
  title,
  body,
  display = false,
  children,
}: {
  eyebrow: string;
  title: string;
  body: string;
  display?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-6 py-6 min-[1280px]:max-w-[52rem] min-[1280px]:py-10">
      <p className={cn(LABEL, "text-brand")}>{eyebrow}</p>
      <h2 className={display ? cn(DISPLAY_TITLE, "text-[4rem] min-[1280px]:text-[7.5rem]") : STEP_TITLE}>
        {title}
      </h2>
      <p className={cn(SMALL, "max-w-[38rem] text-white/80")}>{body}</p>
      {children}
    </div>
  );
}

function BookingCard({
  city,
  days,
  selection,
  total,
}: {
  city: BookingCity;
  days: readonly BookingDay[];
  selection: BookingSelection;
  /** Shown on the payment handoff and the confirmation. */
  total?: number;
}) {
  const slot = findSlot(days, selection);
  const labels = selectionLabels(selection);
  const when = [
    selection.date ? longDate(selection.date) : undefined,
    slot ? slotTimeLabel(slot.time, city) : undefined,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="w-full border border-white/35 min-[1280px]:max-w-[52rem]">
      <div className="bg-white p-5 text-black min-[1280px]:p-7">
        <p className={cn(LABEL, "text-black/60")}>
          {city.city}
          {city.venueName ? ` · ${city.venueName}` : ""}
        </p>
        <p className="mt-2 font-display text-[1.75rem] uppercase leading-[0.95] min-[1280px]:text-[2.5rem]">
          {when}
        </p>
      </div>
      <div className="flex items-end justify-between gap-4 p-5 min-[1280px]:p-7">
        <p className={SMALL}>
          {[labels.division, labels.format, labels.category].filter(Boolean).join(" · ")}
          {labels.players ? ` · ${labels.players} ${labels.players === 1 ? "player" : "players"}` : ""}
        </p>
        {total !== undefined ? (
          <p className="flex shrink-0 flex-col items-end gap-1">
            <span className="font-display text-[2rem] leading-none min-[1280px]:text-[2.5rem]">
              {price(total)}
            </span>
            {/* Prices are all-in: every mandatory fee is already in the total. */}
            <span className={cn(LABEL, "text-white/60")}>Fees included</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

export type CityStateVariant = "city-sold-out" | "not-on-sale";

/** Whole-page states for a city that can't be booked right now. */
export function CityUnavailable({ variant, city }: { variant: CityStateVariant; city: BookingCity }) {
  const soldOut = variant === "city-sold-out";
  return (
    <div className={cn(CONTAINER, "flex flex-col items-start gap-6 py-16 min-[1280px]:py-28")}>
      <p className={cn(LABEL, "text-brand")}>{soldOut ? "Sold out" : "Not on sale yet"}</p>
      <h2 className={DISPLAY_TITLE}>
        {soldOut ? `${city.city} is sold out` : `${city.city} tee times are coming`}
      </h2>
      <p className={cn(SMALL, "max-w-[38rem] text-white/80")}>
        {soldOut
          ? "Every tee time for this stop has been booked. Join another city or get on the list in case spots open up."
          : "Tee times for this stop aren't on sale yet. Join the waitlist to hear first when they open."}
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href={`/locations/${city.slug}`} className={cn(buttonVariants({ variant: "solid" }), BUTTON_SIZE)}>
          Join the waitlist
        </Link>
        <Link href="/locations" className={cn(buttonVariants({ variant: "outline-white" }), BUTTON_SIZE)}>
          See other cities
        </Link>
      </div>
    </div>
  );
}
