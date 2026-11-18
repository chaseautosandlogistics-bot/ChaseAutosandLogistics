import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { addressSchema } from "@/lib/validators";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = addressSchema.parse(await request.json());

    await connectDB();
    const account = await User.findById(user._id);
    if (!account) return fail("Account not found.", 404);

    if (data.isDefault) {
      account.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }
    if (account.addresses.length === 0) data.isDefault = true;

    account.addresses.push(data as never);
    await account.save();

    return ok({ addresses: account.addresses }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const addressId = searchParams.get("id");
    if (!addressId) return fail("An address id is required.", 400);

    await connectDB();
    const account = await User.findById(user._id);
    if (!account) return fail("Account not found.", 404);

    account.addresses = account.addresses.filter(
      (a) => a._id!.toString() !== addressId
    );
    await account.save();

    return ok({ addresses: account.addresses });
  } catch (error) {
    return handleApiError(error);
  }
}
