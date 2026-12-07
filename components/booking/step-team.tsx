import { cn } from "@/lib/utils";

import { CATEGORIES, DIVISIONS, FORMATS, SAMPLE_PRICES } from "./fixtures";
import { price, pricePerPlayer } from "./format";
import { CARD_TITLE, CHOICE_FRAME, LABEL, SMALL, STACK_GAP, STEP_TITLE } from "./styles";
import type { BookingSelection, Division, TeamCategory, TeamFormat } from "./types";

export interface StepTeamProps {
  selection: BookingSelection;
  onDivisionChange: (division: Division) => void;
  onFormatChange: (format: TeamFormat) => void;
  onCategoryChange: (category: TeamCategory) => void;
  onEliteConfirmChange: (confirmed: boolean) => void;
}

export function StepTeam({
  selection,
  onDivisionChange,
  onFormatChange,
  onCategoryChange,
  onEliteConfirmChange,
}: StepTeamProps) {
  const priceDivision = selection.division ?? "open";

  return (
    <div className={cn("flex flex-col", STACK_GAP)}>
      <div className="flex flex-col gap-3">
        <h2 className={STEP_TITLE}>Build your team</h2>
        <p className={cn(SMALL, "max-w-[40rem] text-white/75")}>
          Choose your division, how many of you are playing, and your category.
        </p>
      </div>

      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className={cn(LABEL, "mb-3 text-white/60")}>Division</legend>
        <div className="grid gap-2 min-[768px]:grid-cols-2">
          {DIVISIONS.map((division) => (
            <label key={division.value} className="cursor-pointer">
              <input
                type="radio"
                name="booking-division"
                value={division.value}
                checked={selection.division === division.value}
                onChange={() => onDivisionChange(division.value)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  CHOICE_FRAME,
                  "flex h-full flex-col gap-3 p-5 min-[1280px]:p-7",
                )}
              >
                <span className={cn(LABEL, "opacity-75")}>{division.eyebrow}</span>
                <span className={CARD_TITLE}>{division.label}</span>
                <span className={cn(SMALL, "opacity-90")}>{division.description}</span>
              </span>
            </label>
          ))}
        </div>
        {selection.division === "elite" ? (
          <label className={cn(SMALL, "mt-2 flex cursor-pointer items-start gap-3 text-white")}>
            <input
              type="checkbox"
              checked={selection.eliteConfirmed}
              onChange={(event) => onEliteConfirmChange(event.target.checked)}
              className="mt-[0.2em] size-5 shrink-0 accent-brand outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-white"
            />
            <span>
              Every player on this team has a handicap index under 10.
            </span>
          </label>
        ) : null}
      </fieldset>

      <fieldset className="flex min-w-0 flex-col">
        <legend className={cn(LABEL, "mb-3 text-white/60")}>Format</legend>
        <div className="grid gap-2 min-[768px]:grid-cols-3">
          {FORMATS.map((format) => (
            <label key={format.value} className="cursor-pointer">
              <input
                type="radio"
                name="booking-format"
                value={format.value}
                checked={selection.format === format.value}
                onChange={() => onFormatChange(format.value)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  CHOICE_FRAME,
                  "grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 p-5 min-[768px]:grid-cols-1 min-[768px]:items-start min-[1280px]:p-7",
                )}
              >
                <span className="flex flex-col gap-2">
                  <span className={CARD_TITLE}>{format.label}</span>
                  <PlayerIcons count={format.players} />
                  <span className={cn(LABEL, "opacity-75")}>
                    {format.players} {format.players === 1 ? "player" : "players"}
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1 text-right min-[768px]:mt-4 min-[768px]:items-start min-[768px]:border-t min-[768px]:border-current/25 min-[768px]:pt-4 min-[768px]:text-left">
                  <span className="font-display text-[2.25rem] leading-none min-[1280px]:text-[3rem]">
                    {price(SAMPLE_PRICES[priceDivision][format.value])}
                  </span>
                  <span className={cn(LABEL, "opacity-75")}>per team</span>
                  {format.players > 1 ? (
                    <span className={cn(SMALL, "opacity-90")}>
                      {pricePerPlayer(SAMPLE_PRICES[priceDivision][format.value], format.players)}{" "}
                      per player
                    </span>
                  ) : null}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex min-w-0 flex-col">
        <legend className={cn(LABEL, "mb-3 text-white/60")}>Category</legend>
        <div className="grid grid-cols-3 gap-2 min-[768px]:max-w-[36rem]">
          {CATEGORIES.map((category) => {
            const disabled = category.value === "mixed" && selection.format === "singles";
            return (
              <label
                key={category.value}
                className={disabled ? "cursor-not-allowed" : "cursor-pointer"}
              >
                <input
                  type="radio"
                  name="booking-category"
                  value={category.value}
                  checked={selection.category === category.value}
                  disabled={disabled}
                  onChange={() => onCategoryChange(category.value)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    CHOICE_FRAME,
                    "flex h-12 items-center justify-center font-body text-[0.9375rem] font-medium uppercase tracking-[0.08em] min-[1280px]:h-14 min-[1280px]:text-[1.0625rem]",
                  )}
                >
                  {category.label}
                </span>
              </label>
            );
          })}
        </div>
        {selection.format === "singles" ? (
          <p className={cn(SMALL, "mt-3 text-white/55")}>
            Mixed teams need at least two players.
          </p>
        ) : null}
      </fieldset>
    </div>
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
