import { AdminPageHeader } from "@/components/admin/AdminUI";
import { ElectronicsForm } from "@/components/admin/ElectronicsForm";

export const dynamic = "force-dynamic";

export default function NewElectronicsPage() {
  return (
    <div>
      <AdminPageHeader
        title="New product"
        description="Add a new electronics product to your catalogue."
      />
      <ElectronicsForm />
    </div>
  );
}
