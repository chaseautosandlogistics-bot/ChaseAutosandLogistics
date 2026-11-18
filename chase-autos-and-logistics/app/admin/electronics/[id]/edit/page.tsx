import mongoose from "mongoose";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { connectDB, isDbConfigured } from "@/lib/db";
import { ElectronicsProduct } from "@/models/ElectronicsProduct";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { ElectronicsForm } from "@/components/admin/ElectronicsForm";
import { toDTO, type ElectronicsDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function EditElectronicsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id) || !isDbConfigured()) notFound();

  await connectDB();
  const product = await ElectronicsProduct.findById(id).lean();
  if (!product) notFound();

  const data = toDTO<ElectronicsDTO>(product);

  return (
    <div>
      <AdminPageHeader
        title={`Edit: ${data.name}`}
        description="Update product details, pricing and inventory."
        actions={
          <Link href="/admin/electronics" className="btn-outline !py-2.5">
            <ArrowLeft className="h-4 w-4" /> Back to electronics
          </Link>
        }
      />
      <ElectronicsForm product={data} />
    </div>
  );
}
