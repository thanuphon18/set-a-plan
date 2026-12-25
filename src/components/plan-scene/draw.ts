import { AXES_X, AXES_Y, BOXES, DEPTH, DOORS, WALL_HEIGHT, WIDTH } from "./house";

export type SceneState = {
  /** 0..1 the plan drawing itself */
  intro: number;
  /** 0..1 plan to isometric */
  iso: number;
  /** 0..1 line drawing to shaded model */
  shade: number;
  /** 0..1 isometric to front elevation */
  front: number;
};

export type Pointer = { x: number; y: number } | null;

/** Where the facade sits in the 16:9 picture shown by FinalImage, so the model lands on it. */
export const FRAME = { w: 1600, h: 900, pxPerM: 70, x0: 240, ground: 640 };

const INK = [35, 31, 32];
const PAPER = [245, 245, 244];
const YAW = (38 * Math.PI) / 180;
const PITCH = (36 * Math.PI) / 180;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const part = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const ease = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: number[], b: number[], t: number, alpha = 1) =>
  `rgba(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")},${alpha})`;
const ink = (alpha: number) => mix(INK, INK, 0, alpha);

export function draw(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: SceneState,
  pointer: Pointer,
  font: string,
) {
  ctx.clearRect(0, 0, w, h);
  const compact = w < 900;

  // Camera
  const yaw = YAW * s.iso * (1 - s.front);
  const pitch = lerp(lerp(Math.PI / 2, PITCH, s.iso), 0, s.front);
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const sp = Math.sin(pitch);
  const cp = Math.cos(pitch);
  const rise = part(s.iso, 0.15, 1);
  const flat = 1 - part(s.iso, 0, 0.35);

  // Fit the model into its region, then hand over to the picture's framing.
  const margin = compact ? 1.5 : 2.1;
  const pad = margin * flat;
  const extentW = WIDTH * cos + DEPTH * sin + pad * 2;
  const extentH = (WIDTH * sin + DEPTH * cos) * sp + WALL_HEIGHT * cp + pad * 2;
  const left = compact ? 12 : lerp(w * 0.38, w * 0.1, s.iso);
  const right = compact ? w - 12 : lerp(w - 40, w * 0.9, s.iso);
  const top = compact ? 76 : 80;
  const bottom = compact ? lerp(h * 0.58, h * 0.74, s.iso) : h - lerp(40, 90, s.iso);
  const fit = Math.max(1, Math.min((right - left) / extentW, (bottom - top) / extentH));
  const k = Math.max(w / FRAME.w, h / FRAME.h);
  const scale = lerp(fit, FRAME.pxPerM * k, s.front);
  const cx = lerp((left + right) / 2, w / 2, s.front);
  const cyModel = (top + bottom) / 2 + (WALL_HEIGHT * cp * fit) / 2;
  // On the final frame y = DEPTH is edge-on, so the origin is simply ground level.
  const cy = lerp(cyModel, h / 2 + (FRAME.ground - FRAME.h / 2) * k, s.front);

  const P = (x: number, y: number, z = 0): [number, number] => {
    const dx = x - WIDTH / 2;
    const dy = y - DEPTH / 2;
    return [
      cx + (dx * cos - dy * sin) * scale,
      cy + ((dx * sin + dy * cos) * sp - z * cp) * scale,
    ];
  };
  const path = (pts: [number, number][], close = true) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
  };
  const line = (a: [number, number], b: [number, number]) => {
    path([a, b], false);
    ctx.stroke();
  };

  ctx.lineJoin = "round";

  // Setting-out grid, one line per metre
  const gridIn = ease(part(s.intro, 0, 0.4));
  const gridAlpha = 0.09 * (1 - s.shade);
  if (gridAlpha > 0.002) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = ink(gridAlpha);
    const reach = 1.2;
    for (let x = 0; x <= WIDTH; x++)
      line(P(x, -reach), P(x, lerp(-reach, DEPTH + reach, gridIn)));
    for (let y = 0; y <= DEPTH; y++)
      line(P(-reach, y), P(lerp(-reach, WIDTH + reach, gridIn), y));
  }

  // Axis bubbles and dimensions belong to the plan only
  const notes = ease(part(s.intro, 0.15, 0.55)) * flat;
  if (notes > 0.01) {
    const r = compact ? 8 : 11;
    const off = Math.max(0.3, margin - r / scale - 0.1);
    ctx.globalAlpha = notes;
    ctx.font = `500 ${compact ? 9 : 11}px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const bubble = (p: [number, number], label: string) => {
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
      ctx.fillStyle = mix(PAPER, PAPER, 0);
      ctx.fill();
      ctx.strokeStyle = ink(0.7);
      ctx.stroke();
      ctx.fillStyle = ink(0.9);
      ctx.fillText(label, p[0], p[1] + 0.5);
    };
    const dim = (a: [number, number], b: [number, number], m: number, vertical: boolean) => {
      ctx.strokeStyle = ink(0.45);
      line(a, b);
      for (const [x, y] of [a, b]) line([x - 3, y + 3], [x + 3, y - 3]);
      ctx.save();
      ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      if (vertical) ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = ink(0.75);
      ctx.fillText(m.toFixed(2), 0, compact ? -7 : -9);
      ctx.restore();
    };
    ctx.lineWidth = 1;
    AXES_X.forEach(([x, label], i) => {
      bubble(P(x, -off), label);
      const next = AXES_X[i + 1];
      if (next) dim(P(x, DEPTH + off), P(next[0], DEPTH + off), next[0] - x, false);
    });
    AXES_Y.forEach(([y, label], i) => {
      bubble(P(-off, y), label);
      const next = AXES_Y[i + 1];
      if (next) dim(P(WIDTH + off, y), P(WIDTH + off, next[0]), next[0] - y, true);
    });
    ctx.globalAlpha = 1;
  }

  // Ground shadow and floor
  if (s.shade > 0.01 && sp > 0.02) {
    const sh = 1.6;
    path([P(0, DEPTH), P(WIDTH, DEPTH), P(WIDTH, 0), P(WIDTH + sh, 0.9), P(WIDTH + sh, DEPTH + 0.9), P(sh, DEPTH + 0.9)]);
    ctx.fillStyle = ink(0.13 * s.shade);
    ctx.fill();
  }
  if (s.shade > 0) {
    path([P(0, 0), P(WIDTH, 0), P(WIDTH, DEPTH), P(0, DEPTH)]);
    ctx.fillStyle = `rgba(226,214,190,${s.shade})`;
    ctx.fill();
    path([P(6, 0), P(10, 0), P(10, 5), P(6, 5)]);
    ctx.fillStyle = `rgba(178,192,164,${s.shade})`;
    ctx.fill();
  }

  // Door swings
  const doors = part(s.intro, 0.7, 0.9) * flat;
  if (doors > 0.01) {
    ctx.strokeStyle = ink(0.5 * doors);
    ctx.lineWidth = 1;
    for (const [hx, hy, r, a0, a1] of DOORS) {
      const pts: [number, number][] = [P(hx, hy)];
      for (let i = 0; i <= 12; i++) {
        const a = lerp(a0, a1, i / 12);
        pts.push(P(hx + Math.cos(a) * r, hy + Math.sin(a) * r));
      }
      path(pts, false);
      ctx.stroke();
    }
  }

  // Everything that stands up, back to front
  for (const b of BOXES) {
    const isWall = b.kind !== "furniture" && b.kind !== "tree";
    const t = isWall
      ? ease(part(s.intro, 0.25 + b.order * 0.35, 0.4 + b.order * 0.35))
      : ease(part(s.intro, 0.65 + b.order * 0.22, 0.78 + b.order * 0.22));
    if (t <= 0) continue;

    if (b.kind === "tree") {
      const mx = (b.x0 + b.x1) / 2;
      const my = (b.y0 + b.y1) / 2;
      const base = P(mx, my);
      ctx.strokeStyle = ink(0.75);
      ctx.lineWidth = lerp(1, 3, s.iso);
      line(base, P(mx, my, b.h * rise));
      ctx.lineWidth = 1;
      const blobs: [number, number, number, number][] = [
        [0, 0, 0, 1.25], [-0.75, 0.3, -0.35, 0.8], [0.8, -0.2, -0.25, 0.85], [0.1, 0.2, 0.65, 0.8],
      ];
      for (const [ox, oy, oz, r] of blobs) {
        const [x, y] = P(mx + ox, my + oy, (b.h + oz) * rise);
        ctx.beginPath();
        ctx.arc(x, y, r * scale * t, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(104,130,96,${lerp(0.05, 0.85, s.shade)})`;
        ctx.fill();
        ctx.strokeStyle = ink(lerp(0.45, 0.15, s.shade));
        ctx.stroke();
      }
      continue;
    }

    // Each piece is drawn along its longer side
    const alongX = b.x1 - b.x0 >= b.y1 - b.y0;
    const x1 = alongX ? lerp(b.x0, b.x1, t) : b.x1;
    const y1 = alongX ? b.y1 : lerp(b.y0, b.y1, t);
    const z = b.h * rise;
    const glass = b.kind === "glass";
    const fills = glass
      ? [0.25, 0.2, 0.3].map((a) => `rgba(150,190,200,${a * rise})`)
      : b.kind === "furniture"
        ? [
            mix(PAPER, [250, 246, 236], s.shade),
            mix(PAPER, [205, 192, 168], s.shade),
            mix(PAPER, [180, 166, 142], s.shade),
          ]
        : [
            // Cut walls are solid ink on the plan and turn white as they rise
            mix(INK, [255, 255, 255], part(s.iso, 0.2, 0.75)),
            mix(PAPER, [229, 230, 225], s.shade),
            mix(PAPER, [190, 196, 192], s.shade),
          ];
    ctx.strokeStyle = ink(glass ? 0.45 : b.kind === "furniture" ? lerp(0.5, 0.3, s.shade) : lerp(0.9, 0.35, s.shade));
    ctx.lineWidth = 1;
    const faces: [string, [number, number][]][] = [];
    if (z > 0.01 && cp > 0.01) {
      faces.push([fills[1], [P(b.x0, y1), P(x1, y1), P(x1, y1, z), P(b.x0, y1, z)]]);
      if (sin > 0.005)
        faces.push([fills[2], [P(x1, b.y0), P(x1, y1), P(x1, y1, z), P(x1, b.y0, z)]]);
    }
    faces.push([fills[0], [P(b.x0, b.y0, z), P(x1, b.y0, z), P(x1, y1, z), P(b.x0, y1, z)]]);
    for (const [fill, pts] of faces) {
      path(pts);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.stroke();
    }
  }

  // Roof lowers on as the camera drops to eye level; the courtyard stays open
  const roof = ease(part(s.front, 0.35, 0.95));
  if (roof > 0) {
    const z0 = WALL_HEIGHT + (1 - roof) * 2.5;
    const z1 = z0 + 0.3;
    ctx.globalAlpha = part(s.front, 0.35, 0.6);
    ctx.strokeStyle = ink(0.4);
    for (const [x0, y0, x1, y1] of [
      [-0.4, -0.4, 6, 5], [10, -0.4, 16.4, 5], [-0.4, 5, 16.4, 11.4],
    ]) {
      const faces: [string, [number, number][]][] = [
        ["#fafaf8", [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)]],
        ["#c3c8c4", [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)]],
        ["#dfe2de", [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)]],
      ];
      for (const [fill, pts] of faces) {
        path(pts);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Crosshair, reading real plan coordinates at floor level
  if (pointer && flat > 0.01 && s.intro > 0.4) {
    const u = (pointer.x - cx) / scale;
    const v = (pointer.y - cy) / scale / sp;
    const mx = u * cos + v * sin + WIDTH / 2;
    const my = -u * sin + v * cos + DEPTH / 2;
    if (mx > -1.2 && mx < WIDTH + 1.2 && my > -1.2 && my < DEPTH + 1.2) {
      ctx.globalAlpha = flat;
      ctx.strokeStyle = ink(0.55);
      ctx.lineWidth = 1;
      line(P(-1.2, my), P(WIDTH + 1.2, my));
      line(P(mx, -1.2), P(mx, DEPTH + 1.2));
      const label = `${mx.toFixed(2)}, ${my.toFixed(2)} m`;
      ctx.font = `500 12px ${font}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const tw = ctx.measureText(label).width + 14;
      const lx = Math.min(pointer.x + 12, w - tw - 8);
      ctx.fillStyle = ink(1);
      ctx.fillRect(lx, pointer.y + 12, tw, 22);
      ctx.fillStyle = "#fff";
      ctx.fillText(label, lx + 7, pointer.y + 23.5);
      ctx.globalAlpha = 1;
    }
  }
}
