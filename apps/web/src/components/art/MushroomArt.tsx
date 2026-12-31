import { mushroom } from './draw';

const LN = 'fill-none stroke-ink';
const m = mushroom(30, 40, 15);

export function MushroomArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 40"
      className={`pointer-events-none overflow-visible ${className ?? ''}`}
    >
      <path d={m.stem} className="fill-paper stroke-ink" strokeWidth={1.3} strokeLinejoin="round" />
      <path d={m.cap} className="fill-paper stroke-ink" strokeWidth={1.4} strokeLinejoin="round" />
      {m.dots.map((c) => (
        <circle
          key={`${c.cx}-${c.cy}`}
          cx={c.cx}
          cy={c.cy}
          r={c.r}
          className={LN}
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
