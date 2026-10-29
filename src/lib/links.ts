// A link shown by its address without the scheme: lms.motion.kg/app.
export const linkLabel = (url: string): string => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
