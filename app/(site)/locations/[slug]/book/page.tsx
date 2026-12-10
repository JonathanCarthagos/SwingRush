import type { Metadata } from "next";
import { Suspense } from "react";

import { BookingFlow } from "@/components/booking/booking-flow";
import { getBookingCity } from "@/components/booking/booking-city";
import { SiteMain } from "@/components/layout/site-main";
import { getTermsOfUse } from "@/lib/cms/legal";
import { assertBookingPreview } from "@/lib/booking/preview-only";

interface BookPageProps {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: "Book a tee time",
  robots: { index: false, follow: false },
};

/** Layout preview of the booking flow with sample data. Hidden on production. */
export default async function BookPage({ params }: BookPageProps) {
  assertBookingPreview();
  const { slug } = await params;
  // The waiver shows the Terms & Conditions until it has its own text in the CMS.
  const [{ city, days }, terms] = await Promise.all([
    getBookingCity(slug),
    getTermsOfUse({ clean: true }),
  ]);

  // overflow-x-clip instead of SiteMain's overflow-x-hidden: hidden makes <main> a scroll
  // container, which stops the booking summary from sticking on desktop.
  return (
    <SiteMain variant="solidNav" className="overflow-x-clip text-white">
      <Suspense>
        <BookingFlow city={city} days={days} waiverText={terms.content} />
      </Suspense>
    </SiteMain>
  );
}
