import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { CONTAINER, DISPLAY_TITLE, LABEL, SMALL } from "./styles";
import { PROGRESS_STEPS, type BookingCity, type BookingStep } from "./types";

export interface BookingHeaderProps {
  city: BookingCity;
  step: BookingStep;
  /**
   * "photo" opens the flow with the arena behind the city name. "compact" keeps one line
   * so later steps start higher on the screen.
   */
  variant?: "photo" | "compact";
  /** Steps the visitor has already completed can be reopened from the bar. */
  onStepSelect?: (step: BookingStep) => void;
  showProgress?: boolean;
}

// The link text is about 18px tall. The ::before reaches 14px above and below it, so a thumb
// gets a 46px target without the header growing.
const CHANGE_CITY =
  "relative underline decoration-white/40 underline-offset-4 before:absolute before:-inset-x-2 before:-inset-y-3.5 [@media(hover:hover)]:hover:decoration-brand";

export function BookingHeader({
  city,
  step,
  variant = "photo",
  onStepSelect,
  showProgress = true,
}: BookingHeaderProps) {
  return (
    // No bottom border: the progress line already closes the header.
    <header>
      <div className="bg-brand-deep text-white">
        <p className={cn(CONTAINER, LABEL, "py-2 text-center text-brand")}>
          Layout preview · sample data
          <span className="hidden min-[768px]:inline"> · nothing is booked</span>
        </p>
      </div>

      {variant === "photo" ? (
        // The photo is a 16:9 frame of people walking a tunnel. Kept to about 3:1 from tablet up
        // and anchored near the top, the band shows their heads and the LEADERS board instead
        // of cutting them at the waist. Only the first step uses this header.
        <div className="relative isolate overflow-hidden">
          <Image
            src={city.photoSrc}
            alt={city.photoAlt}
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover object-[50%_22%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#000_0%,rgb(0_0_0/0.7)_45%,rgb(0_0_0/0.25)_100%)]"
          />
          <div
            className={cn(
              CONTAINER,
              "flex min-h-[11rem] flex-col justify-end gap-2 pt-8 pb-5 min-[768px]:min-h-[max(15rem,31vw)] min-[768px]:gap-3 min-[1280px]:min-h-[28rem] min-[1280px]:pb-8",
            )}
          >
            <p className={cn(LABEL, "text-white/85")}>
              {city.datesLabel}
              {city.venueName ? <span> · {city.venueName}</span> : null}
            </p>
            <h1 className={DISPLAY_TITLE}>{city.city}</h1>
            <p className={cn(SMALL, "text-white/85")}>
              <Link href="/locations" className={CHANGE_CITY}>
                Change city
              </Link>
            </p>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            CONTAINER,
            "flex items-baseline justify-between gap-4 pt-5 min-[1280px]:pt-8",
          )}
        >
          {/* Only the city: the day and time already show in the step, the summary and the bar. */}
          <h1 className="min-w-0 font-display text-[1.75rem] uppercase leading-none min-[1280px]:text-[2.5rem]">
            {city.city}
          </h1>
          <Link href="/locations" className={cn(SMALL, CHANGE_CITY, "shrink-0 text-white/85")}>
            Change city
          </Link>
        </div>
      )}

      {showProgress ? (
        <BookingProgress step={step} onStepSelect={onStepSelect} />
      ) : (
        <div className="pb-1" />
      )}
    </header>
  );
}

/** "Step 2 of 4 · Team" with a bar per step. Done steps reopen; the Back button does the same. */
function BookingProgress({
  step,
  onStepSelect,
}: {
  step: BookingStep;
  onStepSelect?: (step: BookingStep) => void;
}) {
  const currentIndex = PROGRESS_STEPS.findIndex((item) => item.step === step);
  const current = PROGRESS_STEPS[currentIndex];

  return (
    <nav aria-label="Booking steps" className={cn(CONTAINER, "pt-4 pb-3 min-[1280px]:pt-6 min-[1280px]:pb-5")}>
      {current ? (
        <p className={cn(LABEL, "text-white/60")}>
          Step {currentIndex + 1} of {PROGRESS_STEPS.length}
          <span className="text-white"> · {current.label}</span>
        </p>
      ) : null}
      <ol className="mt-1 grid grid-cols-4 gap-1.5 min-[1280px]:gap-2">
        {PROGRESS_STEPS.map((item, index) => {
          const done = currentIndex > index;
          const isCurrent = currentIndex === index;
          const content = (
            <>
              {/* Same weight as the dividers on the Locations page. White fills up to the
                  current step, so red stays for the actions. */}
              <span
                aria-hidden="true"
                className={cn(
                  "block h-px w-full min-[1280px]:h-[1.874px]",
                  done || isCurrent ? "bg-white" : "bg-white/35",
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  LABEL,
                  "mt-2 hidden text-left min-[768px]:block",
                  isCurrent ? "text-white" : done ? "text-white/80" : "text-white/40",
                )}
              >
                {index + 1} {item.label}
              </span>
            </>
          );
          return (
            <li key={item.step} className="min-w-0">
              {done && onStepSelect ? (
                // The bar is 25px tall on a phone; the ::before adds 10px above and below for a 45px target.
                <button
                  type="button"
                  onClick={() => onStepSelect(item.step)}
                  className="relative block w-full cursor-pointer py-3 outline-none before:absolute before:inset-x-0 before:-inset-y-2.5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-white min-[768px]:py-2"
                >
                  <span className="sr-only">Back to {item.label}</span>
                  {content}
                </button>
              ) : (
                <div
                  aria-current={isCurrent ? "step" : undefined}
                  className="py-3 min-[768px]:py-2"
                >
                  <span className="sr-only">
                    {item.label}
                    {isCurrent ? ", current step" : ""}
                  </span>
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
