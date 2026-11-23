// Where the admin's floating switcher rests: one of the screen's corners.
export type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export const DEFAULT_CORNER: Corner = "bottom-right";

const CORNERS: readonly string[] = ["top-left", "top-right", "bottom-left", "bottom-right"];

const isCorner = (value: string | null): value is Corner => value !== null && CORNERS.includes(value);

// The corner of the quarter of the screen the point is in.
export const cornerAt = (x: number, y: number, width: number, height: number): Corner =>
  `${y < height / 2 ? "top" : "bottom"}-${x < width / 2 ? "left" : "right"}`;

// What storage holds, or the default for anything else.
export const parseCorner = (value: string | null): Corner => (isCorner(value) ? value : DEFAULT_CORNER);
