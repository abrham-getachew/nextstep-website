import type { Metadata } from "next";
import { PositionsBrowser } from "@/components/positions-browser";
import { PageHero } from "@/components/ui/section";
import { positions } from "@/lib/data";

export const metadata: Metadata = {
  title: "Careers & job descriptions",
  description: "Explore every position at Nextstep Education Consultancy, each documented with our 14-part job description standard.",
};

export default function CareersPage() {
  return (
    <>
      <PageHero
        eyebrow="Careers"
        title={
          <>
            Shape the future of <span className="text-gold-600">Ethiopian education.</span>
          </>
        }
        description={`Browse all ${positions.length} positions in our Job Description Manual. Every role has a clear purpose, measurable KPIs and a defined reporting line.`}
      />
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <PositionsBrowser />
        </div>
      </section>
    </>
  );
}
