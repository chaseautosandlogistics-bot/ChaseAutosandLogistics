export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  issues?: { field: string; message: string }[];
}

/** Typed fetch wrapper that surfaces server error messages. */
export async function apiFetch<T = unknown>(
  input: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(init?.headers || {}),
    },
  });

  const json = (await response.json().catch(() => ({}))) as ApiResponse<T>;

  if (!response.ok || json.success === false) {
    const message =
      json.issues?.[0]?.message || json.message || "Request failed. Please try again.";
    throw new Error(message);
  }

  return (json.data ?? (json as unknown)) as T;
}

export const jsonBody = (data: unknown) => JSON.stringify(data);
