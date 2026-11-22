"use client";

import { type FC, type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import form from "@/src/ui/form/form.module.scss";
import { PhotoReplaceIcon, RotateIcon, ZoomInIcon, ZoomOutIcon } from "@/src/ui/icons";
import scss from "./AvatarEditor.module.scss";

const MAX_ZOOM = 4;
// Square, like every avatar slot; the circle is drawn by CSS where it's shown.
const OUTPUT = 512;
const KEY_MOVE = 0.02;
const KEY_ZOOM = 0.1;
const BUTTON_ZOOM = 0.25;

interface IPoint {
  x: number;
  y: number;
}

interface ISize {
  w: number;
  h: number;
}

interface IGesture {
  start: IPoint;
  offset: IPoint;
  spread: number;
  zoom: number;
}

const clampZoom = (zoom: number): number => Math.min(MAX_ZOOM, Math.max(1, zoom));

// The photo before zoom, in frame widths: its shorter side fills the frame.
const baseSize = ({ w, h }: ISize): ISize => {
  const short = Math.min(w, h);
  return { w: w / short, h: h / short };
};

// Offsets are in frame widths too, so the crop holds at any frame size.
// The photo stops where an edge would show inside the frame.
function clampOffset(offset: IPoint, size: ISize, zoom: number, turns: number): IPoint {
  const base = baseSize(size);
  const sideways = turns % 2 === 1;
  const maxX = ((sideways ? base.h : base.w) * zoom - 1) / 2;
  const maxY = ((sideways ? base.w : base.h) * zoom - 1) / 2;
  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)),
    y: Math.min(maxY, Math.max(-maxY, offset.y)),
  };
}

const midpoint = (points: IPoint[]): IPoint => ({
  x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
  y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
});

const spreadOf = (points: IPoint[]): number =>
  points.length < 2 ? 0 : Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);

// The preview's CSS transform replayed on a canvas, in output pixels.
async function renderCrop(img: HTMLImageElement, size: ISize, offset: IPoint, zoom: number, turns: number): Promise<File> {
  const canvas = new OffscreenCanvas(OUTPUT, OUTPUT);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no 2d context");
  const base = baseSize(size);
  // A PNG's transparent parts would turn black in a JPEG.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, OUTPUT, OUTPUT);
  context.imageSmoothingQuality = "high";
  context.translate(OUTPUT * (0.5 + offset.x), OUTPUT * (0.5 + offset.y));
  context.rotate((turns * Math.PI) / 2);
  context.scale(zoom, zoom);
  context.drawImage(img, (-base.w * OUTPUT) / 2, (-base.h * OUTPUT) / 2, base.w * OUTPUT, base.h * OUTPUT);
  const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.9 });
  return new File([blob], "avatar.jpg", { type: "image/jpeg" });
}

interface IAvatarEditorProps {
  // An object URL of a picked file, or the saved photo through our /media
  // proxy: same-origin either way, so the canvas may read it.
  src: string;
  // A picked file saves as it is; the saved photo only once it's reframed,
  // or the same picture would go up again, a little blurrier.
  fresh: boolean;
  // On the leading side, apart from the save: «Удалить фото».
  remove?: ReactNode;
  pending: boolean;
  error: string | null;
  onPickAnother: () => void;
  onSave: (file: File) => Promise<void>;
}

// Drag to frame, zoom with the slider, the wheel or two fingers, turn by
// quarters, or swap the photo for another file. The keyboard does the same: arrows move, + and − zoom.
const AvatarEditor: FC<IAvatarEditorProps> = ({ src, fresh, remove, pending, error, onPickAnother, onSave }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const pointers = useRef(new Map<number, IPoint>());
  const gesture = useRef<IGesture | null>(null);
  const [size, setSize] = useState<ISize | null>(null);
  const [broken, setBroken] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [turns, setTurns] = useState(0);
  const [offset, setOffset] = useState<IPoint>({ x: 0, y: 0 });
  const [renderError, setRenderError] = useState<string | null>(null);

  // Zooming out or turning can leave the photo past an edge: pull it back.
  const position = size ? clampOffset(offset, size, zoom, turns) : offset;
  if (position.x !== offset.x || position.y !== offset.y) setOffset(position);

  // React's wheel listener is passive: it can't keep the dialog from scrolling.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      setZoom((current) => clampZoom(current * Math.exp(-event.deltaY * 0.002)));
    };
    frame.addEventListener("wheel", handleWheel, { passive: false });
    return () => frame.removeEventListener("wheel", handleWheel);
  }, []);

  // Every finger down or up starts the gesture anew from where things are.
  const restartGesture = () => {
    const points = [...pointers.current.values()];
    gesture.current = points.length > 0 ? { start: midpoint(points), offset: position, spread: spreadOf(points), zoom } : null;
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!size) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    restartGesture();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const from = gesture.current;
    if (!size || !from || !pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointers.current.values()];
    const center = midpoint(points);
    const width = event.currentTarget.clientWidth || 1;
    const spread = spreadOf(points);
    const nextZoom = from.spread > 0 && spread > 0 ? clampZoom((from.zoom * spread) / from.spread) : from.zoom;
    setZoom(nextZoom);
    setOffset(
      clampOffset(
        { x: from.offset.x + (center.x - from.start.x) / width, y: from.offset.y + (center.y - from.start.y) / width },
        size,
        nextZoom,
        turns,
      ),
    );
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    restartGesture();
  };

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, IPoint> = {
      ArrowLeft: { x: -KEY_MOVE, y: 0 },
      ArrowRight: { x: KEY_MOVE, y: 0 },
      ArrowUp: { x: 0, y: -KEY_MOVE },
      ArrowDown: { x: 0, y: KEY_MOVE },
    };
    const zooms: Record<string, number> = { "+": KEY_ZOOM, "=": KEY_ZOOM, "-": -KEY_ZOOM };
    if (event.key in moves) {
      event.preventDefault();
      const move = moves[event.key];
      setOffset({ x: position.x + move.x, y: position.y + move.y });
    } else if (event.key in zooms) {
      event.preventDefault();
      setZoom(clampZoom(zoom + zooms[event.key]));
    }
  };

  const handleSave = async () => {
    const image = imageRef.current;
    if (!image || !size) return;
    setRenderError(null);
    let file: File;
    try {
      file = await renderCrop(image, size, position, zoom, turns);
    } catch (failure) {
      console.error("Avatar crop failed", failure);
      setRenderError("Не получилось обработать фото. Попробуйте другое.");
      return;
    }
    await onSave(file);
  };

  const base = size ? baseSize(size) : null;
  const message = broken ? "Не получилось открыть это фото. Выберите другое." : (renderError ?? error);
  const changed = zoom !== 1 || turns !== 0 || position.x !== 0 || position.y !== 0;
  const canSave = Boolean(size) && (fresh || changed) && !pending;

  return (
    <div className={scss.AvatarEditor}>
      <div
        ref={frameRef}
        className={scss.frame}
        role="group"
        aria-label="Кадр. Перетащите фото или двигайте его стрелками, плюс и минус меняют масштаб"
        tabIndex={size ? 0 : -1}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKey}
      >
        {/* A local blob: URL sized by the crop math: nothing for next/image to do. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imageRef}
          src={src}
          alt=""
          draggable={false}
          className={scss.image}
          onLoad={(event) => setSize({ w: event.currentTarget.naturalWidth, h: event.currentTarget.naturalHeight })}
          onError={() => setBroken(true)}
          style={
            base
              ? {
                  width: `${base.w * 100}%`,
                  height: `${base.h * 100}%`,
                  left: `${(0.5 + position.x) * 100}%`,
                  top: `${(0.5 + position.y) * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${turns * 90}deg) scale(${zoom})`,
                }
              : { visibility: "hidden" }
          }
        />
      </div>

      <div className={scss.controls}>
        <div className={scss.zoom}>
          <button
            type="button"
            className={scss.tool}
            disabled={!size || zoom <= 1}
            aria-label="Уменьшить"
            onClick={() => setZoom(clampZoom(zoom - BUTTON_ZOOM))}
          >
            <ZoomOutIcon />
          </button>
          <input
            type="range"
            className={scss.slider}
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            disabled={!size}
            aria-label="Масштаб"
            aria-valuetext={`${Math.round(zoom * 100)}%`}
            onChange={(event) => setZoom(clampZoom(Number(event.target.value)))}
          />
          <button
            type="button"
            className={scss.tool}
            disabled={!size || zoom >= MAX_ZOOM}
            aria-label="Увеличить"
            onClick={() => setZoom(clampZoom(zoom + BUTTON_ZOOM))}
          >
            <ZoomInIcon />
          </button>
        </div>
        <div className={scss.tools}>
          <button
            type="button"
            className={scss.tool}
            disabled={!size}
            aria-label="Повернуть на 90°"
            title="Повернуть на 90°"
            onClick={() => setTurns((current) => (current + 1) % 4)}
          >
            <RotateIcon />
          </button>
          <button
            type="button"
            className={scss.tool}
            disabled={pending}
            aria-label="Выбрать другое фото"
            title="Выбрать другое фото"
            onClick={onPickAnother}
          >
            <PhotoReplaceIcon />
          </button>
        </div>
      </div>

      <p className={`${form.hint} ${scss.hint}`}>Перетащите фото, чтобы выбрать кадр. На карточке будет то, что в круге.</p>
      {message && (
        <p role="alert" className={`${form.error} ${scss.hint}`}>
          {message}
        </p>
      )}

      <div className={scss.footer}>
        {remove}
        <button
          type="button"
          className={`${form.button} ${scss.save}`}
          disabled={!canSave}
          aria-busy={pending}
          onClick={() => void handleSave()}
        >
          {pending ? "Сохраняем…" : "Сохранить"}
        </button>
      </div>
    </div>
  );
};

export default AvatarEditor;
