interface IShowcaseAccount {
  role?: string;
  status?: string;
  show_on_showcase?: boolean;
}

export type ShowcaseState = "live" | "incomplete" | "hidden";

// The API's rule: a member is on the showcase once a name, bio or skills are
// filled in (status Active). An admin follows the same rule, but only with
// show_on_showcase on: service and test admin accounts stay hidden.
export const showcaseState = ({ role, status, show_on_showcase: shown }: IShowcaseAccount): ShowcaseState => {
  if (role === "Admin" && !shown) return "hidden";
  return status === "Active" ? "live" : "incomplete";
};
