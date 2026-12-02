import { PageContainer, ServiceHeader } from "@/components/layouts";
import { PlannerWizard } from "@/features/planner/planner-wizard";

export default async function PlannerPage({
  searchParams,
}: PageProps<"/planner">) {
  const { reset } = await searchParams;
  return <main className="min-h-dvh bg-page-background"><ServiceHeader /><PageContainer className="max-w-[70rem] py-space-12 sm:py-space-16"><PlannerWizard key={typeof reset === "string" ? reset : "planner"} /></PageContainer></main>;
}
