/**
 * Sample house, in metres. x runs left to right, y runs back to front (y = 11 is
 * the street side), z is height. Replace this file to use a real plan.
 */
export const WIDTH = 16;
export const DEPTH = 11;
export const WALL_HEIGHT = 2.8;
const T = 0.2;

export type Kind = "wall" | "glass" | "low" | "furniture" | "tree";

export type Box = {
  kind: Kind;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  h: number;
  /** 0..1 position in the drawing order */
  order: number;
};

type Opening = [from: number, to: number, type: "glass" | "low" | "gap"];

function run(
  axis: "x" | "y",
  at: number,
  from: number,
  to: number,
  openings: Opening[] = [],
): Box[] {
  // Runs along x own the corners; runs along y stop short, so no boxes overlap.
  const ext = axis === "x" ? T / 2 : -T / 2;
  const boxes: Box[] = [];
  const add = (a: number, b: number, kind: Kind, t = T) => {
    if (b - a < 0.01) return;
    const h = kind === "low" ? 1.1 : WALL_HEIGHT;
    boxes.push(
      axis === "x"
        ? { kind, x0: a, x1: b, y0: at - t / 2, y1: at + t / 2, h, order: 0 }
        : { kind, y0: a, y1: b, x0: at - t / 2, x1: at + t / 2, h, order: 0 },
    );
  };
  let cursor = from - ext;
  for (const [a, b, type] of openings) {
    add(cursor, a, "wall");
    if (type === "glass") add(a, b, "glass", 0.06);
    if (type === "low") add(a, b, "low");
    cursor = b;
  }
  add(cursor, to + ext, "wall");
  return boxes;
}

const walls: Box[] = [
  ...run("x", 0, 0, 16, [
    [1.5, 4.5, "glass"],
    [6.1, 9.9, "low"],
    [12, 14, "glass"],
  ]),
  ...run("y", 16, 0, 5, [[1, 4, "glass"]]),
  ...run("y", 16, 5, 11, [[6.5, 10, "glass"]]),
  ...run("x", 11, 0, 16, [
    [1.5, 4.5, "glass"],
    [7, 8.1, "gap"],
    [9, 15.5, "glass"],
  ]),
  ...run("y", 0, 0, 5, [[1.6, 3.4, "glass"]]),
  ...run("y", 0, 5, 7),
  ...run("y", 0, 7, 11, [[8, 10, "glass"]]),
  ...run("x", 5, 0, 16, [
    [4, 4.9, "gap"],
    [6.3, 9.7, "glass"],
    [11.5, 14.5, "gap"],
  ]),
  ...run("y", 6, 0, 5, [[1.2, 4, "glass"]]),
  ...run("y", 10, 0, 5, [[0.6, 4.4, "glass"]]),
  ...run("x", 7, 0, 6, [[4, 4.9, "gap"]]),
  ...run("y", 6, 7, 11),
  ...run("y", 3, 5, 7, [[5.6, 6.4, "gap"]]),
];

const f = (x0: number, y0: number, x1: number, y1: number, h: number): Box => ({
  kind: "furniture",
  x0,
  y0,
  x1,
  y1,
  h,
  order: 0,
});

const furniture: Box[] = [
  f(0.3, 1.5, 2.4, 3.3, 0.5), // master bed
  f(0.3, 0.9, 0.8, 1.35, 0.45),
  f(0.3, 3.45, 0.8, 3.9, 0.45),
  f(0.3, 8.1, 2.3, 9.7, 0.5), // second bed
  f(4.1, 10.1, 5.7, 10.7, 0.75), // desk
  f(0.3, 5.3, 1.1, 6.7, 0.55), // bath
  f(2.1, 5.2, 2.75, 5.7, 0.8),
  f(10.3, 0.2, 15.7, 0.8, 0.9), // kitchen counter
  f(11.6, 2.4, 14.4, 3.3, 0.9), // island
  f(8.6, 8.9, 11.6, 9.8, 0.7), // sofa
  f(8.6, 7.3, 9.4, 8.75, 0.7),
  f(10, 7.4, 11.2, 8.3, 0.35), // coffee table
  f(12.9, 6.9, 14.3, 9.3, 0.74), // dining table
  ...[7.1, 7.9, 8.7].flatMap((y) => [
    f(12.3, y, 12.75, y + 0.45, 0.45),
    f(14.45, y, 14.9, y + 0.45, 0.45),
  ]),
];

const tree: Box = {
  kind: "tree", x0: 7.5, y0: 2, x1: 8.5, y1: 3, h: 3.7, order: 1,
};

walls.forEach((b, i) => (b.order = i / walls.length));
furniture.forEach((b, i) => (b.order = i / furniture.length));

/**
 * Back-to-front order for a camera turned between 0 and 90 degrees: a box is
 * behind another if it ends before the other starts on x or on y. If the two
 * axes disagree, the boxes don't overlap on screen and order doesn't matter.
 */
function sortBackToFront(boxes: Box[]): Box[] {
  const e = 1e-6;
  const behind = (a: Box, b: Box) => {
    const ax = a.x1 <= b.x0 + e;
    const ay = a.y1 <= b.y0 + e;
    const bx = b.x1 <= a.x0 + e;
    const by = b.y1 <= a.y0 + e;
    return (ax || ay) && !(bx || by);
  };
  const out: Box[] = [];
  const seen = new Set<Box>();
  const visit = (b: Box) => {
    if (seen.has(b)) return;
    seen.add(b);
    for (const other of boxes) if (other !== b && behind(other, b)) visit(other);
    out.push(b);
  };
  boxes.forEach(visit);
  return out;
}

export const BOXES = sortBackToFront([...walls, ...furniture, tree]);

/** Door swings: hinge, radius, start angle, end angle (radians, y down). */
export const DOORS: [number, number, number, number, number][] = [
  [7, 11, 1.1, -Math.PI / 2, 0],
  [4, 5, 0.9, -Math.PI / 2, 0],
  [4, 7, 0.9, 0, Math.PI / 2],
  [3, 6.4, 0.8, Math.PI, Math.PI * 1.5],
];

export const AXES_X: [number, string][] = [[0, "1"], [6, "2"], [10, "3"], [16, "4"]];
export const AXES_Y: [number, string][] = [[0, "A"], [5, "B"], [7, "C"], [11, "D"]];
