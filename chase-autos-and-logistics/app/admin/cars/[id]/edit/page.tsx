import mongoose from "mongoose";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Car } from "@/models/Car";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { CarForm } from "@/components/admin/CarForm";
import { toDTO, type CarDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function EditCarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id) || !isDbConfigured()) notFound();

  await connectDB();
  const car = await Car.findById(id).lean();
  if (!car) notFound();

  const data = toDTO<CarDTO>(car);

  return (
    <div>
      <AdminPageHeader
        title={`Edit: ${data.name}`}
        description="Update the vehicle details, pricing and inventory."
        actions={
          <Link href="/admin/cars" className="btn-outline !py-2.5">
            <ArrowLeft className="h-4 w-4" /> Back to vehicles
          </Link>
        }
      />
      <CarForm car={data} />
    </div>
  );
}
