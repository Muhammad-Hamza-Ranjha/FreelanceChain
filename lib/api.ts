import type { ApiResult } from "@/types";

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    credentials: "include",
    cache: "no-store",
  });
  const text = await response.text();

  if (!text) {
    return {
      success: false,
      error: response.ok
        ? "The server returned an empty response."
        : `Request failed with status ${response.status}.`,
    };
  }

  try {
    return JSON.parse(text) as ApiResult<T>;
  } catch {
    return {
      success: false,
      error: response.ok
        ? "The server returned an invalid response."
        : `Request failed with status ${response.status}.`,
    };
  }
}
