// Uploads, and task files: signed links that work without a token for an hour (API.md).
const PROXIED = /^\/(media\/|api\/(ru|en)\/task-files\/)/;

// The API sends files as absolute links to its own host. next.config.ts
// proxies these paths to it, so the page loads them same-origin over our
// HTTPS and never shows the API's address.
export function mediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const { pathname, search } = new URL(url);
    if (!PROXIED.test(pathname)) return url;
    // Next would redirect a trailing slash away; next.config.ts puts it back.
    return `${pathname.replace(/\/+$/, "")}${search}`;
  } catch {
    return url;
  }
}
