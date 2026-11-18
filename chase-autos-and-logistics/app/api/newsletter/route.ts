import { z } from "zod";
import { connectDB } from "@/lib/db";
import { handleApiError, ok } from "@/lib/api";
import { Subscriber } from "@/models/Subscriber";

const schema = z.object({ email: z.string().email("Enter a valid email address") });

export async function POST(request: Request) {
  try {
    const { email } = schema.parse(await request.json());
    await connectDB();

    await Subscriber.updateOne(
      { email: email.toLowerCase() },
      { $set: { active: true }, $setOnInsert: { source: "website" } },
      { upsert: true }
    );

    return ok({ subscribed: true }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
