import type { ProjectDetail } from "./generated/models";
import { customInstance } from "./index";

// The cover goes as multipart on its own (the schema marks `image`
// read-only); the text fields go through orval's JSON PATCH, which can
// send null to clear a link.
export const uploadProjectImage = (id: number, file: File): Promise<ProjectDetail> => {
  const data = new FormData();
  data.append("image", file);
  return customInstance<ProjectDetail>({ url: `/projects/${id}/`, method: "PATCH", data });
};

interface INewProject {
  name: string;
  status: string;
  category: string;
  description: string;
  demo_url: string | null;
  github_url: string | null;
  team_id?: number | null;
  image?: File;
}

// A new project goes as one multipart request with its cover, so a failed
// upload can't leave a coverless twin behind. Multipart has no null: an
// empty link or no team is simply left out.
export const createProject = ({ demo_url, github_url, team_id, image, ...text }: INewProject): Promise<ProjectDetail> => {
  const data = new FormData();
  for (const [key, value] of Object.entries(text)) data.append(key, value);
  if (demo_url) data.append("demo_url", demo_url);
  if (github_url) data.append("github_url", github_url);
  if (team_id) data.append("team_id", String(team_id));
  if (image) data.append("image", image);
  return customInstance<ProjectDetail>({ url: "/projects/", method: "POST", data });
};
