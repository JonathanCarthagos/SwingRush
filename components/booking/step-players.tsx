import Link from "next/link";

import { cn } from "@/lib/utils";

import { HoldTimer } from "./hold-timer";
import { Field, PhoneField } from "./player-fields";
import { CARD_TITLE, LABEL, SMALL, STACK_GAP, STEP_TITLE } from "./styles";

export interface StepPlayersProps {
  players: number;
  holdSeconds: number;
  termsAccepted: boolean;
  onTermsChange: (accepted: boolean) => void;
  /** Shows the generic error banner above the form. */
  error?: boolean;
  /** Shows field errors on player 1, as after a submit with gaps. */
  invalid?: boolean;
}

export function StepPlayers({
  players,
  holdSeconds,
  termsAccepted,
  onTermsChange,
  error = false,
  invalid = false,
}: StepPlayersProps) {
  return (
    <div className={cn("flex flex-col", STACK_GAP)}>
      <div className="flex flex-col gap-3">
        <h2 className={STEP_TITLE}>Who&rsquo;s playing</h2>
        <p className={cn(SMALL, "max-w-[40rem] text-white/75")}>
          Each player gets their own ticket by email. You&rsquo;re player 1.
        </p>
      </div>

      <HoldTimer seconds={holdSeconds} />

      {error ? (
        <div role="alert" className="border border-brand bg-brand/15 p-4 min-[1280px]:p-5">
          <p className={cn(SMALL, "text-white")}>
            <strong className="font-medium">Something went wrong on our side.</strong> Your tee
            time is still held. Please try again in a moment.
          </p>
        </div>
      ) : null}

      {invalid ? (
        <div role="alert" className="border border-brand bg-brand/15 p-4 min-[1280px]:p-5">
          <p className={cn(SMALL, "text-white")}>
            <strong className="font-medium">Check 3 fields for player 1.</strong>{" "}
            Each one says what&rsquo;s missing.
          </p>
        </div>
      ) : null}

      <form className={cn("flex flex-col", STACK_GAP)} onSubmit={(event) => event.preventDefault()}>
        {Array.from({ length: players }, (_, index) => (
          <PlayerFieldset
            key={index}
            number={index + 1}
            buyer={index === 0}
            invalid={invalid && index === 0}
          />
        ))}

        <fieldset className="flex flex-col gap-4">
          <legend className={cn(LABEL, "mb-3 text-white/60")}>Stay in the loop</legend>
          <Checkbox name="marketingEmail">
            Email me SwingRush news, results and future events. Optional.
          </Checkbox>
          <Checkbox name="marketingSms">
            Text me event-day updates and offers. Message and data rates may apply. Reply STOP to
            opt out. Optional.
          </Checkbox>
          <Checkbox
            name="terms"
            checked={termsAccepted}
            onChange={onTermsChange}
            required
          >
            I agree to the{" "}
            <Link href="/terms" className="underline underline-offset-4">
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </Checkbox>
        </fieldset>
      </form>
    </div>
  );
}

function PlayerFieldset({
  number,
  buyer,
  invalid = false,
}: {
  number: number;
  buyer: boolean;
  invalid?: boolean;
}) {
  const id = `player-${number}`;
  return (
    <fieldset className="flex flex-col gap-4 border-t border-white/35 pt-5 min-[1280px]:pt-7">
      <legend className="contents">
        <span className={cn(CARD_TITLE, "block")}>
          Player {number}
          {buyer ? <span className="text-brand"> · You</span> : null}
        </span>
      </legend>
      {!buyer ? (
        <p className={cn(SMALL, "-mt-1 text-white/60")}>
          We&rsquo;ll send their ticket to this email.
        </p>
      ) : null}
      <div className="grid gap-4 min-[768px]:grid-cols-2">
        <Field
          id={`${id}-first`}
          label="First name"
          autoComplete={buyer ? "given-name" : "off"}
          error={invalid ? "Enter a first name" : undefined}
        />
        <Field
          id={`${id}-last`}
          label="Last name"
          autoComplete={buyer ? "family-name" : "off"}
          defaultValue={invalid ? "Rivera" : undefined}
        />
        <Field
          id={`${id}-email`}
          label="Email"
          type="email"
          autoComplete={buyer ? "email" : "off"}
          defaultValue={invalid ? "jordan@gmail" : undefined}
          error={invalid ? "Enter a full email, like name@example.com" : undefined}
          className={buyer ? undefined : "min-[768px]:col-span-2"}
        />
        {buyer ? (
          <PhoneField
            id={`${id}-phone`}
            label="Phone number"
            hint="A mobile number, so we can reach you on event day. We only text you if you opt in below."
            defaultValue={invalid ? "212555" : undefined}
            showErrorInitially={invalid}
          />
        ) : null}
      </div>
    </fieldset>
  );
}

function Checkbox({
  name,
  children,
  checked,
  onChange,
  required = false,
}: {
  name: string;
  children: React.ReactNode;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  required?: boolean;
}) {
  return (
    <label className={cn(SMALL, "flex cursor-pointer items-start gap-3 text-white")}>
      <input
        type="checkbox"
        name={name}
        required={required}
        checked={checked}
        onChange={onChange ? (event) => onChange(event.target.checked) : undefined}
        className="mt-[0.2em] size-5 shrink-0 accent-brand outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-white"
      />
      <span>{children}</span>
    </label>
  );
}
