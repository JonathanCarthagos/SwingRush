"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { formatUsPhone, usPhoneError } from "./format";
import { FIELD_BOX, FIELD_ERROR, LABEL, SMALL } from "./styles";

interface FieldShellProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (describedBy: string | undefined) => React.ReactNode;
}

/** Label, the control, the error, then an optional hint. Hint and error are read with the field. */
function FieldShell({ id, label, hint, error, className, children }: FieldShellProps) {
  const describedBy =
    [hint ? `${id}-hint` : undefined, error ? `${id}-error` : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className={cn(LABEL, "text-white/75")}>
        {label}
        <span aria-hidden="true" className="text-brand">
          {" "}
          *
        </span>
      </label>
      {children(describedBy)}
      {error ? (
        <p id={`${id}-error`} className={FIELD_ERROR}>
          {error}
        </p>
      ) : null}
      {/* Below the field, so inputs in the same row stay level. */}
      {hint ? (
        <p id={`${id}-hint`} className={cn(SMALL, "text-white/55")}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface FieldProps {
  id: string;
  label: string;
  type?: "text" | "email";
  autoComplete: string;
  hint?: string;
  /** Preview of the error state; real validation arrives with the booking logic. */
  error?: string;
  defaultValue?: string;
  /** Controlled value, for a field the flow reads (the waiver signature). */
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

export function Field({
  id,
  label,
  type = "text",
  autoComplete,
  hint,
  error,
  defaultValue,
  value,
  onValueChange,
  className,
}: FieldProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} className={className}>
      {(describedBy) => (
        <input
          id={id}
          name={id}
          type={type}
          required
          autoComplete={autoComplete}
          autoCapitalize={type === "email" ? "none" : undefined}
          spellCheck={false}
          {...(onValueChange
            ? {
                value: value ?? "",
                onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                  onValueChange(event.target.value),
              }
            : { defaultValue })}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(FIELD_BOX, type === "email" && "normal-case")}
        />
      )}
    </FieldShell>
  );
}

export interface PhoneFieldProps {
  id: string;
  label: string;
  hint?: string;
  /** Starts the field already checked, for the error preview. */
  defaultValue?: string;
  showErrorInitially?: boolean;
}

/**
 * US phone number. Formats as you type (212-555-0142), stops at 10 digits, accepts a pasted
 * "+1 (212) 555.0142", and says what's wrong once you leave the field.
 */
export function PhoneField({
  id,
  label,
  hint,
  defaultValue = "",
  showErrorInitially = false,
}: PhoneFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const caretDigits = useRef<number | null>(null);
  const [value, setValue] = useState(() => formatUsPhone(defaultValue));
  const [touched, setTouched] = useState(showErrorInitially);
  const error = touched ? usPhoneError(value) : undefined;

  // Put the caret back after the same number of digits once the dashes move.
  useLayoutEffect(() => {
    const input = inputRef.current;
    const wanted = caretDigits.current;
    if (!input || wanted === null || document.activeElement !== input) return;
    caretDigits.current = null;
    let seen = 0;
    let caret = wanted === 0 ? 0 : value.length;
    if (wanted > 0) {
      for (let index = 0; index < value.length; index += 1) {
        if (/\d/.test(value[index] ?? "")) seen += 1;
        if (seen >= wanted) {
          caret = index + 1;
          break;
        }
      }
    }
    input.setSelectionRange(caret, caret);
  }, [value]);

  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      {(describedBy) => (
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-display text-[1.375rem] text-black/45 min-[768px]:left-[clamp(0.75rem,calc(0.375rem+0.78125vw),1rem)] min-[768px]:text-[clamp(1.375rem,calc(0.53125rem+1.7578vw),1.9375rem)] min-[1280px]:left-4 min-[1280px]:text-[1.9375rem]"
          >
            +1
          </span>
          <input
            ref={inputRef}
            id={id}
            name={id}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            // Room for a pasted "+1 (212) 555.0142" before it's reformatted.
            maxLength={17}
            pattern="[2-9][0-9]{2}-[2-9][0-9]{2}-[0-9]{4}"
            placeholder="212-555-0142"
            value={value}
            onChange={(event) => {
              const input = event.currentTarget;
              caretDigits.current = input.value
                .slice(0, input.selectionStart ?? input.value.length)
                .replace(/\D/g, "").length;
              setValue((previous) => formatUsPhone(input.value, previous));
            }}
            onBlur={() => setTouched(true)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              FIELD_BOX,
              "pl-[1.8em] min-[768px]:pl-[1.8em] min-[1280px]:pl-[1.8em]",
            )}
          />
        </div>
      )}
    </FieldShell>
  );
}

export function Checkbox({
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
