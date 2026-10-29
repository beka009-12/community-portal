"use client";

import { type FC, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "@/src/lib/pdf";

interface IPdfPageProps {
  doc: PDFDocumentProxy;
  // From 1, as pdf.js counts.
  page: number;
  className?: string;
}

// One page drawn to fit the canvas's CSS width, sharp on retina screens.
// Redrawn when that width changes; the previous draw is cancelled.
const PdfPage: FC<IPdfPageProps> = ({ doc, page, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const [ratio, setRatio] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // A window drag fires this every frame: draw once it settles.
    const observer = new ResizeObserver(([entry]) => {
      clearTimeout(timer);
      timer = setTimeout(() => setWidth(Math.round(entry.contentRect.width)), 120);
    });
    observer.observe(canvas);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0) return;
    let cancelled = false;
    let cancel: (() => void) | null = null;

    const draw = async () => {
      try {
        const proxy = await doc.getPage(page);
        if (cancelled) return;
        const natural = proxy.getViewport({ scale: 1 });
        setRatio(natural.width / natural.height);
        const pixels = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = proxy.getViewport({ scale: (width / natural.width) * pixels });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const task = proxy.render({ canvas, viewport });
        cancel = () => task.cancel();
        await task.promise;
        if (!cancelled) setDrawn(true);
      } catch {
        // Cancelled by a newer width, or a broken page: the sheet stays blank.
      }
    };

    void draw();
    return () => {
      cancelled = true;
      cancel?.();
    };
  }, [doc, page, width]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={ratio ? { aspectRatio: ratio } : undefined}
      data-drawn={drawn || undefined}
      aria-hidden="true"
    />
  );
};

export default PdfPage;
