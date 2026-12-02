import { departments, positions, type DepartmentKey } from "@/lib/data";

/** Every role in the job description manual, grouped by department, for the vacancy form. */
export const roleGroups = (Object.keys(departments) as DepartmentKey[]).map((key) => ({
  label: departments[key].name,
  roles: positions.filter((p) => p.department === key).map((p) => ({ slug: p.slug, title: p.title })),
}));
