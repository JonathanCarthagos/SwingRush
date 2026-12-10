"use client";

import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { useId, useRef, useState, useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";
import type { LegalPageContent } from "@/types/legal";

import { Checkbox, Field, PhoneField } from "./player-fields";
import { CARD_TITLE, FIELD_BOX, LABEL, SMALL } from "./styles";
import type { BookingCity } from "./types";

export interface WaiverProps {
  /** Text shown in the box. For now the Terms & Conditions, until the waiver has its own text. */
  content: LegalPageContent;
  /** The event the waiver covers, named in its opening line. */
  city: BookingCity;
  players: number;
  signature: string;
  onSignatureChange: (signature: string) => void;
  accepted: boolean;
  onAcceptedChange: (accepted: boolean) => void;
}

const TEXT_HEADING = cn(LABEL, "text-white");
const TEXT_BODY = cn(SMALL, "flex flex-col gap-3 text-white/80");

const bodyComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h2: ({ children }) => <h3 className={cn(TEXT_HEADING, "pt-2")}>{children}</h3>,
    h3: ({ children }) => <h4 className={cn(TEXT_HEADING, "pt-2")}>{children}</h4>,
  },
  list: {
    bullet: ({ children }) => <ul className="flex list-disc flex-col gap-1 pl-5">{children}</ul>,
    number: ({ children }) => (
      <ol className="flex list-decimal flex-col gap-1 pl-5">{children}</ol>
    ),
  },
  marks: {
    link: ({ children, value }) => (
      <a
        href={typeof value?.href === "string" ? value.href : ""}
        target="_blank"
        rel="noreferrer noopener"
        className="underline underline-offset-4"
      >
        {children}
      </a>
    ),
  },
};

const subscribeToNothing = () => () => {};
const todayLabel = () =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(
    new Date(),
  );

/**
 * The waiver the buyer signs before paying: the text in a short scrolling box that can open in
 * full, an emergency contact, a typed signature with today's date, and an explicit agreement.
 * Continue never waits for the box to be scrolled to the end: that only gets in the way of
 * screen readers and doesn't make anyone read.
 */
export function Waiver({
  content,
  city,
  players,
  signature,
  onSignatureChange,
  accepted,
  onAcceptedChange,
}: WaiverProps) {
  const id = useId();
  const textRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  // The date of the visitor's device, read after hydration so server and browser never disagree.
  const today = useSyncExternalStore(subscribeToNothing, todayLabel, () => "");

  function toggle() {
    const text = textRef.current;
    if (expanded && text) {
      text.scrollTop = 0;
      text.scrollIntoView({ block: "nearest" });
    }
    setExpanded(!expanded);
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-6 border-t border-white/35 pt-5 min-[1280px]:gap-8 min-[1280px]:pt-7"
    >
      <div className="flex flex-col gap-3">
        <h3 id={`${id}-title`} className={CARD_TITLE}>
          Waiver and Release of Liability
        </h3>
        <p className={cn(SMALL, "max-w-[40rem] text-white/75")}>
          Read the waiver, add an emergency contact, then sign with your full name.
        </p>
      </div>

      <div className="flex flex-col items-start gap-3">
        <div className="relative w-full">
          <div
            ref={textRef}
            id={`${id}-text`}
            role="region"
            aria-label="Waiver text"
            tabIndex={0}
            data-lenis-prevent
            className={cn(
              "flex flex-col gap-5 overflow-y-auto overscroll-contain border border-white/35 p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-white min-[1280px]:p-6",
              !expanded && "max-h-64 min-[1280px]:max-h-[26rem]",
            )}
          >
            <OpeningLine city={city} signer={signature.trim()} date={today} />
            {content.body?.length ? (
              <div className={TEXT_BODY}>
                <PortableText value={[...content.body]} components={bodyComponents} />
              </div>
            ) : (
              content.sections.map((section) => (
                <div key={section.id} className="flex flex-col gap-3">
                  <h4 className={TEXT_HEADING}>{section.heading}</h4>
                  <div className={TEXT_BODY}>
                    {section.paragraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
          {/* Fades the last lines so the box reads as having more below. */}
          {!expanded ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-px bottom-px h-14 bg-linear-to-t from-black to-transparent"
            />
          ) : null}
        </div>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={`${id}-text`}
          onClick={toggle}
          className={cn(
            LABEL,
            "min-h-11 text-white underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-white",
          )}
        >
          {expanded ? "Show less" : "Read the full waiver"}
        </button>
      </div>

      <fieldset className="flex flex-col gap-4">
        <legend className={cn(LABEL, "mb-3 text-white/60")}>Emergency contact</legend>
        <div className="grid gap-4 min-[768px]:grid-cols-2">
          <Field id="emergency-name" label="Full name" autoComplete="off" />
          <PhoneField id="emergency-phone" label="Phone number" />
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className={cn(LABEL, "mb-3 text-white/60")}>Sign the waiver</legend>
        <div className="grid gap-4 min-[768px]:grid-cols-[2fr_1fr]">
          <Field
            id="waiver-signature"
            label="Your full name"
            autoComplete="name"
            hint="Type your full legal name. This is your signature."
            value={signature}
            onValueChange={onSignatureChange}
          />
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-date`} className={cn(LABEL, "text-white/75")}>
              Date
            </label>
            <input
              id={`${id}-date`}
              readOnly
              value={today}
              aria-describedby={`${id}-date-hint`}
              className={cn(FIELD_BOX, "border border-white/35 bg-transparent text-white")}
            />
            <p id={`${id}-date-hint`} className={cn(SMALL, "text-white/55")}>
              Filled in for you.
            </p>
          </div>
        </div>
        {players > 1 ? (
          <p className={cn(SMALL, "text-white/75")}>
            Only you sign here. Your teammates get the waiver by email to sign before the event.
          </p>
        ) : null}
        <Checkbox
          name="waiverAccepted"
          checked={accepted}
          onChange={onAcceptedChange}
          required
        >
          I have read and agree to the Waiver and Release of Liability and the{" "}
          <a
            href="/privacy-policy"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4"
          >
            Privacy Policy
          </a>
          .
        </Checkbox>
      </fieldset>
    </section>
  );
}

/**
 * Names the date, the signer and the event at the top of the waiver, the way a signed paper
 * waiver opens. The name follows the signature field as it's typed.
 */
function OpeningLine({ city, signer, date }: { city: BookingCity; signer: string; date: string }) {
  const filled = "font-medium text-white";
  const dates = city.sampleDates ? undefined : city.datesLabel;

  return (
    <p className={cn(SMALL, "text-white/80")}>
      This Waiver and Release of Liability is made on{" "}
      <strong className={filled}>{date || "the date signed below"}</strong> between{" "}
      <strong className={filled}>{signer || "the undersigned participant"}</strong> and
      SwingRush, for <strong className={filled}>SwingRush {city.city}</strong>
      {city.venueName ? (
        <>
          {" "}
          at <strong className={filled}>{city.venueName}</strong>
        </>
      ) : null}
      {dates ? (
        <>
          , <strong className={filled}>{dates}</strong>
        </>
      ) : null}
      .
    </p>
  );
}
