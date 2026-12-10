import type { Metadata } from "next";
import Link from "next/link";

import { getBookingCity } from "@/components/booking/booking-city";
import { CONTAINER, DISPLAY_TITLE, LABEL, SMALL } from "@/components/booking/styles";
import { SiteMain } from "@/components/layout/site-main";
import { assertBookingPreview } from "@/lib/booking/preview-only";
import { cn } from "@/lib/utils";

interface ReviewPageProps {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: "Booking layouts",
  robots: { index: false, follow: false },
};

const GROUPS = [
  {
    title: "The flow",
    items: [
      { label: "1. Registration", query: "step=team", note: "Participant type, category and gender" },
      { label: "2. Start time", query: "step=tee-time", note: "Pick a day and a time" },
      { label: "3. Review", query: "step=review", note: "The cart, with a held tee time" },
      { label: "4. Players", query: "step=players", note: "Buyer and teammates" },
      { label: "Payment handoff", query: "step=payment", note: "On the way to the secure page" },
      { label: "Confirmation", query: "step=confirmation", note: "Booked" },
    ],
  },
  {
    title: "States",
    items: [
      { label: "Registration options sold out", query: "step=team&state=registration-sold-out", note: "Foursome, elite doubles and women's recreational doubles" },
      { label: "Loading tee times", query: "step=tee-time&state=loading", note: "Placeholders while times load" },
      { label: "Tee time just sold out", query: "step=tee-time&state=slot-sold-out", note: "With the closest open times" },
      { label: "Hold about to expire", query: "step=players&state=hold-expiring", note: "Under a minute left" },
      { label: "Hold expired", query: "step=players&state=hold-expired", note: "The tee time was released" },
      { label: "Fields to fix", query: "step=players&state=invalid", note: "Missing name, short email and phone" },
      { label: "Something went wrong", query: "step=players&state=error", note: "Generic error, hold kept" },
      { label: "Payment pending", query: "step=confirmation&state=pending", note: "Waiting for the payment to clear" },
      { label: "Payment failed", query: "step=confirmation&state=failed", note: "Declined or timed out" },
      { label: "City sold out", query: "state=city-sold-out", note: "Every tee time is gone" },
      { label: "Not on sale yet", query: "state=not-on-sale", note: "Before tee times open" },
    ],
  },
] as const;

/** Index of every booking screen and state, for layout review. Hidden on production. */
export default async function BookingReviewPage({ params }: ReviewPageProps) {
  assertBookingPreview();
  const { slug } = await params;
  const { city } = await getBookingCity(slug);
  const base = `/locations/${slug}/book`;

  return (
    <SiteMain variant="solidNav" className="overflow-x-clip text-white">
      <div className={cn(CONTAINER, "flex flex-col gap-12 py-12 min-[1280px]:gap-16 min-[1280px]:py-20")}>
        <header className="flex flex-col gap-4">
          <p className={cn(LABEL, "text-brand")}>Layout review · sample data · nothing is booked</p>
          <h1 className={DISPLAY_TITLE}>Booking screens</h1>
          <p className={cn(SMALL, "max-w-[44rem] text-white/75")}>
            Every screen and state of the {city.city} booking flow. Prices, tee times and
            availability are placeholders. Open each one on your phone and on a computer.
          </p>
        </header>

        {GROUPS.map((group) => (
          <section key={group.title} className="flex flex-col gap-4">
            <h2 className={cn(LABEL, "text-white/60")}>{group.title}</h2>
            <ul className="grid gap-2 min-[768px]:grid-cols-2 min-[1280px]:grid-cols-3">
              {group.items.map((item) => (
                <li key={item.query}>
                  <Link
                    href={`${base}?${item.query}`}
                    className="flex h-full flex-col gap-2 border border-white/35 p-5 outline-none [transition:background-color_220ms_cubic-bezier(0.23,1,0.32,1),border-color_220ms_cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none [@media(hover:hover)]:hover:border-brand [@media(hover:hover)]:hover:bg-brand"
                  >
                    <span className="font-display text-[1.75rem] uppercase leading-[0.95] min-[1280px]:text-[2.25rem]">
                      {item.label}
                    </span>
                    <span className={cn(SMALL, "opacity-75")}>{item.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </SiteMain>
  );
}
