import { capsule, grass, rng, satellite, stars, tuft } from './draw';

const LN = 'fill-none stroke-ink';
const LINE = { strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const starsD = stars([
  [120, 70],
  [330, 120, 3],
  [470, 50, 5],
  [640, 150, 3],
  [1120, 80, 4],
  [1210, 190, 3],
  [760, 60, 3],
]);
const sat = satellite(520, 110, 22, -22);
const lawn = grass(0, 1280, 372, 3, 30, [[690, 1080]]);
const cap = capsule(880, 396, 380, 250);
const frontTufts =
  tuft(676, 372, 30, rng(5), 7) +
  tuft(1078, 372, 26, rng(8), 7) +
  tuft(1060, 372, 12, rng(2), 3) +
  tuft(700, 372, 11, rng(4), 3);

function SceneContent({ clipId, withSatellite }: { clipId: string; withSatellite: boolean }) {
  return (
    <>
      <circle cx={900} cy={200} r={165} className="fill-acc" />
      <path className={LN} strokeWidth={1} {...LINE} d={starsD} />
      {withSatellite ? (
        <g transform={`rotate(${sat.rot} ${sat.cx} ${sat.cy})`}>
          <path
            d={sat.panels}
            className="fill-paper stroke-ink"
            strokeWidth={1}
            strokeLinejoin="round"
          />
          <rect {...sat.body} className="fill-paper stroke-ink" strokeWidth={1.5} />
          <circle {...sat.dish} className="fill-paper stroke-ink" strokeWidth={1.2} />
          <path className={LN} strokeWidth={1.2} {...LINE} d={sat.antenna} />
        </g>
      ) : null}
      <path className={LN} {...LINE} strokeWidth={1.4} d="M0 372L1280 372" />
      <path className={LN} {...LINE} strokeWidth={1} opacity={0.55} d={lawn.soil} />
      <path
        d={lawn.blades}
        className="fill-paper stroke-ink"
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <clipPath id={clipId}>
        <rect x={0} y={0} width={1280} height={372} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <g transform="rotate(-3 880 372)">
          <path
            d={cap.body}
            className="fill-paper stroke-ink"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <path className={LN} {...LINE} strokeWidth={0.7} opacity={0.75} d={cap.hatch} />
          <rect {...cap.window} className="fill-paper stroke-ink" strokeWidth={1.4} />
          <rect {...cap.windowInner} className="fill-ink" />
          <rect {...cap.cap} className="fill-paper stroke-ink" strokeWidth={1.4} />
        </g>
      </g>
      <path className={LN} {...LINE} strokeWidth={1.4} d="M660 372L1100 372" />
      <path
        d={frontTufts}
        className="fill-paper stroke-ink"
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </>
  );
}

export function SceneArt() {
  return (
    <div className="relative border-y border-ink bg-surf">
      <svg
        aria-hidden="true"
        viewBox="0 0 1280 440"
        preserveAspectRatio="xMidYMax slice"
        className="block w-full h-[440px] max-md:hidden"
      >
        <SceneContent clipId="scene-clip-desktop" withSatellite />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="650 0 470 440"
        preserveAspectRatio="xMidYMax slice"
        className="block w-full h-auto md:hidden"
      >
        <SceneContent clipId="scene-clip-mobile" withSatellite={false} />
      </svg>
    </div>
  );
}
