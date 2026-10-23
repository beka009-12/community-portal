import { cookies } from "next/headers";
import { ACCESS_COOKIE } from "@/src/server/auth/cookies";

const LANGUAGES = new Set(["ru", "en"]);
const TIMEOUT_MS = 15_000;
// x-forwarded-for: the visitor's IP, so the API's rate limits count people,
// not our server.
const REQUEST_HEADERS = ["accept", "accept-language", "content-type", "x-forwarded-for"];
const RESPONSE_HEADERS = ["content-type", "retry-after"];
const NULL_BODY_STATUSES = new Set([204, 205, 304]);

const detail = (status: number, message: string): Response =>
  Response.json({ detail: message }, { status });

// Browsers send Origin with every non-GET fetch. Without this check another
// site could submit a write here and our cookie would authorize it (CSRF).
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// /bff/{lang}/{path} → API_URL/api/{lang}/{path}/ with the token from the
// httpOnly cookie, so the browser never sees the token or the API's address.
async function forward(request: Request, ctx: RouteContext<"/bff/[...path]">): Promise<Response> {
  const [language, ...path] = (await ctx.params).path;
  const base = process.env.API_URL;
  if (!base) {
    console.error("API_URL is not set");
    return detail(503, "API недоступен");
  }
  if (!LANGUAGES.has(language) || path.length === 0 || path.some((part) => part === "." || part === "..")) {
    return detail(404, "Не найдено");
  }
  // auth/* answers with tokens in the body: through here they'd reach page
  // JavaScript. Login, refresh and logout live in Server Actions and proxy.ts.
  if (path[0] === "auth") return detail(404, "Не найдено");
  if (request.method !== "GET" && !isSameOrigin(request)) return detail(403, "Запрос с чужого сайта");

  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (token) headers.set("authorization", `Bearer ${token}`);

  // Django wants the trailing slash that Next strips from our own URLs.
  const { search } = new URL(request.url);
  const target = `${base.replace(/\/+$/, "")}/api/${language}/${path.map(encodeURIComponent).join("/")}/${search}`;
  const where = `BFF ${request.method} /api/${language}/${path.join("/")}/`;

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      // Buffered instead of streamed: uploads are capped at 5 MB.
      body: request.method === "GET" ? undefined : await request.arrayBuffer(),
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    console.error(`${where} failed`, error);
    return detail(502, "API недоступен");
  }

  // Following a redirect would send the browser to the API host itself.
  if (upstream.status >= 300 && upstream.status < 400) {
    await upstream.body?.cancel();
    console.error(`${where} → ${upstream.status} ${upstream.headers.get("location") ?? ""}`);
    return detail(502, "API ответил перенаправлением");
  }

  const responseHeaders = new Headers({ "cache-control": "no-store" });
  for (const name of RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  return new Response(NULL_BODY_STATUSES.has(upstream.status) ? null : upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
