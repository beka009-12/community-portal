import type { UserDetail } from "./generated/models";
import { customInstance } from "./index";

type UserPatch = Partial<Pick<UserDetail, "password" | "is_active" | "role" | "show_on_showcase">>;

// PATCH is partial, but drf-yasg marks `username` required (it describes
// the serializer, not the method), so orval's mutation would make a block
// or a new password resend the login too.
export const patchUser = (id: number, data: UserPatch): Promise<UserDetail> =>
  customInstance<UserDetail>({ url: `/users/${id}/`, method: "PATCH", data });
