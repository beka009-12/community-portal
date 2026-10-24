import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// false while React hydrates the server HTML, true right after.
// React Query hands hydration whatever is cached, so a Suspense boundary
// hydrating after a nav badge's request came back sees data the server HTML
// didn't have, and React keeps a mismatched attribute (e.g. `disabled`) as
// the server sent it. Gate such attributes on this.
export const useHydrated = (): boolean => useSyncExternalStore(subscribe, () => true, () => false);
