import type { ZodType } from "zod";

// Server-to-API calls (Server Actions, proxy.ts). The browser goes through
// /bff instead. No `server-only` or next/* imports: proxy.ts uses this too.

const API_LANGUAGE = "ru";
const TIMEOUT_MS = 10_000;

// status 0: the API couldn't be reached at all.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiRequest {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
  // The visitor's IP, so the API's rate limits count people, not our server.
  clientIp?: string | null;
}

export async function apiRequest(path: string, { method = "GET", body, token, clientIp }: ApiRequest = {}): Promise<unknown> {
  const base = process.env.API_URL;
  if (!base) throw new ApiError(0, "API_URL is not set");
  const where = `${method} ${path}`;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (clientIp) headers["X-Forwarded-For"] = clientIp;

  let response: Response;
  try {
    response = await fetch(`${base.replace(/\/+$/, "")}/api/${API_LANGUAGE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new ApiError(0, `${where}: ${String(error)}`);
  }

  if (!response.ok) throw new ApiError(response.status, `${where} → ${response.status}`);
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(response.status, `${where}: not JSON`);
  }
}

export async function apiJson<T>(path: string, schema: ZodType<T>, options?: ApiRequest): Promise<T> {
  const parsed = schema.safeParse(await apiRequest(path, options));
  if (!parsed.success) {
    console.error(`Unexpected API response for ${path}`, parsed.error.issues);
    throw new ApiError(502, `${path}: schema mismatch`);
  }
  return parsed.data;
}
