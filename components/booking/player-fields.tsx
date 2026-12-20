"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { formatUsPhone, usPhoneError } from "./format";
import { FIELD_BOX, FIELD_ERROR, FIELD_INSET, FIELD_PLACEHOLDER, SMALL } from "./styles";

/** Small name in the top-left corner of a focused or filled field. */
const FLOATING_LABEL =
  "pointer-events-none absolute top-[0.4rem] font-nav text-[0.625rem] uppercase leading-none tracking-[0.08em] text-black [transition:opacity_180ms_cubic-bezier(0.23,1,0.32,1),translate_180ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none peer-placeholder-shown:translate-y-1 peer-placeholder-shown:opacity-0 group-focus-within:translate-y-0! group-focus-within:opacity-100! min-[768px]:top-[clamp(0.4rem,calc(0.1rem+0.6vw),0.6rem)] min-[768px]:text-[clamp(0.625rem,calc(0.4rem+0.45vw),0.75rem)] min-[1280px]:top-[0.6rem] min-[1280px]:text-[0.75rem]";

/** The name at full size while the field is empty and not focused, like the waitlist. */
const RESTING_NAME = cn(
  "pointer-events-none absolute inset-y-0 hidden items-center whitespace-nowrap text-black peer-placeholder-shown:flex group-focus-within:hidden!",
  FIELD_INSET,
  FIELD_PLACEHOLDER,
);

interface FieldShellProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required: boolean;
  className?: string;
  /** Drawn over the field once it is focused or filled, like the +1 of a phone number. */
  prefix?: React.ReactNode;
  children: (describedBy: string | undefined) => React.ReactNode;
}

/**
 * The control with its name inside, the error, then an optional hint. The name is the real
 * label, tied to the input for screen readers; the big copy shown in an empty field is only
 * drawn. Hint and error are read with the field.
 */
function FieldShell({
  id,
  label,
  hint,
  error,
  required,
  className,
  prefix,
  children,
}: FieldShellProps) {
  const describedBy =
    [hint ? `${id}-hint` : undefined, error ? `${id}-error` : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="group relative">
        {children(describedBy)}
        {prefix}
        <label htmlFor={id} className={cn(FLOATING_LABEL, FIELD_INSET)}>
          {label}
        </label>
        <span aria-hidden="true" className={RESTING_NAME}>
          {label}
          {required ? <RequiredMark /> : null}
        </span>
      </div>
      {error ? (
        <p id={`${id}-error`} className={FIELD_ERROR}>
          {error}
        </p>
      ) : null}
      {/* Below the field, so inputs in the same row stay level. */}
      {hint ? (
        <p id={`${id}-hint`} className={cn(SMALL, "text-white")}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** The display face ships without an asterisk, so the mark is drawn to its weight and slant. */
function RequiredMark() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="ml-[0.05em] size-[0.4em] shrink-0 -translate-y-[0.32em] -skew-x-12 fill-current"
    >
      {[0, 60, 120].map((angle) => (
        <rect key={angle} x="7.4" y="0" width="5.2" height="20" transform={`rotate(${angle} 10 10)`} />
      ))}
    </svg>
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
  /** A value filled in for the visitor, like the date of a signature. */
  readOnly?: boolean;
  required?: boolean;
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
  readOnly = false,
  required = !readOnly,
  className,
}: FieldProps) {
  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={className}
    >
      {(describedBy) => (
        <input
          id={id}
          name={id}
          type={type}
          required={required}
          readOnly={readOnly}
          placeholder=" "
          autoComplete={autoComplete}
          autoCapitalize={type === "email" ? "none" : undefined}
          spellCheck={false}
          {...(onValueChange
            ? {
                value: value ?? "",
                onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                  onValueChange(event.target.value),
              }
            : readOnly
              ? { value: value ?? "" }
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
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      required
      prefix={
        <span
          aria-hidden="true"
          className={cn(
            FIELD_INSET,
            FIELD_PLACEHOLDER,
            "pointer-events-none absolute inset-y-0 flex items-center pt-[0.72em] text-black peer-placeholder-shown:opacity-0 group-focus-within:opacity-100!",
          )}
        >
          +1
        </span>
      }
    >
      {(describedBy) => (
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
            placeholder=" "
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
