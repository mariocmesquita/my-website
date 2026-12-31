import { grass, rocket, stars } from './draw';

const LN = 'fill-none stroke-ink';
const starsD = stars([
  [30, 60],
  [190, 110, 3],
  [50, 170, 3],
]);
const rk = rocket(120, 330, 300);
const gr = grass(40, 210, 330, 5, 14, [[100, 140]], false);

export function RocketArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 330"
      className={`pointer-events-none overflow-visible ${className ?? ''}`}
    >
      <path
        className={LN}
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
        d={starsD}
      />
      <path
        d={rk.flaps}
        className="fill-paper stroke-ink"
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <path
        d={rk.body}
        className="fill-paper stroke-ink"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path
        d={rk.hatch}
        className={LN}
        strokeWidth={0.6}
        opacity={0.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={rk.band}
        className={LN}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={rk.collar}
        className={LN}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={gr.blades}
        className="fill-paper stroke-ink"
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </svg>
  );
}
