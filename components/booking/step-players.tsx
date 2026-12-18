import { cn } from "@/lib/utils";
import type { LegalPageContent } from "@/types/legal";

import { HoldTimer } from "./hold-timer";
import { Checkbox, Field, PhoneField } from "./player-fields";
import { SMALL, STACK_GAP, STEP_TITLE } from "./styles";
import type { BookingCity } from "./types";
import { Waiver } from "./waiver";

export interface StepPlayersProps {
  /** Registrations in the order. Only the buyer fills in details here. */
  quantity: number;
  holdSeconds: number;
  /** Text of the waiver the buyer signs, and the event it covers. */
  waiverText: LegalPageContent;
  city: BookingCity;
  signature: string;
  onSignatureChange: (signature: string) => void;
  waiverAccepted: boolean;
  onWaiverAcceptedChange: (accepted: boolean) => void;
  /** Shows the generic error banner above the form. */
  error?: boolean;
  /** Shows field errors, as after a submit with gaps. */
  invalid?: boolean;
}

/**
 * The buyer's details, their consent and the waiver. The rest of a group adds their own details
 * after the purchase, so nobody needs their friends' contacts at checkout.
 */
export function StepPlayers({
  quantity,
  holdSeconds,
  waiverText,
  city,
  signature,
  onSignatureChange,
  waiverAccepted,
  onWaiverAcceptedChange,
  error = false,
  invalid = false,
}: StepPlayersProps) {
  return (
    <div className={cn("flex flex-col", STACK_GAP)}>
      <div className="flex flex-col gap-3">
        <h2 className={STEP_TITLE}>Your Registration</h2>
        <p className={cn(SMALL, "max-w-[40rem] text-white")}>
          {quantity > 1
            ? "Enter your details. After you pay, we’ll email you a link to share with your group so everyone can add their own."
            : "Enter your details. Your ticket goes to this email."}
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
            <strong className="font-medium">Check 3 fields.</strong> Each one says what&rsquo;s
            missing.
          </p>
        </div>
      ) : null}

      <form className={cn("flex flex-col", STACK_GAP)} onSubmit={(event) => event.preventDefault()}>
        <fieldset className="flex flex-col gap-4">
          <legend className="sr-only">Your details</legend>
          <div className="grid gap-4 min-[768px]:grid-cols-2">
            <Field
              id="buyer-first"
              label="First name"
              autoComplete="given-name"
              error={invalid ? "Enter your first name" : undefined}
            />
            <Field
              id="buyer-last"
              label="Last name"
              autoComplete="family-name"
              defaultValue={invalid ? "Rivera" : undefined}
            />
            <Field
              id="buyer-email"
              label="Email"
              type="email"
              autoComplete="email"
              defaultValue={invalid ? "jordan@gmail" : undefined}
              error={invalid ? "Enter a full email, like name@example.com" : undefined}
            />
            <PhoneField
              id="buyer-phone"
              label="Phone number"
              defaultValue={invalid ? "212555" : undefined}
              showErrorInitially={invalid}
            />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="sr-only">Updates</legend>
          <Checkbox name="marketingEmail">
            Email me Swingrush news, results and future events.
          </Checkbox>
          <Checkbox name="marketingSms">
            Text me event-day updates and offers. Message and data rates may apply. Reply STOP to
            opt out.
          </Checkbox>
        </fieldset>

        <Waiver
          content={waiverText}
          city={city}
          quantity={quantity}
          signature={signature}
          onSignatureChange={onSignatureChange}
          accepted={waiverAccepted}
          onAcceptedChange={onWaiverAcceptedChange}
        />
      </form>
    </div>
  );
}
