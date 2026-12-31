/* A ordem das chamadas a `r()` importa: o gerador pseudoaleatório tem estado. */

export type Rng = () => number;

export type RectData = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

export type CircleData = { readonly cx: number; readonly cy: number; readonly r: number };

export type StarPoint = readonly [x: number, y: number, size?: number];

export type SkipRange = readonly [x0: number, x1: number];

export type CapsuleData = {
  readonly body: string;
  readonly hatch: string;
  readonly window: RectData & { readonly rx: number };
  readonly windowInner: RectData & { readonly rx: number };
  readonly cap: RectData;
};

export type RocketData = {
  readonly flaps: string;
  readonly body: string;
  readonly hatch: string;
  readonly band: string;
  readonly collar: string;
};

export type SatelliteData = {
  readonly rot: number;
  readonly cx: number;
  readonly cy: number;
  readonly panels: string;
  readonly body: RectData;
  readonly dish: CircleData;
  readonly antenna: string;
};

export type MushroomData = {
  readonly stem: string;
  readonly cap: string;
  readonly dots: readonly CircleData[];
};

export type GrassData = { readonly soil: string; readonly blades: string };

export const rng = (initialSeed: number): Rng => {
  let seed = initialSeed;
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const f = (n: number): number => Math.round(n * 10) / 10;

export const capsule = (cx: number, base: number, w: number, h: number): CapsuleData => {
  const tw = w * 0.3;
  const top = base - h;
  const bw = w;
  const hw = (t: number) => (tw + (bw - tw) * t) / 2; // meia largura em t (0 topo, 1 base)
  let d = '';
  for (let k = 1; k <= 11; k++) {
    const t = k / 12;
    const yy = top + h * 0.9 * t;
    const x2 = hw(t);
    d += `M${f(cx - x2)} ${f(yy)}Q${f(cx)} ${f(yy + 10 * t)} ${f(cx + x2)} ${f(yy)}`;
  }
  for (let k = -6; k <= 6; k++) {
    const u = k / 6;
    d += `M${f(cx + (u * tw) / 2)} ${f(top)}L${f(cx + (u * bw) / 2)} ${f(top + h * 0.9 + h * 0.11 * (1 - u * u))}`;
  }
  const body = `M${f(cx - tw / 2)} ${f(top)}L${f(cx + tw / 2)} ${f(top)}L${f(cx + bw / 2)} ${f(top + h * 0.9)}Q${f(cx)} ${f(base + h * 0.12)} ${f(cx - bw / 2)} ${f(top + h * 0.9)}Z`;
  const hx = cx - w * 0.1;
  const hy = top + h * 0.34;
  const hwd = w * 0.2;
  const hh = h * 0.36;
  return {
    body,
    hatch: d,
    window: { x: f(hx), y: f(hy), width: f(hwd), height: f(hh), rx: 6 },
    windowInner: {
      x: f(hx + hwd * 0.25),
      y: f(hy + hh * 0.18),
      width: f(hwd * 0.5),
      height: f(hh * 0.3),
      rx: 4,
    },
    cap: {
      x: f(cx - tw * 0.22),
      y: f(top - h * 0.07),
      width: f(tw * 0.44),
      height: f(h * 0.07),
    },
  };
};

export const rocket = (x: number, base: number, h: number): RocketData => {
  const b = h * 0.115;
  const l = x - b / 2;
  const r = x + b / 2;
  let d = '';
  for (let k = 1; k <= 30; k++) {
    const yy = base - (h * 0.8 * k) / 31;
    d += `M${f(l)} ${f(yy)}L${f(r)} ${f(yy)}`;
  }
  for (let k = 1; k <= 3; k++) {
    const t = k / 4;
    const xx = l + b * t;
    d += `M${f(xx)} ${f(base)}L${f(xx)} ${f(base - h * 0.8 + 2 * t * (1 - t) * b * 0.22)}`;
  }
  const body = `M${f(l)} ${f(base)}L${f(l)} ${f(base - h * 0.8)}Q${f(l)} ${f(base - h * 0.95)} ${f(x)} ${f(base - h)}Q${f(r)} ${f(base - h * 0.95)} ${f(r)} ${f(base - h * 0.8)}L${f(r)} ${f(base)}Z`;
  const flap = (s: number, y0: number, y1: number, o: number) =>
    `M${f(x + (s * b) / 2)} ${f(y0)}L${f(x + s * (b / 2 + o))} ${f(y0 + (y1 - y0) * 0.25)}L${f(x + s * (b / 2 + o))} ${f(y1)}L${f(x + (s * b) / 2)} ${f(y1)}Z`;
  const flaps = [-1, 1]
    .map(
      (s) =>
        flap(s, base - h * 0.86, base - h * 0.74, b * 0.5) +
        flap(s, base - h * 0.5, base - h * 0.4, b * 0.75),
    )
    .join('');
  return {
    flaps,
    body,
    hatch: d,
    band: `M${f(l)} ${f(base - h * 0.4)}L${f(r)} ${f(base - h * 0.4)}`,
    collar: `M${f(l)} ${f(base - h * 0.8)}Q${f(x)} ${f(base - h * 0.8 + b * 0.22)} ${f(r)} ${f(base - h * 0.8)}`,
  };
};

export const satellite = (cx: number, cy: number, s: number, rot: number): SatelliteData => {
  const panel = (sx: number) => {
    const x0 = cx + sx * s * 0.3;
    const x1 = cx + sx * s * 2.6;
    const y0 = cy - s * 0.55;
    const y1 = cy + s * 0.55;
    let g = `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y0)}L${f(x1)} ${f(y1)}L${f(x0)} ${f(y1)}Z`;
    for (let k = 1; k < 8; k++) {
      const xx = x0 + ((x1 - x0) * k) / 8;
      g += `M${f(xx)} ${f(y0)}L${f(xx)} ${f(y1)}`;
    }
    for (let k = 1; k < 3; k++) {
      const yy = y0 + ((y1 - y0) * k) / 3;
      g += `M${f(x0)} ${f(yy)}L${f(x1)} ${f(yy)}`;
    }
    return g;
  };
  return {
    rot,
    cx,
    cy,
    panels: panel(-1) + panel(1),
    body: { x: f(cx - s * 0.3), y: f(cy - s * 0.8), width: f(s * 0.6), height: f(s * 1.6) },
    dish: { cx, cy: f(cy - s * 1.15), r: f(s * 0.3) },
    antenna: `M${cx} ${f(cy - s * 0.85)}L${cx} ${f(cy - s * 0.8)}`,
  };
};

export const mushroom = (x: number, y: number, s: number): MushroomData => ({
  stem: `M${f(x - s * 0.32)} ${f(y)}L${f(x - s * 0.26)} ${f(y - s * 0.7)}L${f(x + s * 0.26)} ${f(y - s * 0.7)}L${f(x + s * 0.32)} ${f(y)}Z`,
  cap: `M${f(x - s)} ${f(y - s * 0.62)}A${f(s)} ${f(s * 0.95)} 0 0 1 ${f(x + s)} ${f(y - s * 0.62)}Z`,
  dots: [
    { cx: f(x), cy: f(y - s * 1.12), r: f(s * 0.24) },
    { cx: f(x - s * 0.6), cy: f(y - s * 0.86), r: f(s * 0.15) },
    { cx: f(x + s * 0.6), cy: f(y - s * 0.86), r: f(s * 0.15) },
  ],
});

export const blade = (x: number, y: number, h: number, lean: number, w: number): string =>
  `M${f(x - w / 2)} ${f(y)}Q${f(x - w / 2 + lean * 0.25)} ${f(y - h * 0.6)} ${f(x + lean)} ${f(y - h)}Q${f(x + w / 2 + lean * 0.45)} ${f(y - h * 0.5)} ${f(x + w / 2)} ${f(y)}Z`;

export const tuft = (x: number, y: number, h: number, r: Rng, n = 7): string => {
  const bl: { u: number; d: string }[] = [];
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    bl.push({
      u,
      d: blade(
        x + u * h * 0.22,
        y,
        h * (1 - Math.abs(u) * 0.55) * (0.8 + r() * 0.35),
        u * h * 0.55 + (r() - 0.5) * 4,
        3.6 + r() * 2,
      ),
    });
  }
  return bl
    .sort((a, b) => Math.abs(b.u) - Math.abs(a.u))
    .map((b) => b.d)
    .join('');
};

// skip: trechos [x0, x1] sem grama
export const grass = (
  x0: number,
  x1: number,
  y: number,
  seed: number,
  hmax = 22,
  skip: readonly SkipRange[] = [],
  withSoil = true,
): GrassData => {
  const r = rng(seed);
  let d = '';
  let soil = '';
  for (let x = x0; x < x1; x += 16 + r() * 34) {
    const big = r() > 0.45;
    const h = big ? hmax * (0.6 + r() * 0.4) : hmax * (0.25 + r() * 0.2);
    if (withSoil && r() > 0.6) soil += `M${f(x + 6)} ${f(y + 8 + r() * 26)}h${f(6 + r() * 16)}`;
    if (skip.some(([a, b]) => x > a && x < b)) continue;
    d += tuft(x, y, h, r, big ? 5 + Math.floor(r() * 4) : 3);
  }
  return { soil, blades: d };
};

export const stars = (pts: readonly StarPoint[]): string =>
  pts.map(([x, y, s = 4]) => `M${x - s} ${y}L${x + s} ${y}M${x} ${y - s}L${x} ${y + s}`).join('');
