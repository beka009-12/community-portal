import type { PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";

let worker: Worker | null = null;

// pdf.js is loaded on first use, so only the résumé page pays for it. The
// legacy build carries the polyfills (Map.getOrInsert, Math.sumPrecise) the
// modern one leaves to the newest browsers. The API sends files as
// attachments, which an <iframe> would download instead of showing.
export async function openPdf(url: string): Promise<PDFDocumentProxy> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  worker ??= new Worker(new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url), { type: "module" });
  pdfjs.GlobalWorkerOptions.workerPort = worker;
  return pdfjs.getDocument({ url }).promise;
}

export type { PDFDocumentProxy };
