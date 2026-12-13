// A link shown by its address alone: no scheme, "www.", tracking query or
// trailing slash. linkedin.com/in/name, lms.motion.kg/app. The href keeps
// the full URL.
export const linkLabel = (url: string): string => {
  try {
    const { host, pathname } = new URL(url);
    return `${host.replace(/^www\./, "")}${pathname}`.replace(/\/$/, "");
  } catch {
    return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
};
