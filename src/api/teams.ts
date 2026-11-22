import { useQuery } from "@tanstack/react-query";
import { getTeamsListQueryKey, teamsList } from "./generated/endpoints/teams/teams";
import type { TeamDetail, TeamList } from "./generated/models";
import { customInstance } from "./index";

interface ITeamCard {
  name: string;
  description: string;
  // Nothing picked: the API keeps the current image.
  image?: File;
}

// The card has an image, so it goes as multipart (API.md); the schema marks
// `image` read-only, so orval's JSON mutations can't send it. One request
// creates or updates the card together with its picture.
const teamForm = ({ name, description, image }: ITeamCard): FormData => {
  const data = new FormData();
  data.append("name", name);
  data.append("description", description);
  if (image) data.append("image", image);
  return data;
};

export const createTeam = (card: ITeamCard): Promise<TeamDetail> =>
  customInstance<TeamDetail>({ url: "/teams/", method: "POST", data: teamForm(card) });

export const updateTeam = (id: number, card: ITeamCard): Promise<TeamDetail> =>
  customInstance<TeamDetail>({ url: `/teams/${id}/`, method: "PATCH", data: teamForm(card) });

// Multipart can't send null, so clearing the logo is a JSON PATCH of its
// own, as with the avatar.
export const removeTeamImage = (id: number): Promise<TeamDetail> =>
  customInstance<TeamDetail>({ url: `/teams/${id}/`, method: "PATCH", data: { image: null } });

// For a select: every team, page after page (20 per page, API.md). Under the
// list's key, so a change to the teams refreshes it too.
export const useAllTeams = () =>
  useQuery({
    queryKey: [...getTeamsListQueryKey(), "all"],
    queryFn: async ({ signal }): Promise<TeamList[]> => {
      let page = 1;
      let data = await teamsList({ page }, signal);
      const teams = [...data.results];
      while (data.next) {
        page += 1;
        data = await teamsList({ page }, signal);
        teams.push(...data.results);
      }
      return teams;
    },
  });
