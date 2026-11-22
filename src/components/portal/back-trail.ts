import { type MouseEvent, useSyncExternalStore } from "react";
import { NAV_SECTIONS } from "@/src/components/dashboard/nav-sections";

export interface ITrailStep {
  // The page itself: one step per pathname.
  path: string;
  // Where coming back lands, with the filters the page had in its URL.
  href: string;
  // The page's header, which the next page's back link shows.
  label?: string;
}

const STORAGE_KEY = "motion:back-trail";
const LIMIT = 20;
const EMPTY: readonly ITrailStep[] = [];

// The sections in the rail: reaching one starts the way over.
const ROOTS = new Set(
  Object.values(NAV_SECTIONS).flatMap((section) => [section.homeHref, ...section.links.map((link) => link.href)]),
);

const isStep = (value: unknown): value is ITrailStep =>
  typeof value === "object" &&
  value !== null &&
  "path" in value &&
  typeof value.path === "string" &&
  "href" in value &&
  typeof value.href === "string" &&
  (!("label" in value) || value.label === undefined || typeof value.label === "string");

// Per tab (sessionStorage): every tab keeps its own way back, and a reload
// keeps it. Client only: the server renders with EMPTY.
let steps: readonly ITrailStep[] | null = null;
// Set by a rail link: the next page starts a new trail. Holds the page the
// click left, so that page re-reading its header can't take it.
let leaving: string | null = null;
const listeners = new Set<() => void>();

const read = (): readonly ITrailStep[] => {
  if (steps) return steps;
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    steps = Array.isArray(parsed) ? parsed.filter(isStep) : [];
  } catch {
    steps = [];
  }
  return steps;
};

const write = (next: readonly ITrailStep[]) => {
  steps = next;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage off or full: the trail still works until a reload.
  }
  listeners.forEach((listener) => listener());
};

// The trail once `path` is open: a page already on it means the way led
// back there, so everything after it drops off.
const arrive = (trail: readonly ITrailStep[], path: string): readonly ITrailStep[] => {
  const index = trail.findIndex((step) => step.path === path);
  if (ROOTS.has(path) || (leaving !== null && leaving !== path)) {
    if (index === 0 && trail.length === 1) return trail;
    return [index === -1 ? { path, href: path } : trail[index]];
  }
  if (index !== -1 && index === trail.length - 1) return trail;
  if (index !== -1) return trail.slice(0, index + 1);
  return [...trail, { path, href: path }].slice(-LIMIT);
};

export const arriveAt = (path: string, patch: Pick<ITrailStep, "href"> | Required<Pick<ITrailStep, "label">>) => {
  const current = read();
  let next = arrive(current, path);
  if (leaving !== path) leaving = null;
  const last = next[next.length - 1];
  const updated: ITrailStep = { ...last, ...patch };
  if (updated.href !== last.href || updated.label !== last.label) next = [...next.slice(0, -1), updated];
  if (next !== current) write(next);
};

// The page a back link on `path` returns to. Worked out from the trail as it
// will be once `path` is on it, so a fresh page links right on first paint.
export const stepBefore = (trail: readonly ITrailStep[], path: string): ITrailStep | undefined => {
  const next = arrive(trail, path);
  return next.length > 1 ? next[next.length - 2] : undefined;
};

// A plain left click: one that opens a new tab leaves this tab's trail alone.
export const startOver = (event: MouseEvent) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  leaving = window.location.pathname;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useTrail = (): readonly ITrailStep[] => useSyncExternalStore(subscribe, read, () => EMPTY);
