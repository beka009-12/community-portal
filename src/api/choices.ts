import { useQuery } from "@tanstack/react-query";
import { getChoicesListQueryKey } from "./generated/endpoints/common/common";
import { customInstance } from "./index";

export interface Choice {
  value: string;
  label: string;
}

export interface Choices {
  roles: Choice[];
  statuses: Choice[];
  positions: Choice[];
  member_roles: Choice[];
  project_statuses: Choice[];
  task_statuses: Choice[];
  task_priorities: Choice[];
  task_types: Choice[];
  notification_types: Choice[];
  client_request_statuses: Choice[];
  working_formats: Choice[];
  language_levels: Choice[];
}

// Until choices/ arrives (or for an unknown value) the raw value reads fine.
export const choiceLabel = (choices: Choice[] | undefined, value: string | null | undefined): string =>
  value ? (choices?.find((choice) => choice.value === value)?.label ?? value.replace(/_/g, " ")) : "";

interface IPositioned {
  positions?: readonly string[];
  position?: string;
}

// Every direction a member works in, the main one first. `position` stands in
// for a reply cached from before the API had `positions`.
export const positionLabels = (choices: Choice[] | undefined, { positions, position }: IPositioned): string =>
  (positions?.length ? positions : position ? [position] : []).map((value) => choiceLabel(choices, value)).join(", ");

// Options from a generated enum, labelled once choices/ arrives.
export const enumOptions = (values: Record<string, string>, choices: Choice[] | undefined): Choice[] =>
  Object.values(values).map((value) => ({ value, label: choiceLabel(choices, value) }));

// The schema doesn't describe this response, so orval types it as void:
// same URL and cache key, typed by hand.
export const useChoices = () =>
  useQuery({
    queryKey: getChoicesListQueryKey(),
    queryFn: ({ signal }) => customInstance<Choices>({ url: "/choices/", method: "GET", signal }),
    // Changes with a backend deploy, not during a visit.
    staleTime: Infinity,
  });
