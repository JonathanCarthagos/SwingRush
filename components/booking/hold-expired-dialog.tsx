"use client";

import { useEffect, useRef } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { SMALL, STEP_TITLE } from "./styles";

/** Modal shown when the held start time runs out before payment. */
export function HoldExpiredDialog({ onRestart }: { onRestart: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="hold-expired-title"
      onCancel={(event) => event.preventDefault()}
      className="m-auto w-[calc(100%-2rem)] max-w-[32rem] border border-white/35 bg-black p-6 text-white backdrop:bg-black/75 min-[1280px]:p-8"
    >
      <h2 id="hold-expired-title" className={STEP_TITLE}>
        Time ran out
      </h2>
      <p className={cn(SMALL, "mt-4 text-white")}>
        We held your start time for 10 minutes and it&rsquo;s been released. Your choices are saved,
        so you can check if it&rsquo;s still open.
      </p>
      <button
        type="button"
        onClick={onRestart}
        className={cn(buttonVariants({ variant: "solid" }), "mt-6 h-12 w-full")}
      >
        Check start times again
      </button>
    </dialog>
  );
}
