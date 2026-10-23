import type { CertificateValues } from "@/src/lib/validation/resume";
import type { Certificate, Me } from "./generated/models";
import { customInstance } from "./index";

// Files go as multipart (API.md), and the schema marks them read-only, so
// orval's JSON mutations can't send them: these three are written by hand.

// Always multipart: a new certificate needs its image, and an edit without
// one keeps the old image.
export const saveCertificate = (id: number | undefined, { image, ...fields }: CertificateValues): Promise<Certificate> => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.append(key, value);
  if (image) data.append("image", image);
  return customInstance<Certificate>({
    url: id === undefined ? "/me/certificates/" : `/me/certificates/${id}/`,
    method: id === undefined ? "POST" : "PATCH",
    data,
  });
};

export const uploadResumeFile = (file: File): Promise<Me> => {
  const data = new FormData();
  data.append("resume", file);
  return customInstance<Me>({ url: "/me/", method: "PATCH", data });
};

export const removeResumeFile = (): Promise<Me> =>
  customInstance<Me>({ url: "/me/", method: "PATCH", data: { resume: null } });
