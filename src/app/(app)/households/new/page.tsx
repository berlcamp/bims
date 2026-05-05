import { PageHeader } from "@/components/page-header";
import { HouseholdForm } from "../_components/household-form";

export default function NewHouseholdPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="New household" description="A household number will be generated automatically." />
      <HouseholdForm />
    </div>
  );
}
