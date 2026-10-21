// The part of GET /api/{lang}/me/ (API.md) the cabinet frame shows. Mock until
// the new API ships; the role always comes from the real session.
export interface MeSummary {
  username: string;
  first_name: string;
  last_name: string;
}

export const MOCK_ME: MeSummary = {
  username: "n.asanov",
  first_name: "Нурлан",
  last_name: "Асанов",
};
