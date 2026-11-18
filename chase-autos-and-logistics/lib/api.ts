import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "@/lib/auth";

export function ok<T>(data: T, init?: number) {
  return NextResponse.json({ success: true, data }, { status: init ?? 200 });
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json(
    { success: false, message, ...extra },
    { status }
  );
}

/** Normalise thrown errors into JSON API responses. */
export function handleApiError(error: unknown) {
  if (error instanceof AuthError) {
    return fail(error.message, error.status);
  }
  if (error instanceof ZodError) {
    const issues = error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return fail("Validation failed.", 422, { issues });
  }
  if (error instanceof Error) {
    if (error.message.includes("E11000")) {
      return fail("A record with these details already exists.", 409);
    }
    console.error("[API_ERROR]", error.message);
    return fail(error.message || "Something went wrong.", 500);
  }
  console.error("[API_ERROR]", error);
  return fail("Unexpected server error.", 500);
}

export function getSearchParams(url: string) {
  return new URL(url).searchParams;
}

export function parsePagination(url: string, defaultLimit = 12) {
  const params = getSearchParams(url);
  const page = Math.max(1, Number(params.get("page") || 1));
  const limit = Math.min(
    100,
    Math.max(1, Number(params.get("limit") || defaultLimit))
  );
  return { page, limit, skip: (page - 1) * limit, params };
}
