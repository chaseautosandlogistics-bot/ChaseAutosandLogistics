import { AdminPageHeader } from "@/components/admin/AdminUI";
import { CarForm } from "@/components/admin/CarForm";

export const dynamic = "force-dynamic";

export default function NewCarPage() {
  return (
    <div>
      <AdminPageHeader
        title="New vehicle"
        description="Add a new vehicle to your catalogue."
      />
      <CarForm />
    </div>
  );
}
