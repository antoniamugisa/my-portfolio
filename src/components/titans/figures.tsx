import React from 'react';
import { HEAD_SCALE, NECK_TOP, type ScoutName, type TitanLook } from './anatomy';

export type { ScoutName, TitanLook } from './anatomy';

/**
 * Original ink-style figures for the titan town. Every colour is a CSS
 * variable from titans.css so the scene can switch between sunset and night.
 * Shapes are solid fills with a thin ink outline, like a manga panel.
 */

const C = {
  bg: 'var(--aot-bg)',
  titan: 'var(--aot-titan)',
  titanFar: 'var(--aot-titan-far)',
  titanLine: 'var(--aot-titan-line)',
  titanDetail: 'var(--aot-titan-detail)',
  ink: 'var(--aot-ink)',
  jacket: 'var(--aot-jacket)',
  pants: 'var(--aot-pants)',
  skin: 'var(--aot-skin)',
  cloak: 'var(--aot-cloak)',
  steel: 'var(--aot-steel)',
  blond: 'var(--aot-blond)',
  propBack: 'var(--aot-prop-back)',
  propLine: 'var(--aot-prop-line)',
  scarf: 'var(--aot-scarf)',
  cloud: 'var(--aot-cloud)',
  shifter: 'var(--aot-shifter)',
  shifterFar: 'var(--aot-shifter-far)',
  shifterLine: 'var(--aot-shifter-line)',
  shifterHair: 'var(--aot-shifter-hair)',
  shifterEye: 'var(--aot-shifter-eye)',
  cloudLine: 'var(--aot-cloud-line)',
};


/**
 * One pen for the whole scene: characters are outlined at 1px, scenery a
 * touch lighter so it sits behind them, and interior details (ribs, teeth,
 * creases) lighter still. Widths are screen pixels whatever the figure's size.
 */
const W = { figure: 1, scenery: 0.75, detail: 0.6, feature: 1.2 };

const line = (color: string, width = W.figure) => ({
  stroke: color,
  strokeWidth: width,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
  vectorEffect: 'non-scaling-stroke' as const,
});

/** A stroke that scales with the figure (for a scout's limbs drawn as thick lines). */
const limb = (color: string, width: number) => ({
  stroke: color,
  strokeWidth: width,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
  fill: 'none',
});

type Pt = { x: number; y: number };
const D2R = Math.PI / 180;
const n2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Where a two-part limb's joint and end land. `a` is the upper part's angle
 * from straight down (positive swings toward -x, the way the figures face);
 * the lower part is turned back by `bend` (negative bends it forward, like an elbow).
 */
const joint = (root: Pt, a: number, bend: number, l1: number, l2: number) => {
  const mid = { x: root.x - Math.sin(a * D2R) * l1, y: root.y + Math.cos(a * D2R) * l1 };
  const end = { x: mid.x - Math.sin((a - bend) * D2R) * l2, y: mid.y + Math.cos((a - bend) * D2R) * l2 };
  return { mid, end, lower: a - bend };
};

/** Draw both contours before the fills so the joint has no circular seam. */
const Limb: React.FC<{
  root: Pt;
  a: number;
  bend: number;
  l1: number;
  l2: number;
  r: [number, number, number];
  fill: string;
  stroke: string;
  /** Drawn on top of the lower part: a foot, hand or fist. */
  end?: (j: ReturnType<typeof joint>) => React.ReactNode;
}> = ({ root, a, bend, l1, l2, r, fill, stroke, end }) => {
  const j = joint(root, a, bend, l1, l2);
  const [top, mid, tip] = r;
  const upper = `M${-top} 0 C${-top} ${-top*1.35} ${top} ${-top*1.35} ${top} 0
    Q${top*1.18} ${l1*.35} ${mid} ${l1} q${-mid} ${mid*1.65} ${-mid*2} 0
    C${-mid} ${l1*.7} ${-top*1.35} ${l1*.5} ${-top} 0Z`;
  const lower = `M${-mid} 0 q${mid} ${-mid*1.7} ${mid*2} 0
    C${mid*1.65} ${l2*.35} ${tip*.8} ${l2*.62} ${tip} ${l2}
    q${-tip} ${tip} ${-tip*2} 0 Q${-mid*1.12} ${l2*.34} ${-mid} 0Z`;
  const up = `translate(${root.x} ${root.y}) rotate(${a})`;
  const down = `translate(${n2(j.mid.x)} ${n2(j.mid.y)}) rotate(${j.lower})`;
  return (
    <g fill={fill}>
      <g {...line(stroke, 1.7)}>
        <path d={upper} transform={up} />
        <path d={lower} transform={down} />
      </g>
      <g transform={down}>
        <path d={lower} />
        <path fill={stroke} opacity=".4" d={`M${mid} 0 C${mid*1.65} ${l2*.35} ${tip*.8} ${l2*.62} ${tip} ${l2} H0 Q${mid} ${l2*.36} ${-mid*.5} 2Z`} />
      </g>
      <g transform={up}>
        <path d={upper} />
        <path fill={stroke} opacity=".38" d={`M${top} 0 Q${top*1.18} ${l1*.35} ${mid} ${l1} L${-mid*.6} ${l1} Q${top*.65} ${l1*.8} 0 ${l1*.45} Q${top*.8} ${l1*.3} ${top} 0`} />
        <path fill={C.bg} opacity=".44" d={`M${-top*.9} 2 Q${-top} ${-top} ${top*.55} ${-top*.65} Q${-top*.6} ${-top*.45} ${-top*.72} ${l1*.34}Z`} />
      </g>
      {end?.(j)}
    </g>
  );
};

const footAt = (ankle: Pt, size: number, fill: string, stroke: string) => (
  <g transform={`translate(${n2(ankle.x)} ${n2(ankle.y)}) scale(${size / 4})`}>
    <path d="M-2.7 -2 Q-4 0 -10 1 Q-13 2 -12 4 H-6 L-2 3 L1 4 Q5 4 2.8 -2" fill={fill} {...line(stroke)} />
    <path d="M-10 3 L-2 1 L2 -1 L3 3 L-2 2.5 L-6 3.6Z" fill={stroke} opacity=".5"/>
  </g>
);

/* ------------------------------------------------------------------ titans */

const TORSO: Record<TitanLook['kind'], string> = {
  lanky:
    'M-7 -44 Q-10 -47 -8 -56 L-11 -68 Q-14 -75 -8 -81 L-5 -90 H4 Q5 -85 10 -82 Q16 -75 9 -60 L8 -46 Q3 -40 -7 -44Z',
  brute: 'M-10 -44 L-12 -61 Q-22 -72 -16 -80 L-6 -84 L-5 -88 H5 L9 -84 Q23 -82 17 -68 L10 -52 L11 -45 Q4 -39 -10 -44Z',
  grinner: 'M-8 -43 Q-21 -50 -10 -65 L-4 -76 H5 Q16 -69 10 -53 L8 -44 Q0 -40 -8 -43Z',
};

const TORSO_DETAIL: Record<TitanLook['kind'], string> = {
  // ribs showing through a thin chest, and a navel
  lanky: 'M-8 -67 Q-4 -65 0 -67 M-8 -63 Q-4 -61 0 -63 M-7.4 -59 Q-4 -57.4 -0.6 -59 M-9.4 -51 Q-8.4 -49.6 -7.4 -51',
  // pecs, abs and a collarbone
  brute: 'M-13 -73 Q-6 -68 1 -73 M-12 -65 L-12 -52 M-12 -59 Q-9 -58 -6 -59 M-6 -82 Q-1 -80 4 -82',
  // a sagging belly
  grinner: 'M-11 -55 Q-6 -50 0 -52 M-8.6 -58 Q-7.8 -57 -7 -58',
};

/** The head, centred on (0,0), facing left. */
const TitanHead: React.FC<{ look: TitanLook }> = ({ look }) => {
  const grin = look.kind === 'grinner';
  const brute = look.kind === 'brute';
  const hair = brute ? C.ink : C.titanLine;
  return (
    <g strokeLinejoin="round">
      {look.hair === 2 && <path fill={hair} d="M-9 -7 C-6 -18 12 -18 13 -5 Q14 12 18 18 L12 14 L13 21 L6 15 L4 -5Z"/>}
      <path fill={C.titan} {...line(C.titanLine, W.feature)} d={
        grin ? 'M-12 -2 C-15 -16 9 -19 12 -5 Q16 9 1 13 Q-11 15 -13 5 L-15 2Z'
        : brute ? 'M-11 -3 L-9 -10 Q-1 -17 9 -10 L12 -2 L8 8 L-1 13 L-11 12 L-12 5 L-14 3Z'
        : 'M-10 -4 C-10 -17 10 -16 11 -4 Q13 5 4 9 L-4 14 L-10 13 L-11 6 L-14 4 L-10 0Z'
      }/>
      <path fill={C.titanFar} d="M-9 -6 Q3 -11 5 -3 L1 2 L-6 3 L1 7 L-6 12 Q10 10 11 -2 Q9 -16 -9 -6"/>
      <path fill={C.bg} opacity=".55" d="M-10 -6 Q-7 -14 3 -12 Q-4 -11 -6 -7Z M-10 0 L-13 3 L-10 2Z"/>
      <path fill={C.titanLine} d={brute ? 'M-12 -6 L-1 -3 L-5 1 L-11 0Z' : 'M-11 -4 Q-6 -10 0 -3 L-2 1 L-9 1Z'}/>
      <g transform={brute ? 'translate(0 -1) rotate(14 -7 -1)' : undefined}>
        <ellipse cx="-6.7" cy="-2.1" rx="3.25" ry={brute ? 1.25 : grin ? 3 : 2.15} fill={C.bg}/>
        <circle cx="-8" cy="-2" r={grin ? .8 : 1.12} fill={C.ink}/>
      </g>
      <path d="M-12 3 L-9 2.5 M-4 1 L1 -1 M-4 2 L0 1" fill="none" {...line(C.titanDetail,.8)}/>
      <path fill={C.bg} {...line(C.titanLine, W.feature)} d={
        grin ? 'M-13 4 Q-4 8 6 2 C2 12 -10 14 -13 4Z'
        : brute ? 'M-12 6 L-7 4 L1 7 L-2 9 L-12 8Z'
        : 'M-11 5 Q-6 7 2 4 L-3 9 L-10 10Z'
      }/>
      <path d={grin ? 'M-11 7 Q-5 10 3 6 M-9 6V9 M-6 6V10 M-3 6V10 M0 5V9 M3 4V7'
        : brute ? 'M-9 5V8 M-6 5V8 M-3 6V8'
        : 'M-9 6V10 M-6 6V9 M-3 6V9'} fill="none" {...line(C.titanLine,.65)}/>
      {look.hair !== 0 && (
        <g fill={hair}>
          <path d={look.hair === 1
            ? 'M-13 -5 L-11 -12 L-7 -11 L-8 -16 L-2 -14 L4 -17 L4 -14 L13 -12 L11 -9 L15 -4 L12 -4 L12 5 L6 1 L2 -5 L0 -2 L-3 -9 L-5 -6 L-6 -10Z'
            : 'M-14 1 Q-13 -16 0 -15 Q13 -15 13 0 L6 5 L2 -6 L3 2 Q-4 -3 -5 -10 L-8 -5 L-8 -9Z'}/>
          <path fill={C.titanFar} opacity=".7" d="M-9 -10 L-4 -13 L-5 -11 L2 -13 L-2 -10 L-3 -12Z"/>
        </g>
      )}
      <path fill={C.titan} {...line(C.titanLine,.8)} d="M5 0 Q10 -6 10 -1 Q9 4 6 4 M6 1 L8 -1"/>
    </g>
  );
};

/** Limb thickness per titan kind: brutes are heavy-limbed, lanky ones stringy. */
const BUILD: Record<TitanLook['kind'], number> = { lanky: 0.8, brute: 1.45, grinner: 1 };

/**
 * A titan facing left, feet at (0,0), roughly 105 units tall. `phase` is the
 * walk cycle in radians and `stride` scales it (0 stands still): knees bend
 * as each leg swings through, arms swing a beat behind the legs, and the head
 * nods a beat behind that.
 */
export const TitanFigure: React.FC<{ look: TitanLook; phase: number; stride: number }> = ({
  look,
  phase,
  stride,
}) => {
  const hipY = -45;
  const shoulderY = NECK_TOP[look.kind] + 8;
  const armLen = (look.kind === 'grinner' ? 34 : 46) * look.arm;
  const hs = HEAD_SCALE[look.kind];
  const headY = NECK_TOP[look.kind] - 10 * hs;
  const b = BUILD[look.kind];

  const leg = (p: number, far: boolean) => {
    const fill = far ? C.titanFar : C.titan;
    return (
      <Limb
        root={{ x: far ? 1.5 : -1, y: hipY }}
        a={Math.sin(p) * 24 * stride}
        // the knee folds most while the leg swings forward under the body
        bend={4 + 32 * Math.max(0, Math.cos(p)) * stride}
        l1={23}
        l2={23}
        r={[6 * b, 4.2 * b, 3.1 * b]}
        fill={fill}
        stroke={C.titanLine}
        end={(j) => footAt(j.end, 4.2 * b, fill, C.titanLine)}
      />
    );
  };

  const arm = (p: number, far: boolean) => {
    const fill = far ? C.titanFar : C.titan;
    // swings opposite its leg, half a beat late, with the elbow loose
    const lagged = p - 0.45;
    return (
      <Limb
        root={{ x: far ? -5 : 4, y: shoulderY }}
        a={-Math.sin(lagged) * 16 * stride + (far ? 5 : 2)}
        bend={-(9 + 16 * Math.max(0, -Math.sin(lagged)) * stride)}
        l1={armLen * 0.47}
        l2={armLen * 0.5}
        r={[4.2 * b, 3.1 * b, 2.5 * b]}
        fill={fill}
        stroke={C.titanLine}
        end={(j) => (
          <g transform={`translate(${n2(j.end.x)} ${n2(j.end.y)}) rotate(${n2(-j.lower)})`}>
            <g transform={`scale(${b})`}>
              <path d="M-2.4 -1 L-4 2 L-4 5 L-2 4 L-1 8 L1 9 L3 6 L2.4 -1" fill={fill} {...line(C.titanLine)}/>
              <path d="M-2 4 L0 7 M0 4 L2 7" {...line(C.titanDetail, .75)}/>
            </g>
          </g>
        )}
      />
    );
  };

  const nod = Math.sin(phase * 2 - 0.8) * 2.5 * stride;

  return (
    <g>
      {leg(phase + Math.PI, true)}
      {arm(phase, true)}
      <path d={TORSO[look.kind]} fill={C.titan} {...line(C.titanLine)} />
      <path fill={C.titanFar} d={`M-5 ${shoulderY-6} L5 ${shoulderY-7} Q${16*b} ${shoulderY} 7 -53 L8 -45 L-6 -45 L2 -54 L-4 -58 L2 -58 L-4 -63 L4 -63Z`} />
      <path d={TORSO_DETAIL[look.kind]} fill="none" {...line(C.titanDetail, W.detail)} />
      <g transform={`translate(-3 ${headY}) rotate(${n2(nod)} 3 ${10 * hs}) scale(${hs})`}>
        <TitanHead look={look} />
      </g>
      {leg(phase, false)}
      {arm(phase + Math.PI, false)}
    </g>
  );
};

/* ------------------------------------------------------- the attack titan */

/**
 * Eren's titan, facing left with feet at (0,0), about 120 units tall: lean
 * and muscled, long dark hair, pointed ears, a lipless jaw of bared teeth and
 * green eyes. `run` is the run-cycle phase in radians; `stride` scales the
 * motion (0 stands still).
 */
export const AttackTitanFigure: React.FC<{ run: number; stride: number }> = ({ run, stride }) => {
  const hip = { x: 0, y: -52 };
  const shoulder = { x: 4, y: -87 };
  const sw = Math.sin(run) * 38 * stride;
  const legBend = (p: number) => (12 + 70 * Math.max(0, Math.sin(p))) * stride + 4;
  const bob = Math.abs(Math.cos(run)) * 3 * stride;

  const leg = (a: number, bend: number, far: boolean) => {
    const fill = far ? C.shifterFar : C.shifter;
    return (
      <Limb
        root={{ x: hip.x + (far ? 2 : -1), y: hip.y }}
        a={a}
        bend={bend}
        l1={27}
        l2={27}
        r={[6.8, 4.6, 3.3]}
        fill={fill}
        stroke={C.shifterLine}
        end={(j) => footAt(j.end, 4.4, fill, C.shifterLine)}
      />
    );
  };
  const arm = (a: number, far: boolean) => {
    const fill = far ? C.shifterFar : C.shifter;
    return (
      <Limb
        root={{ x: shoulder.x + (far ? -10 : 0), y: shoulder.y }}
        a={a}
        bend={-(30 + 60 * stride)}
        l1={22}
        l2={21}
        r={[5.6, 3.5, 2.7]}
        fill={fill}
        stroke={C.shifterLine}
        end={({end, lower}) => (
          <g transform={`translate(${n2(end.x)} ${n2(end.y)}) rotate(${-lower})`}>
            <path d="M-3 -1 L-5 2 L-4 6 L1 8 L4 5 L3 0Z" {...line(C.shifterLine)} />
            <path d="M-4 2 L0 3 L1 5 L-2 4 M-1 5 L-2 7 M1 5 V7" fill="none" {...line(C.shifterLine,.85)}/>
          </g>
        )}
      />
    );
  };

  return (
    // lean into the run
    <g transform={`translate(0 ${n2(-bob)}) rotate(${n2(-14 * stride)} 0 -52)`}>
      {leg(-sw, legBend(run - Math.PI / 2), true)}
      {arm(sw * 0.9, true)}

      {/* loose hair hanging to the shoulders behind the head, swaying with the run */}
      <g transform={`rotate(${n2(Math.sin(run - 0.6) * 5 * stride)} 0 -118)`}>
        <path
          d="M-11 -118 C-8 -127 6 -128 11 -121 C15 -116 15 -108 16 -99 C16.4 -95 15.6 -92 14.6 -90 L12.6 -94 L12 -88.6 L9.8 -93.4 L8.6 -88 L6.6 -94 L5 -89.4 L3.6 -96 Z"
          fill={C.shifterHair}
          {...line(C.shifterLine)}
        />
      </g>
      {/* lean, fit torso: a narrow chest tapering to the waist */}
      <path
        d="M-8 -50 L-10 -58 L-13 -77 Q-19 -89 -4 -95 L6 -95 Q22 -92 14 -77 L8 -61 L9 -51 Q1 -46 -8 -50Z"
        fill={C.shifter}
        {...line(C.shifterLine)}
      />
      <path fill={C.shifterFar} d="M-14 -81 L-4 -83 L1 -92 Q19 -91 14 -78 L7 -60 L8 -51 L-5 -51 L2 -61 L-4 -67 L1 -66 L-5 -74 L0 -72 L-3 -80Z"/>
      <path fill={C.bg} opacity=".55" d="M-15 -85 Q-12 -93 -4 -94 L-11 -89Z M-12 -79 L-8 -80 L-11 -74Z"/>
      {/* defined abs, obliques, a light pec line and the ribs along the side */}
      <path
        d="M-12.2 -82.6 Q-7.4 -79.6 -2.4 -82.4
           M-9.4 -77.6 L-9 -56.6
           M-12.2 -73.6 Q-10.8 -72.2 -9.4 -73.2 M-9.2 -73.2 Q-7.6 -72 -6 -73.4
           M-12.4 -67.6 Q-10.9 -66.2 -9.3 -67.2 M-9.1 -67.2 Q-7.5 -66 -5.8 -67.4
           M-12 -61.6 Q-10.6 -60.4 -9.2 -61.2 M-9 -61.2 Q-7.6 -60.2 -6.2 -61.4
           M-5.2 -75 Q-3 -66 -4.8 -55.6
           M-1.6 -84 L0.6 -82.4 M-1.4 -79.6 L0.8 -78 M-1.2 -75.2 L1 -73.6
           M4 -93 Q10 -92 11.6 -84.6"
        fill="none"
        {...line(C.shifterLine, W.detail)}
      />
      {/* neck */}
      <path d="M-8 -92 L-7 -106 L5 -105 L9 -91 L1 -88 Z" fill={C.shifter} {...line(C.shifterLine)} />
      {/* head */}
      <g transform="translate(-3 -112)">
        <path
          d="M-10 -5 L-7 -11 Q11 -15 10 -1 L6 7 L-5 14 L-11 12 L-12 5 L-14 3 L-11 0Z"
          fill={C.shifter} {...line(C.shifterLine)}
        />
        <path d="M-11 2 L-3 0 L5 -5 L6 5 L-6 13 L-10 11 L-1 7 L0 4Z" fill={C.shifterFar}/>
        <path d="M-12 -6 L-9 -4 L1 -7 L-3 -1 L-10 1Z" fill={C.ink}/>
        <path d="M-10 -2 L-3 -4 L-7 -.6 L-10 -.3Z" fill={C.shifterEye}/>
        <path d="M-12 4 L-6 4 L4 1 L1 7 L-6 11 L-11 10Z" fill={C.bg} {...line(C.shifterLine)}/>
        <path d="M-12 7 L-6 7 L2 4 M-10 4 L-9 10 M-7 4 L-6 11 M-4 4 L-3 9 M-1 3 L0 7" fill="none" {...line(C.shifterLine,.8)}/>
        <path fill={C.shifterHair} {...line(C.shifterLine)}
          d="M-14 0 Q-14 -16 0 -16 C13 -16 16 -7 17 5 L21 14 L14 10 L16 17 L9 12 L7 17 L5 8 L4 -3 L0 -8 L1 0 L-2 4 L-1 -4 L-5 -10 L-12 -5 L-9 -11Z"/>
        <path fill="#66505a" d="M-10 -10 Q0 -19 10 -10 L4 -12 L8 -8 L-2 -12 L-1 -10 L-5 -12Z M10 -9 Q15 -5 16 6 L13 0Z"/>
        <path d="M3 -1 L15 -8 L9 1 L5 4Z" fill={C.shifter} {...line(C.shifterLine)}/>
        <path d="M5 0 L11 -5 L6 2Z" fill={C.shifterLine}/>
      </g>

      {leg(sw, legBend(run + Math.PI / 2), false)}
      {arm(-sw * 0.9, false)}
    </g>
  );
};

/* ------------------------------------------------------------------ scouts */

const HAIR: Record<ScoutName, string> = {
  mikasa: 'M-5 -9 L-4 -14 Q-3 -19 2 -17 Q5 -16 4.5 -12 L3 -14 L1 -11 L1 -14 L-1 -11 L-1 -9 L-3 -10Z',
  armin: 'M-4 -10 Q-6 -18 0 -18 Q5 -18 5 -13 L3 -13 L2 -15 L2 -13 L0 -13 L-1 -15 L-1 -12 L-2 -10Z',
  eren: 'M-3 -10 L-6 -13 L-4 -13 L-6 -17 L-2 -16 L-3 -19 L1 -17 L4 -19 L4 -17 L6 -16 L4 -13 L3 -15 L1 -12 L1 -15 L-1 -13Z',
};

const ScoutHead: React.FC<{ who: ScoutName }> = ({ who }) => (
  <g>
    <path d="M-3 -14 Q0 -18 4 -14 L4 -12 L4.7 -11.4 L4 -11 L3 -9 L1 -8.7 L-3 -11Z" fill={C.skin} {...line(C.ink)} />
    <path d="M1 -12.6 L3.8 -12 L2.5 -10.8Z" fill={C.ink}/>
    <path d={HAIR[who]} fill={who === 'armin' ? C.blond : who === 'eren' ? '#57332e' : C.ink} {...line(C.ink)} />
    <path d="M-3 -14 Q-2 -17 2 -16 L-1 -15.4 L0 -14.8Z" fill={C.bg} opacity={who === 'armin' ? .8 : .32}/>
    <path d="M-3.4 -10 L0 -9.6 L3 -10 L3.5 -8 L0 -7 L-3.6 -8Z" fill={who === 'mikasa' ? C.scarf : C.cloak} {...line(C.ink,.7)} />
  </g>
);

const Sleeves = ({ d }: { d: string }) => (
  <g>
    <path d={d} {...limb(C.ink, 3)} />
    <path d={d} {...limb(C.jacket, 1.8)} />
  </g>
);

/** Light trousers with an ink outline, and dark boots. */
const Leg: React.FC<{ d: string; boot: string }> = ({ d, boot }) => (
  <g>
    <path d={d} {...limb(C.ink, 3.1)} />
    <path d={d} {...limb(C.pants, 1.9)} />
    <path d={boot} {...limb(C.ink, 2.6)} />
  </g>
);

/**
 * In flight: origin at the waist, head pointing to -y (the strip rotates the
 * figure so the head leads the motion). Arms forward, legs trailing.
 */
const Flying: React.FC<{ who: ScoutName; w1: number; w2: number; lag: number }> = ({ who, w1, w2, lag }) => (
  <g>
    {/* cape and scarf hang from the shoulders and trail behind turns */}
    <g transform={`rotate(${n2(lag)} 0 -9)`}>
      <path
        d={`M-3.4 -9 Q-9 -4 ${-9+w1} 7 L${-11+w2} 14 L${-5+w2} 12 L${-3+w1} 16 L${4+w2} 12 L${8+w2} 14 Q10 1 3.4 -9Z`}
        fill={C.cloak} {...line(C.ink)}
      />
      <path d={`M-3 -6 L${-9+w2} 13 L-4 9 L0 13 L${6+w2} 10 L2 -5Z`} fill={C.ink} opacity=".45"/>
      {who === 'mikasa' && (
        <path
          d={`M-2 -10 C${-4 + w1} -2 ${3 + w2} 6 ${-1 + w1} 14 C${-3 + w2} 18 ${2 + w1} 21 ${1 + w2} 24
              L${3 + w2} 23 C${4 + w1} 19 ${0 + w2} 16 ${2 + w1} 12 C${5 + w2} 5 ${-1 + w1} -3 2 -10 Z`}
          fill={C.scarf}
          {...line(C.ink)}
        />
      )}
    </g>
    <Leg d="M-1.3 1.4 L-3.5 6 L-3 11" boot="M-3.5 7 L-3 11 L-4 12" />
    <Leg d="M1.3 1.4 L3 5 L5 8" boot="M3 5 L5 8 H6" />
    {/* short jacket over a light shirt */}
    <path d="M-3 -9.2 L3 -9.2 L2.6 2 L-2.6 2 Z" fill={C.jacket} {...line(C.ink)} />
    <path d="M-0.9 -9.2 L0 -5.4 L0.9 -9.2" fill={C.pants} />
    {/* the gear harness belt */}
    <path d="M-3 -7 L2 -2 M3 -7 L-2 -2 M-3 -1 H3" fill="none" {...line(C.ink, W.detail)} />
    {/* gear canisters on both hips */}
    <rect x={-6} y={-1.6} width={2.8} height={5} rx={0.9} fill={C.steel} {...line(C.ink)} />
    <rect x={3.2} y={-1.6} width={2.8} height={5} rx={0.9} fill={C.steel} {...line(C.ink)} />
    {/* arms forward, long blades */}
    <Sleeves d="M-2.6 -8 L-6 -8 L-6 -12 M2.6 -8 L6 -6 L7 -10" />
    <path d="M-6 -12 L-9 -22 M7 -10 L12 -18" {...limb(C.steel, 1)} />
    <ScoutHead who={who} />
  </g>
);

/**
 * Crouched on a rooftop or branch: origin at the feet, facing +x, blades
 * held low and back, ready to jump.
 */
const Perched: React.FC<{ who: ScoutName; w1: number; w2: number; lag: number }> = ({ who, w1, w2, lag }) => (
  <g>
    {/* cape and scarf hang from the shoulders; they flick up on landing and settle */}
    <g transform={`rotate(${n2(lag)} 1.2 -17)`}>
      <path
        d={`M2 -17 Q-4 -19 ${-9+w1} -13 L${-14+w2} -9 L${-9+w2} -9 L${-11+w2} -6 Q-2 -6 2 -14Z`}
        fill={C.cloak} {...line(C.ink)}
      />
      <path d={`M0 -16 L${-11+w2} -10 L-5 -12 L${-9+w2} -7 L-2 -10Z`} fill={C.ink} opacity=".42"/>
      <path d="M-8 -12 L-5 -14 L-5 -12 L-4 -14 L-4 -11 L-6 -10Z" fill={C.pants}/>
      {who === 'mikasa' && (
        <path
          d={`M2 -18.2 C${-2 + w1 * 0.4} -18.8 ${-6 + w2 * 0.5} ${-16.2 + w1 * 0.4} ${-10.6 + w1 * 0.4} ${-17 + w2 * 0.5}
              L${-10.2 + w2 * 0.4} ${-15.2 + w1 * 0.4} C${-6 + w1 * 0.4} -14.4 ${-2 + w2 * 0.3} -16.4 1.6 -16.4 Z`}
          fill={C.scarf}
          {...line(C.ink)}
        />
      )}
    </g>
    <Leg d="M-1 -9 L-3.6 -4.6 L-2.6 -0.6" boot="M-3.4 -4 L-3 -1 H-2" />
    {/* jacket, leaning forward */}
    <path d="M-2.4 -8.2 L1.9 -8.2 L4 -17 L-0.3 -17.9 Z" fill={C.jacket} {...line(C.ink)} />
    <path d="M-2.2 -10 L2.2 -10 M0 -11 L3 -15" fill="none" {...line(C.ink, W.detail)} />
    <rect x={-4.8} y={-10.8} width={3.2} height={4.4} rx={0.9} fill={C.steel} {...line(C.ink)} />
    <Leg d="M0.4 -9 L3.4 -5 L1.8 -0.6" boot="M3 -4 L2 -1 H4" />
    {/* arm down and back, blade trailing behind */}
    <Sleeves d="M2.6 -16 L-1 -14 L-0.6 -11" />
    <path d="M-0.6 -11 L-12 -8" {...limb(C.steel, 1)} />
    <g transform="translate(2.7 -8.2)">
      <ScoutHead who={who} />
    </g>
  </g>
);

export const ScoutFigure: React.FC<{
  who: ScoutName;
  wave: number;
  pose: 'fly' | 'perch';
  /** How far the cape and scarf swing from rest, in degrees (follow-through). */
  lag?: number;
}> = ({ who, wave, pose, lag = 0 }) => {
  const w1 = Math.sin(wave) * 2.2;
  const w2 = Math.sin(wave + 1.3) * 3;
  const size = who === 'eren' ? 1.06 : 1;
  return (
    <g transform={`scale(${size})`}>
      {pose === 'fly' ? (
        <Flying who={who} w1={w1} w2={w2} lag={lag} />
      ) : (
        <Perched who={who} w1={w1} w2={w2} lag={lag} />
      )}
    </g>
  );
};

/* ------------------------------------------------------------------- town */

/** A house with a pitched, tiled roof; origin at the bottom-left corner. */
export const House: React.FC<{ w: number; h: number; roof: number; chimney: boolean; fill: string }> = ({
  w,
  h,
  roof,
  chimney,
  fill,
}) => (
  <g transform={`scale(${w/50} ${h/32})`} stroke="var(--timber)" strokeWidth="1">
    <rect y="-32" width="50" height="32" fill={fill} />
    <path d="M32 -32H50V0H32Z" fill="var(--timber)" opacity=".25"/>
    <path d="M0 -16H50M0 -30H50M2 -32V0M31 -32V0M48 -32V0M2 -16L12 -29M30 -16L20 -29"
      strokeWidth="1.7" fill="none"/>
    <g transform={`translate(0 -32) scale(1 ${roof*32/h/20})`}>
      {chimney && <path d="M36 -8V-20H41V-8M35 -20H42" fill={fill} strokeWidth="2"/>}
      <path d="M-3 0L12 -20H38L53 0Z" fill="var(--roof)"/>
      <path d="M-3 0L12 -20L28 0Z" fill={fill}/>
      <path d="M12 -19V0M4 -7H20M16 -16H40M20 -11H44M24 -6H48" fill="none" opacity=".65"/>
      <path d="M-4 1L12 -20H38" fill="none" stroke="var(--shine)" strokeWidth="1.3"/>
      <path d="M12 -20L28 0H53" fill="none" strokeWidth="2"/>
    </g>
    {[7, 21, 37].map(x => (
      <g key={x} transform={`translate(${x} 0)`}>
        <rect y="-27" width="6" height="9" fill="var(--window)"/>
        <path d="M3 -27V-18M0 -23H6" strokeWidth=".8"/>
        <rect y="-12" width="6" height={x === 21 ? 12 : 8} fill={x === 21 ? 'var(--timber)' : 'var(--window)'}/>
      </g>
    ))}
  </g>
);

export const Tree: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <g transform={`scale(${w/40} ${h/80})`}>
    <path d="M-2 0L0 -76L3 0Z" fill="var(--timber)"/>
    {[3,2,1,0].map(i => (
      <g key={i} transform={`translate(0 ${-80+i*13}) scale(${.52+i*.18} 1)`}>
        <path d="M0 0L6 13 4 12 12 22 8 21 17 31 8 29 10 32 0 30 -9 33 -7 29 -17 31 -9 21 -12 22 -4 12 -6 13Z" fill="var(--pine)"/>
        <path d="M0 0L-6 13 -4 12 -12 22 -9 21 -17 31 -4 24 -7 24 -1 15 -3 15Z" fill="var(--shine)" opacity=".32"/>
      </g>
    ))}
  </g>
);

export const Cloud: React.FC<{ w: number; puff: number }> = ({ w, puff }) => (
  <g transform={`scale(${w/80} ${.5+puff*.6})`} fill={C.cloud} opacity=".78">
    <path d="M-12 0L12 -3Q16 -9 24 -7Q37 -22 49 -9Q62 -12 66 -5L93 -2 52 -1 39 1Z"/>
    <path d="M18 4L69 2 53 5ZM-17 -7L9 -9 2 -6Z"/>
  </g>
);
