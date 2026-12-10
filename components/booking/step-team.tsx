"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { DIVISIONS, FORMATS, SAMPLE_PRICES } from "./fixtures";
import {
  categoriesFor,
  formatPrice,
  isCategorySoldOut,
  isDivisionSoldOut,
  isFormatSoldOut,
  price,
  pricePerPlayer,
} from "./format";
import { CARD_TITLE, CHOICE_FRAME, LABEL, SMALL, STACK_GAP, STEP_TITLE } from "./styles";
import type { BookingSelection, Division, SoldOutRule, TeamCategory, TeamFormat } from "./types";

export interface StepTeamProps {
  selection: BookingSelection;
  /** Registrations that can't be bought. Shown struck through and can't be picked. */
  soldOut: readonly SoldOutRule[];
  onFormatChange: (format: TeamFormat) => void;
  onDivisionChange: (division: Division) => void;
  onCategoryChange: (category: TeamCategory) => void;
  onEliteConfirmChange: (confirmed: boolean) => void;
}

/**
 * Registration, the first step: team size with its price, then division, then gender. Each
 * group appears once the one above it is chosen, so every option shown is one the visitor can
 * actually buy with what they've picked so far.
 */
export function StepTeam({
  selection,
  soldOut,
  onFormatChange,
  onDivisionChange,
  onCategoryChange,
  onEliteConfirmChange,
}: StepTeamProps) {
  const { format, division } = selection;
  // Groups already open when the step mounts (coming back from a later step) show at once;
  // only the ones the visitor opens by choosing animate in.
  const [openedAtMount] = useState(() => ({
    division: Boolean(format),
    category: Boolean(format && division),
  }));

  return (
    <div className={cn("flex flex-col", STACK_GAP)}>
      <div className="flex flex-col gap-3">
        <h2 className={STEP_TITLE}>Select Registration</h2>
        <p className={cn(SMALL, "max-w-[40rem] text-white/75")}>
          Choose your participant type, category and gender.
        </p>
      </div>

      <fieldset className="flex min-w-0 flex-col">
        <legend className={cn(LABEL, "mb-3 text-white/60")}>Participant Type</legend>
        <div className="grid gap-2 min-[768px]:grid-cols-3">
          {FORMATS.map((item) => {
            const gone = isFormatSoldOut(soldOut, item.value);
            const offer = formatPrice(soldOut, item.value, division);
            return (
              <label
                key={item.value}
                className={gone ? "cursor-not-allowed" : "cursor-pointer"}
              >
                <input
                  type="radio"
                  name="booking-format"
                  value={item.value}
                  checked={format === item.value}
                  disabled={gone}
                  onChange={() => onFormatChange(item.value)}
                  aria-label={gone ? `${item.label}, sold out` : undefined}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    CHOICE_FRAME,
                    "grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 p-5 min-[768px]:grid-cols-1 min-[768px]:items-start min-[1280px]:p-7",
                  )}
                >
                  <span className="flex flex-col gap-2">
                    <span className={cn(CARD_TITLE, gone && "line-through decoration-2")}>
                      {item.label}
                    </span>
                    <PlayerIcons count={item.players} />
                    <span className={cn(LABEL, "opacity-75")}>
                      {item.players} {item.players === 1 ? "player" : "players"}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1 text-right min-[768px]:mt-4 min-[768px]:items-start min-[768px]:border-t min-[768px]:border-current/25 min-[768px]:pt-4 min-[768px]:text-left">
                    {offer ? (
                      <>
                        <span className="flex items-baseline gap-2">
                          {offer.from ? (
                            <span className={cn(LABEL, "opacity-75")}>From</span>
                          ) : null}
                          <span className="font-display text-[2.25rem] leading-none tabular-nums min-[1280px]:text-[3rem]">
                            {price(offer.amount)}
                          </span>
                        </span>
                        <span className={cn(LABEL, "opacity-75")}>per team</span>
                        {item.players > 1 ? (
                          <span className={cn(SMALL, "tabular-nums opacity-90")}>
                            {pricePerPlayer(offer.amount, item.players)} per player
                          </span>
                        ) : null}
                      </>
                    ) : (
                      <span className={LABEL}>Sold out</span>
                    )}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {format ? (
        <RevealGroup animate={!openedAtMount.division}>
          <legend className={cn(LABEL, "mb-3 text-white/60")}>Category</legend>
          <div className="grid gap-2 min-[768px]:grid-cols-2">
            {DIVISIONS.map((item) => {
              const gone = isDivisionSoldOut(soldOut, format, item.value);
              return (
                <label
                  key={item.value}
                  className={gone ? "cursor-not-allowed" : "cursor-pointer"}
                >
                  <input
                    type="radio"
                    name="booking-division"
                    value={item.value}
                    checked={division === item.value}
                    disabled={gone}
                    onChange={() => onDivisionChange(item.value)}
                    aria-label={gone ? `${item.label}, sold out` : undefined}
                    className="peer sr-only"
                  />
                  <span className={cn(CHOICE_FRAME, "flex h-full flex-col gap-3 p-5 min-[1280px]:p-7")}>
                    <span className={cn(LABEL, "opacity-75")}>{item.eyebrow}</span>
                    <span className={cn(CARD_TITLE, gone && "line-through decoration-2")}>
                      {item.label}
                    </span>
                    <span className={cn(SMALL, "opacity-90")}>{item.description}</span>
                    <span className="mt-auto flex items-baseline gap-2 border-t border-current/25 pt-4">
                      {gone ? (
                        <span className={LABEL}>Sold out</span>
                      ) : (
                        <>
                          <span className="font-display text-[1.75rem] leading-none tabular-nums min-[1280px]:text-[2.25rem]">
                            {price(SAMPLE_PRICES[item.value][format])}
                          </span>
                          <span className={cn(LABEL, "opacity-75")}>per team</span>
                        </>
                      )}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {division === "elite" ? (
            <label className={cn(SMALL, "mt-5 flex cursor-pointer items-start gap-3 text-white")}>
              <input
                type="checkbox"
                checked={selection.eliteConfirmed}
                onChange={(event) => onEliteConfirmChange(event.target.checked)}
                className="mt-[0.2em] size-5 shrink-0 accent-brand outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-white"
              />
              <span>Every player on this team has a handicap index under 10.</span>
            </label>
          ) : null}
        </RevealGroup>
      ) : null}

      {format && division ? (
        <RevealGroup animate={!openedAtMount.category}>
          <legend className={cn(LABEL, "mb-3 text-white/60")}>Gender</legend>
          <GenderChoices
            options={categoriesFor(format).map((item) => ({
              ...item,
              gone: isCategorySoldOut(soldOut, format, division, item.value),
            }))}
            value={selection.category}
            onChange={onCategoryChange}
          />
        </RevealGroup>
      ) : null}
    </div>
  );
}

function GenderChoices({
  options,
  value,
  onChange,
}: {
  options: readonly { value: TeamCategory; label: string; gone: boolean }[];
  value: TeamCategory | undefined;
  onChange: (category: TeamCategory) => void;
}) {
  return (
    <div
      className={cn(
        "grid gap-2",
        options.length === 2
          ? "grid-cols-2 min-[768px]:max-w-[24rem]"
          : "grid-cols-3 min-[768px]:max-w-[36rem]",
      )}
    >
      {options.map((item) => (
        <label key={item.value} className={item.gone ? "cursor-not-allowed" : "cursor-pointer"}>
          <input
            type="radio"
            name="booking-category"
            value={item.value}
            checked={value === item.value}
            disabled={item.gone}
            onChange={() => onChange(item.value)}
            aria-label={item.gone ? `${item.label}, sold out` : undefined}
            className="peer sr-only"
          />
          <span
            className={cn(
              CHOICE_FRAME,
              "flex h-full min-h-12 flex-col items-center justify-center gap-1 py-2 font-body text-[0.9375rem] font-medium uppercase tracking-[0.08em] min-[1280px]:min-h-14 min-[1280px]:text-[1.0625rem]",
            )}
          >
            <span className={cn(item.gone && "line-through decoration-2")}>{item.label}</span>
            {item.gone ? (
              <span className={cn(LABEL, "text-[0.6875rem] min-[768px]:text-[0.6875rem] min-[1280px]:text-[0.75rem]")}>
                Sold out
              </span>
            ) : null}
          </span>
        </label>
      ))}
    </div>
  );
}

/**
 * A choice group that appears once the one above it is answered. It rises in from 8px below,
 * and below desktop the page scrolls just enough to bring it into view, since it often opens
 * under the fold. Focus stays where the visitor left it.
 */
function RevealGroup({ animate, children }: { animate: boolean; children: ReactNode }) {
  const ref = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!animate || !element || !window.matchMedia("(max-width: 1279.98px)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  }, [animate]);

  return (
    <fieldset
      ref={ref}
      className={cn(
        "flex min-w-0 flex-col",
        animate &&
          "transition-[opacity,translate] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none",
      )}
    >
      {children}
    </fieldset>
  );
}

function PlayerIcons({ count }: { count: number }) {
  return (
    <span aria-hidden="true" className="flex gap-1">
      {Array.from({ length: count }, (_, index) => (
        <svg key={index} viewBox="0 0 16 20" className="h-5 w-4 fill-current min-[1280px]:h-6 min-[1280px]:w-5">
          <circle cx="8" cy="5" r="4" />
          <path d="M0 20c0-5 3.6-8 8-8s8 3 8 8z" />
        </svg>
      ))}
    </span>
  );
}
