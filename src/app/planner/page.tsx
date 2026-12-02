import { PageContainer, ServiceHeader } from "@/components/layouts";
import { PlannerWizard } from "@/features/planner/planner-wizard";

export default function PlannerPage() {
  return <main className="min-h-dvh bg-page-background"><ServiceHeader /><PageContainer size="planner" className="py-space-12 sm:py-space-16"><PlannerWizard /></PageContainer></main>;
}