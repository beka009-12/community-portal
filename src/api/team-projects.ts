import type { QueryClient } from "@tanstack/react-query";
import { type IMembership, type MembershipRole } from "@/src/lib/membership";
import { getMeReadQueryKey } from "./generated/endpoints/me/me";
import { getProjectsReadQueryKey, projectsMembersCreate, projectsRead } from "./generated/endpoints/projects/projects";
import { getTeamsReadQueryKey, teamsRead } from "./generated/endpoints/teams/teams";

// The API keeps a team and its projects apart: a project's team doesn't put
// its people in the project. The portal does it, so the team assigned to a
// project, and whoever joins the team later, can open its board. Leaving the
// team leaves the project as is (user, 2026-11-22): the API can't tell who
// came with the team and who was added to the project by hand.

export const missingFromProject = (
  team: readonly IMembership[] | undefined,
  project: readonly IMembership[] | undefined,
): IMembership[] => {
  const inProject = new Set((project ?? []).map((member) => member.user?.id));
  return (team ?? []).filter((member) => member.user?.id !== undefined && !inProject.has(member.user.id));
};

// The admin brings the team's leads in as the project's leads; a lead may
// only add plain members.
const projectRole = (role: MembershipRole | undefined, keepLeads: boolean): MembershipRole =>
  keepLeads && role === "Team_Lead" ? "Team_Lead" : "Member";

// One request per person: the API takes one member at a time.
// Resolves to how many didn't get in.
export const addToProject = async (projectId: number, people: readonly IMembership[], keepLeads: boolean): Promise<number> => {
  const results = await Promise.allSettled(
    people.flatMap(({ user, role }) =>
      user?.id === undefined
        ? []
        : [projectsMembersCreate(String(projectId), { user_id: user.id, role: projectRole(role, keepLeads) })],
    ),
  );
  const failed = results.filter((result) => result.status === "rejected");
  failed.forEach((result) => console.error("Adding a team member to the project failed", result.reason));
  return failed.length;
};

const refreshProjects = (queryClient: QueryClient, projectIds: readonly number[]) =>
  Promise.all([
    ...projectIds.map((projectId) => queryClient.invalidateQueries({ queryKey: getProjectsReadQueryKey(projectId) })),
    queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
  ]);

// A project has just got this team (admin only): its people join it.
// Whoever doesn't get in shows under the project's «Состав» to add again.
export const bringTeamIn = async (queryClient: QueryClient, projectId: number, teamId: number): Promise<void> => {
  try {
    const [team, project] = await Promise.all([teamsRead(String(teamId)), projectsRead(projectId)]);
    await addToProject(projectId, missingFromProject(team.members, project.members), true);
  } catch (error) {
    console.error("Bringing the team into the project failed", error);
  }
  await Promise.all([
    refreshProjects(queryClient, [projectId]),
    queryClient.invalidateQueries({ queryKey: getTeamsReadQueryKey(String(teamId)) }),
  ]);
};

// Someone has just joined a team: they join each of its projects too.
// A lead without a say in a project leaves the gap to the admin, who sees it
// under that project's «Состав».
export const joinTeamProjects = async (
  queryClient: QueryClient,
  userId: number,
  projects: readonly { id?: number }[],
): Promise<void> => {
  const projectIds = projects.flatMap((project) => (project.id === undefined ? [] : [project.id]));
  await Promise.all(
    projectIds.map(async (projectId) => {
      try {
        const project = await projectsRead(projectId);
        if (project.members?.some((member) => member.user?.id === userId)) return;
        await projectsMembersCreate(String(projectId), { user_id: userId, role: "Member" });
      } catch (error) {
        console.error("Adding a new team member to the team's project failed", error);
      }
    }),
  );
  await refreshProjects(queryClient, projectIds);
};
