import Image from "next/image";
import { connection } from "next/server";
import { mediaUrl } from "@/src/lib/media";
import { initials } from "@/src/lib/people";
import { getMe } from "@/src/server/api/me";
import scss from "./MobileNav.module.scss";

// The phone top bar's avatar, from the frame's own GET me/ on the server
// (cached per request). Not the client's me query: started outside the
// page's Suspense boundary, its answer could beat the page's hydration and
// make the page render data where the server sent its skeleton.
const TopBarFace = async () => {
  // Per request, before the session's clock and cookies are read.
  await connection();
  const me = await getMe();
  const src = mediaUrl(me?.avatar);
  return (
    <span className={scss.face} aria-hidden="true">
      {src ? <Image src={src} alt="" width={72} height={72} unoptimized /> : me ? initials(me) : null}
    </span>
  );
};

export const TopBarFaceSkeleton = () => <span className={scss.face} aria-hidden="true" />;

export default TopBarFace;
