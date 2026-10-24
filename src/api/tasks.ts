import { type InfiniteData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  getProjectsTasksLabelsListQueryKey,
  getProjectsTasksListQueryKey,
  projectsTasksList,
} from "./generated/endpoints/tasks/tasks";
import type { ProjectsTasksList200, ProjectsTasksListParams, TaskDetail, TaskList } from "./generated/models";
import { customInstance } from "./index";

// API.md: lists come in pages of 20.
const PAGE_SIZE = 20;

// The backend doesn't renumber a column (API.md): cards go 1000 apart, so a
// drop between two of them later takes a single PATCH.
export const ORDER_STEP = 1000;

export type TaskFilters = Omit<ProjectsTasksListParams, "status" | "page">;

export type TaskPatch = Partial<
  Pick<TaskDetail, "title" | "description" | "status" | "priority" | "type" | "labels" | "assignee_id" | "due_date" | "order">
>;

// Prefix of every column and filter of the board: invalidate it after a change.
export const tasksKey = (projectId: number) => getProjectsTasksListQueryKey(String(projectId));

// drf-yasg marks `title` required for PATCH too (it describes the
// serializer, not the method): only what changed goes, as JSON (labels).
export const patchTask = (projectId: number, id: number, data: TaskPatch): Promise<TaskDetail> =>
  customInstance<TaskDetail>({ url: `/projects/${projectId}/tasks/${id}/`, method: "PATCH", data });

export type TaskColumnData = InfiniteData<ProjectsTasksList200, number>;

export const taskColumnKey = (projectId: number, status: string, filters: TaskFilters) =>
  [...getProjectsTasksListQueryKey(String(projectId), { ...filters, status }), "infinite"] as const;

// One column of the board: its status, page after page on "Показать ещё".
// The board loads a request per column, as API.md suggests.
export const useTaskColumn = (projectId: number, status: string, filters: TaskFilters) => {
  const params = { ...filters, status };
  return useInfiniteQuery({
    queryKey: taskColumnKey(projectId, status, filters),
    queryFn: ({ pageParam, signal }) =>
      projectsTasksList(String(projectId), pageParam > 1 ? { ...params, page: pageParam } : params, signal),
    initialPageParam: 1,
    getNextPageParam: (last, _all, page) => (last.next ? page + 1 : undefined),
  });
};

// A free spot between two neighbours of a drop. With no room left (about ten
// drops into the same gap) the card takes its upper neighbour's order: equal
// orders go by id (API.md), so it lands next to it.
export const orderBetween = (above: number | undefined, below: number | undefined): number => {
  if (above === undefined) return below === undefined ? ORDER_STEP : Math.floor(below / 2);
  if (below === undefined) return above + ORDER_STEP;
  return below - above > 1 ? Math.floor((above + below) / 2) : above;
};

// Optimistic moves on the board's cached columns. `count` is on every page.
export const withoutTask = (data: TaskColumnData, id: number): TaskColumnData => {
  const had = data.pages.some((page) => page.results.some((task) => task.id === id));
  if (!had) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      count: page.count - 1,
      results: page.results.filter((task) => task.id !== id),
    })),
  };
};

export const withTaskAt = (data: TaskColumnData, index: number, task: TaskList): TaskColumnData => {
  let start = 0;
  let placed = false;
  const pages = data.pages.map((page, pageIndex) => {
    const offset = start;
    start += page.results.length;
    if (placed || (index > start && pageIndex < data.pages.length - 1)) return { ...page, count: page.count + 1 };
    placed = true;
    const results = [...page.results];
    results.splice(index - offset, 0, task);
    return { ...page, count: page.count + 1, results };
  });
  return { ...data, pages };
};

// Where a card lands at the end of a column: after its last card, over the
// whole column, not the filtered view. One or two small requests.
export async function endOfColumn(projectId: number, status: string): Promise<number> {
  const first = await projectsTasksList(String(projectId), { status });
  const pages = Math.ceil(first.count / PAGE_SIZE);
  const last = pages > 1 ? await projectsTasksList(String(projectId), { status, page: pages }) : first;
  return (last.results.at(-1)?.order ?? 0) + ORDER_STEP;
}

// The schema doesn't describe this response (orval types it as void): same
// URL and cache key, typed by hand. API.md: every label of the project, A→Z.
export const useTaskLabels = (projectId: number, enabled = true) =>
  useQuery({
    enabled,
    queryKey: getProjectsTasksLabelsListQueryKey(String(projectId)),
    queryFn: ({ signal }) => customInstance<string[]>({ url: `/projects/${projectId}/tasks/labels/`, method: "GET", signal }),
  });
