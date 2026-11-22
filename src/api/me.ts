import type { Me } from "./generated/models";
import { customInstance } from "./index";

// PATCH me/ as multipart (API.md: files go as multipart/form-data). The
// schema marks `avatar` read-only, so orval's JSON mutation can't send it.
export const uploadAvatar = (file: File): Promise<Me> => {
  const data = new FormData();
  data.append("avatar", file);
  return customInstance<Me>({ url: "/me/", method: "PATCH", data });
};

// Back to the initials, like the résumé file's removal.
export const removeAvatar = (): Promise<Me> => customInstance<Me>({ url: "/me/", method: "PATCH", data: { avatar: null } });
