import type { Metadata } from "next";
import { SubjectExplorer } from "@/components/subject-explorer";
import { PageHero } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Subject consultants",
  description: "A designated education consultant for each of 25 subject areas, from Mathematics to Early Childhood Education.",
};

export default function ConsultantsPage() {
  return (
    <>
      <PageHero
        eyebrow="Academic & subject consultancy"
        title={
          <>
            25 subjects. <span className="text-gold-600">25 specialists.</span>
          </>
        }
        description="Each subject has a designated consultant who reviews curricula, designs materials and assessments, trains teachers, and researches what works."
      />
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SubjectExplorer />
        </div>
      </section>
    </>
  );
}
