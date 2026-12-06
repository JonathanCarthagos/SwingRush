import { notFound } from "next/navigation";

/**
 * The booking screens are a layout preview with sample data. They render locally and on
 * Vercel preview deployments, and stay hidden on production until the flow is approved
 * and connected to the ticketing provider.
 */
export function isBookingPreviewAllowed(): boolean {
  return process.env.VERCEL_ENV !== "production";
}

export function assertBookingPreview(): void {
  if (!isBookingPreviewAllowed()) notFound();
}
