import type { Metadata } from "next";
import { DepartmentTabs } from "@/components/department-tabs";
import { PageHero } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Departments",
  description: "Management and leadership, 25 subject consultancies, and nine cross-cutting professional services.",
  alternates: { canonical: "/departments" },
};

export default function DepartmentsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our structure"
        title="Built around the way schools actually work."
        description="Our consultancy is organised into three departments, so you always get the right expert for the job."
      />
      <section className="py-20">
        <div className="container-page">
          <DepartmentTabs />
        </div>
      </section>
    </>
  );
}
