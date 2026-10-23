import { usePathname, useSearchParams } from "next/navigation";
import { parseId } from "@/src/lib/membership";

// List filters live in the URL: back from a detail page lands on the same
// search and page, and a filtered list can be sent as a link. Components
// using this read the URL, so they render inside <Suspense>.
export function useListParams<K extends string>(keys: readonly K[]) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const values = Object.fromEntries(keys.map((key) => [key, searchParams.get(key) ?? ""])) as Record<K, string>;
  const page = parseId(searchParams.get("page") ?? "") ?? 1;

  // A filter change starts over from the first page. The native history
  // call updates useSearchParams without a server round trip (the data is
  // fetched on the client anyway).
  const set = (patch: Partial<Record<K, string>>, nextPage = 1) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries<string | undefined>(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (nextPage > 1) next.set("page", String(nextPage));
    else next.delete("page");
    const query = next.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  };

  const setPage = (nextPage: number) => {
    set({}, nextPage);
    window.scrollTo({ top: 0 });
  };

  return { values, page, set, setPage };
}
